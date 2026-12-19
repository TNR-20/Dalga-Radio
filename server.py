#!/usr/bin/env python3
"""
Dalga — a small radio server. Python standard library only, no installs.

    python server.py            -> http://127.0.0.1:8080
    python server.py --open     -> same, and opens the browser
    PORT=9000 HOST=0.0.0.0 python server.py

What it does:
  * serves the website in ./public
  * /api/stations   curated station list (data/stations.json)
  * /api/onair      current program for every station that publishes a schedule
  * /api/now        now playing (program + song) for one station
  * /api/schedule   full program guide for one station
  * /api/search     search the open Radio Browser directory (50k+ stations)
  * /api/countries  every country in that directory, with station counts
  * /api/browse     a country's most listened stations (or the world's), paged
  * /api/stream     audio pass-through for streams that block browsers (no CORS / plain http)
  * /api/hls        same, for HLS playlists and segments
"""

import html
import ipaddress
import json
import os
import re
import socket
import ssl
import sys
import threading
import time
import webbrowser
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, quote, urlencode, urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen

ROOT = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(ROOT, "public")
STATIONS_FILE = os.path.join(ROOT, "data", "stations.json")
LAPSED_FILE = os.path.join(ROOT, "data", "lapsed_homepages.txt")
HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8080"))
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130.0 Safari/537.36")
RB_UA = "DalgaRadio/1.0 (+https://dalgaradio.com)"   # what Radio Browser's API asks apps to send: who is asking
MAX_PROXY_STREAMS = 24

pool = ThreadPoolExecutor(max_workers=16)
proxy_slots = threading.BoundedSemaphore(MAX_PROXY_STREAMS)


def log(*args):
    print(time.strftime("%H:%M:%S"), *args, flush=True)


# ---------------------------------------------------------------- caching

class TTLCache:
    """Small thread-safe cache. Concurrent misses for one key share a single fetch,
    and a stale value is served if a refresh fails."""

    def __init__(self):
        self._data = {}
        self._inflight = {}
        self._lock = threading.Lock()

    def get(self, key, ttl, fn):
        with self._lock:
            hit = self._data.get(key)
            if hit and time.time() - hit[0] < ttl:
                return hit[1]
            event = self._inflight.get(key)
            owner = event is None
            if owner:
                event = self._inflight[key] = threading.Event()
        if not owner:
            event.wait(25)
            with self._lock:
                hit = self._data.get(key)
            if hit:
                return hit[1]
            raise RuntimeError("upstream unavailable")
        try:
            value = fn()
            with self._lock:
                self._data[key] = (time.time(), value)
            return value
        except Exception:
            if hit:
                return hit[1]
            raise
        finally:
            with self._lock:
                self._inflight.pop(key, None)
            event.set()


cache = TTLCache()


# ---------------------------------------------------------------- stations

_stations = {"mtime": 0, "list": [], "by_id": {}}


def stations():
    mtime = os.path.getmtime(STATIONS_FILE)
    if mtime != _stations["mtime"]:
        with open(STATIONS_FILE, encoding="utf-8") as fh:
            items = json.load(fh)["stations"]
        _stations.update(mtime=mtime, list=items, by_id={s["id"]: s for s in items})
    return _stations


# ---------------------------------------------------------------- http helpers

def get_bytes(url, timeout=12, headers=None):
    req = Request(url, headers={"User-Agent": UA, "Accept": "*/*", **(headers or {})})
    with urlopen(req, timeout=timeout) as resp:
        return resp.read()


def get_json(url, timeout=12, headers=None):
    return json.loads(get_bytes(url, timeout, {"Accept": "application/json", **(headers or {})}).decode("utf-8"))


def ensure_public_host(host):
    """Refuse to connect to private / loopback / link-local addresses (SSRF guard)."""
    try:
        infos = socket.getaddrinfo(host, None)
    except socket.gaierror as exc:
        raise ConnectionError(f"cannot resolve {host}") from exc
    for info in infos:
        ip = ipaddress.ip_address(info[4][0].split("%")[0])
        if not ip.is_global:
            raise PermissionError(f"{host} is not a public address")


