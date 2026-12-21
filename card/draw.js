// A share card (the picture shown with a dalgaradio.com link): the station's place at dusk, scaled up six times, and
// under it a dark nameplate with the station's name, where it is, and the "dalga" wordmark over the address.
// 1200x630, drawn into a palette PNG with no canvas, so it runs in the build (card/batch.js, in Node) as it does in a
// browser (card/test.html). The design was picked from three drawn options (2026-12-12).
import { PLACES, PLACE_W, PLACE_H, JERSEY, PIXELIFY } from './art.js';

// Node's zlib packs a card faster than CompressionStream (6.5 ms a card instead of 8.5; the build draws ~10,000)
const zlib = globalThis.process?.versions?.node ? await import('node:zlib') : null;

export const W = 1200, H = 630;
const U = 6;                                   // one place pixel = 6x6
const BAND = PLACE_H * U;                      // the nameplate starts under the place (480)
const LEFT = 36, NAME_BASE = 556, SUB_BASE = 600, NAME_RIGHT = 900;
const WORD_X = 156, WORD_Y = 85;               // the wordmark, in place pixels (as on the drawn options)
const URL_CENTRE = 171 * U, URL_BASE = 600;

const DARK = '23120e', LINE = '3a2219', INK = 'f3e6cc', TAN = 'cdbb9d', GOLD = 'f2b23e', TEAL = '3aa197', RED = 'e2553a';
// "dalga" riding a wave, as in the header and on og-image.png (tools/og_card.html): [rows, rows above the baseline]
const GLYPHS = {
  d: [['....XX', '....XX', '.XXXXX', 'XX..XX', 'XX..XX', 'XX..XX', '.XXXXX'], 7],
  a: [['.XXXX.', '....XX', '.XXXXX', 'XX..XX', '.XXXXX'], 5],
  l: [['XX', 'XX', 'XX', 'XX', 'XX', 'XX', 'XX'], 7],
  g: [['.XXXXX', 'XX..XX', 'XX..XX', 'XX..XX', '.XXXXX', '....XX', 'XXXXX.'], 5],
};
const WAVE = [0, -1, -2, -1, 0];

const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rgb = hex => [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
const mix = (a, b, t) => rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t)).map(v => v.toString(16).padStart(2, '0')).join('');

async function inflate(bytes) {
  if (zlib) return zlib.inflateSync(bytes);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function deflate(bytes) {
  if (zlib) return zlib.deflateSync(bytes);
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// ------------------------------------------------------------------ letters

const unpacked = new Map();
function cells(font, glyph, bitsEach) {
  let out = unpacked.get(glyph);
  if (!out) {
    const [, , , w, h, data] = glyph, bytes = b64(data), mask = (1 << bitsEach) - 1;
    out = new Uint8Array(w * h);
    for (let i = 0; i < out.length; i++) { const at = i * bitsEach; out[i] = (bytes[at >> 3] >> (at & 7)) & mask; }
    unpacked.set(glyph, out);
  }
  return out;
}
// a letter the font lacks: the same letter without its accents if the font has that ("ế" -> "e"), else nothing
function letter(table, ch) {
  if (table[ch]) return table[ch];
  const plain = ch.normalize('NFD').replace(/\p{M}/gu, '');
  return table[plain] || null;
}
const covers = (table, text) => [...text].every(ch => table[ch] || /\s/.test(ch));

/** How wide `text` comes out, in card pixels. */
function measure(font, text) {
  let w = 0;
  for (const ch of text) {
    const g = letter(font.table, ch) || letter(font.table, ' ');
    w += (g ? g[0] : 0) * font.scale;
  }
  return w;
}
/** The longest start of `text` that fits `width` with "…" after it. */
function clip(font, text, width) {
  if (measure(font, text) <= width) return text;
  const chars = [...text];
  while (chars.length && measure(font, chars.join('').trimEnd() + '…') > width) chars.pop();
  return chars.join('').trimEnd() + '…';
}

const jersey = scale => ({ table: JERSEY, scale, bits: 1 });
const pixelify = size => ({ table: PIXELIFY[size], scale: 1, bits: 2 });

// ------------------------------------------------------------------ the picture

class Picture {
  constructor() {
    this.px = new Uint8Array(W * H);
    this.colours = [];
    this.index = new Map();
  }
  colour(hex) {
    if (!this.index.has(hex)) { this.index.set(hex, this.colours.length); this.colours.push(hex); }
    return this.index.get(hex);
  }
  rect(x, y, w, h, c) {
    const x0 = Math.max(0, x), x1 = Math.min(W, x + w);
    if (x1 <= x0) return;
    for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) this.px.fill(c, yy * W + x0, yy * W + x1);
  }
  /** `text` with its baseline at y, from x; the colour's ink levels blended over the nameplate for Pixelify. */
  write(font, text, x, y, hex) {
    const shades = [null, this.colour(mix(DARK, hex, 1 / 3)), this.colour(mix(DARK, hex, 2 / 3)), this.colour(hex)];
    for (const ch of text) {
      const g = letter(font.table, ch);
      if (!g) { x += ((font.table[' '] || [0])[0]) * font.scale; continue; }
      const [adv, left, top, w, h] = g;
      if (w) {
        const ink = cells(font, g, font.bits), s = font.scale;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const v = ink[j * w + i];
          if (v) this.rect(x + (left + i) * s, y + (top + j) * s, s, s, font.bits === 1 ? shades[3] : shades[v]);
        }
      }
      x += adv * font.scale;
    }
    return x;
  }
  wordmark(px, py) {
    let x = px;
    [...'dalga'].forEach((ch, i) => {
      const [rows, above] = GLYPHS[ch], y0 = py + 2 + 7 - above + WAVE[i], c = this.colour(i === 4 ? TEAL : INK);
      rows.forEach((row, dy) => [...row].forEach((mark, dx) => { if (mark === 'X') this.rect((x + dx) * U, (y0 + dy) * U, U, U, c); }));
      x += rows[0].length + 1;
    });
  }
  async png() {
    const crc = makeCrc();
    const chunk = (type, data) => {
      const out = new Uint8Array(12 + data.length), view = new DataView(out.buffer);
      view.setUint32(0, data.length);
      out.set([...type].map(c => c.charCodeAt(0)), 4);
      out.set(data, 8);
      view.setUint32(8 + data.length, crc(out.subarray(4, 8 + data.length)));
      return out;
    };
    const head = new Uint8Array(13), hv = new DataView(head.buffer);
    hv.setUint32(0, W); hv.setUint32(4, H); head.set([8, 3, 0, 0, 0], 8);   // 8 bits, palette
    const palette = new Uint8Array(this.colours.length * 3);
    this.colours.forEach((hex, i) => palette.set(rgb(hex), i * 3));
    // each row "as it is", or "the same as the one above" (all zeros) when it is: most rows repeat six times
    const raw = new Uint8Array(H * (W + 1));
    for (let y = 0; y < H; y++) {
      const row = this.px.subarray(y * W, (y + 1) * W), at = y * (W + 1);
      let same = y > 0;
      if (same && (y >= BAND || y % U === 0)) {   // (inside the place, rows come in sixes)
        const above = this.px.subarray((y - 1) * W, y * W);
        for (let x = 0; x < W; x++) if (row[x] !== above[x]) { same = false; break; }
      }
      if (same) raw[at] = 2; else { raw[at] = 0; raw.set(row, at + 1); }
    }
    const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', palette),
      chunk('IDAT', await deflate(raw)), chunk('IEND', new Uint8Array(0))];
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }
}

