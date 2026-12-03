"""
The station check: which stations offer their stream to any player, by their own choice.

A station passes when either rule holds:

  icy-pub   its stream answers with `icy-pub: 1`: the streaming server's "public" switch (Icecast's and Shoutcast's
            "list me in public directories"), which the station sets itself.
  playlist  its own homepage links an "open in your player" file (a .m3u or .pls link, or a link labelled for players
            such as Winamp, iTunes or VLC) whose entries point at the same stream.

Every other station is "no" (both rules could be tested and neither holds) or "down" (its stream or homepage didn't
answer, so a rule couldn't be tested: network trouble rather than the rules).

It's polite: at most 24 connections at once and 4 to any one host, short timeouts, one retry, and the website's own
User-Agent. A stream is read only as far as its headers and a few KB, then closed. Directory and social sites are
never fetched as homepages (a link there wasn't put up by the station).

    python3 tools/station_check.py --evidence <folder>                          # every station (2-3 hours)
    python3 tools/station_check.py --evidence <folder> --countries LU,IS --limit 40   # a quick try

The records go into <folder> (keep it outside this repo), one folder per run, named after its UTC start date:

    <CC>.jsonl.gz     one line per station that passed: id, country, name, stream, rule, what was seen, a UTC time
    misses.jsonl.gz   one line per station that didn't: id, country, status (no/down), why, a UTC time
    summary.json      the counts, in all and per country
    progress.jsonl    the results as they come in, while it runs (the packed files hold the same)

It's resumable: stopped (Ctrl+C, --time-limit, a crash), the same command carries on with the stations not yet
checked, from progress.jsonl or from the packed files. When a run of the whole catalogue finishes, the ids that passed
go into data/checked.json, which the build reads to mark them `checked` in /app/v1/ (tools/app_data.py). A station
that was "down" this time but passed in an earlier run within 100 days keeps that run's record, marked `carried`.
"""

import argparse
import errno
import gzip
import json
import os
import re
import socket
import ssl
import sys
import threading
import time
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urljoin, urlsplit
from urllib.request import HTTPSHandler, Request, build_opener

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, "tools"))

import app_data  # noqa: E402
import server  # noqa: E402

LIST_FILE = os.path.join(ROOT, "data", "checked.json")
WORKERS = 24            # connections at once, at most
PER_HOST = 4            # connections to one host at once
CONNECT = 6             # seconds to connect
STREAM_TIME = 10        # seconds for a stream's headers and first bytes
SAMPLE = 4096           # bytes read from a stream, then it's closed
PAGE_TIME, PAGE_MAX = 12, 768 * 1024      # a homepage
FILE_TIME, FILE_MAX = 8, 64 * 1024        # a playlist file
LINKS_MAX = 24          # playlist links fetched from one homepage
RETRY_AFTER = 3         # seconds before the one retry
CARRY_DAYS = 100        # an earlier pass still counts for a station that's down, this long
RESUME_DAYS = 20        # an unfinished run older than this isn't resumed: a new one starts
RULES = ["icy-pub: the stream answers with the header icy-pub: 1",
         "playlist: the station's own homepage links a .m3u/.pls (open in your player) file for the same stream"]

# not the station's own site: directories, social networks, app stores
DIRECTORIES = {
    "facebook.com", "fb.com", "fb.me", "instagram.com", "twitter.com", "x.com", "youtube.com", "youtu.be",
    "tiktok.com", "linktr.ee", "t.me", "wa.me", "whatsapp.com", "soundcloud.com", "mixcloud.com", "spotify.com",
    "apple.com", "google.com", "wikipedia.org", "tunein.com", "radio-browser.info", "onlineradiobox.com",
    "streema.com", "mytuner-radio.com", "radio.garden", "listenlive.eu", "fmstream.org", "radiomap.eu", "surfmusic.de",
    "liveonlineradio.net", "getmeradio.com", "radioguide.fm", "shoutcast.com", "xiph.org", "internet-radio.com",
    "radio.net", "radio.de", "radio.fr", "radio.at", "radio.it", "radio.es", "radio.pl", "radio.pt", "radio.dk",
    "radio.se", "radio-online.com", "radios.com.br", "radioways.com", "worldradiomap.com",
}
PLAYLIST_TYPES = {"audio/x-scpls", "audio/scpls", "audio/x-mpegurl", "audio/mpegurl", "application/pls+xml",
                  "application/x-mpegurl", "video/x-ms-asf", "audio/x-ms-wax", "application/xspf+xml"}