class Upstream:
    """A raw HTTP/1.0 GET. Unlike urllib it accepts Shoutcast's 'ICY 200 OK'
    status line, and it lets us stream the body without buffering."""

    def __init__(self, url, icy=False, timeout=10, max_redirects=5):
        for _ in range(max_redirects + 1):
            parts = urlsplit(url)
            if parts.scheme not in ("http", "https") or not parts.hostname:
                raise ValueError("unsupported url")
            ensure_public_host(parts.hostname)
            port = parts.port or (443 if parts.scheme == "https" else 80)
            sock = socket.create_connection((parts.hostname, port), timeout=timeout)
            if parts.scheme == "https":
                sock = ssl.create_default_context().wrap_socket(sock, server_hostname=parts.hostname)
            path = (parts.path or "/") + (f"?{parts.query}" if parts.query else "")
            lines = [f"GET {path} HTTP/1.0", f"Host: {parts.netloc}", f"User-Agent: {UA}",
                     "Accept: */*", "Connection: close"]
            if icy:
                lines.append("Icy-MetaData: 1")
            sock.sendall(("\r\n".join(lines) + "\r\n\r\n").encode("latin-1"))
            fh = sock.makefile("rb")
            status = fh.readline(4096).decode("latin-1").strip()
            headers = {}
            while True:
                line = fh.readline(8192).decode("latin-1")
                if line in ("\r\n", "\n", ""):
                    break
                if ":" in line:
                    key, value = line.split(":", 1)
                    headers[key.strip().lower()] = value.strip()
            bits = status.split()
            code = int(bits[1]) if len(bits) > 1 and bits[1].isdigit() else 0
            if code in (301, 302, 303, 307, 308) and headers.get("location"):
                sock.close()
                url = urljoin(url, headers["location"])
                continue
            self.url, self.code, self.headers, self.fh, self.sock = url, code, headers, fh, sock
            return
        raise ConnectionError("too many redirects")

    @property
    def content_type(self):
        return self.headers.get("content-type", "").split(";")[0].strip().lower()

    def read_exact(self, n):
        buf = b""
        while len(buf) < n:
            chunk = self.fh.read(n - len(buf))
            if not chunk:
                raise EOFError
            buf += chunk
        return buf

    def read_all(self, limit=16 * 1024 * 1024):
        if self.headers.get("transfer-encoding", "").lower() == "chunked":
            out = b""
            while len(out) < limit:
                size = int(self.fh.readline().split(b";")[0].strip() or b"0", 16)
                if size == 0:
                    break
                out += self.read_exact(size)
                self.fh.readline()
            return out
        length = self.headers.get("content-length")
        if length and length.isdigit():
            return self.read_exact(min(int(length), limit))
        return self.fh.read(limit)

    def close(self):
        try:
            self.sock.close()
        except OSError:
            pass


def decode_text(raw):
    for enc in ("utf-8", "cp1254"):  # cp1254 = Turkish Windows codepage, common on TR streams
        try:
            return raw.decode(enc)
        except UnicodeDecodeError:
            pass
    return raw.decode("latin-1")


def parse_time(value):
    """ISO 8601 (with Z / +0000 / +00:00) -> unix seconds."""
    value = value.strip().replace("Z", "+00:00")
    value = re.sub(r"([+-]\d\d)(\d\d)$", r"\1:\2", value)
    return datetime.fromisoformat(value).timestamp()


def us_offset_hours(ts, standard):
    """UTC offset for a US time zone (DST: 2nd Sunday of March -> 1st Sunday of November)."""
    utc = datetime.fromtimestamp(ts, timezone.utc)
    year = utc.year
    mar1 = datetime(year, 3, 1, tzinfo=timezone.utc)
    nov1 = datetime(year, 11, 1, tzinfo=timezone.utc)
    dst_start = mar1 + timedelta(days=(6 - mar1.weekday()) % 7 + 7, hours=2 - standard)
    dst_end = nov1 + timedelta(days=(6 - nov1.weekday()) % 7, hours=2 - standard - 1)
    return standard + (1 if dst_start <= utc < dst_end else 0)


def local_wall_to_ts(wall, offset_fn):
    """'2026-11-28 04:00:00' in a zone (given by offset_fn(ts)) -> unix seconds."""
    naive = datetime.fromisoformat(wall).replace(tzinfo=timezone.utc).timestamp()
    return naive - offset_fn(naive) * 3600


def pacific(ts):
    return us_offset_hours(ts, -8)


def clean(text):
    if not text:
        return ""
    text = html.unescape(re.sub(r"<[^>]+>", " ", str(text)))
    return re.sub(r"\s+", " ", text).strip()


def program(title, start, end, host="", desc="", subtitle=""):
    return {"title": clean(title), "start": int(start), "end": int(end),
            "host": clean(host), "desc": clean(desc)[:400], "subtitle": clean(subtitle)}


def song(artist, title, at=None):
    artist, title = clean(artist), clean(title)
    if not (artist or title):
        return None
    return {"artist": artist, "title": title, "at": int(at or time.time())}


# ---------------------------------------------------------------- schedule adapters
# Each returns a sorted list of programs: {title, start, end, host, desc, subtitle}

