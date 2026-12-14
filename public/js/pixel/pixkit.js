// Shared pieces for the pixel scene: colours, noise, the pixel buffer, a tiny font, the ears that
// listen to the stream, the sky, sprites, the little radio itself and country flags.

// The scene steps its world once a frame by amounts sized for 20 frames a second: a cloud moves 0.1 pixel a frame, a
// timer of 24 frames lasts 1.2 s, a sparkle has a 1-in-50 chance each frame. It draws at about 60 a second (FPS, or
// the screen's own pace: dalgaPace, at the end of this file), so each such step is scaled by the share of a 20-a-second
// frame that one frame is, and everything moves at the same speed at any rate. At 20 each helper gives back exactly
// what it's given, and the scene draws what it always drew.
export let FPS = 60;
globalThis.dalgaSetFPS = n => { FPS = n; globalThis.F20 = 20 / n; };
globalThis.F20 = 20 / FPS;   // the share of a 20-a-second frame one frame is (1 at 20, 1/3 at 60)
globalThis.TICK20 = true;    // the 20-a-second frame number (journey.js `this.f`) moved on this frame
globalThis.ease20 = r => F20 === 1 ? r : 1 - (1 - r) ** F20;   // easing r of the way a 20th of a second, for one frame
globalThis.mul20 = m => F20 === 1 ? m : Math.sign(m) * Math.abs(m) ** F20;   // a factor of m a 20th of a second
globalThis.chance20 = p => F20 === 1 || p <= 0 ? p : p >= 1 ? 1 : 1 - (1 - p) ** F20;   // a chance of p a 20th of a second
// The glide (Px3, at the end of this file): what moves is placed between whole scene pixels on screens that have the
// pixels for it. TWEEN: a walk slides between its poses; SOFT: the +n and the notes' bob shade their edge rows.
globalThis.GLIDE = 1; globalThis.TWEEN = 1; globalThis.SOFT = 1;

/** How far a prop has turned (or travelled) when its speed follows the music. The speed eases towards `rate` and
 *  the turning adds up frame by frame, so it speeds up and slows down smoothly. (Working it out as time × a speed
 *  that changes every frame made windmills and the roller coaster leap about.) Keeps its state on the prop. */
export function turned(p, t, rate, ease = 0.04) {
  const dt = p.lastT == null ? 0 : Math.min(0.25, Math.max(0, t - p.lastT));
  p.lastT = t;
  p.rate = p.rate == null ? rate : p.rate + (rate - p.rate) * ease20(ease);
  p.phase = (p.phase || 0) + p.rate * dt;
  return p.phase;
}
export const H = 80;
export const CW = 64;   // the world is generated in 64-pixel chunks
export const PAR = { far: 0.1, mid: 0.3, near: 0.62, ground: 1, front: 1.35 };

// ---------------------------------------------------------------- colour, random, noise

const colCache = new Map();
export function col(c) {
  if (typeof c === 'number') return c;
  let v = colCache.get(c);
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = (0xFF000000 | ((n & 0xFF) << 16) | (n & 0xFF00) | (n >> 16)) >>> 0;
    colCache.set(c, v);
  }
  return v;
}
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
export function noise(x, y, s = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Smooth noise along the world's x axis, so neighbouring chunks join up. */
export function vnoise(x, s) {
  const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f);
  return noise(i, s, 91) * (1 - k) + noise(i + 1, s, 91) * k;
}
export const terrain = (x, s, octs) => octs.reduce((v, [scale, amp]) => v + vnoise(x / scale, s + scale) * amp, 0);
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const tod = (c, o) => o[c.phase] || o.dusk || o.day;
export function hash(str) {
  let h = 2166136261;
  for (const ch of String(str || '')) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// ---------------------------------------------------------------- the pixel buffer

export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.buf = new Uint32Array(w * h); }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.buf[y * this.w + x] = col(c);
  }
  rect(x, y, w, h, c) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    const x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
    for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) this.buf[j * this.w + i] = v;
  }
  dither(x, y, w, h, c, density) {
    const v = col(c);
    x = Math.round(x); y = Math.round(y);
    const x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
    for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) if (bayer(i, j) < density) this.buf[j * this.w + i] = v;
  }
  disc(cx, cy, r, c, density = 1) {
    const v = col(c);
    for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) {
      if ((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= r * r && i >= 0 && j >= 0 && i < this.w && j < this.h && (density >= 1 || bayer(i, j) < density)) this.buf[j * this.w + i] = v;
    }
  }
  line(x0, y0, x1, y1, c, every = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, k = 0;
    for (;;) {
      if (k++ % every === 0) this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  arc(cx, cy, r, a0, a1, c, skip = 0) {
    const steps = Math.max(8, Math.ceil(r * (a1 - a0) * 1.2));
    for (let k = 0; k <= steps; k++) {
      const a = a0 + (a1 - a0) * k / steps;
      const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r);
      if (!skip || bayer(x, y) >= skip) this.set(x, y, c);
    }
  }
  sprite(rows, x, y, map, flip = false) {
    x = Math.round(x); y = Math.round(y);
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[flip ? row.length - 1 - i : i];
        if (ch === '.' || ch === ' ') continue;
        if (map[ch]) this.set(x + i, y + j, map[ch]);
      }
    });
  }
  /** Copy another buffer on top (0 = transparent); mode 1 mirrors it. */
  blit(src, dx, dy = 0, mode = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, dx), x1 = Math.min(this.w, dx + src.w);
    const y0 = Math.max(0, dy), y1 = Math.min(this.h, dy + src.h);
    for (let y = y0; y < y1; y++) {
      const so = (y - dy) * src.w, d = y * this.w;
      for (let x = x0; x < x1; x++) {
        const v = src.buf[so + (mode === 1 ? src.w - 1 - (x - dx) : x - dx)];
        if (v) this.buf[d + x] = v;
      }
    }
  }
}

// ---------------------------------------------------------------- a 3×5 bitmap font, Turkish letters included

const F = {
  A: '.X.X.XXXXX.XX.X', B: 'XX.X.XXX.X.XXX.', C: '.XXX..X..X...XX', D: 'XX.X.XX.XX.XXX.', E: 'XXXX..XX.X..XXX',
  F: 'XXXX..XX.X..X..', G: '.XXX..X.XX.X.XX', H: 'X.XX.XXXXX.XX.X', I: 'XXX.X..X..X.XXX', J: '..X..X..XX.X.X.',
  K: 'X.XX.XXX.X.XX.X', L: 'X..X..X..X..XXX', M: 'X.XXXXXXXX.XX.X', N: 'XX.X.XX.XX.XX.X', O: '.X.X.XX.XX.X.X.',
  P: 'XX.X.XXX.X..X..', Q: '.X.X.XX.XXX..XX', R: 'XX.X.XXX.X.XX.X', S: '.XXX...X...XXX.', T: 'XXX.X..X..X..X.',
  U: 'X.XX.XX.XX.XXXX', V: 'X.XX.XX.XX.X.X.', W: 'X.XX.XXXXXXXX.X', X: 'X.XX.X.X.X.XX.X', Y: 'X.XX.X.X..X..X.',
  Z: 'XXX..X.X.X..XXX', 0: 'XXXX.XX.XX.XXXX', 1: '.X.XX..X..X.XXX', 2: 'XX...X.X.X..XXX', 3: 'XX...X.X...XXX.',
  4: 'X.XX.XXXX..X..X', 5: 'XXXX..XX...XXX.', 6: '.XXX..XXXX.XXXX', 7: 'XXX..X.X..X..X.', 8: 'XXXX.XXXXX.XXXX',
  9: 'XXXX.XXXX..XXX.', '-': '......XXX......', '.': '.............X.', ',': '..........X.X..', ':': '....X.....X....',
  '&': '.X.X.X.X.X.X.XX', "'": '.X..X..........', '!': '.X..X..X.....X.', '?': 'XX...X.X.....X.', '/': '..X..X.X.X..X..',
  '(': '.X.X..X..X...X.', ')': '.X...X..X..X.X.', '•': '....X.XXX.X....', '"': 'X.XX.X.........', '+': '....X.XXX.X....',
  '♪': '.XX.X..X.XX.XX.', '→': '...X.XXXXX.X...', '%': 'X.X..X.X.X..X.X',
};
const ACCENT = { Ç: ['C', 'below'], Ş: ['S', 'below'], Ğ: ['G', 'bar'], İ: ['I', 'dot'], Ö: ['O', 'dots'], Ü: ['U', 'dots'] };
const up = s => String(s || '').toLocaleUpperCase('tr').replace(/[—–]/g, '-');
function glyphOf(ch) {
  if (F[ch]) return [ch, null];
  if (ACCENT[ch]) return ACCENT[ch];
  const base = ch.normalize('NFD').replace(/\p{M}/gu, '');
  return F[base] ? [base, null] : [null, null];
}
/** Only draw words the font can actually spell: a half-drawn name looks like noise. */
export const canRender = s => !!s && [...up(s)].every(ch => ch === ' ' || glyphOf(ch)[0]);
export function textWidth(str) { return [...up(str)].length * 4 - 1; }
export function drawText(px, str, x, y, c, shadow = null) {
  if (shadow) drawText(px, str, x + 1, y + 1, shadow);
  let cx = Math.round(x);
  for (const ch of up(str)) {
    if (cx > px.w) break;
    const [base, acc] = glyphOf(ch);
    if (base && cx > -4) {
      const g = F[base];
      for (let k = 0; k < 15; k++) if (g[k] === 'X') px.set(cx + (k % 3), y + Math.floor(k / 3), c);
      if (acc === 'below') px.set(cx + 1, y + 5, c);
      if (acc === 'dot') px.set(cx + 1, y - 2, c);
      if (acc === 'dots') { px.set(cx, y - 1, c); px.set(cx + 2, y - 1, c); }
      if (acc === 'bar') { px.set(cx, y - 2, c); px.set(cx + 1, y - 1, c); px.set(cx + 2, y - 2, c); }
    }
    cx += 4;
  }
}
/** Fit a text to a width: whole words while they fit, else cut with dots. */
export function fit(str, maxW) {
  const s = up(str);
  if (textWidth(s) <= maxW) return s;
  let out = '';
  for (const w of s.split(/\s+/)) { const next = out ? out + ' ' + w : w; if (textWidth(next + '..') > maxW) break; out = next; }
  return out ? out + '..' : '';
}

// ---------------------------------------------------------------- listening

