// Station logos as pixel art.
//
// A station's logo (Radio Browser's "favicon", or "logo" in stations.json) is fetched
// through Dalga's own api/logo, so the page may read its pixels and http logos still
// load on the https site. It is then laid onto the record's centre label cell by cell
// and cut down to a handful of colours, so it sits with the rest of the pixel artwork.
// Stations without a usable logo keep their genre label.

/** Label radius / record radius on a logo record. Genre labels use 0.58; logos get a little more room. */
export const LOGO_FRAC = 0.64;

const CREAM = [246, 236, 216], INK = [31, 26, 22];
const STORE_KEY = 'dalga:logoArt';
const STORE_MAX = 500;
const BASE_N = 36;                    // the record size the shelves use; only that one is kept between visits
const RETRY_AFTER = 3 * 86400e3;      // a logo that failed is tried again after 3 days

/** The logo address of a station, or '' if it has none worth fetching. */
export function logoSrc(st) {
  const u = String(st?.logo || '').trim();
  return /^https?:\/\/[^\s"'<>]+$/i.test(u) && u.length < 600 ? u : '';
}

// ---------------------------------------------------------------- cache

const arts = new Map();       // `${url}|${N}` → art
const prepared = new Map();   // url → analysed image (memory only, a few dozen)
const loading = new Map();    // url → promise
const listeners = new Set();
let saved = readStore();
let saveTimer = 0;

function readStore() {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    return v && v.v === 1 && v.items ? v.items : {};
  } catch { return {}; }
}

function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const keys = Object.keys(saved);
    if (keys.length > STORE_MAX) {
      keys.sort((a, b) => saved[a].t - saved[b].t);
      for (const k of keys.slice(0, keys.length - STORE_MAX)) delete saved[k];
    }
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, items: saved })); } catch {}
  }, 800);
}

const failedRecently = url => saved[url]?.x && Date.now() - saved[url].t < RETRY_AFTER;

/** Call fn(url) whenever a logo has loaded (or failed for good). */
export function onLogo(fn) { listeners.add(fn); }

/**
 * The pixel art for a logo on a record N cells across:
 * { S, bg, rows } with S×S colours centred on the record, null if the logo can't be
 * used, or undefined while it isn't loaded yet (then call wantLogo).
 */
export function logoArt(url, N = BASE_N) {
  if (!url) return null;
  const key = url + '|' + N;
  if (arts.has(key)) return arts.get(key);
  if (failedRecently(url)) return null;
  const prep = prepared.get(url);
  if (prep) {
    const art = build(prep, N);
    arts.set(key, art);
    if (N === BASE_N) {
      saved[url] = art ? { t: Date.now(), ...pack(art) } : { t: Date.now(), x: 1 };
      persist();
    }
    return art;
  }
  if (N === BASE_N && saved[url] && !saved[url].x) {
    const art = unpack(saved[url]);
    if (art) { arts.set(key, art); return art; }
  }
  return undefined;
}

function pack(art) {
  const pal = [], idx = new Map();
  let d = '';
  for (const row of art.rows) for (const c of row) {
    if (!idx.has(c)) { idx.set(c, pal.length); pal.push(c); }
    d += idx.get(c).toString(36);
  }
  return { s: art.S, p: pal.join(','), d, b: art.bg };
}

function unpack(o) {
  const pal = String(o.p || '').split(','), S = o.s | 0, d = String(o.d || '');
  if (!S || d.length !== S * S || pal.length > 36) return null;
  const rows = Array.from({ length: S }, (_, y) => Array.from({ length: S }, (_, x) => pal[parseInt(d[y * S + x], 36)] || o.b));
  return { S, bg: o.b, rows };
}

// ---------------------------------------------------------------- loading

const queue = [];
let active = 0;

/** Fetch a logo (a few at a time). Listeners hear about it when it's ready. */
export function wantLogo(url) {
  if (!url || prepared.has(url) || loading.has(url) || failedRecently(url)) return;
  const p = new Promise(resolve => queue.push({ url, resolve }));
  loading.set(url, p);
  pump();
}

function pump() {
  while (active < 4 && queue.length) {
    const { url, resolve } = queue.shift();
    active++;
    load(url)
      .then(prep => { remember(url, prep); })
      .catch(() => {
        saved[url] = { t: Date.now(), x: 1 };
        persist();
      })
      .finally(() => {
        active--;
        loading.delete(url);
        resolve();
        for (const fn of listeners) { try { fn(url); } catch {} }
        pump();
      });
  }
}