TROUBLE = {"dns", "timeout", "refused", "reset", "tls", "unreachable", "net", "error", "bad-answer", "redirects"}
PLAYER_WORDS = re.compile(r"winamp|itunes|\bvlc\b|media ?player|real ?player|foobar|your (?:own |favou?rite )?player|"
                          r"external player|open (?:it )?in (?:a |your )?player|listen in|\bm3u\b|\bpls\b|playlist file",
                          re.I)
ATTR_URL = re.compile(r"""(?:href|src|value|data-[\w-]+)\s*=\s*["']([^"'<>\s]{4,600})["']""", re.I)
BARE_URL = re.compile(r"""https?://[^\s"'<>()\\]+?\.(?:m3u|pls)(?:\?[^\s"'<>()\\]*)?(?=[\s"'<>()\\]|$)""", re.I)
ANCHOR = re.compile(r"""<a\b([^>]*)>(.*?)</a>""", re.I | re.S)
PLAYLIST_PATH = re.compile(r"\.(?:m3u|pls)$", re.I)
PLAYLIST_QUERY = re.compile(r"(?:^|&)(?:type|format|playlist|ext)=(?:m3u|pls)\b", re.I)


def utc_now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def log(*args):
    print(time.strftime("%H:%M:%S"), *args, flush=True)


class Trouble(Exception):
    def __init__(self, why):
        super().__init__(why)
        self.why = why


def why_of(exc):
    """A short word for what went wrong."""
    if isinstance(exc, Trouble):
        return exc.why
    if isinstance(exc, HTTPError):
        return f"http-{exc.code}"
    if isinstance(exc, URLError):
        return why_of(exc.reason) if isinstance(exc.reason, BaseException) else "net"
    if isinstance(exc, ssl.SSLError):
        return "tls"
    if isinstance(exc, PermissionError):
        return "private"
    if isinstance(exc, socket.gaierror) or isinstance(getattr(exc, "__cause__", None), socket.gaierror):
        return "dns"
    if isinstance(exc, (socket.timeout, TimeoutError)):
        return "timeout"
    if isinstance(exc, ConnectionRefusedError):
        return "refused"
    if isinstance(exc, (ConnectionResetError, ConnectionAbortedError, BrokenPipeError, EOFError)):
        return "reset"
    if isinstance(exc, (ValueError, UnicodeError)):
        return "bad-url"
    if isinstance(exc, OSError):
        return "unreachable" if exc.errno in (errno.EHOSTUNREACH, errno.ENETUNREACH, errno.EADDRNOTAVAIL) else "net"
    return "error"


def retryable(why):
    return why in TROUBLE or why.startswith("http-5")


def is_trouble(why):
    """Network trouble (no answer, a server error, a block), as opposed to an answer such as 404 Not Found."""
    return why in TROUBLE or why.startswith("http-5") or why in ("http-401", "http-403", "http-408", "http-429")


# ------------------------------------------------------------------ addresses

def iri(url):
    """An address that's safe to send: the host in IDNA, the path and query percent-encoded. Raises ValueError."""
    p = urlsplit(url.strip())
    if p.scheme not in ("http", "https") or not p.hostname:
        raise ValueError("not an http(s) address")
    host = p.hostname.encode("idna").decode("ascii")
    netloc = host + (f":{p.port}" if p.port else "")
    path = quote(p.path or "/", safe="/%;:@!$&'()*+,=~-._")
    query = quote(p.query, safe="=&%;:@!$'()*+,/?~-._")
    return f"{p.scheme}://{netloc}{path}{'?' + query if query else ''}"


def keys(url):
    """What makes two addresses the same stream: host, port and path (Shoutcast's "/;" is the root); plus host and
    path alone when the path names a mount (http on one port and https on another, same stream)."""
    try:
        p = urlsplit((url or "").strip())
        host = (p.hostname or "").lower().rstrip(".")
        port = p.port or (443 if p.scheme == "https" else 80)
    except ValueError:
        return set()
    if not host:
        return set()
    path = re.sub(r"/;[^/]*$", "/", re.sub(r"/{2,}", "/", p.path or "/"))
    path = path.rstrip("/") or "/"
    out = {f"{host}:{port}{path}"}
    if path != "/":
        out.add(f"{host}{path}")
    return out


def host_of(url):
    try:
        return (urlsplit(url).hostname or "").lower()
    except ValueError:
        return ""


def is_directory(url):
    host = host_of(url)
    return any(host == d or host.endswith("." + d) for d in DIRECTORIES)


class Hosts:
    """At most PER_HOST connections to one host at once."""

    def __init__(self, n=PER_HOST):
        self.n, self.lock, self.sems = n, threading.Lock(), {}

    def slot(self, url):
        host = host_of(url)
        with self.lock:
            if host not in self.sems:
                self.sems[host] = threading.BoundedSemaphore(self.n)
            return self.sems[host]


