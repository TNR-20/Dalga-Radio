#!/usr/bin/env python3
"""
Build Dalga as a static site, for GitHub Pages or any host that only serves files.

    python tools/build_static.py            -> ./site
    python tools/build_static.py <folder>   -> that folder
    add --site-url https://dalgaradio.com    -> plus the pages for search engines (tools/seo.py);
                                                on Cloudflare Pages this is automatic

The site gets the front end (public/), the hand-picked stations, and the program
guides of stations whose feeds browsers can't read directly (TRT, NTV, BBC, WNYC)
as data/guides/<station>.json. Everything else (the station directory, live guides
and song titles from ABC, Radio France, dublab, NTS, KEXP, SomaFM) the page fetches
itself; see public/js/backend.js. If the Dalga relay is set up (relay/worker.js and
public/js/config.js), the page reads those four guides live from it and these files
are only a fallback.

Guides look a few days ahead at most, so run this again to refresh them. The GitHub
Action in .github/workflows/pages.yml can do that every 3 hours (its triggers are off
here: dalgaradio.com is on Cloudflare Pages).
"""

import argparse
import json
import os
import shutil
import sys
import time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import server  # noqa: E402  (reuses its schedule adapters)

# Must match FILE_KINDS in public/js/backend.js.
FILE_KINDS = {"trt", "ntv", "bbc", "wnyc"}   # NTS and KEXP allow browsers: the page reads those live
MARKER = ".dalga-build"


def prepare(out):
    """Empty the output folder, but only if it is one this script made."""
    if os.path.exists(out):
        if not os.path.isfile(os.path.join(out, MARKER)) and os.listdir(out):
            sys.exit(f"{out} exists and wasn't made by this script; pick another folder.")
        shutil.rmtree(out)
    shutil.copytree(server.PUBLIC, out)
    marker = '<meta name="dalga-static" content="1">'   # tells backend.js there is no server
    path = os.path.join(out, "index.html")
    with open(path, encoding="utf-8") as fh:
        page = fh.read()
    page = page.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  ' + marker, 1)
    assert marker in page, "index.html has no <meta charset> to put the static marker after"
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(page)
    with open(os.path.join(out, "_redirects"), "w", encoding="utf-8") as fh:   # Cloudflare Pages / Netlify
        # the pixel page used to live at /pixel, and the classic look (removed 2026-11-30) at /classic
        fh.write("/pixel.html / 301\n/pixel / 301\n/classic.html / 301\n/classic / 301\n")
    os.makedirs(os.path.join(out, "data", "guides"))
    shutil.copy(server.STATIONS_FILE, os.path.join(out, "data", "stations.json"))
    open(os.path.join(out, ".nojekyll"), "w").close()   # serve files as they are, no Jekyll
    open(os.path.join(out, MARKER), "w").close()


def fetch_guide(station):
    try:
        cutoff = time.time() - 36 * 3600
        items = [p for p in server.schedule_for(station) if p["end"] > cutoff]
        return station, items, None
    except Exception as exc:  # one broken feed shouldn't stop the build
        return station, None, exc


def default_site_url():
    """dalgaradio.com's builds run on Cloudflare Pages (CF_PAGES=1); local and export builds stay relative."""
    if os.environ.get("DALGA_SITE_URL"):
        return os.environ["DALGA_SITE_URL"]
    return "https://dalgaradio.com" if os.environ.get("CF_PAGES") == "1" else None


def main():
    parser = argparse.ArgumentParser(description="Build Dalga as a static site.")
    parser.add_argument("out", nargs="?", default=os.path.join(ROOT, "site"), help="output folder (default: ./site)")
    parser.add_argument("--home", choices=("classic", "pixel"), default="pixel",
                        help="no longer used: there is only the pixel page now (still accepted so older build "
                             "commands, like the one set on Cloudflare, keep working)")
    parser.add_argument("--site-url", default=default_site_url(),
                        help="the site's public address, e.g. https://dalgaradio.com: adds the pages for search engines "
                             "(tools/seo.py). Default: $DALGA_SITE_URL, or https://dalgaradio.com "
                             "on Cloudflare Pages, else none")
    parser.add_argument("--seo-limit", type=int, default=None, help="only the N biggest countries (quick local tries)")
    args = parser.parse_args()
    out = os.path.abspath(args.out)
    prepare(out)
    stations = server.stations()["list"]
    targets = [s for s in stations if (s.get("schedule") or "").split(":")[0] in FILE_KINDS]
    written, failed = 0, []
    with ThreadPoolExecutor(8) as pool:
        for station, items, error in pool.map(fetch_guide, targets):
            if error is not None or not items:
                failed.append(f"{station['id']} ({error!r}"[:90] + ")" if error else f"{station['id']} (empty)")
                continue
            path = os.path.join(out, "data", "guides", station["id"] + ".json")
            with open(path, "w", encoding="utf-8") as fh:
                json.dump({"station": station["id"], "updated": int(time.time()), "items": items},
                          fh, ensure_ascii=False, separators=(",", ":"))
            written += 1
    print(f"Built {out}: {len(stations)} stations, {written}/{len(targets)} program guides.")
    for line in failed:
        print("  no guide:", line)
    if args.site_url:
        import seo
        seo.write(out, args.site_url, stations, limit=args.seo_limit)


if __name__ == "__main__":
    main()