function makeCrc() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
  return bytes => { let c = 0xffffffff; for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
}

/**
 * The card as PNG bytes.
 *   place: one of PLACES (another name falls back to the sea)
 *   name:  the big line (a station's or a country's name); sub: the small line under it (where it is)
 */
export async function drawCard({ place, name, sub }) {
  const pic = new Picture();
  // the place, six times bigger
  const [colours, packed] = PLACES[place] || PLACES.sea;
  const ids = [];
  for (let i = 0; i < colours.length; i += 6) ids.push(pic.colour(colours.slice(i, i + 6)));
  const pixels = await inflate(b64(packed));
  const line = new Uint8Array(W);
  for (let y = 0; y < PLACE_H; y++) {
    for (let x = 0; x < PLACE_W; x++) line.fill(ids[pixels[y * PLACE_W + x]], x * U, (x + 1) * U);
    for (let k = 0; k < U; k++) pic.px.set(line, (y * U + k) * W);
  }
  // the nameplate
  pic.rect(0, BAND, W, H - BAND, pic.colour(DARK));
  pic.rect(0, BAND, W, U, pic.colour(LINE));
  pic.wordmark(WORD_X, WORD_Y);
  const url = pixelify(21), address = 'dalgaradio.com';
  pic.write(url, address, Math.round(URL_CENTRE - measure(url, address) / 2), URL_BASE, GOLD);

  // the name: Jersey 10 like the player, smaller when it's long; Pixelify Sans where Jersey lacks letters (Cyrillic)
  const text = String(name || '').trim(), room = NAME_RIGHT - LEFT;
  const fonts = covers(JERSEY, text) || !covers(PIXELIFY[56], text) ? [jersey(5), jersey(4), jersey(3)] : [pixelify(56), pixelify(40), pixelify(28)];
  const font = fonts.find(f => measure(f, text) <= room) || fonts[fonts.length - 1];
  pic.write(font, clip(font, text, room), LEFT, NAME_BASE, INK);

  // where it is, after a little red "on air" light
  if (sub) {
    const dot = 12, gap = 12, small = [pixelify(28), pixelify(21)];
    const subRoom = room - dot - gap, f = small.find(s => measure(s, sub) <= subRoom) || small[small.length - 1];
    pic.rect(LEFT + 2, SUB_BASE - 15, dot, dot, pic.colour(RED));
    pic.write(f, clip(f, sub, subRoom), LEFT + 2 + dot + gap, SUB_BASE, TAN);
  }
  return pic.png();
}
