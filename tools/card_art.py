#!/usr/bin/env python3
"""
The share cards' pictures and letters as data: card/art.js, read by card/draw.js (the build draws the cards with it).

    python tools/card_art.py                  -> card/art.js
    python tools/card_art.py --sprites <dir>  -> the same, from sheets tools/export_sprites.py already saved there

Run it again after the places change (public/js/pixel/lands*.js) and commit card/art.js: the Cloudflare build has no
Chrome, so it can't draw them itself. Two parts, both drawn by the website's own code in headless Chrome:
  - every place at dusk, 200x80, as tools/export_sprites.py saves it (the little radio is in each picture): its colours
    and one byte a pixel, zlib-packed, base64;
  - the letters (tools/card_fonts.html): Jersey 10, the player's font for station names, cell by cell on its pixel grid
    (drawn at any whole scale), and Pixelify Sans 600 at the sizes the card uses, four levels of ink a pixel.
Standard library only.
"""

import argparse
import base64
import html
import json
import os
import re
import struct
import subprocess
import sys
import tempfile
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "card", "art.js")
TIME = "dusk"   # the places' light on the cards

sys.path.insert(0, os.path.join(ROOT, "tools"))
from export_sprites import chrome  # noqa: E402


def read_png(path):
    """(width, height, rows of (r, g, b, a)) for an 8-bit RGB or RGBA PNG."""
    with open(path, "rb") as fh:
        data = fh.read()
    assert data[:8] == b"\x89PNG\r\n\x1a\n", path
    at, idat = 8, b""
    while at < len(data):
        length, kind = struct.unpack(">I4s", data[at:at + 8])
        body = data[at + 8:at + 8 + length]
        if kind == b"IHDR":
            width, height, depth, color = struct.unpack(">IIBB", body[:10])
            assert depth == 8 and color in (2, 6), f"{path}: depth {depth}, colour type {color}"
        elif kind == b"IDAT":
            idat += body
        at += 12 + length
    bpp = 4 if color == 6 else 3
    raw, stride, rows, prev = zlib.decompress(idat), width * bpp, [], bytearray(width * bpp)
    for y in range(height):
        kind, line = raw[y * (stride + 1)], bytearray(raw[y * (stride + 1) + 1:(y + 1) * (stride + 1)])
        for x in range(stride):
            a = line[x - bpp] if x >= bpp else 0
            b, c = prev[x], prev[x - bpp] if x >= bpp else 0
            if kind == 1:
                line[x] = (line[x] + a) & 255
            elif kind == 2:
                line[x] = (line[x] + b) & 255
            elif kind == 3:
                line[x] = (line[x] + (a + b) // 2) & 255
            elif kind == 4:
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        rows.append([tuple(line[x:x + bpp]) + ((255,) if bpp == 3 else ()) for x in range(0, stride, bpp)])
        prev = line
    return width, height, rows


def lands(sprites):
    """{place: [colours, zlib-packed pixels]}"""
    with open(os.path.join(sprites, "sprites.json"), encoding="utf-8") as fh:
        meta = json.load(fh)
    sheet = meta["sheets"][f"places-{TIME}"]
    width, _, rows = read_png(os.path.join(sprites, sheet["file"]))
    W, H, cols = sheet["W"], sheet["H"], width // sheet["W"]
    out = {}
    for n, name in enumerate(meta["places"]):
        x0, y0 = (n % cols) * W, (n // cols) * H
        colours, index, pixels = [], {}, bytearray()
        for y in range(y0, y0 + H):
            for x in range(x0, x0 + W):
                r, g, b, a = rows[y][x]
                assert a == 255, f"{name}: a see-through pixel at {x - x0},{y - y0}"
                key = f"{r:02x}{g:02x}{b:02x}"
                if key not in index:
                    index[key] = len(colours)
                    colours.append(key)
                pixels.append(index[key])
        assert len(colours) <= 200, f"{name}: {len(colours)} colours (a card has room for 200)"
        out[name] = ["".join(colours), base64.b64encode(zlib.compress(bytes(pixels), 9)).decode()]
    return out, W, H


def letters():
    page = "file:///" + os.path.join(ROOT, "tools", "card_fonts.html").replace("\\", "/").lstrip("/")
    profile = tempfile.mkdtemp(prefix="dalga-card-")
    try:
        dom = subprocess.run([chrome(), "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={profile}",
                              "--virtual-time-budget=60000", "--dump-dom", page],
                             capture_output=True, timeout=180).stdout.decode("utf-8")
    finally:
        import shutil
        shutil.rmtree(profile, ignore_errors=True)
    found = re.search(r'<pre id="out">(.*?)</pre>', dom, re.S)
    text = html.unescape(found.group(1)) if found else ""
    if not text.startswith("{"):
        sys.exit("tools/card_fonts.html didn't finish (it needs the internet for Google Fonts).")
    data = json.loads(text)
    assert len(data["jersey"]) > 250 and all(len(v) > 400 for v in data["pixelify"].values()), "letters missing"
    return data


def main():
    parser = argparse.ArgumentParser(description="Write card/art.js, the share cards' places and letters.")
    parser.add_argument("--sprites", help="a folder tools/export_sprites.py saved (default: export them now)")
    args = parser.parse_args()
    sprites = args.sprites
    if not sprites:
        sprites = tempfile.mkdtemp(prefix="dalga-sprites-")
        subprocess.run([sys.executable, os.path.join(ROOT, "tools", "export_sprites.py"), sprites], check=True)
    places, W, H = lands(sprites)
    fonts = letters()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("// The share cards' places and letters. Generated by tools/card_art.py: run it again, don't edit this.\n")
        fh.write(f"// PLACES: {len(places)} places at {TIME}, {W}x{H}: [colours (6 hex digits each), zlib-packed pixels, base64].\n")
        fh.write("// JERSEY: Jersey 10 on its grid, a letter = [advance, left, top, width, height, cells (1 bit, base64)];\n")
        fh.write("// PIXELIFY: Pixelify Sans 600 by size, a letter = [advance, left, top, width, height, ink (2 bits, base64)].\n")
        fh.write(f"export const PLACE_W = {W}, PLACE_H = {H};\n")
        fh.write("export const PLACES = " + json.dumps(places, separators=(",", ":")) + ";\n")
        fh.write("export const JERSEY = " + json.dumps(fonts["jersey"], ensure_ascii=False, separators=(",", ":")) + ";\n")
        fh.write("export const PIXELIFY = " + json.dumps(fonts["pixelify"], ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"Card art: {len(places)} places, {len(fonts['jersey'])} Jersey 10 letters, Pixelify Sans at "
          f"{', '.join(fonts['pixelify'])} px -> {os.path.relpath(OUT, ROOT)} ({os.path.getsize(OUT) // 1024} KB)")


if __name__ == "__main__":
    main()