/** Turns the analyser's spectrum into a few slow, readable signals: level, bands, beats, onsets and drops. */
export class Ears {
  constructor() {
    this.level = 0; this.bass = 0; this.mid = 0; this.treble = 0;
    this.bins = new Float32Array(16);
    this.peak = { bass: 0.6, mid: 0.5, treble: 0.4, bins: 0.6 };
    this.avgB = 0; this.avgM = 0;
    this.beat = false; this.onset = false; this.drop = false;
    this.beatAge = 99; this.lastBeat = -9; this.lastOnset = -9; this.lastDrop = -9; this.beats = 0;
    this.energy = 0.5;   // a slow average: is this a lively song or a calm one?
    this.quiet = 0;
    this.edges = null;
  }
  update(spec, sampleRate, playing, t) {
    this.beat = this.onset = this.drop = false;
    { const a = this.beatAge + F20, r = Math.round(a); this.beatAge = Math.abs(a - r) < 1e-6 ? r : a; }
    if (spec) {
      const n = spec.length;
      if (!this.edges || this.edges.n !== n || this.edges.sr !== sampleRate) {
        const bin = f => Math.max(1, Math.min(n - 1, Math.round(f / (sampleRate / 2) * n)));
        this.edges = {
          n, sr: sampleRate,
          bass: [bin(40), bin(160)], mid: [bin(300), bin(2000)], treble: [bin(3000), bin(10000)],
          bins: Array.from({ length: 17 }, (_, i) => bin(45 * (11000 / 45) ** (i / 16))),
        };
        for (let i = 1; i < 17; i++) if (this.edges.bins[i] <= this.edges.bins[i - 1]) this.edges.bins[i] = this.edges.bins[i - 1] + 1;
      }
      const e = this.edges;
      const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += spec[i]; return s / Math.max(1, b - a) / 255; };
      const norm = (v, key) => {
        this.peak[key] = Math.max(v, this.peak[key] * mul20(0.997), 0.12);
        return clamp((v - this.peak[key] * 0.45) / (this.peak[key] * 0.55));
      };
      const b = norm(avg(...e.bass), 'bass'), m = norm(avg(...e.mid), 'mid'), tr = norm(avg(...e.treble), 'treble');
      this.bass = Math.max(b, this.bass * mul20(0.82));
      this.mid = Math.max(m, this.mid * mul20(0.85));
      this.treble = Math.max(tr, this.treble * mul20(0.8));
      let top = 0;
      const raw = [];
      for (let i = 0; i < 16; i++) { const v = avg(e.bins[i], e.bins[i + 1]); raw.push(v); top = Math.max(top, v); }
      this.peak.bins = Math.max(top, this.peak.bins * mul20(0.997), 0.15);
      for (let i = 0; i < 16; i++) this.bins[i] = Math.max(clamp((raw[i] - this.peak.bins * 0.35) / (this.peak.bins * 0.65)), this.bins[i] - 0.06 * F20);
      this.level = this.level * mul20(0.7) + clamp((b + m + tr) / 2.2) * ease20(0.3);
      if (b > this.avgB + 0.2 && b > 0.45 && t - this.lastBeat > 0.28) { this.beat = true; this.lastBeat = t; this.beatAge = 0; this.beats++; }
      if (b > this.avgB + 0.42 && b > 0.85 && t - this.lastDrop > 6) { this.drop = true; this.lastDrop = t; }
      if (m > this.avgM + 0.16 && m > 0.35 && t - this.lastOnset > 0.2) { this.onset = true; this.lastOnset = t; }
      this.avgB = this.avgB * mul20(0.9) + b * ease20(0.1);
      this.avgM = this.avgM * mul20(0.88) + m * ease20(0.12);
    } else if (playing) {
      const s = (Math.sin(t * 2.3) + Math.sin(t * 3.7) * 0.5) / 1.5;
      this.level = 0.45 + s * 0.12; this.bass = 0.45 + s * 0.2; this.mid = 0.4 + Math.sin(t * 5.1) * 0.15; this.treble = 0.3;
      for (let i = 0; i < 16; i++) this.bins[i] = clamp(0.35 + Math.sin(t * (2 + i * 0.37) + i) * 0.3);
      if (t - this.lastBeat > 0.5) { this.beat = true; this.lastBeat = t; this.beatAge = 0; this.beats++; }
      if (t - this.lastOnset > 0.7) { this.onset = true; this.lastOnset = t; }
    } else {
      this.level *= mul20(0.9); this.bass *= mul20(0.9); this.mid *= mul20(0.9); this.treble *= mul20(0.9);
      for (let i = 0; i < 16; i++) this.bins[i] *= mul20(0.85);
    }
    if (playing) this.energy = this.energy * mul20(0.995) + this.level * ease20(0.005);
    this.quiet = playing && this.level < 0.32 ? this.quiet + 1 / FPS : 0;
  }
}

// ---------------------------------------------------------------- sky

export { phaseOf } from './phase.js';   // (dawn, day, dusk, night: shared with the app's brain)
export const SKY = {
  night: ['#0B0A1A', '#121030', '#1B1840', '#272252'],
  dawn: ['#1E1A40', '#5B3A6B', '#C2607A', '#F2A65A'],
  day: ['#3B8BCF', '#5AA4DC', '#83BEE8', '#B4DAF2'],
  dusk: ['#1C1A3E', '#4E2E62', '#B24E6A', '#F08A4B'],
  rain: ['#121220', '#191928', '#222234', '#2B2B3F'],
  space: ['#05040E', '#0A0820', '#120C2E', '#1A1238'],
  water: ['#2A7AA8', '#1A5A88', '#104068', '#082A4A'],
  synth: ['#1A0A2E', '#3A0E5A', '#8A1E7A', '#F25A8A'],
  bazaar: ['#2A1610', '#3A2014', '#4A2A1A', '#5A341E'],
};
export function drawSky(px, x0, y0, w, h, bands) {
  for (let y = 0; y < h; y++) {
    const f = y / Math.max(1, h - 1) * (bands.length - 1);
    const i = Math.min(bands.length - 2, Math.floor(f));
    const fr = f - i;
    const a = col(bands[i]), b = col(bands[i + 1]);
    const yy = y0 + y;
    if (yy < 0 || yy >= px.h) continue;
    for (let x = Math.max(0, x0); x < Math.min(px.w, x0 + w); x++) px.buf[yy * px.w + x] = fr > bayer(x, yy) ? b : a;
  }
}
export function moonPhase(date) {
  const days = date.getTime() / 86400000 - 10962.76;
  return (((days % 29.530588) + 29.530588) % 29.530588) / 29.530588;
}
export function celestial(W, horizon, hour) {
  const day = hour >= 6 && hour < 19;
  const p = clamp(day ? (hour - 6) / 13 : (((hour - 19) + 24) % 24) / 11);
  return { kind: day ? 'sun' : 'moon', x: Math.round(W * (0.12 + 0.76 * p)), y: Math.round(horizon - 5 - Math.sin(p * Math.PI) * (horizon - 14)) };
}
export function drawCelestial(px, cel, moon) {
  if (cel.kind === 'sun') { px.disc(cel.x, cel.y, 4, '#FFD27A'); px.disc(cel.x, cel.y, 2.6, '#FFF1C4'); return; }
  const r = 4, k = Math.cos(2 * Math.PI * moon);
  for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) {
    const nx = (i + 0.5) / r, ny = (j + 0.5) / r;
    if (nx * nx + ny * ny > 1) continue;
    const xt = k * Math.sqrt(1 - ny * ny);
    px.set(cel.x + i, cel.y + j, (moon < 0.5 ? nx > xt : nx < -xt) ? '#F1EBD0' : '#34315A');
  }
}

// ---------------------------------------------------------------- sprites

export const NOTE = ['..XX', '..X.', '..X.', 'XXX.', 'XX..'];
export const BIRD = [['X.X', '.X.'], ['.X.', 'X.X']];
export const GULL = [['X...X', '.XXX.'], ['.XXX.', 'X...X']];
export const STORK = [['XX...XX', '..XXX..', '...X...'], ['...X...', '..XXX..', 'XX...XX']];
export const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
export const HEART3 = ['X.X', 'XXX', '.X.'];
export const FERRY = ['......kk......', '......rr......', '..wwwwwwwwww..', '.wbwbwbwbwbww.', 'wwwwwwwwwwwwww', '.hhhhhhhhhhhh.'];
export const PLANE = ['....WWWW...', '.RRRRRRRRT.', 'PRRRRRRRRTT', '....WWWW...', '....d..d...'];
export const HELI = ['RRRRRRRRR', '....X....', '.XXXX..XX', 'XXbbX.XX.', '.XXXX....', '..X..X...'];
export const BALLOON = ['..AAAAA..', '.ABBABBA.', 'AABBABBAA', 'AABBABBAA', 'AABBABBAA', '.AABABAA.', '..AABAA..', '...AAA...', '...l.l...', '...l.l...', '...kkk...', '...kkk...'];
export const CAT = [['.......X.X', 'T......XXX', 'T.....XXEX', '.XXXXXXXX.', '.XXXXXXX..', '.X.X..X.X.'], ['.......X.X', '.T.....XXX', 'T.....XXEX', '.XXXXXXXX.', '.XXXXXXX..', '..X.X.X.X.']];
export const CAT_SIT = ['......X.X', 'T.....XXX', 'T....XXEX', 'T..XXXXX.', '.XXXXXXX.', '.XXXXXXX.'];
export const PAPER_PLANE = ['XX...', '.XXXX', 'XX...'];
export const FISH = [['.XX.X', 'XXXXX', '.XX.X'], ['.XX..', 'XXXXX', '.XX..']];

