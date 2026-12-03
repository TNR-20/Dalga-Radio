"""
The iOS app's station data, written into the built site at /app/v1/ (tools/seo.py calls write() next to its own
directory lists, so it runs in every Cloudflare build). The app downloads it into its own database, searches it
offline, and refreshes it in the background.

    /app/v1/config.json          { version, updated, level, countries, stations, checked, checkedOn }
    /app/v1/countries.json       { updated, countries: [{ code, name, stations, picks, checked }] }  most stations first
    /app/v1/stations/<CC>.json   { updated, country, stations: [station, …] }  hand-picked first, then most listened
    /app/v1/removals.json        { updated, stations: [{ id, reason, since }] }  taken out of the app's list

A station looks like the website's own (data/stations.json, or a directory station as server.rb_stations makes it),
plus three fields: `genre` (icons.js genreOf), `shelf` (shelves.js categoryOf: the record-shop shelf it goes on) and
`checked` (it passed the station check: its id is in data/checked.json, which tools/station_check.py writes; the date
of that check is `checkedOn` in config.json). Hand-picked ones have `pick`.

`level` in config.json is "all" (every station) or "checked" (only the checked ones). It only ever narrows, and lives
here rather than in the app, so a narrower catalogue never needs an app update.

The shelf rules stay in one place: TAG_RULES and LABELS are read from public/js/icons.js and CATS from
public/js/shelves.js, and genre_of() below follows genreOf() line by line, so the website, the app's brain and this
data put a station on the same shelf. Unlike the website's directory lists (https only, the first 200), this is
every working station: the app can play plain http streams.
"""

import gzip
import json
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import server  # noqa: E402

APP_DIR = ("app", "v1")
VERSION = 1
LEVEL = "all"            # "all" or "checked": which stations the app lists (it only ever narrows)
PER_COUNTRY = 100000     # every working station of a country (the biggest, the USA, has about 12,000)
CHECKED_FILE = os.path.join(ROOT, "data", "checked.json")   # the ids that passed the station check
ICONS_JS = os.path.join(server.PUBLIC, "js", "icons.js")
SHELVES_JS = os.path.join(server.PUBLIC, "js", "shelves.js")


# ------------------------------------------------------------------ the shelf rules, read from the website's own code

def _read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def load_rules():
    """(TAG_RULES as [(genre, compiled regex)], the LABELS keys, {genre: shelf id}) from icons.js and shelves.js."""
    icons = _read(ICONS_JS)
    block = icons[icons.index("const TAG_RULES = ["):]
    block = block[:block.index("\n];")]
    rules = []
    for line in block.split("\n")[1:]:
        m = re.match(r"""^\s*\['([^']+)',\s*/(.+)/\],?\s*(?://.*)?$""", line)
        if not m:
            if line.strip():
                raise ValueError(f"icons.js TAG_RULES: can't read {line.strip()[:60]!r}")
            continue
        # JavaScript's \b only knows ASCII letters (icons.js says so): re.ASCII gives Python the same
        rules.append((m.group(1), re.compile(m.group(2), re.ASCII)))
    labels_block = icons[icons.index("export const LABELS = {"):]
    labels_block = labels_block[:labels_block.index("\n};")]
    labels = set(re.findall(r"""^\s+'?([\w-]+)'?:\s*\{""", labels_block, re.M))
    shelves = _read(SHELVES_JS)
    cats = re.findall(r"""\{\s*id:\s*'([\w-]+)',\s*genres:\s*\[([^\]]*)\]""", shelves)
    shelf_of = {g: cid for cid, genres in cats for g in re.findall(r"'([\w-]+)'", genres)}
    if len(rules) < 15 or len(labels) < 15 or len(cats) < 10:
        raise ValueError(f"the shelf rules look wrong: {len(rules)} rules, {len(labels)} labels, {len(cats)} shelves")
    return rules, labels, shelf_of


class Shelves:
    """genreOf() and categoryOf() from icons.js and shelves.js, in Python."""

    def __init__(self):
        self.rules, self.labels, self.shelf_of = load_rules()

    def tag_genre(self, tag):
        s = str(tag).lower()
        for genre, rx in self.rules:
            if rx.search(s):
                return genre
        return None

    def genre_of(self, st):
        own = next((g for g in st.get("genres") or [] if g in self.labels and g != "other"), None)
        if own and not str(st.get("id") or "").startswith("rb-"):
            result = own                                  # curated: genres are already ours
        else:
            tags = st.get("tags") or st.get("genres") or []
            score = {}
            for i, tag in enumerate(tags):
                g = self.tag_genre(tag)
                if g:
                    score[g] = score.get(g, 0) + (1.5 if g == "faith" else 1) + (len(tags) - i) / (len(tags) * 10)
            result = sorted(score.items(), key=lambda kv: -kv[1])[0][0] if score else self.tag_genre(st.get("name") or "")
        if result == "folk" and st.get("country") and st["country"] != "TR":
            result = "roots"
        return result

    def shelf_of_station(self, st, genre):
        return self.shelf_of.get(genre, "other")


# ------------------------------------------------------------------ the directory

