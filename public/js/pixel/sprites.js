// Pixel artwork for the pixel page: icons, records and the wordmark.
// Everything is drawn from small ASCII maps onto one grid and written out as
// crisp SVG, so a pixel is always a whole number of screen pixels.
import { LOGO_FRAC, logoSrc, logoArt, wantLogo, onLogo } from './logos.js';

export const ICONS = {
  play: ['X......', 'XXX....', 'XXXXX..', 'XXXXXXX', 'XXXXX..', 'XXX....', 'X......'],
  pause: ['XX..XX', 'XX..XX', 'XX..XX', 'XX..XX', 'XX..XX', 'XX..XX', 'XX..XX'],
  prev: ['X.....X', 'X...XXX', 'X.XXXXX', 'XXXXXXX', 'X.XXXXX', 'X...XXX', 'X.....X'],
  next: ['X.....X', 'XXX...X', 'XXXXX.X', 'XXXXXXX', 'XXXXX.X', 'XXX...X', 'X.....X'],
  speaker: ['...X....', '..XX..X.', 'XXXX.X.X', 'XXXX.X.X', 'XXXX.X.X', '..XX..X.', '...X....'],
  speakerMute: ['...X....', '..XX....', 'XXXX.X.X', 'XXXX..X.', 'XXXX.X.X', '..XX....', '...X....'],
  antenna: ['.2.......2.', '2..1...1..2', '2.1..X..1.2', '2.1.XXX.1.2', '2.1..X..1.2', '2..1...1..2', '.2.......2.'],
  moon: ['..XXX..', '.XXX..X', 'XXX....', 'XXX....', 'XXX....', '.XXX...', '..XXX..'],
  sun: ['...X...', '.X...X.', '..XXX..', 'X.XXX.X', '..XXX..', '.X...X.', '...X...'],
  star: ['...X...', '..XXX..', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'],
  share: ['...X...', '..XXX..', '.X.X.X.', '...X...', 'X..X..X', 'X.....X', 'XXXXXXX'],   // (the iOS app's Share key)
  starLine: ['...X...', '..X.X..', 'XX...XX', '.X...X.', '..XXX..', '.XX.XX.', '.X...X.'],
  globe: ['..XXX..', '.X.X.X.', 'XXXXXXX', 'X..X..X', 'XXXXXXX', '.X.X.X.', '..XXX..'],
  search: ['.XXX...', 'X...X..', 'X...X..', 'X...X..', '.XXXX..', '....XX.', '.....XX'],
  ext: ['....XXX', '.....XX', 'XX..X.X', 'X..X...', 'X.....X', 'X.....X', 'XXXXXXX'],
  chev: ['X...X', '.X.X.', '..X..'],
  arrow: ['...X..', '....X.', 'XXXXXX', '....X.', '...X..'],
  close: ['X.....X', '.X...X.', '..X.X..', '...X...', '..X.X..', '.X...X.', 'X.....X'],
  calendar: ['.X...X.', 'XXXXXXX', 'X.....X', 'XXXXXXX', 'X.X.X.X', 'X.....X', 'XXXXXXX'],
  timer: ['..XXX..', '...X...', '.XXXXX.', 'X.....X', 'X..X..X', 'X..XX.X', 'X.....X', '.XXXXX.'],
  grid: ['XXX.XXX', 'XXX.XXX', 'XXX.XXX', '.......', 'XXX.XXX', 'XXX.XXX', 'XXX.XXX'],
  note: ['..XXXXX', '..XXXXX', '..X...X', '..X...X', '.XX..XX', 'XXX.XXX', 'XX..XX.'],
  news: ['XXXXXX.', 'X....XX', 'X.XX.XX', 'X....XX', 'X.XX.XX', 'X....XX', 'XXXXXX.'],
  mic: ['..XXX..', '..XXX..', '..XXX..', 'X.XXX.X', 'X.....X', '.XXXXX.', '...X...', '.XXXXX.'],
  saz: ['.....X.', '....XXX', '....X..', '...X...', '.XXX...', 'XXXXX..', 'XX.XX..', '.XXX...'],
  ud: ['.....XX', '....XX.', '.XXXX..', 'XXXXXX.', 'XX.XXX.', 'XXXXXX.', '.XXXX..'],
  heart: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  sax: ['.XXX.', '...XX', '...XX', '...XX', 'X..XX', 'XX.XX', '.XXXX', '..XX.'],
  piano: ['XXXXXXX', 'X.X.X.X', 'X.X.X.X', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX'],
  bolt: ['...XXX', '..XXX.', '.XXX..', 'XXXXXX', '..XXX.', '.XXX..', '.XX...', '.X....'],
  record: ['..XXX..', '.XXXXX.', 'XXX.XXX', 'XX...XX', 'XXX.XXX', '.XXXXX.', '..XXX..'],
  tea: ['XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XXXXX.', 'XXXXXXX', '.......', 'XXXXXXX'],
  wave: ['.XX....XX', 'X..X..X..', '....XX...'],
  shuffle: ['XX...XX', '..X.X..', '...X...', '..X.X..', 'XX...XX'],
  maracas: ['.XXX.', 'XXXXX', 'XXXXX', 'XXXXX', '.XXX.', '..X..', '..X..', '..X..'],
  guitar: ['.....XX', '....XX.', '...X...', '.XXX...', 'XXXXX..', 'XX.XX..', 'XXXXX..', '.XXX...'],
  candle: ['..X..', '.XXX.', '..X..', 'XXXXX', 'XXXXX', 'XXXXX', 'XXXXX', 'XXXXX'],
  boombox: ['..XXXXX..', '..X...X..', 'XXXXXXXXX', 'X.X...X.X', 'XX.X.X.XX', 'X.X...X.X', 'XXXXXXXXX'],
};

// a die for the random button: dice1 … dice6, pips punched out of a solid block; 'dice' shows five
const PIPS = {
  1: [[3, 3]], 2: [[1, 1], [5, 5]], 3: [[1, 1], [3, 3], [5, 5]], 4: [[1, 1], [5, 1], [1, 5], [5, 5]],
  5: [[1, 1], [5, 1], [3, 3], [1, 5], [5, 5]], 6: [[1, 1], [5, 1], [1, 3], [5, 3], [1, 5], [5, 5]],
};
for (const [n, pips] of Object.entries(PIPS)) {
  const rows = ['.XXXXX.', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', 'XXXXXXX', '.XXXXX.'].map(r => [...r]);
  for (const [x, y] of pips) rows[y][x] = '.';
  ICONS['dice' + n] = rows.map(r => r.join(''));
}
ICONS.dice = ICONS.dice5;

// the app's icon names → ours
const ALIAS = { newspaper: 'news', external: 'ext', chevron: 'chev', baglama: 'saz', starFill: 'star', star: 'starLine' };
export const iconRows = name => ICONS[ALIAS[name] || name] || ICONS.note;

// ---------------------------------------------------------------- drawing to svg

function blank(w, h) { return Array.from({ length: h }, () => new Array(w).fill(null)); }

function stamp(cv, rows, x0, y0, token, map = null) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const yy = y0 + y, xx = x0 + x;
      if (yy >= 0 && xx >= 0 && yy < cv.length && xx < cv[0].length) cv[yy][xx] = map ? map[ch] ?? token : token;
    }
  });
}