def sched_trt(path):
    data = get_json("https://www.trtdinle.com/api/detail?path=" + quote(path, safe="/"))
    items = []
    for day in data.get("epg") or []:
        for entry in day.get("epg") or []:
            try:
                items.append(program(entry.get("name"), parse_time(entry["startTime"]),
                                     parse_time(entry["endTime"])))
            except (KeyError, ValueError):
                continue
    return items


TR_DAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]


def sched_ntv(_):
    page = get_bytes("https://www.ntvradyo.com.tr/yayin-akisi", timeout=20).decode("utf-8", "replace")
    match = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', page, re.S)
    rows = json.loads(match.group(1))["props"]["pageProps"]["data"]["data"]
    tr = timezone(timedelta(hours=3))  # Türkiye: UTC+3 all year
    today = datetime.now(tr).date()
    starts = []
    for offset in range(-1, 7):
        day = today + timedelta(days=offset)
        name = TR_DAYS[day.weekday()]
        for row in rows:
            if row.get("day") != name or not re.match(r"^\d\d:\d\d$", row.get("program_time") or ""):
                continue
            hh, mm = map(int, row["program_time"].split(":"))
            start = datetime(day.year, day.month, day.day, hh, mm, tzinfo=tr).timestamp()
            info = row.get("radio_program") or {}
            hosts = ", ".join(b.get("name", "") for b in info.get("broadcasters") or [])
            starts.append((start, row.get("program_name"), hosts, info.get("program_spot") or ""))
    starts.sort(key=lambda r: r[0])
    items = []
    for i, (start, title, hosts, spot) in enumerate(starts):
        end = starts[i + 1][0] if i + 1 < len(starts) else start + 3600
        if end > start:
            items.append(program(title, start, end, hosts, spot))
    return items


def sched_bbc(service):
    data = get_json(f"https://rms.api.bbc.co.uk/v2/broadcasts/poll/{service}?limit=100")
    items = []
    for b in data.get("data", []):
        titles = b.get("titles") or {}
        secondary = titles.get("secondary") or ""
        if re.match(r"^\d\d/\d\d/\d{4}", secondary):
            secondary = ""
        items.append(program(titles.get("primary"), parse_time(b["start"]), parse_time(b["end"]),
                             desc=(b.get("synopses") or {}).get("short"), subtitle=secondary))
    return items


def sched_nts(channel):
    data = get_json(f"https://www.nts.live/api/v2/radio/schedule/{channel}")
    items = []
    for day in data.get("results", []):
        for b in day.get("broadcasts", []):
            details = (b.get("embeds") or {}).get("details") or {}
            items.append(program(b.get("broadcast_title"), parse_time(b["start_timestamp"]),
                                 parse_time(b["end_timestamp"]), desc=details.get("description")))
    return items


def sched_kexp(_):
    slots = get_json("https://api.kexp.org/v2/timeslots/?limit=200").get("results", [])
    now = time.time()
    items = []
    for days_ahead in range(-1, 7):
        probe = now + days_ahead * 86400
        off = pacific(probe)
        local = datetime.fromtimestamp(probe, timezone(timedelta(hours=off)))
        date_s = local.date().isoformat()
        for slot in slots:
            if slot.get("weekday") != local.isoweekday():
                continue
            if slot.get("start_date") and slot["start_date"] > date_s:
                continue
            if slot.get("end_date") and slot["end_date"] < date_s:
                continue
            start = local_wall_to_ts(f"{date_s} {slot['start_time']}", pacific)
            end_wall = slot["end_time"]
            end = local_wall_to_ts(f"{date_s} {end_wall}", pacific)
            if end <= start:
                end += 86400
            hosts = ", ".join(h for h in slot.get("host_names") or [] if h)
            items.append(program(slot.get("program_name"), start, end, hosts if hosts != "Guest DJ" else ""))
    return items


def sched_wnyc(slug):
    data = get_json(f"https://api.wnyc.org/api/v1/whats_on/{slug}/")
    items = []
    for show in [data.get("current_show")] + (data.get("future") or []):
        if show and show.get("iso_start") and show.get("iso_end"):
            items.append(program(show.get("title"), parse_time(show["iso_start"]),
                                 parse_time(show["iso_end"]), desc=show.get("description")))
    return items


def sched_abc(service):
    data = get_json(f"https://program.abcradio.net.au/api/v1/programitems/{service}/live.json?include=next,prev")
    items = []
    for key in ("prev", "now", "next"):
        item = data.get(key)
        if not item:
            continue
        event = item.get("primary_publication_event") or {}
        hosts = ", ".join(p.get("name", "") for p in item.get("presenters") or [] if p.get("name"))
        items.append(program(item.get("title"), parse_time(event["start"]), parse_time(event["end"]),
                             hosts, item.get("short_synopsis")))
    return items


def radiofrance_live(station):
    return cache.get(f"rf:{station}", 20, lambda: get_json(f"https://api.radiofrance.fr/livemeta/pull/{station}"))


