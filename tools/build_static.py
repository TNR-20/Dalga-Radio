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
import hashlib
import json
import os
import re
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
    # public/app/ holds the iOS app's own pages (its scene, the brain, the test panel, the sprite exporter): the app
    # bundles them, the website doesn't serve them. (The app's station data, /app/v1/, is written by tools/seo.py.)
    shutil.copytree(server.PUBLIC, out, ignore=lambda folder, names: ["app"] if os.path.samefile(folder, server.PUBLIC) else [])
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


# ------------------------------------------------------------------ country names for browsers that lack them

def write_regions(out):
    """js/regions/<lang>.js: Dalga's own country names (data/country_names.json) in every language but English, for a
    browser whose names leave one out and answer in English instead (Chrome has none in Azerbaijani). js/i18n.js
    loads one only then, so the others never leave the server. Written here, not kept in public/, so they can't drift
    from the names file; app/brain.js doesn't use them (find.js takes its names from whoever asks)."""
    with open(os.path.join(ROOT, "data", "country_names.json"), encoding="utf-8") as fh:
        data = json.load(fh)
    folder = os.path.join(out, "js", "regions")
    os.makedirs(folder, exist_ok=True)
    langs = [lang for lang in data["langs"] if lang != "en"]
    for i, lang in enumerate(data["langs"]):
        if lang == "en":
            continue
        table = {code: row[i] for code, row in sorted(data["names"].items()) if row[i]}
        with open(os.path.join(folder, f"{lang}.js"), "w", encoding="utf-8", newline="\n") as fh:
            fh.write("// Country names for browsers that have none in this language (js/i18n.js, regionName). Written by "
                     "tools/build_static.py from data/country_names.json: change them there.\n"
                     f"export default {json.dumps(table, ensure_ascii=False, separators=(',', ':'))};\n")
    print(f"Country names: js/regions/ in {len(langs)} languages, for browsers that lack them.")


# ------------------------------------------------------------------ versioned scripts and styles

ASSET_DIRS = ("js", "css")
# a module's relative imports: `from './x.js'`, `import './x.js'`, `import(`./lang/${code}.js`)`
IMPORT_RE = re.compile(r"""(\bfrom\s*|\bimport\s*\(?\s*)(['"`])(\.{1,2}/[^'"`\n]+?\.js)\2""")
STATIC_IMPORT_RE = re.compile(r"""(?:\bfrom\s*|\bimport\s+)(['"])(\.{1,2}/[^'"\n]+?\.js)\1""")
# a page's own scripts and styles: src="js/…", href="css/…" (relative: the pages use <base href="/"> or sit at /)
PAGE_ASSET_RE = re.compile(r"""((?:src|href)=")((?:js|css)/[^"?#]+\.(?:js|css))(")""")
ENTRY = "js/pixel/main.js"
# Scripts and styles: their addresses change with their content (?v=, tools/build_static.py). Browsers keep them a
# day and Cloudflare's cache ten minutes, not a year: right as a deploy spreads, a request for a new address can still
# reach the old files (2026-11-30 the old pixel.css got cached for a year under the new version), and a short life
# lets such a slip heal by itself. Repeat visits within the day still load them from the browser.
CACHE_HEADERS = ("# scripts and styles: their addresses change with their content (?v=, tools/build_static.py)\n"
                 "/js/*\n  Cache-Control: public, max-age=86400\n  Cloudflare-CDN-Cache-Control: max-age=600\n"
                 "/css/*\n  Cache-Control: public, max-age=86400\n  Cloudflare-CDN-Cache-Control: max-age=600\n")
# Part of the version too: change it to give every script and style a fresh address without changing any of them.
# That repairs browsers that kept a mixed set for the day: while a deploy spreads, Cloudflare can still answer a new
# address with an old file (it serves by path and ignores ?v=), and where a module's exports changed the page breaks
# ("does not provide an export named …", 2026-12-10, i18n.js and regionName). A deploy that only moves the addresses
# is safe from the same slip, since its old and new files fit together.
VERSION_SALT = "2026-12-10"


def asset_files(out):
    for folder in ASSET_DIRS:
        for root, dirs, files in os.walk(os.path.join(out, folder)):
            dirs.sort()
            for name in sorted(files):
                if name.endswith((".js", ".css")):
                    yield os.path.join(root, name)