// a person seen from the side, 5×10: head, shirt, vest, trousers; legs move with `step`.
// o.sit draws them seated, o.arm 'up' waves, o.dress gives a long dress, o.flip faces them left.
export function drawPerson(px, x, y, o = {}) {
  const skin = o.skin || '#E2B48A', shirt = o.shirt || '#F3EEE4', vest = o.vest || '#B5302A', pants = o.pants || '#2A2420', hair = o.hair || '#2A1A12';
  x = Math.round(x); y = Math.round(y);
  px.rect(x + 1, y, 3, 1, hair); px.rect(x + 1, y + 1, 3, 2, skin); px.set(o.flip ? x + 3 : x + 1, y + 1, hair);
  if (o.dress) {
    px.rect(x, y + 3, 5, 3, o.dress); px.rect(x - 1, y + 6, 7, 4, o.dress);
    if (o.veil) { px.rect(x, y, 5, 1, o.veil); px.rect(x - 1, y + 1, 1, 5, o.veil); }
  } else {
    px.rect(x, y + 3, 5, 3, shirt); px.rect(x + 1, y + 3, 3, 3, vest);
    if (o.sit) { px.rect(x + 1, y + 6, 4, 1, pants); px.rect(x + (o.flip ? 0 : 4), y + 7, 1, 3, pants); }
    else {
      px.rect(x + 1, y + 6, 3, 1, pants);
      const s = o.step || 0;
      if (s === 1) { px.rect(x, y + 7, 1, 3, pants); px.rect(x + 3, y + 7, 1, 3, pants); }
      else if (s === 2) { px.rect(x + 1, y + 7, 1, 3, pants); px.rect(x + 4, y + 7, 1, 2, pants); px.set(x + 4, y + 8, pants); }
      else { px.rect(x + 1, y + 7, 1, 3, pants); px.rect(x + 3, y + 7, 1, 3, pants); }
    }
  }
  if (o.arm === 'up') { const ax = o.flip ? x - 1 : x + 5; px.set(ax, y + 3, shirt); px.set(ax, y + 2, skin); px.set(ax, y + 1, skin); }
}
/** A random but repeatable look for a passer-by. */
export function personLook(n) {
  const pick2 = (arr, k) => arr[Math.floor(noise(n, k, 81) * arr.length)];
  return {
    skin: pick2(['#E2B48A', '#C8946A', '#8A5A3A', '#F0C8A0', '#A8744A'], 1),
    hair: pick2(['#2A1A12', '#5A3A22', '#1A1A1A', '#C8963A', '#8A8A90'], 2),
    shirt: pick2(['#F3EEE4', '#3A6AA8', '#E2553A', '#F2B23E', '#3AA197', '#8A5AC8', '#2A2420'], 3),
    vest: pick2(['#B5302A', '#2A4A8A', '#3A6A3A', '#5A3A2A', '#C04AA0', '#E0A630', '#1E6A65'], 4),
    pants: pick2(['#2A2420', '#2A3A5A', '#5A4A3A', '#3A3A44'], 5),
  };
}

export const CAMEL = [
  ['..........HH.', '.........HHHE', '.........HH..', '..BB.....H...', '.BBBB...HH...', 'BBBBBBBBBB...', 'BBBBBBBBBB...', '.B.B...B.B...', '.B.B...B.B...', '.B.B...B.B...'],
  ['..........HH.', '.........HHHE', '.........HH..', '..BB.....H...', '.BBBB...HH...', 'BBBBBBBBBB...', 'BBBBBBBBBB...', '..BB...BB....', '..B.B...B.B..', '..B.B...B.B..'],
];
export const DEER = [['.A.A......', '..A.......', '.HHH......', 'HHHE......', '..HHHHHHH.', '..HHHHHHHT', '..H.H..H.H', '..H.H..H.H'], ['.A.A......', '..A.......', '.HHH......', 'HHHE......', '..HHHHHHH.', '..HHHHHHHT', '...HH..HH.', '..H..H.H.H']];
export const FOX = ['X..X..', 'XXXX..', 'XEXX..', '.XXX.T', '.XXXXT', '.X.X.W'];
export const RABBIT = ['.X.X', '.X.X', 'XXXX', 'XEXX', 'XXXX', '.XX.'];
export const OWL = ['O..O', 'OOOO', 'YOOY', 'OBBO', '.OO.'];
export const BOTTLE = ['.c.', '.g.', 'ggg', 'gpg', 'gpg', 'ggg'];

/** A bicycle, wheels at y - 4; the spokes turn when it's moving. */
export function drawBike(px, x, y, t, color = '#2A4A8A', basket = true) {
  const spin = Math.floor(t * 10) % 2;
  for (const wx of [x + 1, x + 13]) { px.arc(wx, y - 4, 4, 0, Math.PI * 2, '#1A1A1A'); px.line(wx - (spin ? 3 : 0), y - 4 - (spin ? 0 : 3), wx + (spin ? 3 : 0), y - 4 + (spin ? 0 : 3), '#6A6A70'); }
  px.line(x + 1, y - 4, x + 6, y - 9, color); px.line(x + 6, y - 9, x + 13, y - 4, color); px.line(x + 6, y - 9, x + 11, y - 9, color);
  px.line(x + 11, y - 9, x + 13, y - 4, color); px.line(x + 5, y - 9, x + 4, y - 11, color); px.rect(x + 2, y - 12, 4, 1, '#3A2A22');
  px.line(x + 11, y - 9, x + 12, y - 13, color); px.rect(x + 11, y - 13, 3, 1, '#1A1A1A');
  if (basket) { px.rect(x + 13, y - 12, 4, 3, '#8A5A2A'); px.set(x + 14, y - 13, '#E2302A'); px.set(x + 16, y - 13, '#F2D23E'); }
}

// ---------------------------------------------------------------- the little radio and everything it can wear

// 34 things to collect, from the first 10 notes to 100,000 (at about 20 notes a minute: an hour, a day, a few weeks...).
// One item per slot is worn at a time; by default the newest one, and the wardrobe can change that.
export const ITEMS = [
  { at: 10, id: 'scarf', slot: 'neck' }, { at: 25, id: 'shades', slot: 'eyes' }, { at: 50, id: 'sneakers', slot: 'feet' },
  { at: 80, id: 'phones', slot: 'ears' }, { at: 120, id: 'cap', slot: 'head' }, { at: 175, id: 'cape', slot: 'back' },
  { at: 250, id: 'bow', slot: 'neck' }, { at: 350, id: 'star', slot: 'antenna' }, { at: 500, id: 'sparkle', slot: 'trail' },
  { at: 700, id: 'mint', slot: 'body' }, { at: 1000, id: 'crown', slot: 'head' }, { at: 1300, id: 'bird', slot: 'pet' },
  { at: 1700, id: 'monocle', slot: 'eyes' }, { at: 2200, id: 'wings', slot: 'back' }, { at: 2800, id: 'notes', slot: 'trail' },
  { at: 3500, id: 'heart', slot: 'antenna' }, { at: 4500, id: 'navy', slot: 'body' }, { at: 5500, id: 'tophat', slot: 'head' },
  { at: 7000, id: 'cat', slot: 'pet' }, { at: 8500, id: 'goldshoes', slot: 'feet' }, { at: 10000, id: 'rainbow', slot: 'trail' },
  { at: 12500, id: '3d', slot: 'eyes' }, { at: 15000, id: 'jetpack', slot: 'back' }, { at: 18000, id: 'fez', slot: 'head' },
  { at: 22000, id: 'nazar', slot: 'neck' }, { at: 27000, id: 'pink', slot: 'body' }, { at: 33000, id: 'halo', slot: 'aura' },
  { at: 40000, id: 'puppy', slot: 'pet' }, { at: 48000, id: 'comet', slot: 'trail' }, { at: 57000, id: 'diamond', slot: 'antenna' },
  { at: 67000, id: 'wizard', slot: 'head' }, { at: 78000, id: 'gold', slot: 'body' }, { at: 90000, id: 'stars', slot: 'aura' },
  { at: 100000, id: 'rainbowcoat', slot: 'body' },
];
/** What the radio wears: the newest unlocked item in each slot, unless the wardrobe says otherwise ('none' = nothing there). */
export function outfitFor(count, chosen = {}) {
  const wear = {};
  for (const it of ITEMS) if (count >= it.at) wear[it.slot] = it.id;
  for (const [slot, id] of Object.entries(chosen || {})) {
    if (id === 'none') delete wear[slot];
    else if (ITEMS.some(i => i.id === id && i.slot === slot && count >= i.at)) wear[slot] = id;
  }
  return wear;
}

export const MC = { D: '#1F1A16', B: '#E2553A', S: '#B23A22', F: '#F6ECD8', G: '#7A2E22' };
const COATS = {
  mint: { D: '#1F1A16', B: '#6ACFAE', S: '#3A9A7E', F: '#F6ECD8', G: '#2A6A56' },
  navy: { D: '#12121E', B: '#3A4A8A', S: '#26306A', F: '#EEF0FA', G: '#1A2050' },
  pink: { D: '#2A1420', B: '#F28AB8', S: '#C85A8E', F: '#FFF0F6', G: '#8A3A60' },
  gold: { D: '#3A2A10', B: '#F2B23E', S: '#C98A2E', F: '#FFF4D8', G: '#8A5A1A' },
};
export const RAINBOW = ['#E2553A', '#F28A3E', '#F2D23E', '#5AB46A', '#3AA197', '#5A8AE0', '#A86AE0'];
export function coatOf(wear, tick = 0) {
  if (wear?.body === 'rainbowcoat') { const i = Math.floor(tick / 3) % RAINBOW.length; return { D: '#1F1A16', B: RAINBOW[i], S: RAINBOW[(i + 1) % RAINBOW.length], F: '#FFFFFF', G: '#3A2A50' }; }
  return COATS[wear?.body] || MC;
}
const BODY = ['..DDDDDDD..', '.DBBBBBBBD.', 'DBFFFFFFFBD', 'DBFFFFFFFBD', 'DBFFFFFFFBD', 'DBBBBBBBBBD', 'DBGBGBGBGBD', 'DSBBBBBBBSD', '.DDDDDDDDD.'];
export const MOX = 4, MOY = 9;   // where the body's top-left sits inside the 19×22 sprite

const WING_UP = [[-1, 4], [-2, 3], [-3, 2], [-4, 1], [-2, 4], [-3, 3], [-4, 2], [-3, 4]];
const WING_DOWN = [[-1, 5], [-2, 5], [-3, 6], [-4, 7], [-2, 6], [-3, 7], [-4, 6], [-3, 5]];