def sched_radiofrance(station):
    data = radiofrance_live(station)
    level = (data.get("levels") or [{}])[0]
    items = []
    for step_id in level.get("items", []):
        step = data["steps"].get(step_id) or {}
        concept, title = step.get("titleConcept"), step.get("title")
        items.append(program(concept or title, step["start"], step["end"],
                             subtitle=title if concept else "", desc=step.get("expressionDescription")))
    return items


def dublab_live():
    return cache.get("dublab", 20, lambda: get_json("https://dublab.airtime.pro/api/live-info-v2?days=2&shows=16"))


def sched_dublab(_):
    shows = dublab_live().get("shows") or {}
    items = []
    for show in [shows.get("current")] + list(shows.get("next") or []):
        if show and show.get("starts") and show.get("ends"):
            items.append(program(show.get("name"), local_wall_to_ts(show["starts"], pacific),
                                 local_wall_to_ts(show["ends"], pacific), desc=show.get("description")))
    return items


SCHEDULES = {"trt": sched_trt, "ntv": sched_ntv, "bbc": sched_bbc, "nts": sched_nts, "kexp": sched_kexp,
             "wnyc": sched_wnyc, "abc": sched_abc, "radiofrance": sched_radiofrance, "dublab": sched_dublab}
SCHEDULE_TTL = {"ntv": 6 * 3600, "kexp": 6 * 3600, "trt": 1800, "nts": 1800, "bbc": 900,
                "wnyc": 120, "abc": 300, "radiofrance": 60, "dublab": 120}


def schedule_for(station):
    spec = station.get("schedule")
    if not spec:
        return None
    kind, _, arg = spec.partition(":")
    fn = SCHEDULES[kind]
    items = cache.get(f"sched:{spec}", SCHEDULE_TTL.get(kind, 900), lambda: fn(arg))
    return sorted(items, key=lambda p: p["start"])


def on_air(items, now=None):
    now = now or time.time()
    current = next((p for p in items if p["start"] <= now < p["end"]), None)
    upcoming = [p for p in items if p["start"] >= (current["end"] if current else now) - 1]
    return current, (upcoming[0] if upcoming else None)


# ---------------------------------------------------------------- track (song) adapters
# Each returns (current_song_or_None, [recent songs])

JUNK = re.compile(r"adswizz|^\W*$|^(unknown|live|canlı|canli)$|www\.|https?://|\.mp3$|commercial.free|listener.supported", re.I)


def icy_title(url):
    up = Upstream(url, icy=True, timeout=8)
    try:
        interval = int(up.headers.get("icy-metaint") or 0)
        if up.code != 200 or not interval:
            return None
        for _ in range(2):
            up.read_exact(interval)
            length = up.read_exact(1)[0] * 16
            if length:
                meta = up.read_exact(length).rstrip(b"\0")
                match = re.search(rb"StreamTitle='(.*?)';", meta, re.S)
                return decode_text(match.group(1)).strip() if match else None
        return None
    finally:
        up.close()


def split_title(raw, station_name):
    """'Artist - Title' -> song. Drops station slogans and ad markers."""
    raw = clean(raw).strip(" -–")
    if not raw or JUNK.search(raw):
        return None
    name = station_name.lower()
    for sep in (" - ", " – ", " — "):
        if raw.lower().startswith(name + sep):
            raw = raw[len(name) + len(sep):]
    if raw.lower() == name or name in raw.lower() and len(raw) < len(name) + 25:
        return None
    for sep in (" - ", " – ", " — "):
        if sep in raw:
            artist, title = raw.split(sep, 1)
            if name in (artist.strip().lower(), title.strip().lower()):
                return None  # "Slogan - Station Name"
            return song(artist, title)
    return song("", raw)


def track_icy(station):
    if re.search(r"\.m3u8($|\?)", station["stream"], re.I):
        return None, None  # HLS carries no Icecast titles
    raw = cache.get(f"icy:{station['stream']}", 12, lambda: icy_title(station["stream"]))
    return (split_title(raw, station["name"]) if raw else None), None


def track_kexp(_):
    data = cache.get("kexp:plays", 15, lambda: get_json("https://api.kexp.org/v2/plays/?limit=12"))
    plays = [p for p in data.get("results", []) if p.get("song")]
    songs = [song(p.get("artist"), p.get("song"), parse_time(p["airdate"])) for p in plays]
    songs = [s for s in songs if s]
    if songs and time.time() - songs[0]["at"] < 12 * 60:
        return songs[0], songs[1:8]
    return None, songs[:8]