/** Tokens: '#hex' or 'currentColor' is a fill, 'c:name' is a class filled with currentColor, 'k:name' a class styled by CSS. */
function toSvg(cv, { cls = '', unit = null, attrs = '' } = {}) {
  const h = cv.length, w = cv[0].length;
  const paths = new Map();
  for (let y = 0; y < h; y++) {
    let x = 0;
    while (x < w) {
      const c = cv[y][x];
      if (c == null) { x++; continue; }
      const x0 = x;
      while (x < w && cv[y][x] === c) x++;
      if (!paths.has(c)) paths.set(c, []);
      paths.get(c).push(`M${x0} ${y}h${x - x0}v1h-${x - x0}z`);
    }
  }
  let body = '';
  for (const [tok, d] of paths) {
    if (tok.startsWith('c:')) body += `<path class="${tok.slice(2)}" fill="currentColor" d="${d.join('')}"/>`;
    else if (tok.startsWith('k:')) body += `<path class="${tok.slice(2)}" d="${d.join('')}"/>`;
    else body += `<path fill="${tok}" d="${d.join('')}"/>`;
  }
  const size = unit ? ` width="${w * unit}" height="${h * unit}"` : '';
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}"${size} shape-rendering="crispEdges" aria-hidden="true"${attrs}>${body}</svg>`;
}