/** The little radio, with whatever it's wearing. o.wear = { slot: item }, o.hat = a hat this place puts on it. */
export function heroSprite(o) {
  const g = new Px(19, 22);
  const s = (x, y, c) => g.set(x + MOX, y + MOY, c);
  const w = o.wear || {};
  const C = coatOf(w, o.tick);
  const sit = o.pose === 'sit';
  // on its back
  if (w.back === 'cape' && !sit) {
    const flap = o.frame & 1;
    for (let y = 2; y < 11; y++) { const n = 1 + Math.floor((y - 2) / 3) + (flap && y > 6 ? 1 : 0); for (let i = 0; i < n; i++) s(-1 - i, y, y % 4 === 0 ? '#8A1A2A' : '#B5302A'); }
  }
  if (w.back === 'wings') {
    const pts = (o.frame & 1) || o.cheer ? WING_UP : WING_DOWN;
    for (const [x, y] of pts) { const c = x === -4 ? '#B8B8C8' : '#F8F8FF'; s(x, y, c); s(10 - x, y, c); }
  }
  if (w.back === 'jetpack') {
    for (let y = 3; y < 9; y++) for (let x = -3; x < 0; x++) s(x, y, x === -3 || y === 3 ? '#5A5A68' : '#9A9AAA');
    s(-2, 9, '#3A3A44');
    if (o.thrust) { s(-2, 10, '#FFF1B0'); s(-2, 11, '#F2B23E'); s(-3, 11, '#E2553A'); s(-2, 12, '#E2553A'); }
  }
  // the body
  BODY.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] !== '.') s(x, y, C[row[x]]); });
  if (o.pulse) for (const x of [2, 4, 6, 8]) s(x, 6, '#FF9A7A');
  // the face
  if (o.sleep) { s(3, 3, '#9A8A7A'); s(7, 3, '#9A8A7A'); s(5, 4, '#9A8A7A'); }
  else {
    const eye = o.blink ? '#C9B79A' : C.D;
    s(3 + (o.look || 0), 3, eye); s(7 + (o.look || 0), 3, eye);
    if (o.mouth === 'o') s(5, 4, '#7A2E22');
    else if (o.mouth === 'shh') { s(5, 4, C.D); s(5, 5, C.D); }
    else { s(4, 4, C.D); s(5, 4, '#E2553A'); s(6, 4, C.D); }
    if (w.eyes === 'shades') { for (let x = 2; x <= 8; x++) s(x, 3, C.D); s(3, 3, '#4A4A66'); s(7, 3, '#4A4A66'); }
    if (w.eyes === 'monocle') {
      for (const [x, y] of [[6, 2], [7, 2], [8, 2], [6, 3], [8, 3], [6, 4], [7, 4], [8, 4]]) s(x, y, '#E0B040');
      s(6, 2, '#FFF6D8'); s(9, 5, '#C9A04A'); s(9, 6, '#C9A04A'); s(10, 7, '#C9A04A');
    }
    if (w.eyes === '3d') { for (let x = 2; x <= 8; x++) s(x, 2, '#F4F4F4'); s(2, 3, '#E2302A'); s(3, 3, '#E2302A'); s(4, 3, '#E2302A'); s(6, 3, '#3AC8E8'); s(7, 3, '#3AC8E8'); s(8, 3, '#3AC8E8'); s(5, 3, '#F4F4F4'); }
  }
  // round the neck
  if (w.neck === 'scarf') { for (let x = 1; x <= 9; x++) s(x, 8, '#3AA197'); s(1, 9, '#3AA197'); s(0, 10 - (o.frame & 1), '#2E8C84'); }
  if (w.neck === 'bow') { s(3, 8, '#E2302A'); s(4, 8, '#E2302A'); s(6, 8, '#E2302A'); s(7, 8, '#E2302A'); s(5, 8, '#8A1A1A'); s(3, 7, '#E2302A'); s(7, 7, '#E2302A'); }
  if (w.neck === 'nazar') { for (let x = 1; x <= 9; x++) s(x, 8, '#F3E6CC'); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s(5 + dx, 10 + dy, dx || dy ? '#1E4AB8' : '#101028'); s(4, 9, '#BFE0FF'); }
  // ears
  if (w.ears === 'phones' || o.phones) {
    for (let x = 1; x <= 9; x++) s(x, -1, '#2A2A33');
    for (const y of [2, 3, 4]) { s(-1, y, '#3AA197'); s(11, y, '#3AA197'); }
    s(0, 0, '#2A2A33'); s(10, 0, '#2A2A33'); s(-1, 1, '#2A2A33'); s(11, 1, '#2A2A33');
  }
  // the head: a hat this place gives it wins over what it's collected
  const head = o.hat || w.head;
  if (head === 'paper') {
    for (let x = 2; x <= 8; x++) s(x, -1, '#EDE6D8');
    for (let x = 3; x <= 7; x++) s(x, -2, '#EDE6D8');
    for (let x = 4; x <= 6; x++) s(x, -3, '#EDE6D8');
    s(5, -4, '#EDE6D8'); s(2, -1, '#B8B0A0'); s(8, -1, '#B8B0A0'); s(4, -2, '#8A8A9A');
  } else if (head === 'fedora') {
    for (let x = 0; x <= 10; x++) s(x, -1, '#2A2420');
    for (let x = 2; x <= 8; x++) { s(x, -2, '#B23A22'); s(x, -3, '#2A2420'); }
    for (let x = 3; x <= 7; x++) s(x, -4, '#2A2420');
  } else if (head === 'nightcap') {
    for (let x = 1; x <= 9; x++) s(x, -1, '#3A5AA8');
    for (let x = 2; x <= 7; x++) s(x, -2, x % 2 ? '#F3EEE4' : '#3A5AA8');
    for (let x = 5; x <= 9; x++) s(x, -3, '#3A5AA8');
    s(10, -2, '#3A5AA8'); s(11, -1, '#F3EEE4'); s(12, -1, '#F3EEE4');
  } else if (head === 'straw') {
    for (let x = -1; x <= 11; x++) s(x, -1, '#E8C878');
    for (let x = 2; x <= 8; x++) { s(x, -2, '#B5302A'); s(x, -3, '#E8C878'); }
    for (let x = 3; x <= 7; x++) s(x, -4, '#D8B060');
  } else if (head === 'beanie') {
    for (let x = 1; x <= 9; x++) { s(x, -1, '#3AA197'); s(x, 0, x % 2 ? '#F3EEE4' : '#3AA197'); }
    for (let x = 2; x <= 8; x++) s(x, -2, '#3AA197');
    s(5, -3, '#F3EEE4');
  } else if (head === 'cap') {
    for (let x = 1; x <= 8; x++) { s(x, -1, '#C83A2A'); s(x, -2, x > 1 && x < 8 ? '#E2553A' : '#C83A2A'); }
    for (let x = 9; x <= 12; x++) s(x, -1, '#8A1E14');
    s(4, -3, '#E2553A'); s(5, -3, '#E2553A'); s(5, -2, '#F3E6CC');
  } else if (head === 'crown') {
    for (let x = 2; x <= 8; x++) s(x, -1, '#F2B23E');
    for (const x of [2, 5, 8]) { s(x, -2, '#F2B23E'); s(x, -3, '#FFE08A'); }
    s(5, -1, '#E2553A');
  } else if (head === 'tophat') {
    for (let x = 0; x <= 10; x++) s(x, -1, '#1A1A22');
    for (let y = -6; y <= -2; y++) for (let x = 2; x <= 8; x++) s(x, y, y === -2 ? '#B23A22' : '#1A1A22');
    s(3, -6, '#3A3A48');
  } else if (head === 'fez') {
    for (let y = -4; y <= -1; y++) for (let x = (y < -2 ? 3 : 2); x <= (y < -2 ? 7 : 8); x++) s(x, y, '#C8302A');
    s(5, -5, '#1A1A1A'); s(6, -5, '#1A1A1A'); s(7, -4, '#1A1A1A'); s(8, -3, '#1A1A1A'); s(8, -2, '#F2B23E');
  } else if (head === 'conical') {   // a woven conical hat
    for (let x = -2; x <= 12; x++) s(x, -1, x % 3 === 0 ? '#C8AE76' : '#E8D49A');
    for (let x = 0; x <= 10; x++) s(x, -2, x % 3 === 1 ? '#D8C08A' : '#EEDCA6');
    for (let x = 2; x <= 8; x++) s(x, -3, '#F2E2B2');
    for (let x = 4; x <= 6; x++) s(x, -4, '#F4E6BA');
    s(5, -5, '#F6EAC4');
  } else if (head === 'chullo') {   // a knitted Andean hat with ear flaps and a pompom
    for (let x = 1; x <= 9; x++) { s(x, -1, x % 2 ? '#E2302A' : '#F2B23E'); s(x, -2, '#E2302A'); }
    for (let x = 2; x <= 8; x++) s(x, -3, x % 3 === 0 ? '#F3EEE4' : '#3AA197');
    for (let x = 4; x <= 6; x++) s(x, -4, '#E2302A');
    s(5, -5, '#F2B23E');
    for (const x of [-1, 11]) { s(x, 0, '#E2302A'); s(x, 1, '#E2302A'); s(x, 2, '#F2B23E'); s(x, 3, '#F2B23E'); }
  } else if (head === 'aviator') {   // a leather flying cap, goggles pushed up
    for (let x = 1; x <= 9; x++) s(x, -1, '#7A4A2A');
    for (let x = 2; x <= 8; x++) s(x, -2, '#8A5A32');
    for (let x = 3; x <= 7; x++) s(x, -3, '#7A4A2A');
    for (const x of [2, 4, 5, 6, 8]) s(x, -2, '#3A3A3A');
    s(3, -2, '#9AD8F0'); s(7, -2, '#9AD8F0');
    for (const x of [-1, 11]) { s(x, 0, '#7A4A2A'); s(x, 1, '#7A4A2A'); }
  } else if (head === 'wizard') {
    for (let x = 0; x <= 10; x++) s(x, -1, '#3A2A6A');
    for (let k = 0; k < 7; k++) { const half = Math.max(0, 3 - Math.floor(k / 2)); for (let x = 5 - half; x <= 5 + half; x++) s(x + Math.floor(k / 3), -2 - k, '#4A3A8A'); }
    s(4, -3, '#F2D23E'); s(6, -5, '#F2D23E'); s(7, -8, '#F2D23E');
  }
  // the antenna pokes through anything, with whatever sits on its tip
  const ab = o.bob ? 1 : 0, tx = 8 + ab, ty = -4;
  if (!o.noAntenna) { s(7, -1, C.D); s(8, -2, C.D); s(tx, -3, C.D); }
  if (w.antenna === 'star') { s(tx, ty - 1, '#FFE08A'); s(tx - 1, ty, '#FFE08A'); s(tx, ty, '#FFF6D8'); s(tx + 1, ty, '#FFE08A'); s(tx, ty + 1, '#F2B23E'); }
  else if (w.antenna === 'heart') { s(tx - 1, ty - 1, '#E2553A'); s(tx + 1, ty - 1, '#E2553A'); s(tx - 1, ty, '#E2553A'); s(tx, ty, '#FF7A8A'); s(tx + 1, ty, '#E2553A'); s(tx, ty + 1, '#E2553A'); }
  else if (w.antenna === 'diamond') { s(tx, ty - 1, '#BFF4FF'); s(tx - 1, ty, '#7AE8FF'); s(tx, ty, '#FFFFFF'); s(tx + 1, ty, '#3AB8E8'); s(tx, ty + 1, '#3AB8E8'); }
  else if (!o.noAntenna) s(tx, ty, w.body === 'gold' ? '#FFFFFF' : o.glow ? '#FFF1B0' : '#F2B23E');
  // arms
  if (o.cheer) { s(-1, 5, C.D); s(-2, 4, C.D); s(-2, 3, C.D); s(11, 5, C.D); s(12, 4, C.D); s(12, 3, C.D); }
  else if (o.wave) { s(-1, 6, C.D); s(11, 5, C.D); s(12, 4, C.D); s(12, 3, C.D); }
  else if (!sit) { s(-1, 6, C.D); s(11, 6, C.D); }
  // legs and shoes
  const shoes = w.feet === 'sneakers' || w.feet === 'goldshoes';
  const shoe = w.feet === 'sneakers' ? '#E2302A' : '#F2B23E', toe = w.feet === 'sneakers' ? '#F4F4F4' : '#FFF4C0';
  if (o.pose === 'walk' || o.pose === 'stand') {
    s(3, 9, C.D); s(7, 9, C.D);
    const odd = o.pose === 'walk' && o.frame & 1;
    if (shoes) {
      for (const x0 of odd ? [1, 7] : [2, 6]) { s(x0, 10, shoe); s(x0 + 1, 10, shoe); s(x0 + 2, 10, toe); }
      s(4, 9, shoe); s(8, 9, shoe);
      if (w.feet === 'goldshoes' && Math.floor((o.tick || 0) / 4) % 3 === 0) s(odd ? 9 : 8, 10, '#FFFFFF');
    } else (odd ? [2, 3, 7, 8] : [3, 4, 7, 8]).forEach(x => s(x, 10, C.D));
  } else if (sit && shoes) { s(10, 8, shoe); s(11, 8, shoe); s(12, 8, toe); s(10, 7, shoe); }
  return g;
}