def _unverified():
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    return ctx


TLS = {True: ssl.create_default_context(), False: _unverified()}


# ------------------------------------------------------------------ rule 1: the stream's own headers

class Response:
    def __init__(self, url, status, code, headers, sock, fh, tls):
        self.url, self.status, self.code, self.headers, self.sock, self.fh, self.tls = \
            url, status, code, headers, sock, fh, tls

    def close(self):
        try:
            self.sock.close()
        except OSError:
            pass


def raw_get(url, deadline, verified=True):
    """GET over HTTP/1.0 with a raw socket (Shoutcast answers "ICY 200 OK", which urllib refuses), following
    redirects, until the end of the headers."""
    for _ in range(6):
        safe = iri(url)
        p = urlsplit(safe)
        server.ensure_public_host(p.hostname)
        left = deadline - time.monotonic()
        if left <= 0:
            raise Trouble("timeout")
        sock = socket.create_connection((p.hostname, p.port or (443 if p.scheme == "https" else 80)),
                                        timeout=min(CONNECT, left))
        try:
            sock.settimeout(max(0.5, deadline - time.monotonic()))
            if p.scheme == "https":
                sock = TLS[verified].wrap_socket(sock, server_hostname=p.hostname)
            path = (p.path or "/") + (f"?{p.query}" if p.query else "")
            head = [f"GET {path} HTTP/1.0", f"Host: {p.netloc}", f"User-Agent: {server.UA}", "Accept: */*",
                    "Connection: close"]
            sock.sendall(("\r\n".join(head) + "\r\n\r\n").encode("ascii"))
            fh = sock.makefile("rb")
            status = fh.readline(4096).decode("latin-1").strip()
            if not status:
                raise Trouble("reset")
            headers, size = {}, 0
            while True:
                line = fh.readline(8192)
                size += len(line)
                if line in (b"\r\n", b"\n", b"") or size > 64 * 1024:
                    break
                text = line.decode("latin-1")
                if ":" in text:
                    k, v = text.split(":", 1)
                    headers.setdefault(k.strip().lower(), v.strip())
        except BaseException:
            sock.close()
            raise
        bits = status.split()
        code = int(bits[1]) if len(bits) > 1 and bits[1].isdigit() else 0
        if code in (301, 302, 303, 307, 308) and headers.get("location"):
            sock.close()
            url = urljoin(safe, headers["location"])
            continue
        return Response(safe, status, code, headers, sock, fh, None if verified else "unverified")
    raise Trouble("redirects")


def read_some(resp, limit, deadline):
    buf = b""
    try:
        while len(buf) < limit:
            left = deadline - time.monotonic()
            if left <= 0:
                break
            resp.sock.settimeout(left)
            chunk = resp.fh.read1(limit - len(buf)) if hasattr(resp.fh, "read1") else resp.fh.read(limit - len(buf))
            if not chunk:
                break
            buf += chunk
    except (OSError, ValueError):
        pass
    return buf


def kept_headers(headers):
    out = {k: v[:200] for k, v in headers.items() if k.startswith(("icy-", "ice-")) and k != "icy-notice1"}
    for k in ("server", "content-type"):
        if k in headers:
            out[k] = headers[k][:120]
    return dict(list(out.items())[:24])


def is_public(headers):
    return any(headers.get(k, "").strip().lower() in ("1", "true", "yes") for k in ("icy-pub", "ice-public"))


def playlist_entries(body):
    """The addresses in a .pls / .m3u / .xspf / .asx file, or [] if it isn't one."""
    text = body[:FILE_MAX].decode("utf-8", "replace")
    out = []
    for line in text.splitlines():
        line = line.strip()
        m = re.match(r"(?i)^file\d+\s*=\s*(\S+)", line)
        if m:
            out.append(m.group(1))
        elif re.match(r"(?i)^https?://\S+$", line):
            out.append(line)
        else:
            out += re.findall(r"""(?i)(?:<location>\s*|<ref\s+href\s*=\s*["'])(https?://[^<"'\s]+)""", line)
    return [u for u in dict.fromkeys(out) if u.lower().startswith(("http://", "https://"))][:20]