def rb_all(code, timeout=60):
    """Every working station of one country, most listened first (compressed: a big country is several MB)."""
    query = urlencode({"countrycode": code, "hidebroken": "true", "order": "clickcount", "reverse": "true",
                       "limit": PER_COUNTRY})
    last = None
    for host in server.rb_servers():
        try:
            req = Request(f"https://{host}/json/stations/search?{query}",
                          headers={"User-Agent": server.UA, "Accept": "application/json", "Accept-Encoding": "gzip"})
            with urlopen(req, timeout=timeout) as resp:
                body = resp.read()
                if resp.headers.get("Content-Encoding") == "gzip":
                    body = gzip.decompress(body)
            return json.loads(body.decode("utf-8"))
        except Exception as exc:  # the next server
            last = exc
    raise last or RuntimeError("radio-browser unavailable")


def fetch_all(codes, workers=6):
    def one(code):
        for attempt in range(3):
            try:
                return code, rb_all(code), None
            except Exception as exc:  # try again, then report
                err = exc
                time.sleep(2 * (attempt + 1))
        return code, None, err

    out, failed = {}, {}
    with ThreadPoolExecutor(workers) as pool:
        for code, rows, err in pool.map(one, codes):
            if rows is None:
                failed[code] = err
            else:
                out[code] = rows
    return out, failed


# ------------------------------------------------------------------ writing it

def load_checked(path=CHECKED_FILE):
    """(the set of station ids that passed the station check, the date of that check), or (empty, None)."""
    try:
        with open(path, encoding="utf-8") as fh:
            data = json.load(fh)
        return set(data["stations"]), data.get("date")
    except FileNotFoundError:
        return set(), None


def record(st, shelves, pick=False, checked=frozenset()):
    genre = shelves.genre_of(st)
    rec = {k: v for k, v in st.items() if k not in ("uuid", "region") or pick}
    rec.update(genre=genre, shelf=shelves.shelf_of_station(st, genre), checked=st.get("id") in checked)
    if pick:
        rec["pick"] = True
    return rec


def write(out, handpicked, countries, codes, fallback_rows=None):
    """Write /app/v1/ into the built site at `out`. `countries` is server.countries(), `codes` the countries to cover
    (all of them on Cloudflare; the biggest few with --seo-limit), `fallback_rows` the website's own first 200 of each
    country, used for a country the full download fails for. Too many failures: no app data this time (the app keeps
    what it has), but the website build goes on."""
    started = time.time()
    shelves = Shelves()
    checked, checked_on = load_checked()
    names = {c["code"]: c["name"] for c in countries}   # Radio Browser's ("The Russian Federation"), unless…
    try:   # …the site's own English names have it (the app shows names in its own language anyway)
        with open(os.path.join(ROOT, "data", "country_names.json"), encoding="utf-8") as fh:
            names.update({code: pair[0] for code, pair in json.load(fh)["names"].items()})
    except (OSError, ValueError, KeyError):
        pass
    rows_by_country, failed = fetch_all(codes)
    if len(failed) > max(3, len(codes) // 10):
        print(f"  app: no /app/v1/ this time: Radio Browser failed for {len(failed)} of {len(codes)} countries")
        return
    folder = os.path.join(out, *APP_DIR)
    os.makedirs(os.path.join(folder, "stations"), exist_ok=True)
    now = int(time.time())

    def save(name, data):
        with open(os.path.join(folder, name + ".json"), "w", encoding="utf-8", newline="\n") as fh:
            json.dump({"updated": now, **data}, fh, ensure_ascii=False, separators=(",", ":"))

    picks_by_country = {}
    for st in handpicked:
        picks_by_country.setdefault(st.get("country") or "", []).append(st)
    summary, total, partial = [], 0, []
    for code in codes:
        rows = rows_by_country.get(code)
        if rows is None:
            rows = (fallback_rows or {}).get(code) or []
            partial.append(code)
        picks = [record(st, shelves, pick=True, checked=checked) for st in picks_by_country.get(code, [])]
        listed = [record(st, shelves, checked=checked) for st in server.rb_stations(rows, "app")]
        stations = picks + listed
        if not stations:
            continue
        save(f"stations/{code}", {"country": code, "stations": stations})
        summary.append({"code": code, "name": names.get(code, code), "stations": len(stations), "picks": len(picks),
                        "checked": sum(1 for s in stations if s["checked"])})
        total += len(stations)
    summary.sort(key=lambda c: -c["stations"])
    save("countries", {"countries": summary})
    save("removals", {"stations": []})
    config = {"version": VERSION, "level": LEVEL, "countries": len(summary), "stations": total,
              "checked": sum(c["checked"] for c in summary), "checkedOn": checked_on}
    if partial:
        config["partial"] = partial   # these countries only have the website's first 200 this time
    save("config", config)
    print(f"App data: {total:,} stations ({config['checked']:,} checked) in {len(summary)} countries in "
          f"{'/'.join(APP_DIR)}/{f' ({len(partial)} only partly: {partial[:5]})' if partial else ''}, "
          f"{time.time() - started:.0f} s")