/** A tiny radio face for windows and portholes: 8×6 with the antenna. */
export function heroFace(px, x, y, o) {
  const C = coatOf(o.wear, o.tick);
  px.rect(x, y, 8, 5, C.B); px.rect(x + 1, y + 1, 6, 3, C.F);
  const eye = o.sleep ? '#9A8A7A' : o.blink ? '#C9B79A' : C.D;
  px.set(x + 2, y + 2, eye); px.set(x + 5, y + 2, eye);
  if (o.wear?.eyes === 'shades' && !o.sleep) px.rect(x + 1, y + 2, 6, 1, C.D);
  if (!o.sleep) px.set(x + 3, y + 3, o.mouth === 'o' ? '#7A2E22' : C.D);
  px.set(x + 6, y - 1, C.D); px.set(x + 7, y - 2, o.wear?.antenna === 'heart' ? '#E2553A' : o.wear?.antenna === 'diamond' ? '#7AE8FF' : o.glow ? '#FFF1B0' : '#F2B23E');
}

// ---- pets, trails and auras live around the radio

export const BIRD_PET = [['.YY.', 'YYYO', '.YY.'], ['Y..Y', '.YYO', '.YY.']];
export const PUPPY = [['.......BB', 'B.....BBE', 'B....BBBN', '.BBBBBBB.', '.BBBBBBB.', '.B.B..B.B'], ['.......BB', '.B....BBE', 'B....BBBN', '.BBBBBBB.', '.BBBBBBB.', '..B.B.B.B']];
const CAT_PET = [['.......X.X', 'T......XXX', 'T.....XXEX', '.XXXXXXXX.', '.XXXXXXX..', '.X.X..X.X.'], ['.......X.X', '.T.....XXX', 'T.....XXEX', '.XXXXXXXX.', '.XXXXXXX..', '..X.X.X.X.']];

/** Draw a pet beside the radio. ground = where its feet go (null when there's no ground: then only the bird comes). */
export function drawPet(px, pet, hb, ground, frame, t) {
  if (pet === 'bird') {
    const x = hb.x + hb.w + 3 + Math.round(Math.sin(t * 1.7) * 2), y = hb.y - 5 + Math.round(Math.sin(t * 3.1) * 2);
    px.sprite(BIRD_PET[Math.floor(t * 6) % 2], x, y, { Y: '#F2D23E', O: '#F28A3E' });
  } else if (ground != null && pet === 'cat') px.sprite(CAT_PET[frame % 2], hb.x - 13, ground - 6, { X: '#2A2430', T: '#2A2430', E: '#F2D23E' });
  else if (ground != null && pet === 'puppy') px.sprite(PUPPY[frame % 2], hb.x - 12, ground - 6, { B: '#A8743A', E: '#1A1A1A', N: '#1A1A1A' });
}
/** Draw a trail behind the radio; returns particles to add for the sparkly ones. */
export function drawTrail(px, trail, hb, t, f) {
  const x0 = hb.x - 1, cy = hb.y + 5, out = [];
  if (trail === 'rainbow') for (let i = 0; i < 6; i++) for (let k = 1; k < 32; k++) { const y = cy - 3 + i + Math.round(Math.sin((k + t * 10) * 0.25)); if (bayer(x0 - k, y) < 1.15 - k / 32) px.set(x0 - k, y, RAINBOW[i]); }
  if (trail === 'comet') for (let k = 1; k < 28; k++) for (let j = -2; j <= 2; j++) if (bayer(x0 - k, cy + j) < 1 - k / 28 - Math.abs(j) * 0.18) px.set(x0 - k, cy + j, k < 6 ? '#FFF1B0' : k < 15 ? '#F2B23E' : '#E2553A');
  if (trail === 'sparkle' && TICK20 && f % 3 === 0) out.push({ x: x0 - 2, y: cy + Math.sin(t * 5) * 3, vx: -0.5, vy: Math.random() * 0.6 - 0.3, g: 0, life: 0, max: 14, c: Math.random() < 0.5 ? '#FFF6D8' : '#F2B23E', plus: true });
  if (trail === 'notes' && TICK20 && f % 7 === 0) out.push({ x: x0 - 3, y: cy - 2, vx: -0.4, vy: -0.35, g: 0, life: 0, max: 30, c: RAINBOW[Math.floor(f / 7) % RAINBOW.length], note: true });
  return out;
}
export function drawAura(px, aura, hb, t, tall = 0) {
  if (aura === 'halo') {
    const y = hb.y - 8 - tall, x = hb.x + 2;
    px.rect(x, y, 7, 1, '#FFE08A'); px.set(x - 1, y + 1, '#FFE08A'); px.set(x + 7, y + 1, '#FFE08A'); px.rect(x, y + 2, 7, 1, '#E8B84A');
  } else if (aura === 'stars') {
    const cx = hb.x + hb.w / 2, cy = hb.y + hb.h / 2;
    for (let k = 0; k < 3; k++) {
      const a = t * 2 + k * 2.094, x = Math.round(cx + Math.cos(a) * 12), y = Math.round(cy + Math.sin(a) * 8);
      px.set(x, y, '#FFFFFF'); px.set(x - 1, y, '#FFE08A'); px.set(x + 1, y, '#FFE08A'); px.set(x, y - 1, '#FFE08A'); px.set(x, y + 1, '#FFE08A');
    }
  }
}
/** How much a head item sticks up (so a halo floats above it). */
export const HEAD_HEIGHT = { straw: 4, paper: 4, fedora: 4, nightcap: 3, beanie: 3, cap: 3, crown: 3, tophat: 6, fez: 5, wizard: 8, conical: 5, chullo: 5, aviator: 3 };

// ---------------------------------------------------------------- flags (9×6) for the countries the stations come from

