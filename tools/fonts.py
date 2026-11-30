#!/usr/bin/env python3
"""
Copy the site's Google Fonts to dalgaradio.com itself, so visitors' browsers don't contact Google for them.

    python tools/fonts.py

Asks Google Fonts for exactly what the page used to load from it (same families, weights and character
subsets), downloads each font file into public/fonts/ and writes the matching @font-face rules:

    public/css/fonts.css      Jersey 10, Pixelify Sans and Rubik: linked from every page's <head>
    public/css/fonts-ja.css   DotGothic16, the Japanese pixel face: js/i18n.js adds it only to Japanese pages
                              (its 120 character slices would make the first list 30 times longer)

Browsers download a file only when the page shows characters from its subset (unicode-range), as before.
File names carry a hash of their content, so _headers lets browsers keep /fonts/* for a year. The fonts are
under the SIL Open Font License; its text goes alongside them (public/fonts/OFL-*.txt). Run this again only
to change the fonts; it replaces what is in public/fonts/.
"""

import hashlib
import os
import re
import shutil
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "public", "fonts")
CSS = os.path.join(ROOT, "public", "css")
# a current desktop Chrome, so Google answers with woff2 files split by unicode-range
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
SHEETS = {
    "fonts.css": "family=Jersey+10&family=Pixelify+Sans:wght@400;500;600;700&family=Rubik:wght@400;500;600;700",
    "fonts-ja.css": "family=DotGothic16",
}
LICENSES = {"Jersey 10": "jersey10", "Pixelify Sans": "pixelifysans", "Rubik": "rubik", "DotGothic16": "dotgothic16"}


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as res:
        return res.read()


def main():
    if os.path.isdir(FONTS):
        shutil.rmtree(FONTS)
    os.makedirs(FONTS)
    names = {}   # Google's file address -> our file name (one file can serve several weights)
    for sheet, query in SHEETS.items():
        css = get(f"https://fonts.googleapis.com/css2?{query}&display=swap").decode("utf-8")
        out = [f"/* {query.replace('family=', '').replace('&', ', ')}: from Google Fonts, served from this site "
               "(tools/fonts.py writes this file; SIL Open Font License, see /fonts/OFL-*.txt) */\n"]
        # each face: "/* latin */ @font-face {…}"; the Japanese slices come without the comment, numbered in the address
        for comment, block in re.findall(r"(/\*[^*]*\*/)?\s*(@font-face\s*\{[^}]*\})", css):
            family = re.search(r"font-family:\s*'([^']+)'", block).group(1)
            url = re.search(r"src:\s*url\(([^)]+)\)", block).group(1)
            slice_no = re.search(r"\.(\d+)\.woff2$", url)
            subset = re.sub(r"[^a-z0-9]+", "", comment.lower()) or (f"ja{slice_no.group(1)}" if slice_no else "all")
            if url not in names:
                data = get(url)
                assert data[:4] == b"wOF2", f"{url} is not a woff2 file"
                slug = re.sub(r"[^a-z0-9]+", "", family.lower())
                names[url] = f"{slug}-{subset}-{hashlib.sha256(data).hexdigest()[:10]}.woff2"
                with open(os.path.join(FONTS, names[url]), "wb") as fh:
                    fh.write(data)
            out.append((f"{comment}\n" if comment else "") + block.replace(url, f"../fonts/{names[url]}") + "\n")
        with open(os.path.join(CSS, sheet), "w", encoding="utf-8", newline="\n") as fh:
            fh.write("".join(out))
        print(f"{sheet}: {len(out) - 1} faces")
    for family, folder in LICENSES.items():
        text = get(f"https://raw.githubusercontent.com/google/fonts/main/ofl/{folder}/OFL.txt")
        with open(os.path.join(FONTS, f"OFL-{folder}.txt"), "wb") as fh:
            fh.write(text)
    total = sum(os.path.getsize(os.path.join(FONTS, n)) for n in os.listdir(FONTS))
    print(f"public/fonts: {len(names)} font files, {total / 1024:.0f} KB with the licenses")


if __name__ == "__main__":
    sys.exit(main())
