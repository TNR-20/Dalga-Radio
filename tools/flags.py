#!/usr/bin/env python3
"""
Copy the country flags to dalgaradio.com itself, so visitors' browsers don't fetch them from jsDelivr.

    python tools/flags.py

Downloads the flag-icons package (MIT) from npm at the version the page used from jsDelivr, checks it against the
integrity hash npm publishes, and copies its 4x3 flags for two-letter country codes into public/flags/<cc>.svg,
with the package's licence. Every file is checked for anything that could run (scripts, event handlers, outside
references) and the copy stops if one has any. js/app.js (flagHtml) points at flags/; a flag that is missing
shows the country code instead. _headers (tools/build_static.py) caches them for a month and gives them a
Content-Security-Policy that allows nothing but their own styles. Run this again only to change the version;
it replaces what is in public/flags/.
"""

import base64
import hashlib
import io
import json
import os
import re
import shutil
import sys
import tarfile
import urllib.request

VERSION = "7.6.0"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FLAGS = os.path.join(ROOT, "public", "flags")
UNSAFE = re.compile(r"<script|javascript:|\bon[a-z]+\s*=|<foreignObject|href=\"(?!#)|<!ENTITY|<iframe|@import|url\((?!#)", re.I)


def main():
    meta = json.load(urllib.request.urlopen(f"https://registry.npmjs.org/flag-icons/{VERSION}", timeout=60))
    data = urllib.request.urlopen(meta["dist"]["tarball"], timeout=120).read()
    got = "sha512-" + base64.b64encode(hashlib.sha512(data).digest()).decode()
    if got != meta["dist"]["integrity"]:
        sys.exit("flag-icons: the download doesn't match npm's integrity hash")
    files = {}
    with tarfile.open(fileobj=io.BytesIO(data)) as tf:
        for m in tf.getmembers():
            name = m.name.rsplit("/", 1)[-1]
            if m.isfile() and m.name.startswith("package/flags/4x3/") and re.fullmatch(r"[a-z]{2}\.svg", name):
                files[name] = tf.extractfile(m).read()
            elif m.isfile() and m.name == "package/LICENSE":
                files["LICENSE-flag-icons.txt"] = tf.extractfile(m).read()
    for name, body in files.items():
        if name.endswith(".svg") and UNSAFE.search(body.decode("utf-8")):
            sys.exit(f"flag-icons: {name} has something that could run; nothing copied")
    if os.path.isdir(FLAGS):
        shutil.rmtree(FLAGS)
    os.makedirs(FLAGS)
    for name, body in files.items():
        with open(os.path.join(FLAGS, name), "wb") as fh:
            fh.write(body)
    flags = sum(n.endswith(".svg") for n in files)
    print(f"public/flags: {flags} flags from flag-icons {VERSION}, {sum(map(len, files.values())) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