const FC = { R: '#D2302A', W: '#F4F4F4', B: '#2A3A8A', L: '#7ABAE8', G: '#2A8A3A', Y: '#F2C83A', K: '#1A1A1A', O: '#F08A2A', M: '#8A1A2A' };
const v3 = (a, b, c) => Array(6).fill(a.repeat(3) + b.repeat(3) + c.repeat(3));
const h3 = (a, b, c) => [a, a, b, b, c, c].map(k => k.repeat(9));
const h2 = (a, b) => [a, a, a, b, b, b].map(k => k.repeat(9));
const FLAGS = {
  TR: ['RRRRRRRRR', 'RRWWRRRRR', 'RWRRRRWRR', 'RWRRRWWWR', 'RRWWRRWRR', 'RRRRRRRRR'],
  US: ['BWBWRRRRR', 'WBWBWWWWW', 'BWBWRRRRR', 'WWWWWWWWW', 'RRRRRRRRR', 'WWWWWWWWW'],
  GB: ['WBBBRBBBW', 'BWBBRBBWB', 'RRRRRRRRR', 'RRRRRRRRR', 'BWBBRBBWB', 'WBBBRBBBW'],
  FR: v3('B', 'W', 'R'), IT: v3('G', 'W', 'R'), IE: v3('G', 'W', 'O'), BE: v3('K', 'Y', 'R'), MX: v3('G', 'W', 'R'), NG: v3('G', 'W', 'G'), SN: v3('G', 'Y', 'R'),
  DE: h3('K', 'R', 'Y'), NL: h3('R', 'W', 'B'), AT: h3('R', 'W', 'R'), EG: h3('R', 'W', 'K'), GH: h3('R', 'Y', 'G'), AR: h3('L', 'W', 'L'),
  UA: h2('B', 'Y'), PL: h2('W', 'R'), ID: h2('R', 'W'),
  ES: ['RRRRRRRRR', 'YYYYYYYYY', 'YYYYYYYYY', 'YYYYYYYYY', 'YYYYYYYYY', 'RRRRRRRRR'],
  CO: ['YYYYYYYYY', 'YYYYYYYYY', 'YYYYYYYYY', 'BBBBBBBBB', 'BBBBBBBBB', 'RRRRRRRRR'],
  SE: ['BBBYBBBBB', 'BBBYBBBBB', 'YYYYYYYYY', 'BBBYBBBBB', 'BBBYBBBBB', 'BBBYBBBBB'],
  NO: ['RRWBWRRRR', 'WWWBWWWWW', 'BBBBBBBBB', 'WWWBWWWWW', 'RRWBWRRRR', 'RRWBWRRRR'],
  DK: ['RRRWRRRRR', 'RRRWRRRRR', 'WWWWWWWWW', 'RRRWRRRRR', 'RRRWRRRRR', 'RRRWRRRRR'],
  FI: ['WWWBWWWWW', 'WWWBWWWWW', 'BBBBBBBBB', 'WWWBWWWWW', 'WWWBWWWWW', 'WWWBWWWWW'],
  CH: ['RRRRRRRRR', 'RRRRWRRRR', 'RRRWWWRRR', 'RRRRWRRRR', 'RRRRRRRRR', 'RRRRRRRRR'],
  JP: ['WWWWWWWWW', 'WWWRRRWWW', 'WWRRRRRWW', 'WWRRRRRWW', 'WWWRRRWWW', 'WWWWWWWWW'],
  KR: ['WWWWWWWWW', 'WKWWRRWKW', 'WWWRRRWWW', 'WWWBBBWWW', 'WKWWBBWKW', 'WWWWWWWWW'],
  HK: ['RRRRRRRRR', 'RRRWRWRRR', 'RRRRWRRRR', 'RRRWRWRRR', 'RRRRRRRRR', 'RRRRRRRRR'],
  BR: ['GGGGGGGGG', 'GGGYYYGGG', 'GYYBBBYYG', 'GYYBBBYYG', 'GGGYYYGGG', 'GGGGGGGGG'],
  GR: ['BWBBBBBBB', 'WWWWWWWWW', 'BWBBBBBBB', 'WWWWWWWWW', 'BBBBBBBBB', 'WWWWWWWWW'],
  IL: ['WWWWWWWWW', 'BBBBBBBBB', 'WWWBBBWWW', 'WWWBBBWWW', 'BBBBBBBBB', 'WWWWWWWWW'],
  CA: ['RRWWWWWRR', 'RRWWRWWRR', 'RRWRRRWRR', 'RRWWRWWRR', 'RRWWWWWRR', 'RRWWWWWRR'],
  AU: ['WRWBBBBBB', 'RRRBBBWBB', 'WRWBBBBBB', 'BBBBBBBBW', 'BBBWBBBBB', 'BBBBBBWBB'],
  NZ: ['WRWBBBBBB', 'RRRBBBRBB', 'WRWBBBBBB', 'BBBBBBBBR', 'BBBRBBBBB', 'BBBBBBRBB'],
  AZ: ['LLLLLLLLL', 'LLLLLLLLL', 'RRRRWRRRR', 'RRRWRRRRR', 'GGGGGGGGG', 'GGGGGGGGG'],
  ZA: ['GYRRRRRRR', 'KGYRRRRRR', 'KKGGGGGGG', 'KKGGGGGGG', 'KGYBBBBBB', 'GYBBBBBBB'],
  PT: ['GGGRRRRRR', 'GGGRRRRRR', 'GGYYRRRRR', 'GGYYRRRRR', 'GGGRRRRRR', 'GGGRRRRRR'],
  CZ: ['BWWWWWWWW', 'BBWWWWWWW', 'BBBWWWWWW', 'BBBRRRRRR', 'BBRRRRRRR', 'BRRRRRRRR'],
  CL: ['BBWWWWWWW', 'BWBWWWWWW', 'BBBWWWWWW', 'RRRRRRRRR', 'RRRRRRRRR', 'RRRRRRRRR'],
  JM: ['YGGGGGGGY', 'KYGGGGGYK', 'KKYYYYYKK', 'KKYYYYYKK', 'KYGGGGGYK', 'YGGGGGGGY'],
  IN: ['OOOOOOOOO', 'OOOOOOOOO', 'WWWWBWWWW', 'WWWWWWWWW', 'GGGGGGGGG', 'GGGGGGGGG'],
  PH: ['WBBBBBBBB', 'WWBBBBBBB', 'WYWBBBBBB', 'WWWRRRRRR', 'WWRRRRRRR', 'WRRRRRRRR'],
  SG: ['RWRRRRRRR', 'WRRRRRRRR', 'RWRRRRRRR', 'WWWWWWWWW', 'WWWWWWWWW', 'WWWWWWWWW'],
  LB: ['RRRRRRRRR', 'WWWWWWWWW', 'WWWWGWWWW', 'WWWGGGWWW', 'WWWWWWWWW', 'RRRRRRRRR'],
  AE: ['RRGGGGGGG', 'RRGGGGGGG', 'RRWWWWWWW', 'RRWWWWWWW', 'RRKKKKKKK', 'RRKKKKKKK'],
  MA: ['RRRRRRRRR', 'RRRRGRRRR', 'RRRGGGRRR', 'RRRRGRRRR', 'RRRGRGRRR', 'RRRRRRRRR'],
  KE: ['KKKKKKKKK', 'WWWWWWWWW', 'RRRRMRRRR', 'RRRRMRRRR', 'WWWWWWWWW', 'GGGGGGGGG'],
};
export function drawFlag(px, code, x, y, t = 0) {
  const rows = FLAGS[code];
  if (!rows) return false;
  rows.forEach((row, j) => { for (let i = 0; i < 9; i++) px.set(x + i, y + j + (Math.floor(t * 4 + i * 0.5) % 4 === 0 && i > 2 ? 1 : 0), FC[row[i]]); });
  return true;
}

// ---------------------------------------------------------------- the glide