function remember(url, prep) {
  prepared.set(url, prep);
  if (prepared.size > 60) prepared.delete(prepared.keys().next().value);
  for (const k of [...arts.keys()]) if (k.startsWith(url + '|')) arts.delete(k);
}

async function load(url) {
  const img = new Image();
  img.decoding = 'async';
  img.src = 'api/logo?u=' + encodeURIComponent(url);
  await img.decode();
  let w = img.naturalWidth, h = img.naturalHeight;
  if (!w || !h) w = h = 128;                       // an svg with no size of its own
  const k = Math.min(1, 128 / Math.max(w, h));
  w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, w, h);
  return analyse(g.getImageData(0, 0, w, h).data, w, h);
}

// ---------------------------------------------------------------- reading the logo

const dist = (a, b) => {
  const rm = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db) / 3;
};
const lum = c => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/**
 * What kind of picture is it?
 *   clear: a logo on a transparent background → it gets a cream or ink label
 *   solid: a logo on one flat colour → that colour becomes the label
 *   photo: a full picture (cover art) → it covers the whole label
 * And where is the logo inside it, so a small mark in a big empty square still fills the label.
 */
function analyse(data, w, h) {
  const at = (x, y) => (y * w + x) * 4;
  const edge = [];
  for (let x = 0; x < w; x++) edge.push(at(x, 0), at(x, h - 1));
  for (let y = 1; y < h - 1; y++) edge.push(at(0, y), at(w - 1, y));
  let clear = 0;
  const buckets = new Map();
  for (const i of edge) {
    if (data[i + 3] < 40) { clear++; continue; }
    const key = (data[i] >> 4) << 8 | (data[i + 1] >> 4) << 4 | data[i + 2] >> 4;
    const b = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
    b.n++; b.r += data[i]; b.g += data[i + 1]; b.b += data[i + 2];
    buckets.set(key, b);
  }
  let kind = 'clear', bg = null;
  if (clear / edge.length <= 0.5) {
    const top = [...buckets.values()].sort((a, b) => b.n - a.n)[0];
    bg = [top.r / top.n, top.g / top.n, top.b / top.n];
    let near = 0, opaque = 0;
    for (const i of edge) {
      if (data[i + 3] < 40) continue;
      opaque++;
      if (dist([data[i], data[i + 1], data[i + 2]], bg) < 30) near++;
    }
    kind = near / opaque > 0.6 ? 'solid' : 'photo';
  }

  // where the logo itself is
  const isMark = i => data[i + 3] >= 40 && (kind !== 'solid' || dist([data[i], data[i + 1], data[i + 2]], bg) > 34);
  let x0 = w, y0 = h, x1 = -1, y1 = -1, count = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!isMark(at(x, y))) continue;
    count++;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (!count) throw new Error('empty logo');
  if (kind === 'photo') { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
  const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2;
  // how far the logo reaches from its middle: a round badge or a word with empty corners can be drawn larger
  let reach = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!isMark(at(x, y))) continue;
    for (const [px, py] of [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]) {
      const r = Math.hypot(px - cx, py - cy);
      if (r > reach) reach = r;
    }
  }

  // a transparent logo goes on cream or ink, whichever it stands out from more
  if (kind === 'clear') {
    let onCream = 0, onInk = 0, n = 0;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3] / 255;
      if (a < 0.16) continue;
      const c = [data[i], data[i + 1], data[i + 2]];
      onCream += a * dist(c, CREAM); onInk += a * dist(c, INK); n += a;
    }
    bg = onCream >= onInk * 0.8 ? CREAM : INK;
  }
  return { data, w, h, kind, bg, cx, cy, reach, box: [x0, y0, x1 + 1, y1 + 1] };
}

// ---------------------------------------------------------------- drawing it in cells

