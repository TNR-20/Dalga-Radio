"""Draw the "Listen on Dalga" badge that stations can put on their own websites.

    python tools/make_badges.py

Writes public/badge/listen-on-dalga.png (English: LISTEN ON dalga) and public/badge/dalgada-dinle.png (Turkish:
dalga'DA DİNLE), each 88 x 31 (the classic web button) and twice that as ...@2x.png for sharp screens. Station pages
offer them with a link to the station's own page (tools/seo.py, the "Is this your station?" box).

The user picked design A, "Night", on 2026-12-17 from three drawn in the real colours: the site's dark theme
(css/style.css), the little radio on its paper tile with stepped corners (as in the site icon, tools/make_icons.py),
the header's own wordmark at twice its size ("dalga" riding a wave, the last letter teal: logo() in
public/js/pixel/sprites.js), and the small words in a 3 x 5 pixel alphabet, so every pixel is a whole one.
"""
import os

from make_icons import HERO, PAL, png, rgb

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "badge")
W, H = 88, 31

NIGHT = {"bg": "#301912", "border": "#E9D9BC", "small": "#CDBB9D", "word": "#F3E6CC", "a": "#3AA197", "tile": "#EFE3C9"}

# the header's wordmark (sprites.js GLYPHS): rows, and how many rows of it stand above the baseline
GLYPHS = {
    "d": (["....XX", "....XX", ".XXXXX", "XX..XX", "XX..XX", "XX..XX", ".XXXXX"], 7),
    "a": ([".XXXX.", "....XX", ".XXXXX", "XX..XX", ".XXXXX"], 5),
    "l": (["XX", "XX", "XX", "XX", "XX", "XX", "XX"], 7),
    "g": ([".XXXXX", "XX..XX", "XX..XX", "XX..XX", ".XXXXX", "....XX", "XXXXX."], 5),
}
# a 3 x 5 alphabet for the small words (İ gets its dot two rows above)
TINY = {
    "L": ["X..", "X..", "X..", "X..", "XXX"], "I": ["XXX", ".X.", ".X.", ".X.", "XXX"], "S": ["XXX", "X..", "XXX", "..X", "XXX"],
    "T": ["XXX", ".X.", ".X.", ".X.", ".X."], "E": ["XXX", "X..", "XX.", "X..", "XXX"], "N": ["X..X", "XX.X", "X.XX", "X..X", "X..X"],
    "O": [".X.", "X.X", "X.X", "X.X", ".X."], "D": ["XX.", "X.X", "X.X", "X.X", "XX."], "A": [".X.", "X.X", "XXX", "X.X", "X.X"],
    "İ": ["XXX", ".X.", ".X.", ".X.", "XXX"], "'": ["X", "X", ".", ".", "."], " ": ["..", "..", "..", "..", ".."],
}


def badge(lang, c=NIGHT):
    """RGBA rows of one badge."""
    px = [[(0, 0, 0, 0)] * W for _ in range(H)]

    def put(x, y, colour):
        if 0 <= x < W and 0 <= y < H:
            px[y][x] = (*rgb(colour), 255)

    for y in range(H):
        for x in range(W):
            put(x, y, c["border"] if x in (0, W - 1) or y in (0, H - 1) else c["bg"])
    for x, y in ((0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)):   # notched corners, like the site's cards
        px[y][x] = (0, 0, 0, 0)
    # the little radio on its paper tile
    ox, oy = 4, 7
    for y in range(18):
        for x in range(18):
            corner = x in (0, 17) and y in (0, 17)
            put(ox - 1 + x, oy - 1 + y, c["bg"] if corner else c["tile"])
    for y, row in enumerate(HERO):
        for x, ch in enumerate(row):
            if ch != ".":
                put(ox + x, oy + y, PAL[ch])

    def tiny(text, x, y):
        for ch in text:
            rows = TINY[ch]
            for j, row in enumerate(rows):
                for i, v in enumerate(row):
                    if v == "X":
                        put(x + i, y + j, c["small"])
            if ch == "İ":
                put(x + 1, y - 2, c["small"])
            x += len(rows[0]) + 1

    def wordmark(x0, top, scale=2):
        offsets, base, x = [0, -1, -2, -1, 0], 8, 0
        for i, ch in enumerate("dalga"):
            rows, above = GLYPHS[ch]
            y = base - (above - 1) + offsets[i]
            for j, row in enumerate(rows):
                for k, v in enumerate(row):
                    if v == "X":
                        for dy in range(scale):
                            for dx in range(scale):
                                put(x0 + (x + k) * scale + dx, top + (y + j) * scale + dy, c["a"] if i == 4 else c["word"])
            x += len(rows[0]) + 1

    if lang == "tr":   # the wordmark, then 'DA DİNLE under it, to the right
        wordmark(24, 1)
        words = "'DA DİNLE"
        tiny(words, 84 - (sum(len(TINY[ch][0]) + 1 for ch in words) - 1), 24)
    else:              # LISTEN ON, then the wordmark
        tiny("LISTEN ON", 25, 3)
        wordmark(24, 10)
    return px


def twice(rows):
    return [[p for p in row for _ in (0, 1)] for row in rows for _ in (0, 1)]


def main():
    os.makedirs(OUT, exist_ok=True)
    for lang, name in (("en", "listen-on-dalga"), ("tr", "dalgada-dinle")):
        rows = badge(lang)
        for suffix, image in (("", rows), ("@2x", twice(rows))):
            with open(os.path.join(OUT, f"{name}{suffix}.png"), "wb") as fh:
                fh.write(png(image))
    print("Wrote", ", ".join(sorted(os.listdir(OUT))))


if __name__ == "__main__":
    main()