// ---------------------------------------------------------------- icons

export function icon(name, size = 18, cls = '') {
  const rows = iconRows(name);
  const cv = blank(Math.max(...rows.map(r => r.length)), rows.length);
  stamp(cv, rows, 0, 0, 'currentColor', { X: 'currentColor', 1: 'c:w1', 2: 'c:w2' });
  const unit = size <= 14 ? 2 : size >= 24 ? 4 : 3;
  return toSvg(cv, { cls: `ic px-ic${cls ? ' ' + cls : ''}`, unit });
}

// ---------------------------------------------------------------- records

export function hash(str) {
  let h = 2166136261;
  for (const c of String(str || '')) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Mix a #rrggbb colour toward black or white. */
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255];
  const to = amt < 0 ? 0 : 255;
  const k = Math.abs(amt);
  return '#' + ch.map(v => Math.round(v + (to - v) * k).toString(16).padStart(2, '0')).join('');
}
const isLight = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; };

/**
 * A record on a 36-cell grid, plus a 4-cell margin that holds the "playing" ring
 * (hidden unless the record is current). Each station gets a small label pattern
 * of its own from its id, so no two shelves look stamped out of one mould.
 */
export function recordGrid(N, label, { seed = '', pad = 0, ring = false, iconScale = 1, hole = true, pattern = true, art = null } = {}) {
  const M = N + 2 * pad;
  const cv = blank(M, M);
  const c = M / 2;
  const R = N / 2 - 0.25;
  const LR = (art ? LOGO_FRAC : 0.58) * N / 2;
  if (art) { label = { bg: art.bg, fg: art.bg }; pattern = false; }
  const span = R - LR;
  const k = N >= 48 ? 3 : 2;
  const grooves = Array.from({ length: k }, (_, i) => LR + span * (i + 1) / (k + 1));
  const accent = label.ring || shade(label.bg, isLight(label.bg) ? -0.28 : 0.22);
  const pat = pattern ? hash(seed) % 5 : 0;
  for (let y = 0; y < M; y++) {
    for (let x = 0; x < M; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c;
      const d = Math.hypot(dx, dy);
      if (ring && d >= R + 1.6 && d < R + 3.4) cv[y][x] = 'k:pr';
      if (d >= R) continue;
      let tok = d >= R - 1 ? 'k:pe' : 'k:pv';
      for (const g of grooves) if (Math.abs(d - g) < 0.5) tok = 'k:pg';
      if (d >= Math.max(LR + 2.5, R - 6.5) && d < R - 1.5) {
        const ang = Math.atan2(dy, dx) * 180 / Math.PI;
        if (ang >= -150 && ang <= -112) tok = ang >= -140 && ang <= -122 && Math.abs(d - (R - 3)) < 1.2 ? 'k:pS' : 'k:ps';
        if (ang >= 30 && ang <= 58 && Math.abs(d - (R - 2.5)) < 0.9) tok = 'k:ps';
      }
      if (d < LR) {
        tok = label.bg;
        if (pat === 1 && d >= LR - 1.6 && d < LR - 0.8) tok = accent;
        if (pat === 2 && Math.abs(d - (LR - 2)) < 0.6 && (Math.abs(dx) < 0.6 || Math.abs(dy) < 0.6)) tok = accent;
        if (pat === 3 && dy > 2.5) tok = accent;
        if (pat === 4 && d >= 2.0 && d < 2.9) tok = accent;
      }
      cv[y][x] = tok;
    }
  }
  if (art) {
    const a0 = c - art.S / 2;
    for (let y = 0; y < art.S; y++) for (let x = 0; x < art.S; x++) {
      if (Math.hypot(a0 + x + 0.5 - c, a0 + y + 0.5 - c) < LR) cv[a0 + y][a0 + x] = art.rows[y][x];
    }
  }
  cv.labelR = LR;
  cv.labelBg = label.bg;
  if (label.icon && !art) {
    const rows = iconRows(label.icon);
    const iw = Math.max(...rows.map(r => r.length)) * iconScale, ih = rows.length * iconScale;
    const x0 = Math.floor(c - iw / 2);
    const holeTop = Math.floor(c) - (N >= 48 ? 2 : 1);
    const y0 = hole ? holeTop - 1 - ih : Math.floor(c - ih / 2);
    const big = iconScale > 1 ? rows.flatMap(r => Array(iconScale).fill([...r].map(ch => ch.repeat(iconScale)).join(''))) : rows;
    stamp(cv, big, x0, y0, label.fg, { X: label.fg, 1: label.fg, 2: label.fg });
  }
  if (hole) {
    const hr = N >= 48 ? 1.6 : 1.25;
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
      if (Math.hypot(x + 0.5 - c, y + 0.5 - c) < hr) cv[y][x] = 'k:ph';
    }
  }
  return cv;
}