function build(prep, N) {
  const LR = LOGO_FRAC * N / 2;
  const S = 2 * Math.ceil(LR);
  const { data, w, h, kind, bg } = prep;
  let k, cx = prep.cx, cy = prep.cy;              // cells per source pixel, and the source point under the centre
  if (kind === 'photo') {
    k = (2 * LR) / Math.min(w, h);
  } else {
    k = (LR - 1.4) / Math.max(prep.reach, 1);
    const [x0, y0, x1, y1] = prep.box;
    k = Math.min(k, (S - 2) / (x1 - x0), (S - 2) / (y1 - y0));
  }
  if (!(k > 0) || !isFinite(k)) return null;

  // average every cell's share of the picture, over the label colour where the picture is see-through
  const cells = [];
  const c0 = S / 2;
  for (let y = 0; y < S; y++) {
    const row = [];
    for (let x = 0; x < S; x++) {
      const sx0 = cx + (x - c0) / k, sx1 = cx + (x + 1 - c0) / k;
      const sy0 = cy + (y - c0) / k, sy1 = cy + (y + 1 - c0) / k;
      row.push(average(data, w, h, sx0, sy0, sx1, sy1, bg));
    }
    cells.push(row);
  }

  // inside the label only, a few colours
  const inside = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if (Math.hypot(x + 0.5 - c0, y + 0.5 - c0) < LR) inside.push(cells[y][x]);
  }
  const pal = palette(inside, bg, kind === 'photo' ? 8 : 6);
  const look = pal.map(themed);
  const rows = cells.map(row => row.map(c => look[nearest(pal, c)]));
  return { S, bg: themed(bg), rows };
}

/** Area-weighted average of a source rectangle, composited over bg. */
function average(data, w, h, x0, y0, x1, y1, bg) {
  let r = 0, g = 0, b = 0, a = 0, area = 0;
  const ya = Math.floor(y0), yb = Math.ceil(y1), xa = Math.floor(x0), xb = Math.ceil(x1);
  for (let y = ya; y < yb; y++) {
    const fy = Math.min(y + 1, y1) - Math.max(y, y0);
    if (fy <= 0) continue;
    for (let x = xa; x < xb; x++) {
      const fx = Math.min(x + 1, x1) - Math.max(x, x0);
      if (fx <= 0) continue;
      const f = fx * fy;
      area += f;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const i = (y * w + x) * 4, al = data[i + 3] / 255 * f;
      r += data[i] * al; g += data[i + 1] * al; b += data[i + 2] * al; a += al;
    }
  }
  if (!area) return bg.slice();
  const cover = a / area;
  if (a <= 0) return bg.slice();
  return [0, 1, 2].map(j => [r, g, b][j] / a * cover + bg[j] * (1 - cover));
}

/** A small palette: the label colour plus the logo's main colours (k-means, label colour pinned). */
function palette(cells, bg, max) {
  const buckets = new Map();
  for (const c of cells) {
    const key = (c[0] >> 4) << 8 | (c[1] >> 4) << 4 | c[2] >> 4;
    const e = buckets.get(key) || { n: 0, s: [0, 0, 0] };
    e.n++; e.s[0] += c[0]; e.s[1] += c[1]; e.s[2] += c[2];
    buckets.set(key, e);
  }
  const ranked = [...buckets.values()].sort((a, b) => b.n - a.n).map(e => e.s.map(v => v / e.n));
  const centres = [bg.slice()];
  for (const c of ranked) {
    if (centres.length >= max) break;
    if (centres.every(p => dist(p, c) > 26)) centres.push(c);
  }
  for (let it = 0; it < 6; it++) {
    const sums = centres.map(() => [0, 0, 0, 0]);
    for (const c of cells) {
      const j = nearest(centres, c);
      sums[j][0] += c[0]; sums[j][1] += c[1]; sums[j][2] += c[2]; sums[j][3]++;
    }
    for (let j = 1; j < centres.length; j++) if (sums[j][3]) centres[j] = sums[j].slice(0, 3).map(v => v / sums[j][3]);
  }
  // drop colours nothing uses
  const used = new Set(cells.map(c => nearest(centres, c)));
  return centres.filter((_, j) => j === 0 || used.has(j));
}

function nearest(pal, c) {
  let best = 0, bd = Infinity;
  for (let j = 0; j < pal.length; j++) {
    const d = dist(pal[j], c);
    if (d < bd) { bd = d; best = j; }
  }
  return best;
}

/** Pure white and black become the page's cream and ink, so a logo doesn't glare off the shelf. */
function themed(c) {
  const sat = Math.max(...c) - Math.min(...c);
  if (lum(c) > 0.9 && sat < 30) return hex(CREAM);
  if (lum(c) < 0.09 && sat < 30) return hex(INK);
  return hex(c);
}
