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
FILE_LIMIT = 20000   # files Cloudflare Pages takes in one deploy (free plan): past it the deploy fails, the site stops updating
FILE_STOP = 19000    # so the build stops here first, loudly (tools/seo.py keeps the pages under its FILE_BUDGET)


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
STATIC_IMPORT_RE = re.compile(r"""(?:\bfrom\s*|\bimport\s+)(['"])(\.{1,2}/[^'"\n]+?\.js)\1""")
# a page's own scripts and styles: src="js/…", href="css/…" (relative: the pages use <base href="/"> or sit at /)
PAGE_ASSET_RE = re.compile(r"""((?:src|href)=")((?:js|css)/[^"?#]+\.(?:js|css))(")""")
ENTRY = "js/pixel/main.js"
VERSIONS_PATH = ("data", "assets.json")   # the versions live lately, read back from the live site by the next build
KEEP_DAYS = 30           # how long a version's addresses keep answering after it was last live
KEEP_MAX = 40            # and how many at most (Cloudflare Pages takes 100 _redirects rules with a * in them)
CACHE_HEADERS = ("# scripts and styles: each version in a folder of its own, so an address's file never changes "
                 "(tools/build_static.py, version_assets)\n"
                 "/v/*\n  Cache-Control: public, max-age=31536000, immutable\n"
                 "# their addresses before that (/js/…?v=…): today's files, through _redirects, so asked for again each time\n"
                 "/js/*\n  Cache-Control: no-cache\n"
                 "/css/*\n  Cache-Control: no-cache\n")
# Part of the version too: change it to move every script and style to a new folder without changing any of them.
VERSION_SALT = "2026-12-10"
# A page whose script or stylesheet didn't arrive loads once more, a few seconds later: right as a deploy spreads, a
# request for the new folder can still reach a server with the old files, which answers 404 (never kept anywhere).
# Once per version and tab, and not offline, so it can't loop.
RETRY = ("<script>function dalgaRetry(){try{var k='dalga:retry',v='%s';if(navigator.onLine&&sessionStorage.getItem(k)!==v)"
         "{sessionStorage.setItem(k,v);setTimeout(function(){location.reload()},3000)}}catch(e){}}</script>\n  ")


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


def live_versions(site_url):
    """[[version, last live (unix time), content hash], …] as the live site lists them, the live one first; [] without
    a site. The version is the folder's name: its content hash, unless that name was taken before."""
    if not site_url:
        return []
    import seo
    raw = seo.fetch_live(f"{site_url.rstrip('/')}/{'/'.join(VERSIONS_PATH)}")   # fails the build if the site can't be read
    if raw is None:
        return []
    return [[v, int(t), h] for v, t, h in json.loads(raw)["versions"] if re.fullmatch(r"[0-9a-f]{10}", v)]