/**
 * A station's record. With a logo it shows the logo in pixels; until the logo has
 * loaded it shows the genre label and carries data-logo, so it can be swapped in place.
 */
export function disc(label, cls = 'disc-svg', seed = '', st = null) {
  const url = logoSrc(st);
  const art = logoArt(url);
  const wait = art === undefined ? ` data-logo="${url.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"` : '';
  return toSvg(recordGrid(36, label, { seed, pad: 4, ring: true, art }), { cls: `${cls} px-rec`, attrs: wait });
}

// Fetch logos only for records on (or near) the screen, then swap them in.
if (typeof document !== 'undefined' && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      wantLogo(e.target.dataset.logo);
    }
  }, { rootMargin: '240px' });
  const watch = node => {
    if (node.nodeType !== 1) return;
    if (node.matches('svg[data-logo]')) seen.observe(node);
    else for (const el of node.querySelectorAll('svg[data-logo]')) seen.observe(el);
  };
  new MutationObserver(muts => { for (const m of muts) m.addedNodes.forEach(watch); })
    .observe(document.documentElement, { childList: true, subtree: true });
  onLogo(url => {
    const art = logoArt(url);
    for (const el of document.querySelectorAll('svg[data-logo]')) {
      if (el.dataset.logo !== url) continue;
      if (!art) { el.removeAttribute('data-logo'); continue; }
      const cls = (el.getAttribute('class') || 'disc-svg px-rec').replace(/\s*px-rec\b/, '');
      el.outerHTML = toSvg(recordGrid(36, { bg: art.bg, fg: art.bg }, { pad: 4, ring: true, art }), { cls: `${cls} px-rec` });
    }
  });
}

/** The small record in a category chip: a vinyl ring around the genre glyph. */
export function catDisc(label) {
  const cv = blank(13, 13);
  const c = 6.5;
  for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) {
    const d = Math.hypot(x + 0.5 - c, y + 0.5 - c);
    if (d < 6.25) cv[y][x] = d < 5.2 ? label.bg : 'k:pv';
  }
  const rows = iconRows(label.icon);
  const iw = Math.max(...rows.map(r => r.length));
  stamp(cv, rows, Math.floor(c - iw / 2), Math.floor(c - rows.length / 2), label.fg, { X: label.fg, 1: label.fg, 2: label.fg });
  return `<span class="cat-disc px">${toSvg(cv, { cls: 'px-cat', unit: 3 })}</span>`;
}

// ---------------------------------------------------------------- the wordmark

const GLYPHS = {
  d: [['....XX', '....XX', '.XXXXX', 'XX..XX', 'XX..XX', 'XX..XX', '.XXXXX'], 7],
  a: [['.XXXX.', '....XX', '.XXXXX', 'XX..XX', '.XXXXX'], 5],
  l: [['XX', 'XX', 'XX', 'XX', 'XX', 'XX', 'XX'], 7],
  g: [['.XXXXX', 'XX..XX', 'XX..XX', 'XX..XX', '.XXXXX', '....XX', 'XXXXX.'], 5],
};

/** "dalga" in pixel letters riding a wave: each letter one step up or down, the last one teal. */
export function logo() {
  const word = 'dalga';
  const offsets = [0, -1, -2, -1, 0];
  const base = 8;
  const width = [...word].reduce((n, ch) => n + GLYPHS[ch][0][0].length, 0) + word.length - 1;
  const cv = blank(width, 10);
  let x = 0;
  [...word].forEach((ch, i) => {
    const [rows, above] = GLYPHS[ch];
    stamp(cv, rows, x, base - (above - 1) + offsets[i], i === word.length - 1 ? 'k:pt' : 'k:pl');
    x += rows[0].length + 1;
  });
  return toSvg(cv, { cls: 'px-logo' });
}