def track_somafm(channel):
    data = cache.get(f"soma:{channel}", 15, lambda: get_json(f"https://api.somafm.com/songs/{channel}.json"))
    songs = [song(s.get("artist"), s.get("title"), int(s.get("date") or 0)) for s in data.get("songs", [])]
    songs = [s for s in songs if s]
    return (songs[0] if songs else None), songs[1:8]


def track_radiofrance(station):
    data = radiofrance_live(station)
    level = (data.get("levels") or [{}])[0]
    ids, pos = level.get("items", []), level.get("position", -1)
    def to_song(step_id):
        step = data["steps"].get(step_id) or {}
        artist = ", ".join(step.get("highlightedArtists") or []) or step.get("authors") or step.get("performers")
        return song(artist, step.get("title"), step.get("start"))
    current = to_song(ids[pos]) if 0 <= pos < len(ids) else None
    if current and time.time() > (data["steps"][ids[pos]].get("end") or 0) + 30:
        current = None
    recent = [s for s in (to_song(i) for i in reversed(ids[:max(pos, 0)])) if s]
    return current, recent[:8]


def track_dublab(_):
    tracks = dublab_live().get("tracks") or {}
    def to_song(t):
        if not t or t.get("type") != "track":
            return None
        meta = t.get("metadata") or {}
        if meta.get("artist_name") or meta.get("track_title"):
            return song(meta.get("artist_name"), meta.get("track_title"))
        return split_title(t.get("name", ""), "dublab")
    previous = to_song(tracks.get("previous"))
    return to_song(tracks.get("current")), [previous] if previous else []


TRACKS = {"kexp": track_kexp, "somafm": track_somafm, "radiofrance": track_radiofrance, "dublab": track_dublab}

# songs heard while someone was listening, per station (for stations without their own history API)
history = {}
history_lock = threading.Lock()


def remember(station_id, current):
    with history_lock:
        log_ = history.setdefault(station_id, deque(maxlen=12))
        if current and (not log_ or (log_[0]["artist"], log_[0]["title"]) != (current["artist"], current["title"])):
            log_.appendleft(current)
        return [s for s in log_ if not current or (s["artist"], s["title"]) != (current["artist"], current["title"])]


def now_playing(station):
    result = {"id": station["id"], "program": None, "next": None, "track": None, "recent": [],
              "hasSchedule": bool(station.get("schedule"))}
    jobs = {}
    if station.get("schedule"):
        jobs["schedule"] = pool.submit(schedule_for, station)
    spec = station.get("track", "icy")
    if spec != "none":
        kind, _, arg = spec.partition(":")
        jobs["track"] = pool.submit(track_icy, station) if kind == "icy" else pool.submit(TRACKS[kind], arg)
    if "schedule" in jobs:
        try:
            result["program"], result["next"] = on_air(jobs["schedule"].result(timeout=20))
        except Exception as exc:
            log("schedule failed", station["id"], repr(exc)[:120])
    if "track" in jobs:
        try:
            current, recent = jobs["track"].result(timeout=15)
            result["track"] = current
            result["recent"] = recent if recent is not None else remember(station["id"], current)
        except Exception as exc:
            log("track failed", station["id"], repr(exc)[:120])
            result["recent"] = remember(station["id"], None)
    return result


# ---------------------------------------------------------------- Radio Browser search

def rb_servers():
    def load():
        try:
            servers = get_json("https://all.api.radio-browser.info/json/servers", timeout=8)
            names = sorted({s["name"] for s in servers if s.get("name")})
            if names:
                return names
        except Exception:
            pass
        return ["de1.api.radio-browser.info", "de2.api.radio-browser.info", "fi1.api.radio-browser.info"]
    return cache.get("rb:servers", 86400, load)


def rb_get(path, params):
    last = None
    for server in rb_servers():
        try:
            return get_json(f"https://{server}{path}?{urlencode(params)}", timeout=10, headers={"User-Agent": RB_UA})
        except Exception as exc:
            last = exc
    raise last or RuntimeError("radio-browser unavailable")


UNPLAYABLE_CODECS = {"WMA", "ASF", "WMV", "RTMP"}
_Q = r"mp3|aac\+?|he-?aac|opus|ogg|vorbis|flac|hls|hq|lq|hi-?fi|\d{2,3}\s*k(?:bps|bit/?s?|b)?"
QUALITY = re.compile(rf"\b({_Q})\b", re.I)
QUALITY_TAIL = re.compile(rf"(?:\s+(?:{_Q}))+\s*$", re.I)


def is_quality(text):
    return not QUALITY.sub("", text).strip(" ,/-+|")