def stream_check(url, hosts):
    """Open the stream, read its headers and a few KB, close. -> what was seen."""
    with hosts.slot(url):
        deadline = time.monotonic() + STREAM_TIME    # from the connection on, not the wait for a slot
        try:
            resp = raw_get(url, deadline)
        except ssl.SSLCertVerificationError:
            resp = raw_get(url, deadline, verified=False)
        via = None
        try:
            ctype = resp.headers.get("content-type", "").split(";")[0].strip().lower()
            if ctype.startswith("text/html") and urlsplit(resp.url).path in ("", "/") and not is_public(resp.headers):
                # Shoutcast 1 shows its status page to browsers at "/", and the stream at "/;"
                resp.close()
                via = resp.url
                resp = raw_get(urljoin(resp.url, "/;"), deadline, verified=resp.tls is None)
            if not 200 <= resp.code < 300:
                raise Trouble(f"http-{resp.code}" if resp.code else "bad-answer")
            sample = read_some(resp, SAMPLE, deadline)
        finally:
            resp.close()
    seen = {"status": resp.status[:60], "headers": kept_headers(resp.headers), "bytes": len(sample)}
    if resp.url != iri(url):
        seen["url"] = resp.url
    if via:
        seen["via"] = via
    if resp.tls:
        seen["tls"] = resp.tls
    ctype = resp.headers.get("content-type", "").split(";")[0].strip().lower()
    if not is_public(resp.headers) and (ctype in PLAYLIST_TYPES or PLAYLIST_PATH.search(urlsplit(resp.url).path)):
        seen["entries"] = playlist_entries(sample)    # the stream address is itself a playlist file
    return seen


def with_retry(fn, *args):
    """fn(*args), tried once more after a short wait if the network got in the way. -> (result, why)"""
    for attempt in (0, 1):
        try:
            return fn(*args), None
        except Exception as exc:  # noqa: BLE001  (every failure is a result here)
            why = why_of(exc)
            if attempt or not retryable(why):
                return None, why
            time.sleep(RETRY_AFTER)


# ------------------------------------------------------------------ rule 2: the station's own homepage

OPENERS = {v: build_opener(server.PublicRedirects, HTTPSHandler(context=TLS[v])) for v in (True, False)}


def page_get(url, limit, seconds, hosts):
    """GET a page or a small file with urllib, at most `limit` bytes in `seconds`. A stream is never read."""
    safe = iri(url)
    server.ensure_public_host(urlsplit(safe).hostname)
    with hosts.slot(safe):
        deadline = time.monotonic() + seconds
        tls = None
        req = Request(safe, headers={"User-Agent": server.UA, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
                                     "Accept-Language": "en"})
        try:
            resp = OPENERS[True].open(req, timeout=CONNECT + 2)
        except URLError as exc:
            if not isinstance(exc.reason, ssl.SSLCertVerificationError):
                raise
            resp, tls = OPENERS[False].open(req, timeout=CONNECT + 2), "unverified"
        with resp:
            ctype = resp.headers.get_content_type().lower()
            final = resp.geturl()
            body = b""
            if not (ctype.startswith(("audio/", "video/")) and ctype not in PLAYLIST_TYPES):
                while len(body) < limit and time.monotonic() < deadline:
                    chunk = resp.read1(min(65536, limit - len(body)))
                    if not chunk:
                        break
                    body += chunk
    return final, ctype, body, tls


def candidates(html, base):
    """Links on a homepage that may be "open in your player" files: .m3u/.pls addresses first, then links labelled
    for players."""
    files, labelled = [], []
    for m in ATTR_URL.finditer(html):
        files.append(m.group(1))
    files += BARE_URL.findall(html)
    for attrs, text in ANCHOR.findall(html):
        href = re.search(r"""href\s*=\s*["']([^"']+)["']""", attrs, re.I)
        label = re.sub(r"<[^>]+>", " ", text) + " " + " ".join(re.findall(r"""(?:title|alt|aria-label)\s*=\s*["']([^"']*)["']""",
                                                                          attrs + text, re.I))
        if href and PLAYER_WORDS.search(label):
            labelled.append(href.group(1))
    out = []
    for raw, kind in [(u, "file") for u in files] + [(u, "labelled") for u in labelled]:
        raw = raw.replace("&amp;", "&").strip()
        if raw.lower().startswith(("javascript:", "mailto:", "tel:", "#", "data:")):
            continue
        try:
            url = urljoin(base, raw)
            p = urlsplit(url)
        except ValueError:
            continue
        if p.scheme not in ("http", "https"):
            continue
        if kind == "file" and not (PLAYLIST_PATH.search(p.path) or PLAYLIST_QUERY.search(p.query)):
            continue
        out.append((url.split("#")[0], kind))
    seen, unique = set(), []
    for url, kind in out:
        if url not in seen:
            seen.add(url)
            unique.append((url, kind))
    return unique[:LINKS_MAX]


