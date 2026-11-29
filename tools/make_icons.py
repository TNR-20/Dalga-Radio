"""Draw Dalga's site icon from one 16x16 pixel grid.

    python tools/make_icons.py

Writes public/favicon.svg (browser tabs), public/favicon.ico (16 + 32 px, for
browsers and tools that ask for /favicon.ico) and public/apple-touch-icon.png
(180 px, phone home screens). Edit RADIO below and run it again.

The picture: a little tomato radio in the pixel page's palette, antenna with a
mustard antenna, speaker on the left, and a teal wave ("dalga") in the dial window.
"""
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")

# Colours from public/css/style.css (dark theme) and pixel.css.
PAL = {
    "K": "#1F1A16",  # ink / outline
    "C": "#F3E6CC",  # cream
    "T": "#E2553A",  # tomato
    "t": "#B23A22",  # tomato shade
    "h": "#F08566",  # tomato light
    "M": "#F2B23E",  # mustard
    "A": "#3AA197",  # teal
}
PAPER = "#EFE3C9"  # light page paper, behind the home-screen icon (the dark outline vanishes on dark)

RADIO = [
    "............MM..",
    "............MM..",
    "...........M....",
    "..........M.....",
    ".KKKKKKKKKKKKKK.",
    "KhhhhhhhhhhhhhhK",
    "KTTTTTTTTTTTTTTK",
    "KTCCCCTTKKKKKKTK",
    "KCCKKCCTKCCCCKTK",
    "KCKKKKCTKAACAKTK",
    "KCKKKKCTKCCAAKTK",
    "KCCKKCCTKKKKKKTK",
    "KTCCCCTTTMTTMTTK",
    "KttttttttttttttK",
    ".KKKKKKKKKKKKKK.",
    "..tt........tt..",
]


def rgb(hexcolour):
    h = hexcolour.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def svg(grid):
    n = len(grid)
    rects = []
    for y, row in enumerate(grid):
        assert len(row) == n, f"row {y} is {len(row)} wide, expected {n}"
        x = 0
        while x < n:
            ch = row[x]
            if ch == ".":
                x += 1
                continue
            end = x
            while end < n and row[end] == ch:
                end += 1
            rects.append(f'<rect x="{x}" y="{y}" width="{end - x}" height="1" fill="{PAL[ch]}"/>')
            x = end
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges">\n'
            + "\n".join(rects) + "\n</svg>\n")


def pixels(grid, size, scale, background=None):
    """RGBA rows: the grid scaled up by whole pixels and centred on a size x size canvas."""
    n = len(grid)
    off = (size - n * scale) // 2
    bg = (*rgb(background), 255) if background else (0, 0, 0, 0)
    rows = []
    for py in range(size):
        row = []
        for px in range(size):
            gx, gy = (px - off) // scale, (py - off) // scale
            ch = grid[gy][gx] if 0 <= gx < n and 0 <= gy < n and px >= off and py >= off else "."
            row.append((*rgb(PAL[ch]), 255) if ch != "." else bg)
        rows.append(row)
    return rows


def png(rows):
    h, w = len(rows), len(rows[0])
    raw = b"".join(b"\x00" + bytes(c for p in row for c in p) for row in rows)

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    return (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9))
            + chunk(b"IEND", b""))


def ico(images):
    """images: list of (size, png bytes). PNG-in-ICO, which every current browser reads."""
    head = struct.pack("<HHH", 0, 1, len(images))
    offset = len(head) + 16 * len(images)
    entries, blobs = b"", b""
    for size, data in images:
        entries += struct.pack("<BBBBHHII", size % 256, size % 256, 0, 0, 1, 32, len(data), offset)
        blobs += data
        offset += len(data)
    return head + entries + blobs


def main():
    with open(os.path.join(PUBLIC, "favicon.svg"), "w", encoding="utf-8", newline="\n") as f:
        f.write(svg(RADIO))
    with open(os.path.join(PUBLIC, "favicon.ico"), "wb") as f:
        f.write(ico([(16, png(pixels(RADIO, 16, 1))), (32, png(pixels(RADIO, 32, 2)))]))
    with open(os.path.join(PUBLIC, "apple-touch-icon.png"), "wb") as f:
        f.write(png(pixels(RADIO, 180, 9, PAPER)))
    print("wrote public/favicon.svg, public/favicon.ico, public/apple-touch-icon.png")


if __name__ == "__main__":
    main()