def station_name(raw):
    """'SomaFM Groove Salad (128k MP3)' / 'Deutschlandfunk | DLF | MP3 128k' -> drop the stream-quality bits."""
    name = re.sub(r"\s+", " ", raw or "").strip(" -_|.")
    name = re.sub(r"\s*[(\[]([^)\]]*)[)\]]", lambda m: "" if is_quality(m.group(1)) else m.group(0), name)
    parts = re.split(r"\s+[|•·]\s+|\s+-\s+", name)
    while len(parts) > 1 and is_quality(parts[-1]):
        parts.pop()
        name = name[:name.rindex(parts[-1]) + len(parts[-1])]
    name = QUALITY_TAIL.sub("", name)
    return name.strip(" -_|.") or (raw or "").strip()


def lapsed_hosts():
    """The station sites whose domain lapsed and now leads somewhere else, a casino, a betting app or a parked
    page (data/lapsed_homepages.txt, checked by hand): Dalga doesn't link them. public/js/backend.js keeps the same list."""
    try:
        with open(LAPSED_FILE, encoding="utf-8") as fh:
            return {line.split("#")[0].strip().lower() for line in fh if line.split("#")[0].strip()}
    except FileNotFoundError:
        return set()


LAPSED_HOSTS = lapsed_hosts()


def homepage(url):
    """A station's own site (or logo) as Radio Browser has it, or "" when its domain is one of LAPSED_HOSTS or its host
    isn't a domain name ("https://https//…", "http://vintageradio,ch/"). public/js/backend.js siteOk is the same."""
    url = (url or "").strip()
    try:
        host = (urlsplit(url).hostname or "").lower()
    except ValueError:
        return ""
    if not re.fullmatch(r"[a-z0-9-]+(\.[a-z0-9-]+)*\.(xn--[a-z0-9-]+|[a-z]{2,})", host):
        return ""
    return "" if any(host == h or host.endswith("." + h) for h in LAPSED_HOSTS) else url


def rb_stations(rows, region):
    """Radio Browser rows -> station dicts. Drops duplicates (same name in the same
    country, usually one stream per bitrate) and streams a browser can't play."""
    seen, out = set(), []
    for r in rows:
        url = (r.get("url_resolved") or r.get("url") or "").strip()
        name = station_name(r.get("name"))
        dedupe = (re.sub(r"\W+", "", QUALITY.sub("", name.lower())), r.get("countrycode"))
        if (not url.startswith(("http://", "https://")) or not name or dedupe in seen
                or (r.get("codec") or "").upper() in UNPLAYABLE_CODECS):
            continue
        seen.add(dedupe)
        tags = [t.strip() for t in (r.get("tags") or "").split(",") if t.strip()]
        logo = homepage(r.get("favicon"))   # a logo on a lapsed domain is that domain's new owner's
        out.append({
            "id": "rb-" + r["stationuuid"], "uuid": r["stationuuid"], "name": name[:80],
            "country": (r.get("countrycode") or "").upper()[:2], "city": (r.get("state") or "").strip()[:40],
            "genres": tags[:3], "tags": [t[:40] for t in tags[:10]],
            "stream": url, "homepage": homepage(r.get("homepage")), "codec": r.get("codec") or "",
            "bitrate": r.get("bitrate") or 0, "hls": bool(r.get("hls")), "region": region,
            "logo": logo if logo.startswith(("http://", "https://")) and len(logo) < 600 else "",
        })
    return out


def search(params):
    query = {"limit": min(int(params.get("limit", 60)), 120), "hidebroken": "true",
             "order": "clickcount", "reverse": "true"}
    for key in ("name", "countrycode", "tag", "state"):
        if params.get(key):
            query[key] = params[key].strip()
    if "tag" in query:
        query["tagExact"] = "false"
    key = "rb:" + json.dumps(query, sort_keys=True)
    rows = cache.get(key, 600, lambda: rb_get("/json/stations/search", query))
    return rb_stations(rows, "search")


def countries():
    """Every country in the directory with its number of working stations."""
    def load():
        totals = {}
        for r in rb_get("/json/countries", {"hidebroken": "true"}):
            code = (r.get("iso_3166_1") or "").upper()
            if len(code) != 2 or not code.isalpha() or not r.get("stationcount"):
                continue
            entry = totals.setdefault(code, {"code": code, "name": (r.get("name") or code).strip(), "count": 0})
            entry["count"] += int(r["stationcount"])
        return sorted(totals.values(), key=lambda c: -c["count"])
    return cache.get("rb:countries", 12 * 3600, load)


def browse(params):
    """The most listened stations of one country (or of the whole world), a page at a time."""
    country = (params.get("country") or "").strip().upper()
    offset = max(0, int(params.get("offset") or 0))
    limit = max(20, min(int(params.get("limit") or 200), 300))
    query = {"hidebroken": "true", "order": "clickcount", "reverse": "true", "limit": limit, "offset": offset}
    if country:
        if not re.fullmatch(r"[A-Z]{2}", country):
            raise ValueError("bad country code")
        query["countrycode"] = country
    rows = cache.get("rb:" + json.dumps(query, sort_keys=True), 1800,
                     lambda: rb_get("/json/stations/search", query))
    return {"stations": rb_stations(rows, "atlas"), "next": offset + limit if len(rows) >= limit else None}