def offered(homepage, hosts):
    """What a homepage offers to players: {"page", "links": [{"link", "entries"}]} or {"why"} when it couldn't be
    read."""
    got, why = with_retry(page_get, homepage, PAGE_MAX, PAGE_TIME, hosts)
    if got is None:
        return {"why": why}
    final, ctype, body, tls = got
    result = {"page": final, "links": []}
    if tls:
        result["tls"] = tls
    if not ("html" in ctype or ctype.startswith("text/")):
        return result
    html = body.decode("utf-8", "replace")
    for link, kind in candidates(html, final):
        if is_directory(link):
            continue
        try:
            _, ltype, lbody, _ = page_get(link, FILE_MAX, FILE_TIME, hosts)
        except Exception:  # noqa: BLE001  (a broken link offers nothing)
            continue
        if ltype.startswith(("audio/", "video/")) and ltype not in PLAYLIST_TYPES:
            if kind == "labelled":   # "listen in your player" straight at the stream
                result["links"].append({"link": link, "entries": [link]})
            continue
        if "html" in ltype:
            continue
        entries = playlist_entries(lbody)
        if entries:
            result["links"].append({"link": link, "entries": entries})
    return result


class Once:
    """Each homepage fetched once, however many stations share it (others wait for the first)."""

    def __init__(self):
        self.lock, self.items = threading.Lock(), {}

    def get(self, key, fn):
        with self.lock:
            item = self.items.get(key)
            mine = item is None
            if mine:
                item = self.items[key] = [threading.Event(), None]
        if mine:
            try:
                item[1] = fn()
            except Exception as exc:  # noqa: BLE001
                item[1] = {"why": why_of(exc)}
            finally:
                item[0].set()
        else:
            item[0].wait()
        return item[1]


# ------------------------------------------------------------------ one station

def check(st, hosts, pages):
    at = utc_now()
    base = {"id": st["id"], "country": st["country"], "name": st["name"], "stream": st["stream"]}
    seen, stream_why = with_retry(stream_check, st["stream"], hosts)
    if seen and seen.get("entries") is not None:
        entries = seen.pop("entries")
        if entries:   # the stream address is a playlist file: its first entry is the stream
            inner, inner_why = with_retry(stream_check, entries[0], hosts)
            if inner:
                inner.pop("entries", None)
                seen = {**inner, "url": inner.get("url") or entries[0], "via": st["stream"]}
            else:
                seen, stream_why = None, inner_why
    if seen and is_public(seen["headers"]):
        return {**base, "rule": "icy-pub", "seen": seen, "at": at, "status": "pass"}

    why = [f"stream:{stream_why}" if stream_why else "stream:no-icy-pub"]
    homepage = (st.get("homepage") or "").strip()
    if not homepage.lower().startswith(("http://", "https://")) or not host_of(homepage):
        why.append("homepage:none")
    elif is_directory(homepage):
        why.append("homepage:directory")
    else:
        page = pages.get(homepage.split("#")[0], lambda: offered(homepage, hosts))
        if "why" in page:
            why.append(f"homepage:{page['why']}")
        else:
            mine = keys(st["stream"]) | keys(st.get("url0")) | keys((seen or {}).get("url"))
            for link in page["links"]:
                for entry in link["entries"]:
                    if keys(entry) & mine:
                        found = {"homepage": homepage, "link": link["link"], "entry": entry}
                        if page["page"] != homepage:
                            found["page"] = page["page"]
                        if page.get("tls"):
                            found["tls"] = page["tls"]
                        return {**base, "rule": "playlist", "seen": found, "at": at, "status": "pass"}
            why.append("homepage:links-elsewhere" if page["links"] else "homepage:no-player-link")
    down = (stream_why and is_trouble(stream_why)) or is_trouble(why[-1].split(":", 1)[1])
    return {"id": st["id"], "country": st["country"], "status": "down" if down else "no", "why": " ".join(why),
            "at": at}


# ------------------------------------------------------------------ the catalogue (the same stations as the build's)

def catalogue(countries=None, limit=None):
    """[{id, country, name, stream, url0, homepage}] and the countries whose download failed."""
    hand = [s for s in server.stations()["list"] if s.get("stream")]
    codes = list(dict.fromkeys([c["code"] for c in server.countries()] +
                               sorted({s["country"] for s in hand if s.get("country")})))
    if countries:
        codes = [c for c in codes if c in countries]
    rows_by_country, failed = app_data.fetch_all(codes)
    out, ids = [], set()

    def add(st):
        if st["id"] not in ids and st["stream"].startswith(("http://", "https://")):
            ids.add(st["id"])
            out.append(st)

    for s in hand:
        if s.get("country") in codes:
            add({"id": s["id"], "country": s["country"], "name": s["name"], "stream": s["stream"],
                 "homepage": s.get("homepage") or ""})
    for code in codes:
        rows = rows_by_country.get(code) or []
        first = {r["stationuuid"]: (r.get("url") or "").strip() for r in rows}
        for st in server.rb_stations(rows, "app")[: limit or None]:
            url0 = first.get(st["uuid"])
            add({"id": st["id"], "country": st["country"] or code, "name": st["name"], "stream": st["stream"],
                 "homepage": st["homepage"], **({"url0": url0} if url0 and url0 != st["stream"] else {})})
    return out, sorted(failed)