def static_imports(out, rel):
    """The modules `rel` (a path like js/app.js) imports by name, not the ones it loads later with import()."""
    with open(os.path.join(out, rel), encoding="utf-8") as fh:
        code = fh.read()
    base = os.path.dirname(rel)
    return [os.path.normpath(os.path.join(base, spec)).replace(os.sep, "/") for _, spec in STATIC_IMPORT_RE.findall(code)]


def version_assets(out):
    """Long caching for scripts and styles, safely: every address of a script or style gets ?v=<content hash>, so a
    changed file has a new address and a browser never keeps an old one. That covers the modules' imports of each
    other (static and import()), the pages' <script>/<link> tags, and _headers lets browsers keep them a day
    (CACHE_HEADERS says why not longer). The pages themselves stay max-age=0, so they always point at the current
    files. Every page that runs the app also lists the app's modules as modulepreload, so the browser fetches them
    all at once instead of discovering them three imports deep. server.py serves public/ as it is: none of this
    applies there. The cache rules and VERSION_SALT are part of the version too, so changing them gives every file a
    fresh address."""
    digest = hashlib.sha256((CACHE_HEADERS + VERSION_SALT).encode())
    for path in asset_files(out):
        digest.update(os.path.relpath(path, out).replace(os.sep, "/").encode())
        with open(path, "rb") as fh:
            digest.update(fh.read())
    v = digest.hexdigest()[:10]
    tag = f"?v={v}"

    # the modules the app needs before it starts, in the order they're found
    order, seen = [], set()
    queue = [ENTRY]
    while queue:
        rel = queue.pop(0)
        if rel in seen or not os.path.isfile(os.path.join(out, rel)):
            continue
        seen.add(rel)
        order.append(rel)
        queue += static_imports(out, rel)

    for path in asset_files(out):
        if not path.endswith(".js"):
            continue
        with open(path, encoding="utf-8") as fh:
            code = fh.read()
        new = IMPORT_RE.sub(lambda m: f"{m.group(1)}{m.group(2)}{m.group(3)}{tag}{m.group(2)}", code)
        if new != code:
            with open(path, "w", encoding="utf-8", newline="") as fh:
                fh.write(new)

    # Cloudflare Pages copies these links into a Link header (and early hints) of each page, where an address is
    # read from the page's own path, not from <base href="/">: under /radio/x/y/ "js/app.js" would point at
    # /radio/x/y/js/app.js. So pages that use <base href="/"> (the search pages, served from the domain's root)
    # get addresses from the root; the others keep them relative (a copy may live in a subfolder elsewhere).
    # The header also makes the browser start these before it has read the page's own stylesheet links, and the
    # page can't show until those are in: so the two stylesheets go first in the list, as preloads.
    styles = [f"css/{name}" for name in ("style.css", "pixel.css") if os.path.isfile(os.path.join(out, "css", name))]
    preload = {root: "".join(f'\n  <link rel="preload" href="{root}{rel}{tag}" as="style">' for rel in styles)
               + "".join(f'\n  <link rel="modulepreload" href="{root}{rel}{tag}">' for rel in order) for root in ("", "/")}
    pages = 0
    for root, _, files in os.walk(out):
        for name in files:
            if not name.endswith(".html"):
                continue
            path = os.path.join(root, name)
            with open(path, encoding="utf-8") as fh:
                page = fh.read()
            new = PAGE_ASSET_RE.sub(lambda m: m.group(1) + m.group(2) + tag + m.group(3), page)
            if f'src="{ENTRY}{tag}"' in new:
                links = preload["/" if '<base href="/">' in new else ""]
                new, found = re.subn(r'(<link rel="stylesheet" href="css/pixel\.css[^"]*">)', lambda m: m.group(1) + links, new, count=1)
                assert found, f"{path}: no pixel.css link to put the module list after"
            if new != page:
                with open(path, "w", encoding="utf-8", newline="") as fh:
                    fh.write(new)
                pages += 1
    with open(os.path.join(out, "_headers"), "a", encoding="utf-8", newline="\n") as fh:
        fh.write(CACHE_HEADERS)
    print(f"Assets: version {v}, {len(order)} modules preloaded, {pages} pages pointed at them.")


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
    write_regions(out)
    version_assets(out)   # last: it points every page (the search pages too) at the versioned files


if __name__ == "__main__":
    main()