LOGO_MAX = 2 * 1024 * 1024


def public_url(url):
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        raise ValueError("unsupported url")
    ensure_public_host(parts.hostname)


class PublicRedirects(HTTPRedirectHandler):
    """Follow redirects only to public addresses."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        public_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


logo_opener = build_opener(PublicRedirects)


def image_type(body):
    """The image type of some bytes, judged by the bytes themselves (servers often mislabel favicons)."""
    head = body[:16]
    if head.startswith(b"\x89PNG"):
        return "image/png"
    if head.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if head.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "image/webp"
    if head[:4] in (b"\x00\x00\x01\x00", b"\x00\x00\x02\x00"):
        return "image/x-icon"
    if head[:2] == b"BM":
        return "image/bmp"
    if head[4:12] in (b"ftypavif", b"ftypavis"):
        return "image/avif"
    text = body[:2048].lstrip(b"\xef\xbb\xbf \t\r\n").lower()
    if text.startswith((b"<svg", b"<?xml", b"<!--", b"<!doctype svg")) and b"<svg" in body[:4096].lower():
        return "image/svg+xml"
    return None


def station_from_query(qs):
    """Search results are not in stations.json; the client passes their stream + name."""
    url = qs.get("url", [""])[0]
    if not url.startswith(("http://", "https://")):
        return None
    return {"id": qs.get("id", ["adhoc"])[0][:64], "name": qs.get("name", [""])[0][:80], "stream": url}


# ---------------------------------------------------------------- HTTP handler

CONTENT_TYPES = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
                 ".js": "text/javascript; charset=utf-8", ".json": "application/json",
                 ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon",
                 ".webmanifest": "application/manifest+json", ".woff2": "font/woff2"}


class Handler(BaseHTTPRequestHandler):
    server_version = "Dalga/1.0"

    def log_message(self, fmt, *args):  # keep the console quiet; errors are logged explicitly
        pass

    # -- responses
    def send_json(self, obj, status=200, max_age=0):
        body = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", f"max-age={max_age}" if max_age else "no-store")
        self.end_headers()
        self.wfile.write(body)

    def fail(self, status, message):
        self.send_json({"error": message}, status)

    # -- routing
    def do_GET(self):
        parts = urlsplit(self.path)
        qs = parse_qs(parts.query)
        route = {
            "/api/stations": self.api_stations, "/api/onair": self.api_onair, "/api/now": self.api_now,
            "/api/schedule": self.api_schedule, "/api/search": self.api_search,
            "/api/countries": self.api_countries, "/api/browse": self.api_browse,
            "/api/stream": self.api_stream, "/api/hls": self.api_hls, "/api/logo": self.api_logo,
        }.get(parts.path)
        try:
            if route:
                route(qs)
            else:
                self.serve_static(parts.path)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass
        except Exception as exc:
            log("error", parts.path, repr(exc)[:200])
            try:
                self.fail(502, "upstream error")
            except Exception:
                pass

    def station(self, qs):
        sid = qs.get("id", [""])[0]
        found = stations()["by_id"].get(sid)
        return found or station_from_query(qs)

    def api_stations(self, _):
        self.send_json({"stations": stations()["list"]})

    def api_onair(self, _):
        scheduled = [s for s in stations()["list"] if s.get("schedule")]
        def current(st):
            try:
                cur, nxt = on_air(schedule_for(st))
                return st["id"], {"program": cur, "next": nxt}
            except Exception as exc:
                log("onair failed", st["id"], repr(exc)[:120])
                return st["id"], None
        results = dict(pool.map(current, scheduled, timeout=30))
        self.send_json({k: v for k, v in results.items() if v}, max_age=30)

    def api_now(self, qs):
        st = self.station(qs)
        if not st:
            return self.fail(404, "unknown station")
        self.send_json(now_playing(st))

    def api_schedule(self, qs):
        st = stations()["by_id"].get(qs.get("id", [""])[0])
        if not st or not st.get("schedule"):
            return self.send_json({"items": [], "available": False})
        try:
            items = schedule_for(st)
        except Exception as exc:
            log("schedule failed", st["id"], repr(exc)[:120])
            return self.send_json({"items": [], "available": True, "error": "unavailable"})
        cutoff = time.time() - 36 * 3600
        self.send_json({"items": [p for p in items if p["end"] > cutoff], "available": True}, max_age=60)

    def api_search(self, qs):
        params = {k: v[0] for k, v in qs.items()}
        self.send_json({"stations": search(params)}, max_age=300)

    def api_countries(self, _):
        self.send_json({"countries": countries()}, max_age=3600)

    def api_browse(self, qs):
        params = {k: v[0] for k, v in qs.items()}
        try:
            result = browse(params)
        except ValueError:
            return self.fail(400, "bad request")
        self.send_json(result, max_age=600)

    # -- audio pass-through
    def api_stream(self, qs):
        url = qs.get("url", [""])[0]
        if not proxy_slots.acquire(blocking=False):
            return self.fail(503, "too many streams")
        up = None
        try:
            up = Upstream(url, icy=False, timeout=12)
            ctype = up.content_type
            if up.code != 200 or not (ctype.startswith(("audio/", "video/")) or ctype in
                                      ("application/ogg", "application/octet-stream", "")):
                return self.fail(502, f"not an audio stream ({up.code} {ctype})")
            self.send_response(200)
            self.send_header("Content-Type", ctype or "audio/mpeg")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            up.sock.settimeout(30)
            while True:
                chunk = up.fh.read1(16384)
                if not chunk:
                    break
                self.wfile.write(chunk)
        finally:
            if up:
                up.close()
            proxy_slots.release()

    def api_logo(self, qs):
        """A station's logo, so the pixel page may read its pixels (same origin) and http logos
        load on https. Images only; the sandbox CSP keeps an svg from running script here."""
        url = quote(qs.get("u", [""])[0], safe=":/?#[]@!$&'()*+,;=%~-._")   # non-ASCII → %XX
        def fetch():
            public_url(url)
            req = Request(url, headers={"User-Agent": UA, "Accept": "image/*,*/*;q=0.5"})
            with logo_opener.open(req, timeout=8) as resp:
                body = resp.read(LOGO_MAX + 1)
            if len(body) > LOGO_MAX:
                raise ValueError("too big")
            ctype = image_type(body)
            if not ctype:
                raise ValueError("not an image")
            return ctype, body
        try:
            ctype, body = cache.get("logo:" + url, 86400, fetch)
        except Exception as exc:
            log("logo failed", url[:120], repr(exc)[:80])
            self.send_response(204)   # no logo: an empty answer, not an error in the console (functions/api/logo.js)
            self.send_header("Cache-Control", "max-age=3600")
            self.end_headers()
            return
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "max-age=604800")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox")
        self.end_headers()
        self.wfile.write(body)

    def api_hls(self, qs):
        url = qs.get("url", [""])[0]
        up = Upstream(url, icy=False, timeout=12)
        try:
            body = up.read_all()
        finally:
            up.close()
        if up.code != 200:
            return self.fail(502, f"upstream {up.code}")
        is_playlist = "mpegurl" in up.content_type or body.lstrip()[:7] == b"#EXTM3U"
        if is_playlist:
            base = up.url
            def wrap(target):
                return "/api/hls?url=" + quote(urljoin(base, target.strip()), safe="")
            lines = []
            for line in body.decode("utf-8", "replace").splitlines():
                if line.startswith("#"):
                    line = re.sub(r'URI="([^"]+)"', lambda m: f'URI="{wrap(m.group(1))}"', line)
                elif line.strip():
                    line = wrap(line)
                lines.append(line)
            body = ("\n".join(lines) + "\n").encode("utf-8")
            ctype = "application/vnd.apple.mpegurl"
        else:
            ctype = up.content_type or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store" if is_playlist else "max-age=60")
        self.end_headers()
        self.wfile.write(body)

    # -- static files
    def serve_static(self, path):
        rel = path.lstrip("/") or "index.html"
        full = os.path.realpath(os.path.join(PUBLIC, rel))
        if not full.startswith(os.path.realpath(PUBLIC) + os.sep) or not os.path.isfile(full):
            # "/name" serves name.html if there is one; any other unknown page falls back to the app
            page = os.path.realpath(os.path.join(PUBLIC, rel + ".html"))
            if "." not in os.path.basename(rel) and page.startswith(os.path.realpath(PUBLIC) + os.sep) and os.path.isfile(page):
                full = page
            else:
                full = os.path.join(PUBLIC, "index.html") if "." not in os.path.basename(rel) else None
        if not full:
            self.send_response(404)
            self.end_headers()
            return
        with open(full, "rb") as fh:
            body = fh.read()
        self.send_response(200)
        self.send_header("Content-Type", CONTENT_TYPES.get(os.path.splitext(full)[1], "application/octet-stream"))
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)


def main():
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.daemon_threads = True
    url = f"http://{'127.0.0.1' if HOST in ('0.0.0.0', '') else HOST}:{PORT}"
    log(f"Dalga radio is on the air at {url}  (Ctrl+C to stop)")
    if "--open" in sys.argv:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log("signing off")


if __name__ == "__main__":
    main()
