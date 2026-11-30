"""Draw Dalga's site icon from one 16x16 pixel grid.

    python tools/make_icons.py

Writes public/favicon.svg (browser tabs), public/favicon.ico (16 + 32 px, for
browsers and tools that ask for /favicon.ico) and public/apple-touch-icon.png
(180 px, phone home screens). Edit HERO below and run it again.

The picture: the pixel page's little radio character (heroSprite() in
public/js/pixel/pixkit.js) in its plain outfit: tomato body, cream face with a
smile, antenna with a mustard tip, arms and feet. Same colours as the sprite (MC).
"""
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")

# The character's colours (MC in public/js/pixel/pixkit.js), plus the antenna tip.
PAL = {
    "D": "#1F1A16",  # outline, eyes, arms and feet
    "B": "#E2553A",  # tomato body, and the smile
    "S": "#B23A22",  # body shade
    "F": "#F6ECD8",  # cream face
    "G": "#7A2E22",  # speaker grille
    "M": "#F2B23E",  # mustard antenna tip
    "P": "#EFE3C9",  # paper tile behind the character
}
PAPER = PAL["P"]   # the light page paper: without it the dark outline, arms and feet vanish on dark tab bars

HERO = [
    "................",
    "..........M.....",
    "..........D.....",
    "..........D.....",
    ".........D......",
    "....DDDDDDD.....",
    "...DBBBBBBBD....",
    "..DBFFFFFFFBD...",
    "..DBFDFFFDFBD...",
    "..DBFFDBDFFBD...",
    "..DBBBBBBBBBD...",
    ".DDBGBGBGBGBDD..",
    "..DSBBBBBBBSD...",
    "...DDDDDDDDD....",
    ".....D...D......",
    ".....DD..DD.....",
]


def tiled(grid):
    """The character on a paper tile with its corner pixels cut away (the pixel page's stepped corners)."""
    n = len(grid)
    corners = {(0, 0), (n - 1, 0), (0, n - 1), (n - 1, n - 1)}
    return ["".join("P" if ch == "." and (x, y) not in corners else ch for x, ch in enumerate(row))
            for y, row in enumerate(grid)]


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
    tile = tiled(HERO)
    with open(os.path.join(PUBLIC, "favicon.svg"), "w", encoding="utf-8", newline="\n") as f:
        f.write(svg(tile))
    with open(os.path.join(PUBLIC, "favicon.ico"), "wb") as f:
        f.write(ico([(16, png(pixels(tile, 16, 1))), (32, png(pixels(tile, 32, 2)))]))
    with open(os.path.join(PUBLIC, "apple-touch-icon.png"), "wb") as f:
        f.write(png(pixels(HERO, 180, 10, PAPER)))
    print("wrote public/favicon.svg, public/favicon.ico, public/apple-touch-icon.png")


if __name__ == "__main__":
    main()
