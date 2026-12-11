"""Draw Dalga's site icon from the little radio's 16x16 pixel grid.

    python tools/make_icons.py

Writes public/favicon.svg (browser tabs), public/favicon.ico (16, 32 and 48 px,
for browsers and tools that ask for /favicon.ico) and public/apple-touch-icon.png
(180 px, phone home screens). Edit HERO below and run it again.

The picture: the pixel page's little radio character (heroSprite() in
public/js/pixel/pixkit.js) in its plain outfit: tomato body, cream face with a
smile, antenna with a mustard tip, arms. Same colours as the sprite (MC).
Framed like the iOS app's icon (the close-up the user picked, 2 Dec 2026): its
face fills a paper tile and the body runs off the bottom edge, feet unseen. The
home-screen icon uses the app's own 13-cell framing; the tab icons use the same
close-up on 16 cells, so every pixel stays one size at 16, 32 and 48 px.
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


def window(grid, x0, y0, n):
    """n x n cells of the grid from (x0, y0); empty outside it."""
    h, w = len(grid), len(grid[0])
    return ["".join(grid[y][x] if 0 <= y < h and 0 <= x < w else "." for x in range(x0, x0 + n))
            for y in range(y0, y0 + n)]


# the app icon (docs/design/build.py in the app's repo, option C): 13 cells, the arms touch the sides, the body is
# cut off below the speaker grille
APP = window(HERO, 1, -1, 13)
# the same close-up for browser tabs: 16 cells (so 16, 32 and 48 px are whole pixels), the body down to the edge
TAB = window(HERO, 0, -2, 16)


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


def pixels(grid, size, background=None):
    """RGBA rows: the grid filling a size x size canvas edge to edge (nearest cell, so cells differ by a pixel at
    most when size isn't a multiple of the grid)."""
    n = len(grid)
    bg = (*rgb(background), 255) if background else (0, 0, 0, 0)
    rows = []
    for py in range(size):
        row = []
        for px in range(size):
            ch = grid[py * n // size][px * n // size]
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
    tile = tiled(TAB)
    with open(os.path.join(PUBLIC, "favicon.svg"), "w", encoding="utf-8", newline="\n") as f:
        f.write(svg(tile))
    with open(os.path.join(PUBLIC, "favicon.ico"), "wb") as f:
        f.write(ico([(n, png(pixels(tile, n))) for n in (16, 32, 48)]))
    with open(os.path.join(PUBLIC, "apple-touch-icon.png"), "wb") as f:
        f.write(png(pixels(APP, 180, PAPER)))   # (iOS rounds the corners itself)
    print("wrote public/favicon.svg, public/favicon.ico, public/apple-touch-icon.png")


if __name__ == "__main__":
    main()