def version_assets(out, site_url=None):
    """Long caching for scripts and styles, safely. js/ and css/ move to v/<version>/, the version a hash of their
    content, and the pages point there; the modules' imports of each other are relative, so they stay inside the same
    folder. A changed file has a new address, and an address only ever answers with its own file: while a deploy
    spreads, a request for the new folder that reaches the old files gets a 404, not an old file a browser would keep
    (with ?v=<hash> it did, twice: 2026-11-30 pixel.css, 2026-12-10 i18n.js). The pages load once more then (RETRY).
    A version never comes back under its old name: going back to earlier files gets a fresh one, since earlier
    deployments send that name to their own files.
    Pages left open from an earlier version still load modules later (a language, a country's scene): the last
    KEEP_DAYS of versions (data/assets.json) and the old /js/ and /css/ addresses answer with today's files through
    _redirects, as they did before. Every page that runs the app also lists the app's modules as modulepreload, so
    the browser fetches them all at once instead of discovering them three imports deep. server.py serves public/ as
    it is: none of this applies there. The cache rules and VERSION_SALT are part of the version too."""
    digest = hashlib.sha256((CACHE_HEADERS + VERSION_SALT).encode())
    for path in asset_files(out):
        digest.update(os.path.relpath(path, out).replace(os.sep, "/").encode())
        with open(path, "rb") as fh:
            digest.update(fh.read())
    content = digest.hexdigest()[:10]
    now = int(time.time())
    history = live_versions(site_url)
    if history:
        history[0][1] = now   # live until now
    if history and history[0][2] == content:
        v = history[0][0]     # the same files as the live ones: the same folder
    elif any(old == content for old, _, _ in history):
        v = hashlib.sha256(f"{content} {now}".encode()).hexdigest()[:10]   # back to earlier files: a fresh name
    else:
        v = content
    prefix = f"v/{v}/"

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

    # Cloudflare Pages copies these links into a Link header (and early hints) of each page, where an address is
    # read from the page's own path, not from <base href="/">: under /radio/x/y/ "v/…/js/app.js" would point at
    # /radio/x/y/v/…/js/app.js. So pages that use <base href="/"> (the search pages, served from the domain's root)
    # get addresses from the root; the others keep them relative (a copy may live in a subfolder elsewhere).
    # The header also makes the browser start these before it has read the page's own stylesheet links, and the
    # page can't show until those are in: so the two stylesheets go first in the list, as preloads.
    styles = [f"css/{name}" for name in ("style.css", "pixel.css") if os.path.isfile(os.path.join(out, "css", name))]
    preload = {root: "".join(f'\n  <link rel="preload" href="{root}{prefix}{rel}" as="style">' for rel in styles)
               + "".join(f'\n  <link rel="modulepreload" href="{root}{prefix}{rel}">' for rel in order) for root in ("", "/")}
    retry = RETRY % v
    pages = 0
    for root, _, files in os.walk(out):
        for name in files:
            if not name.endswith(".html"):
                continue
            path = os.path.join(root, name)
            with open(path, encoding="utf-8") as fh:
                page = fh.read()
            new = PAGE_ASSET_RE.sub(lambda m: m.group(1) + prefix + m.group(2) + m.group(3) + ' onerror="dalgaRetry()"', page)
            if new == page:
                continue
            first = new.rfind("<", 0, new.find(' onerror="dalgaRetry()"'))
            new = new[:first] + retry + new[first:]
            if f'src="{prefix}{ENTRY}"' in new:
                links = preload["/" if '<base href="/">' in new else ""]
                new, found = re.subn(rf'(<link rel="stylesheet" href="{re.escape(prefix)}css/pixel\.css"[^>]*>)',
                                     lambda m: m.group(1) + links, new, count=1)
                assert found, f"{path}: no pixel.css link to put the module list after"
            with open(path, "w", encoding="utf-8", newline="") as fh:
                fh.write(new)
            pages += 1

    os.makedirs(os.path.join(out, prefix))
    for folder in ASSET_DIRS:
        if os.path.isdir(os.path.join(out, folder)):
            shutil.move(os.path.join(out, folder), os.path.join(out, prefix, folder))
    earlier = [e for e in history if e[0] != v and now - e[1] < KEEP_DAYS * 86400][:KEEP_MAX]
    with open(os.path.join(out, *VERSIONS_PATH), "w", encoding="utf-8", newline="\n") as fh:
        json.dump({"versions": [[v, now, content]] + earlier}, fh, separators=(",", ":"))
    with open(os.path.join(out, "_redirects"), "a", encoding="utf-8", newline="\n") as fh:
        fh.write("# scripts and styles at earlier addresses: today's files (tools/build_static.py, version_assets)\n"
                 f"/js/* /{prefix}js/:splat 200\n/css/* /{prefix}css/:splat 200\n")
        fh.writelines(f"/v/{old}/* /{prefix}:splat 200\n" for old, _, _ in earlier)
    with open(os.path.join(out, "_headers"), "a", encoding="utf-8", newline="\n") as fh:
        fh.write(CACHE_HEADERS)
    print(f"Assets: version {v} in /{prefix}, {len(order)} modules preloaded, {pages} pages pointed at them, "
          f"{len(earlier)} earlier versions sent to it.")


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
    version_assets(out, args.site_url)   # last: it points every page (the search pages too) at the versioned files
    files = sum(len(names) for _, _, names in os.walk(out))
    print(f"Files: {files:,} of the {FILE_LIMIT:,} a Cloudflare Pages deploy takes.")
    if files > FILE_STOP:
        sys.exit(f"Too many files: {files:,}, over {FILE_STOP:,}. Cloudflare Pages fails a deploy past {FILE_LIMIT:,}: "
                 "lower FILE_BUDGET or the pages a country in tools/seo.py.")


if __name__ == "__main__":
    main()