def interleave(stations):
    """One station per stream host in turn, so no host gets a burst."""
    by_host = defaultdict(list)
    for st in stations:
        by_host[host_of(st["stream"])].append(st)
    groups = sorted(by_host.values(), key=len, reverse=True)
    out, i = [], 0
    while groups:
        groups = [g for g in groups if len(g) > i]
        out += [g[i] for g in groups]
        i += 1
    return out


# ------------------------------------------------------------------ runs: resuming, packing, the public list

def read_jsonl(path):
    opener = gzip.open if path.endswith(".gz") else open
    try:
        with opener(path, "rt", encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if line:
                    try:
                        yield json.loads(line)
                    except ValueError:
                        pass   # a line cut short by a crash
    except FileNotFoundError:
        return


def write_gz(path, records):
    """Gzipped JSON lines, the same bytes for the same records (mtime 0), so git sees no change when nothing did."""
    tmp = path + ".tmp"
    with open(tmp, "wb") as raw, gzip.GzipFile(fileobj=raw, mode="wb", mtime=0, filename="") as fh:
        for rec in records:
            fh.write((json.dumps(rec, ensure_ascii=False, separators=(",", ":")) + "\n").encode("utf-8"))
    os.replace(tmp, path)


def read_summary(folder):
    try:
        with open(os.path.join(folder, "summary.json"), encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return None


def runs(evidence, suffix):
    """The run folders for this scope, oldest first."""
    pattern = re.compile(r"^\d{4}-\d{2}-\d{2}(?:\.\d+)?" + re.escape(suffix) + "$")
    return sorted(n for n in os.listdir(evidence) if pattern.match(n) and os.path.isdir(os.path.join(evidence, n)))


def pick_run(evidence, suffix, new):
    """The unfinished run to carry on with, or a new one named after today (UTC)."""
    today = datetime.now(timezone.utc).date()
    if not new:
        for name in reversed(runs(evidence, suffix)):
            folder = os.path.join(evidence, name)
            summary = read_summary(folder)
            if summary and summary.get("finished"):
                break
            if today - datetime.strptime(name[:10], "%Y-%m-%d").date() <= timedelta(days=RESUME_DAYS):
                return name, True
            break
    name = today.isoformat() + suffix
    n = 2
    while os.path.exists(os.path.join(evidence, name)) and (new or (read_summary(os.path.join(evidence, name)) or {}).get("finished")):
        name = f"{today.isoformat()}.{n}{suffix}"   # a second full run on the same day
        n += 1
    return name, False


def load_results(folder):
    """id -> the latest result in a run: the packed files, then progress.jsonl on top."""
    results = {}
    for fn in sorted(os.listdir(folder)) if os.path.isdir(folder) else []:
        if re.fullmatch(r"[A-Z]{2}\.jsonl\.gz", fn):
            for rec in read_jsonl(os.path.join(folder, fn)):
                if not rec.get("carried"):
                    results[rec["id"]] = {**rec, "status": "pass"}
    for rec in read_jsonl(os.path.join(folder, "misses.jsonl.gz")):
        results[rec["id"]] = {k: v for k, v in rec.items() if k != "carried"}
    for rec in read_jsonl(os.path.join(folder, "progress.jsonl")):
        results[rec["id"]] = rec
    return results


def earlier_passes(evidence, name, suffix, wanted):
    """For stations down this time: their pass in the latest earlier finished run, if it's recent enough."""
    if not wanted:
        return {}, None
    for prev in reversed([n for n in runs(evidence, suffix) if n < name]):
        folder = os.path.join(evidence, prev)
        if not (read_summary(folder) or {}).get("finished"):
            continue
        cutoff = datetime.now(timezone.utc) - timedelta(days=CARRY_DAYS)
        found = {}
        for fn in os.listdir(folder):
            if fn.endswith(".jsonl.gz") and fn != "misses.jsonl.gz":
                for rec in read_jsonl(os.path.join(folder, fn)):
                    if rec["id"] in wanted:
                        when = datetime.strptime(rec["at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
                        if when >= cutoff:
                            found[rec["id"]] = rec
        return found, prev
    return {}, None


def pack(evidence, name, suffix, stations, missing, minutes, started):
    """Write the run's packed records and summary from what it has so far. -> the summary."""
    folder = os.path.join(evidence, name)
    ids = {s["id"] for s in stations}
    results = {i: r for i, r in load_results(folder).items() if i in ids}   # not ones since gone from the catalogue
    finished = not missing and ids <= set(results)
    down_ids = {i for i, r in results.items() if r["status"] == "down"}
    carried, carried_from = earlier_passes(evidence, name, suffix, down_ids if finished else set())
    passes, misses = defaultdict(list), []
    for rec in sorted(results.values(), key=lambda r: (r["country"], r["id"])):
        if rec["status"] == "pass":
            passes[rec["country"]].append({k: v for k, v in rec.items() if k != "status"})
        else:
            misses.append({**rec, **({"carried": True} if rec["id"] in carried else {})})
    for rec in carried.values():
        origin = rec.get("carried") or carried_from     # the run that saw it pass
        passes[rec["country"]].append({**{k: v for k, v in rec.items() if k != "status"}, "carried": origin})
    for fn in os.listdir(folder):
        if re.fullmatch(r"[A-Z]{2}\.jsonl\.gz", fn) and fn[:2] not in passes:
            os.remove(os.path.join(folder, fn))
    for cc, recs in passes.items():
        write_gz(os.path.join(folder, f"{cc}.jsonl.gz"), sorted(recs, key=lambda r: r["id"]))
    write_gz(os.path.join(folder, "misses.jsonl.gz"), misses)

    per = defaultdict(Counter)
    for st in stations:
        per[st["country"]]["stations"] += 1
    for cc, recs in passes.items():
        for rec in recs:
            per[cc]["pass"] += 1
            per[cc]["carried" if rec.get("carried") else rec["rule"]] += 1
    for rec in misses:
        if not rec.get("carried"):
            per[rec["country"]][rec["status"]] += 1
    trouble = Counter()
    for rec in misses:
        if rec["status"] == "down" and not rec.get("carried"):
            parts = rec["why"].split()
            hit = next((p for p in parts if is_trouble(p.split(":", 1)[-1])), parts[0])
            side, _, word = hit.partition(":")
            trouble[f"{side}:{'http-' + word[5] + 'xx' if word.startswith('http-') else word}"] += 1
    total = Counter()
    for c in per.values():
        total.update(c)
    summary = {
        "run": name, "scope": suffix.strip("-") or "all", "started": started, "updated": utc_now(),
        "finished": finished, "minutes": round(minutes, 1), "workers": WORKERS, "per_host": PER_HOST,
        "where": "github" if os.environ.get("GITHUB_ACTIONS") else "local", "user_agent": server.UA, "rules": RULES,
        "catalogue": len(stations), "checked": len(ids & set(results)),
        "pass": total["pass"], "icy-pub": total["icy-pub"], "playlist": total["playlist"],
        "carried": total["carried"], "carried_from": carried_from if carried else None,
        "no": total["no"], "down": total["down"], "down_why": dict(trouble.most_common()),
        "missing_countries": missing,
        "countries": {cc: dict(sorted(c.items())) for cc, c in sorted(per.items(), key=lambda kv: -kv[1]["pass"])},
    }
    with open(os.path.join(folder, "summary.json"), "w", encoding="utf-8", newline="\n") as fh:
        json.dump(summary, fh, ensure_ascii=False, indent=1)
        fh.write("\n")
    if finished:
        try:
            os.remove(os.path.join(folder, "progress.jsonl"))
        except FileNotFoundError:
            pass
    return summary, sorted(r["id"] for recs in passes.values() for r in recs)


def write_list(path, name, ids):
    """data/checked.json: the ids that passed, one per line (small diffs from month to month)."""
    lines = ['{', f'  "date": {json.dumps(name[:10])},', f'  "rules": {json.dumps(RULES, ensure_ascii=False)},',
             f'  "count": {len(ids)},', '  "stations": [']
    lines.append(",\n".join("    " + json.dumps(i) for i in ids))
    lines += ['  ]', '}']
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(lines) + "\n")
    os.replace(tmp, path)


# ------------------------------------------------------------------ running it

def run_checks(todo, folder, workers, stop_at):
    hosts, pages = Hosts(), Once()
    feed, lock, stop = iter(todo), threading.Lock(), threading.Event()
    counts = Counter()
    out = open(os.path.join(folder, "progress.jsonl"), "a", encoding="utf-8", newline="\n")

    def worker():
        while not stop.is_set():
            with lock:
                st = next(feed, None)
            if st is None:
                return
            try:
                rec = check(st, hosts, pages)
            except Exception as exc:  # noqa: BLE001  (a bug in one station mustn't stop the run)
                log(f"error on {st['id']}: {type(exc).__name__}: {exc}")
                rec = {"id": st["id"], "country": st["country"], "status": "down", "why": "stream:error",
                       "at": utc_now()}
            with lock:
                out.write(json.dumps(rec, ensure_ascii=False, separators=(",", ":")) + "\n")
                out.flush()
                counts[rec["status"]] += 1
                counts[rec.get("rule", "")] += 1

    threads = [threading.Thread(target=worker, daemon=True) for _ in range(workers)]
    for t in threads:
        t.start()
    began, last = time.monotonic(), 0
    try:
        while any(t.is_alive() for t in threads):
            time.sleep(1)
            if stop_at and time.monotonic() >= stop_at and not stop.is_set():
                log("time limit: finishing the stations under way, then packing")
                stop.set()
            if time.monotonic() - last >= 60:
                last = time.monotonic()
                done = sum(counts[s] for s in ("pass", "no", "down"))
                rate = done / max(1, last - began)
                eta = (len(todo) - done) / rate / 60 if rate else 0
                log(f"{done:,}/{len(todo):,} · pass {counts['pass']:,} (icy-pub {counts['icy-pub']:,}, playlist "
                    f"{counts['playlist']:,}) · no {counts['no']:,} · down {counts['down']:,} · {rate:.1f}/s · "
                    f"~{eta:.0f} min left")
    except KeyboardInterrupt:
        log("stopping: finishing the stations under way, then packing (Ctrl+C again to quit at once)")
        stop.set()
        for t in threads:
            t.join(STREAM_TIME * 2 + PAGE_TIME + LINKS_MAX * FILE_TIME)
    out.close()


def main():
    parser = argparse.ArgumentParser(description="Check which stations offer their stream to any player.")
    parser.add_argument("--evidence", required=True, help="the folder for the records (keep it outside this repo)")
    parser.add_argument("--list", default=LIST_FILE, help="where the ids that passed go (default: data/checked.json)")
    parser.add_argument("--countries", help="only these countries, e.g. LU,IS (a try: no list is written)")
    parser.add_argument("--limit", type=int, help="only the first N stations of each country (a try)")
    parser.add_argument("--workers", type=int, default=WORKERS, help=f"connections at once (at most {WORKERS})")
    parser.add_argument("--time-limit", type=float, help="stop after this many minutes (the next run carries on)")
    parser.add_argument("--new", action="store_true", help="start a new run, even if the last one didn't finish")
    parser.add_argument("--recheck-down", action="store_true", help="check the 'down' stations of this run again")
    args = parser.parse_args()

    evidence = os.path.abspath(args.evidence)
    os.makedirs(evidence, exist_ok=True)
    countries = sorted({c.strip().upper() for c in (args.countries or "").split(",") if c.strip()})
    suffix = ("-" + "-".join(countries) if countries else "") + (f"-first{args.limit}" if args.limit else "")
    name, resuming = pick_run(evidence, suffix, args.new)
    folder = os.path.join(evidence, name)
    os.makedirs(folder, exist_ok=True)
    started = (read_summary(folder) or {}).get("started") or utc_now()
    minutes_before = (read_summary(folder) or {}).get("minutes") or 0
    began = time.monotonic()

    log(f"{'Carrying on with' if resuming else 'Starting'} run {name} in {evidence}; downloading the catalogue")
    stations, missing = catalogue(countries or None, args.limit)
    if len(missing) > 10:
        sys.exit(f"Radio Browser failed for {len(missing)} countries: try again later")
    done = load_results(folder)
    todo = [s for s in stations if s["id"] not in done or (args.recheck_down and done[s["id"]]["status"] == "down")]
    log(f"{len(stations):,} stations, {len(stations) - len(todo):,} already checked, {len(todo):,} to go"
        f"{f' (no download for {missing})' if missing else ''}")
    stop_at = began + args.time_limit * 60 if args.time_limit else None
    try:
        run_checks(interleave(todo), folder, max(1, min(args.workers, WORKERS)), stop_at)
    finally:
        summary, ids = pack(evidence, name, suffix, stations, missing,
                            minutes_before + (time.monotonic() - began) / 60, started)
    log(f"Run {name}: {summary['checked']:,} of {summary['catalogue']:,} checked in {summary['minutes']:.0f} min · "
        f"pass {summary['pass']:,} (icy-pub {summary['icy-pub']:,}, playlist {summary['playlist']:,}"
        f"{', carried ' + format(summary['carried'], ',') if summary['carried'] else ''}) · no {summary['no']:,} · "
        f"down {summary['down']:,}")
    if not summary["finished"]:
        log("Not finished: run the same command again to carry on.")
    elif suffix:
        log("A try (--countries/--limit): data/checked.json is left as it is.")
    else:
        write_list(os.path.abspath(args.list), name, ids)
        log(f"Wrote {len(ids):,} ids to {args.list}")


if __name__ == "__main__":
    main()