// Everything in the scene moves by whole scene pixels, and a scene pixel is 2 or 3 CSS pixels (more of the screen's
// own): at any frame rate the ground, walking 21 pixels a second, would jump 21 times a second, and a hop would go
// through a handful of heights. Where the screen has the pixels for it, the scene draws into a Px3 (startScene picks
// it, journey.js): it draws as Px does into buf (pixel for pixel the same picture), and each pixel also into hi, three
// times finer, where a drawing asked for between two pixels lands a third of a pixel over: a draw at x = 10.4 lands at
// 10⅓, a whole-pixel square of it still. Where the scene rounds a place itself, `sx` and `sy` (thirds) say how far,
// set around each such thing (each layer from the camera, the city sign, walkers, a story's things, the radio's hop,
// the sparks); null lets each drawing find its own. What flies goes six times finer still (fine(6), hi6). What the
// scene writes into buf by hand (the sky, the wave, the reveal) reaches hi at sync(): mir holds what the drawing put
// in buf, and a pixel of buf that differs from it was written by hand.
/** v (its alpha its own) over e, opaque or not (the soft layer's shaded edges, Px3.softY). */
function mix(v, e) {
  const a = (v >>> 24) / 255, b = 1 - a, ea = e >>> 24, ch = k => Math.round(((v >>> k) & 255) * a + ((e >>> k) & 255) * b);
  return ((Math.min(255, Math.round(a * 255 + ea * b)) << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
}
export class Px3 extends Px {
  constructor(w, h) {
    super(w, h);
    this.hi = new Uint32Array(w * h * 9); this.mir = new Uint32Array(w * h); this.sx = null; this.sy = null; this.op = null; this.sq = null;
    this.k = 3; this.tgt = this.hi; this.hi6 = null; this.used6 = false; this.y6 = [1e9, -1]; this.no6 = false; this.cf = 0; this.only1 = false; this._nz = null;
    this.sc = null; this.scf = 0; this.scb = [0, 0, -1, -1];
  }
  /** What flies: between fine(6) and fine(3) drawings go into hi6, six times finer than the scene's pixels (the
   *  screen's own pixels on a phone, where a scene pixel is 6 of them), so something rising 7 pixels a second moves
   *  40 times a second, not 7; sx, sy and at() count sixths then (k). compose() lays hi6 over hi; what's drawn after
   *  them, in front, clears hi6 under it (_un6). Where the screen hasn't the pixels for sixths (no6), it stays in hi. */
  fine(k) {
    if (this.tgt === this.sc && this.sc) this.softEnd();
    if (k === 6 && !this.no6) { this.hi6 ||= new Uint32Array(this.w * this.h * 36); this.k = 6; this.tgt = this.hi6; }
    else { this.k = 3; this.tgt = this.hi; }
  }
  _un6(X, Y, n) {   // hi6 under n x n fine pixels of hi at (X, Y): clear, as they're drawn over what flies
    const W6 = this.w * 6, H6 = this.h * 6, h6 = this.hi6, x0 = Math.max(0, X * 2), x1 = Math.min(W6, (X + n) * 2), y1 = Math.min(H6, (Y + n) * 2);
    for (let y = Math.max(0, Y * 2); y < y1; y++) h6.fill(0, y * W6 + x0, y * W6 + Math.max(x0, x1));
  }
  /** Where a fine(6) drawing went, in sixths: in hi6 the rows compose() and clear6() go over; in the soft layer (sc)
   *  the box softEnd() lays down. */
  _mark6(X0, Y0, X1, Y1) {
    if (this.tgt === this.sc && this.sc) { const b = this.scb; if (X0 < b[0]) b[0] = X0; if (Y0 < b[1]) b[1] = Y0; if (X1 > b[2]) b[2] = X1; if (Y1 > b[3]) b[3] = Y1; return; }
    this.used6 = true; const y6 = this.y6; if (Y0 < y6[0]) y6[0] = Y0; if (Y1 > y6[1]) y6[1] = Y1;
  }
  /** Soft (SOFT): what's drawn next in fine(6) goes to yf (scene pixels; y the whole pixel it's drawn at), to the
   *  sixth at or above it, and with SOFT on the rest, f of a sixth, too: its rows are laid down f of the way to the row
   *  under them (softEnd), so its top and bottom edges shade by what part of a row they cover. Something slower than a
   *  sixth a frame (the +n rising, a note's bob) then moves on every frame instead of every other one or so. */
  softY(yf, y) {
    const Y = yf * this.k;
    if (this.k !== 6 || !globalThis.SOFT) { this.sy = Math.round(Y) - y * this.k; return; }
    const F = Math.floor(Y), f = Y - F;
    this.sy = F - y * 6;
    if (f < 0.02) return;
    this.sc ||= new Uint32Array(this.w * this.h * 36);
    this.scf = f; this.scb[0] = this.scb[1] = 1e9; this.scb[2] = this.scb[3] = -1; this.tgt = this.sc;
  }
  softEnd() {
    if (this.tgt !== this.sc || !this.sc) return;
    this.tgt = this.hi6;
    const b = this.scb; if (b[2] < 0) return;
    const W6 = this.w * 6, H6 = this.h * 6, sc = this.sc, h6 = this.hi6, f = this.scf, g = 1 - f;
    const x0 = Math.max(0, b[0]), x1 = Math.min(W6 - 1, b[2]), y0 = Math.max(0, b[1]), y1 = Math.min(H6 - 1, b[3]);
    for (let Y = y0; Y <= Math.min(H6 - 1, y1 + 1); Y++) for (let X = x0; X <= x1; X++) {
      const a = Y <= y1 ? sc[Y * W6 + X] : 0, u = Y > y0 ? sc[(Y - 1) * W6 + X] : 0;
      if (!a && !u) continue;
      let v = a;
      if (a !== u) {
        const wa = a ? g : 0, wu = u ? f : 0, s = wa + wu, ch = k => Math.round((((a >>> k) & 255) * wa + ((u >>> k) & 255) * wu) / s);
        v = ((Math.round(s * 255) << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
      }
      const o = Y * W6 + X, e = h6[o];
      h6[o] = e && v >>> 24 < 255 ? mix(v, e) : v;
    }
    for (let Y = y0; Y <= y1; Y++) sc.fill(0, Y * W6 + x0, Y * W6 + x1 + 1);
    this.used6 = true; const y6 = this.y6; if (y0 < y6[0]) y6[0] = y0; if (y1 + 1 > y6[1]) y6[1] = Math.min(H6 - 1, y1 + 1);
  }
  clear6() { if (this.used6) { const w6 = this.w * 6, y6 = this.y6; this.hi6.fill(0, Math.max(0, y6[0]) * w6, Math.min(this.h * 6, y6[1] + 1) * w6); this.used6 = false; y6[0] = 1e9; y6[1] = -1; } }
  /** The picture the page shows: hi as it is (S 3), or six times finer (S 6): hi, each fine pixel 2 x 2, and over it
   *  what flies. */
  compose(out, S = 6) {
    if (S === 3) { out.set(this.hi); return; }
    const w3 = this.w * 3, h3 = this.h * 3, w6 = w3 * 2, hi = this.hi;
    for (let y = 0; y < h3; y++) {
      const r = y * w3, o = y * 2 * w6;
      for (let x = 0; x < w3; x++) { const v = hi[r + x], q = o + x * 2; out[q] = out[q + 1] = v; }
      out.copyWithin(o + w6, o, o + w6);
    }
    if (this.used6) { const h6 = this.hi6, y0 = Math.max(0, this.y6[0]) * w6, y1 = Math.min(h3 * 2, this.y6[1] + 1) * w6; for (let i = y0; i < y1; i++) { const v = h6[i]; if (v) out[i] = v >>> 24 === 255 ? v : mix(v, out[i]); } }
  }
  /** hi with what flies laid over it, three times finer (for the tests). */
  flat3() {
    const f = this.hi.slice();
    if (this.used6) { const w3 = this.w * 3, w6 = w3 * 2, h6 = this.hi6; for (let i = 0; i < f.length; i++) { const v = h6[((i / w3) | 0) * 2 * w6 + (i % w3) * 2]; if (v) f[i] = v; } }
    return f;
  }
  /** How far (thirds, or sixths in fine(6)) a drawing asked for at (x, y) lands from the whole pixel it rounds to. */
  at(x, y) {
    const k = this.k;
    return [this.sx ?? Math.round(x * k) - Math.round(x) * k, this.sy ?? Math.round(y * k) - Math.round(y) * k];
  }
  _hi(i, j, v, ox, oy) {   // the fine pixels of (i, j), moved by (ox, oy) thirds (sixths)
    const S = this.k, W3 = this.w * S, H3 = this.h * S, X = i * S + ox, Y = j * S + oy, hi = this.tgt;
    if (S === 6) this._mark6(X, Y, X + 5, Y + 5);
    if (S === 3 && X >= 0 && Y >= 0 && X <= W3 - 3 && Y <= H3 - 3) {
      let k = Y * W3 + X;
      hi[k] = hi[k + 1] = hi[k + 2] = v; k += W3; hi[k] = hi[k + 1] = hi[k + 2] = v; k += W3; hi[k] = hi[k + 1] = hi[k + 2] = v;
      return;
    }
    for (let y = Math.max(0, Y); y < Math.min(H3, Y + S); y++) for (let x = Math.max(0, X); x < Math.min(W3, X + S); x++) hi[y * W3 + x] = v;
  }
  _put(i, j, v, ox, oy) {
    if (i >= 0 && j >= 0 && i < this.w && j < this.h) { const k = j * this.w + i; this.buf[k] = v; this.mir[k] = v; }
    if (this.only1) return;
    this._hi(i, j, v, ox, oy);
    if (this.used6 && this.k === 3) this._un6(i * 3 + ox, j * 3 + oy, 3);
  }
  // (moved, a pixel just off the picture can show part of itself at its edge: e is 1 then)
  set(x, y, c) {
    const [ox, oy] = this.op || this.at(x, y);
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this._put(x, y, col(c), ox, oy);
    else if ((ox || oy) && c != null && !this.only1 && x >= -1 && y >= -1 && x <= this.w && y <= this.h) { this._hi(x, y, col(c), ox, oy); if (this.used6 && this.k === 3) this._un6(x * 3 + ox, y * 3 + oy, 3); }
  }
  rect(x, y, w, h, c) {
    const v = col(c), [ox, oy] = this.op || this.at(x, y), e = ox || oy ? 1 : 0;
    x = Math.round(x); y = Math.round(y);
    const x1 = Math.min(this.w + e, x + w), y1 = Math.min(this.h + e, y + h);
    for (let j = Math.max(-e, y); j < y1; j++) for (let i = Math.max(-e, x); i < x1; i++) this._put(i, j, v, ox, oy);
  }
  dither(x, y, w, h, c, density) {
    const v = col(c), [ox, oy] = this.op || this.at(x, y), e = ox || oy ? 1 : 0;
    x = Math.round(x); y = Math.round(y);
    const x1 = Math.min(this.w + e, x + w), y1 = Math.min(this.h + e, y + h);
    for (let j = Math.max(-e, y); j < y1; j++) for (let i = Math.max(-e, x); i < x1; i++) if (bayer(i, j) < density) this._put(i, j, v, ox, oy);
  }
  disc(cx, cy, r, c, density = 1) {
    const v = col(c), [ox, oy] = this.op || this.at(cx, cy), e = ox || oy ? 1 : 0;
    for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) {
      if ((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= r * r && i >= -e && j >= -e && i < this.w + e && j < this.h + e && (density >= 1 || bayer(i, j) < density)) this._put(i, j, v, ox, oy);
    }
  }
  // a line, an arc and a sprite set their pixels one by one: each lands as the whole does
  line(x0, y0, x1, y1, c, every) { const was = this.op; this.op = was || this.at(Math.round(x0), Math.round(y0)); super.line(x0, y0, x1, y1, c, every); this.op = was; }
  arc(cx, cy, r, a0, a1, c, skip) { const was = this.op; this.op = was || this.at(cx, cy); super.arc(cx, cy, r, a0, a1, c, skip); this.op = was; }
  sprite(rows, x, y, map, flip) { const was = this.op; this.op = was || this.at(x, y); super.sprite(rows, x, y, map, flip); this.op = was; }
  blit(src, dx, dy = 0, mode = 0) {
    const [ox, oy] = this.op || this.at(dx, dy), e = ox || oy ? 1 : 0;
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(-e, dx), x1 = Math.min(this.w + e, dx + src.w);
    const y0 = Math.max(-e, dy), y1 = Math.min(this.h + e, dy + src.h);
    for (let y = y0; y < y1; y++) {
      const so = (y - dy) * src.w;
      for (let x = x0; x < x1; x++) {
        const v = src.buf[so + (mode === 1 ? src.w - 1 - (x - dx) : x - dx)];
        if (v) { if (this.sq) this._sq(x, y, v, ox, oy, this.sq); else this._put(x, y, v, ox, oy); }
      }
    }
  }
  /** A pixel of a squashed or stretched drawing (sq: kx, ky about ax, ay, in the scene's pixels; MOTION 2, not on by
   *  default): in buf as it is, in hi its edges scaled to the nearest third, so the pixels next to it meet it with no gap. */
  _sq(i, j, v, ox, oy, q) {
    if (i >= 0 && j >= 0 && i < this.w && j < this.h) { const k = j * this.w + i; this.buf[k] = v; this.mir[k] = v; }
    const ex = a => Math.round(q.ax * 3 + (a - q.ax) * 3 * q.kx) + ox, ey = a => Math.round(q.ay * 3 + (a - q.ay) * 3 * q.ky) + oy;
    const W3 = this.w * 3, H3 = this.h * 3, X1 = Math.min(W3, ex(i + 1)), Y1 = Math.min(H3, ey(j + 1)), hi = this.hi;
    for (let Y = Math.max(0, ey(j)); Y < Y1; Y++) for (let X = Math.max(0, ex(i)); X < X1; X++) { hi[Y * W3 + X] = v; if (this.used6) this._un6(X, Y, 1); }
  }
  /** A drawing between two of its poses (TWEEN). A, the pose of this moment, goes into buf as blit puts it, so the
   *  1x picture is as it always was; in hi it is u (0 to 1) of the way to B, the next pose. kind 1 slides: a pixel that moves between the two (a foot, a cape's
   *  edge) goes to its place in B a third of a pixel at a time, from the nearest one of its colour in A. kind 2
   *  dissolves: B shows through A in the fine dots of the Bayer pattern, more of them as u grows. mode 1 mirrors. */
  tween(A, B, u, dx, dy, kind, mode = 0) {
    const [ox, oy] = this.op || this.at(dx, dy);
    dx = Math.round(dx); dy = Math.round(dy);
    const w = A.w, h = A.h, W = this.w, W3 = W * 3, H3 = this.h * 3, hi = this.hi;
    const a = (x, y) => A.buf[y * w + (mode === 1 ? w - 1 - x : x)], b = (x, y) => B.buf[y * w + (mode === 1 ? w - 1 - x : x)];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = a(x, y), i = dx + x, j = dy + y;
      if (v && i >= 0 && j >= 0 && i < W && j < this.h) { this.buf[j * W + i] = v; this.mir[j * W + i] = v; }
    }
    const X0 = dx * 3 + ox, Y0 = dy * 3 + oy;
    const dot = (X, Y, v) => { if (X >= 0 && Y >= 0 && X < W3 && Y < H3) { hi[Y * W3 + X] = v; if (this.used6) this._un6(X, Y, 1); } };
    const cell = (X, Y, v) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) dot(X + i, Y + j, v); };
    if (kind === 2) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const va = a(x, y), vb = b(x, y);
        if (!va && !vb) continue;
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
          const X = X0 + x * 3 + i, Y = Y0 + y * 3 + j, v = bayer(X, Y) < u ? vb : va;
          if (v) dot(X, Y, v);
        }
      }
      return;
    }
    const gone = [], come = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const va = a(x, y), vb = b(x, y);
      if (va && vb) cell(X0 + x * 3, Y0 + y * 3, va === vb || u < 0.5 ? va : vb);   // under what slides: no holes
      if (va && va !== vb) gone.push({ x, y, v: va });
      if (vb && vb !== va) come.push({ x, y, v: vb });
    }
    for (const c of come) {
      let best = null, bd = 6;
      for (const g of gone) if (!g.used && g.v === c.v) { const d = (g.x - c.x) ** 2 + (g.y - c.y) ** 2; if (d < bd) { bd = d; best = g; } }
      if (best) { best.used = true; cell(X0 + Math.round((best.x + (c.x - best.x) * u) * 3), Y0 + Math.round((best.y + (c.y - best.y) * u) * 3), c.v); }
      else if (u >= 0.5 && !a(c.x, c.y)) cell(X0 + c.x * 3, Y0 + c.y * 3, c.v);
    }
    for (const g of gone) if (!g.used && u < 0.5 && !b(g.x, g.y)) cell(X0 + g.x * 3, Y0 + g.y * 3, g.v);
  }
  /** A puff of dust or smoke: in buf as disc() draws it at (x, y), whole pixels; in hi round (cx, cy) as it really
   *  is, its edge to a third of a pixel (a sixth in fine(6)), so it grows and drifts a third at a time rather than a
   *  pixel. Its dots stay a whole pixel each. */
  discFine(x, y, cx, cy, r, c, density = 1) {
    const v = col(c), W = this.w, H = this.h;
    for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
      if ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 <= r * r && i >= 0 && j >= 0 && i < W && j < H && (density >= 1 || bayer(i, j) < density)) { const k = j * W + i; this.buf[k] = v; this.mir[k] = v; }
    }
    const S = this.k, W3 = W * S, H3 = H * S, hi = this.tgt, Y1 = Math.min(H3 - 1, Math.ceil((cy + r) * S)), X1 = Math.min(W3 - 1, Math.ceil((cx + r) * S));
    for (let Y = Math.max(0, Math.floor((cy - r) * S)); Y <= Y1; Y++) for (let X = Math.max(0, Math.floor((cx - r) * S)); X <= X1; X++) {
      if (((X + 0.5) / S - cx) ** 2 + ((Y + 0.5) / S - cy) ** 2 <= r * r && (density >= 1 || bayer((X / S) | 0, (Y / S) | 0) < density)) { hi[Y * W3 + X] = v; if (S === 6) this._mark6(X, Y, X, Y); else if (this.used6) this._un6(X, Y, 1); }
    }
  }
  /** A line that turns (a wheel's spoke, a windmill's sail): in buf from (x0, y0) to (x1, y1) in whole pixels; in
   *  sixths (hi6) from (ex0, ey0) to (ex1, ey1) as they really are, a scene pixel at each step, each to a sixth of a
   *  pixel, so it turns smoothly. */
  lineFine(x0, y0, x1, y1, c, ex0, ey0, ex1, ey1) {
    this.only1 = true; Px.prototype.line.call(this, x0, y0, x1, y1, c); this.only1 = false;
    const was = this.k; this.fine(6);
    const S = this.k, v = col(c), cf = this.cf || 0, n = Math.max(1, Math.round(Math.max(Math.abs(ex1 - ex0), Math.abs(ey1 - ey0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round((ex0 + (ex1 - ex0) * i / n + cf) * S), Y = Math.round((ey0 + (ey1 - ey0) * i / n) * S);
      this._hi(0, 0, v, X, Y); if (S === 3 && this.used6) this._un6(X, Y, 3);
    }
    this.fine(was);
  }
  /** A passer-by u (0 to 1) of the way from their step to the next (TWEEN; the walk's steps go 0, 1, 2, 0). */
  person(x, y, o, u) {
    const A = new Px(10, 11), B = new Px(10, 11);
    drawPerson(A, 2, 0, o); drawPerson(B, 2, 0, { ...o, step: ((o.step | 0) + 1) % 3 });
    this.tween(A, B, u, Math.round(x) - 2, Math.round(y), globalThis.TWEEN);
  }
  /** What was written into buf by hand since the last sync, into hi, unmoved. */
  sync() {   // (runs several times a frame over every pixel: _hi's 3 x 3 written here, row by row)
    const b = this.buf, m = this.mir, w = this.w, h = this.h, hi = this.hi, W3 = w * 3, six = this.used6;
    const k6 = this.k; this.k = 3; this.tgt = hi;
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) {
      const v = b[k];
      if (v === m[k]) continue;
      m[k] = v;
      let q = j * 3 * W3 + i * 3;
      hi[q] = hi[q + 1] = hi[q + 2] = v; q += W3; hi[q] = hi[q + 1] = hi[q + 2] = v; q += W3; hi[q] = hi[q + 1] = hi[q + 2] = v;
      if (six) this._un6(i * 3, j * 3, 3);
    }
    this.fine(k6);
  }
  /** The journey's colour passes (post(), journey.js), on hi: a sepia place, muted, off air, the sleep timer's last
   *  minutes, a jolt (off air, lightning). */
  post3(J) {
    this._post3(J, this.hi, 3);
    if (this.used6) { this._post3(J, this.hi6, 6); if (J.shake > 0) { this.y6[0] -= 6; this.y6[1] += 6; } }
  }
  _post3(J, b, S) {   // (in hi6 a clear pixel stays clear: what's under it is in hi)
    const w = this.w * S, clear = S === 6;
    if (J.L.post === 'sepia') for (let i = 0; i < b.length; i++) {
      if (clear && !b[i]) continue;
      const v = b[i], r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255, L = r * 0.3 + g * 0.59 + bl * 0.11;
      b[i] = ((clear ? v & 0xFF000000 : 0xFF000000) | (Math.min(255, bl * 0.6 + L * 0.29) << 16) | (Math.min(255, g * 0.6 + L * 0.38 + 3) << 8) | Math.min(255, r * 0.6 + L * 0.43 + 8)) >>> 0;
    }
    if (J.mono > 0.02) {
      const m = J.mono;
      for (let i = 0; i < b.length; i++) {
        if (clear && !b[i]) continue;
        const v = b[i], r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255, L = r * 0.3 + g * 0.59 + bl * 0.11;
        b[i] = ((clear ? v & 0xFF000000 : 0xFF000000) | ((bl + (L - bl) * m) << 16) | ((g + (L - g) * m) << 8) | (r + (L - r) * m)) >>> 0;
      }
    }
    if (J.dark > 0.02) {
      const d = J.dark, hb = J.heroBox;
      const x0 = hb ? hb.x - 3 : -1, x1 = hb ? hb.x + hb.w + 3 : -1, y0 = hb ? hb.y - 14 : -1, y1 = hb ? hb.y + hb.h + 3 : -1;
      for (let i = 0; i < b.length; i++) {
        if (clear && !b[i]) continue;
        const x = ((i % w) / S) | 0, y = ((i / w) / S) | 0;
        if (x >= x0 && x < x1 && y >= y0 && y < y1) continue;
        const v = b[i], r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255, L = (r * 0.3 + g * 0.59 + bl * 0.11) * (1 - 0.5 * d);
        b[i] = ((clear ? v & 0xFF000000 : 0xFF000000) | (Math.min(255, bl + (L + 6 - bl) * d) << 16) | ((g + (L - g) * d) << 8) | (r + (L - r) * d)) >>> 0;
      }
    }
    if (J.sleepUntil) {
      const left = (J.sleepUntil - Date.now()) / 1000;
      if (left < 300) { const k = clamp(1 - left / 300) * 0.55, dark = col('#0B0A14'); for (let i = 0; i < b.length; i++) if ((!clear || b[i]) && bayer(((i % w) / S) | 0, ((i / w) / S) | 0) < k) b[i] = dark; }
    }
    // (up or down as journey.js decides it: the shake counts in fractions of a 20-a-second frame)
    if (J.shake > 0 && !J.calm) { if (Math.ceil(J.shake - 1e-6) % 2) b.copyWithin(w * S, 0, b.length - w * S); else b.copyWithin(0, w * S); }
  }
}
globalThis.Px3 = Px3;
/** The pace of the screen. The scene draws at the screen's own rate, or a whole share of it, at most about 75 frames
 *  a second (60 on a 60 or 120 Hz screen, 72 on a 144 Hz one), so the frames come evenly spaced. A screen that gives
 *  fewer (a phone saving power gives a page 30 a second), or a computer that can't draw that often (`work`, the ms a
 *  frame of the scene takes, more than 85% of a frame), gets a smaller share, down to 20, and so does a scene out of
 *  sight or one the listener set to 30 frames a second (`most`, a rate): drawn less often than FPS, the steps sized for FPS (F20) would slow the whole scene down.
 *  The frame loop (journey.js) calls this on each of the screen's frames. The screen's frame is the mean of the
 *  quicker half of the last 30 gaps (a frame that ran long says nothing about the screen; Safari gives whole
 *  milliseconds, 16 and 17 at 60), and a change waits a second. */
const RATES = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240];
let paceLast = 0, paceSince = 0, paceHz = 0;
const gaps = [];
globalThis.dalgaPace = (now, work = 0, most = 79) => {
  const d = now - paceLast; paceLast = now;
  if (!(d > 0 && d < 250)) { paceSince = now; return; }   // (a pause says nothing)
  gaps.push(d);
  if (gaps.length >= 30) {
    gaps.sort((a, b) => a - b);
    const q = 15000 / gaps.slice(0, 15).reduce((a, b) => a + b), near = RATES.reduce((m, r) => Math.abs(r - q) < Math.abs(m - q) ? r : m);
    paceHz = Math.abs(near - q) < near * 0.06 ? near : q; gaps.length = 0;
  }
  if (!paceHz) return;
  const cap = Math.min(most, work > 0 ? 850 / work : 79);
  const want = Math.max(20, Math.round(paceHz / Math.max(1, Math.ceil(paceHz / cap - 0.02))));
  globalThis.dalgaPaceSays = { hz: paceHz, work, cap, want };   // (for a look from the console)
  if (Math.abs(want - FPS) <= FPS * 0.04) { paceSince = now; return; }
  if (now - paceSince > 1000) { globalThis.dalgaSetFPS(want); paceSince = now; }
};
/** What the scene rounds to a whole pixel as it moves (a gondola, a carousel horse, a boat on the swell): what's
 *  drawn next goes dx, dy (the place less its rounding) further, to a sixth of a pixel, on top of the camera's share
 *  (cf, set for each chunk); dalgaNudge(px) puts back what was. Without the glide it does nothing. */
globalThis.dalgaNudge = (px, dx, dy = 0) => {
  if (!px.hi) return;
  if (dx == null) { if (px._nz) { px.fine(px._nz[2]); px.sx = px._nz[0]; px.sy = px._nz[1]; px._nz = null; } return; }
  if (!px._nz) px._nz = [px.sx, px.sy, px.k];
  px.fine(6); px.sx = Math.round((dx + px.cf) * px.k); px.sy = Math.round(dy * px.k);
};
/** px.line, or with the glide a line that turns smoothly (Px3.lineFine): (ex0, ey0)-(ex1, ey1) as they really are. */
globalThis.dalgaLine = (px, x0, y0, x1, y1, c, ex0, ey0, ex1, ey1) => px.hi ? px.lineFine(x0, y0, x1, y1, c, ex0, ey0, ex1, ey1) : px.line(x0, y0, x1, y1, c);
/** drawPerson, or with the glide and TWEEN the walk between its steps: u is how far the step is to the next, null for
 *  one that isn't walking. */
globalThis.dalgaPerson = (px, x, y, o, u) => px.hi && globalThis.TWEEN && u != null && !o.sit && o.step != null ? px.person(x, y, o, u) : drawPerson(px, x, y, o);
