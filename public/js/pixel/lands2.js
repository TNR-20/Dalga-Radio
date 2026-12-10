// More places, from all over the world. Many are picked by the station's country
// (a Japanese station takes the radio down a neon alley, a Kenyan one on safari), the rest by genre.

import { CW, H, bayer, noise, terrain, pick, tod, drawText, canRender, drawPerson, personLook, drawFlag, turned } from './pixkit.js';
import { LANDS, drawWater, skyline, glowDown, mountains, hills, smokeProp, STEPPE_PAL } from './lands.js';

const NEON = ['#FF3A8A', '#3AE8FF', '#F2E23A', '#8A5AFF', '#3AFF8A', '#FF8A3A'];
const ridgeFill = (px, ci, seed, octs, base, bottom, color, step = 1) => {
  for (let x = 0; x < CW; x++) {
    let h = terrain(ci * CW + x, seed, octs);
    if (step > 1) h = Math.round(h / step) * step;
    const top = Math.round(base - h);
    px.rect(x, top, 1, bottom - top, color);
  }
};

// ---------------------------------------------------------------- a neon alley at night (Japan, Korea, Hong Kong...)

LANDS.neon = {
  G: 72, mode: 'scooter', sky: 'night', people: true, events: ['cat', 'blimp', 'plane', 'cat'],
  far(px, ci, r) {
    skyline(px, r, 60, 18, 46, '#15122A', '#F2C25E', 5, 9);
    if (((ci % 7) + 7) % 7 === 3) { px.rect(30, 6, 2, 50, '#1E1A34'); px.rect(27, 24, 8, 3, '#1E1A34'); px.set(30, 5, '#FF3B2F'); }
  },
  mid(px, ci, r, c, props) {
    let x = 0;
    while (x < CW - 3) {
      const bw = Math.min(CW - x, 12 + Math.floor(r() * 10)), bh = 30 + Math.floor(r() * 20), top = 72 - bh;
      px.rect(x, top, bw, bh, pick(r, ['#1E1A2E', '#241E36', '#1A1828']));
      for (let wy = top + 3; wy < 60; wy += 4) for (let wx = x + 2; wx < x + bw - 2; wx += 3) if (r() < 0.3) px.rect(wx, wy, 2, 2, pick(r, ['#F2C25E', '#8AD8F0', '#E8E0B0']));
      if (r() < 0.5) px.rect(x + bw - 4, top + 8 + Math.floor(r() * 10), 3, 2, '#5A5A68');
      if (r() < 0.75) props.push({ type: 'vsign', x: x + 1 + Math.floor(r() * Math.max(1, bw - 6)), y: top + 4 + Math.floor(r() * 8), h: 14 + Math.floor(r() * 12), c: pick(r, NEON), seed: Math.floor(r() * 999) });
      x += bw;
    }
    if (r() < 0.5) props.push({ type: 'lanterns', x: 0 });
  },
  near(px, ci, r, c, props) {
    if (r() < 0.45) { const x = 8 + Math.floor(r() * 44); px.rect(x, 60, 7, 12, '#D8D8E0'); px.rect(x + 1, 61, 5, 5, '#2A3A5A'); props.push({ type: 'vend', x: x + 1, y: 61 }); }
    for (let k = 0; k < 2; k++) { const y = 26 + Math.floor(r() * 10); for (let x = 0; x < CW; x++) px.set(x, y + Math.round(Math.sin(x / 10 + k) * 2), '#0E0C16'); }
  },
  ground(px) { px.rect(0, 72, CW, 8, '#14121C'); for (let x = 0; x < CW; x += 8) px.rect(x, 76, 4, 1, '#3A3648'); },
  overlay(px, J, c, e, t, f) { J.rain(px, e, t, f, px.w / 12, '#5A6A98'); },
  props: {
    vsign(px, sx, p, J, c, e, t) {   // a vertical neon sign: abstract glyphs, a flicker, a reflection in the wet street
      const on = noise(p.seed, Math.floor(t * 2), 5) > 0.05;
      if (p.rainbow > 0) p.rainbow = p.rainbow - F20 > 1e-6 ? p.rainbow - F20 : 0;
      const color = p.rainbow > 0 ? NEON[Math.floor(Math.ceil(p.rainbow - 1e-6) / 3) % NEON.length] : on ? (e.beatAge < 2 ? '#FFFFFF' : p.c) : '#3A2A3A';
      px.rect(sx, p.y, 5, p.h, '#0E0C16'); px.rect(sx, p.y, 5, 1, color); px.rect(sx, p.y + p.h - 1, 5, 1, color);
      for (let j = 2; j < p.h - 2; j += 3) for (let i = 1; i < 4; i++) if (noise(p.seed + i, j, 9) < 0.6) px.set(sx + i, p.y + j, color);
      if (on) for (let y = 73; y < 80; y++) px.dither(sx, y, 5, 1, p.c, 0.25 - (y - 73) * 0.03);
    },
    lanterns(px, sx, p, J, c, e) { for (let x = 4; x < CW; x += 8) { const y = 34 + Math.round(Math.sin(x / 9) * 2) + (e.beatAge < 2 ? 1 : 0); px.rect(sx + x, y, 3, 4, '#E2302A'); px.set(sx + x + 1, y - 1, '#F2B23E'); px.set(sx + x + 1, y + 4, '#F2B23E'); } },
    vend(px, sx, p, J, c, e, t) { for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) px.set(sx + i, p.y + 1 + j * 2, NEON[(i + j * 2 + Math.floor(t)) % NEON.length]); px.dither(sx - 3, 72, 11, 4, '#4A5A8A', 0.2); },
  },
};

// ---------------------------------------------------------------- canals and gabled houses (Amsterdam, Bruges, Copenhagen, Venice...)

LANDS.canal = {
  G: 66, mode: 'canalboat', outdoor: true, events: ['birds', 'balloon', 'shooting', 'plane', 'ducks'],
  far(px, ci, r, c) { skyline(px, r, 50, 4, 14, tod(c, { day: '#9AA6C2', dusk: '#3A3058', dawn: '#4E3E66', night: '#1C1A34' }), null, 4, 6); },
  mid(px, ci, r, c, props) {
    const night = c.phase === 'night';
    let x = 0;
    while (x < CW - 3) {
      const bw = Math.min(CW - x, 9 + Math.floor(r() * 5)), bh = 22 + Math.floor(r() * 10), top = 60 - bh;
      const wall = pick(r, ['#7A3A2A', '#5A3424', '#2E3A2E', '#E8DCC0', '#8A5A3A', '#3A2A2A']);
      px.rect(x, top, bw, bh, wall);
      for (let k = 0; k < 3; k++) px.rect(x + 1 + k, top - 2 - k * 2, Math.max(1, bw - 2 - k * 2), 2, wall);
      px.set(x + Math.floor(bw / 2), top - 7, '#5A5A60');
      for (let wy = top + 2; wy < 57; wy += 5) for (let wx = x + 2; wx < x + bw - 2; wx += 3) { px.rect(wx, wy, 2, 3, night && r() < 0.5 ? '#F2C25E' : '#2A3A4A'); px.rect(wx, wy - 1, 2, 1, '#F4F4F4'); }
      x += bw;
    }
    px.rect(0, 60, CW, 2, '#6A4A3A');
    if (((ci % 4) + 4) % 4 === 2) props.push({ type: 'bridge', x: 6 });
  },
  near(px, ci, r, c, props) {
    if (r() < 0.6) { const x = Math.floor(r() * 56); px.rect(x + 2, 50, 1, 10, '#3A2A1E'); px.disc(x + 2.5, 46, 5, c.night ? '#1E2E26' : '#3E6A42'); props.push({ type: 'shake', x: x - 2, y: 41, w: 10, h: 10, c: c.night ? ['#1E2E26', '#2A3E30'] : ['#3E6A42', '#5A8A4A', '#7AAA5A'] }); }
    if (r() < 0.5) {   // a bicycle against the railing
      const x = 4 + Math.floor(r() * 50), col = pick(r, ['#1A1A1A', '#B5302A', '#2A4A8A']);
      px.arc(x + 2, 58, 2, 0, Math.PI * 2, col); px.arc(x + 9, 58, 2, 0, Math.PI * 2, col); px.line(x + 2, 58, x + 5, 55, col); px.line(x + 5, 55, x + 9, 58, col); px.line(x + 4, 55, x + 7, 55, col);
    }
  },
  afterGround(px, J, c, e, t) {   // the canal: dark water, ripples, the lights of the houses
    const water = tod(c, { day: '#3A5A6A', dusk: '#2A3A4E', dawn: '#2A3A4E', night: '#121C2A' });
    px.rect(0, 62, px.w, H - 62, water);
    for (let y = 63; y < H; y += 2) for (let x = 0; x < px.w; x++) { const v = Math.sin((x + J.cam * 0.9) * 0.3 + y + t * 2); if (v > 0.92 - e.level * 0.15) px.set(x, y, c.night ? '#F2C25E' : '#8AB0C0'); }
  },
  props: {
    bridge(px, sx) {   // an arched stone bridge across the canal
      px.rect(sx, 54, 48, 3, '#8A7A6A'); px.rect(sx, 53, 48, 1, '#5A4A3A');
      for (let x = 0; x < 48; x += 3) px.set(sx + x, 52, '#5A4A3A');
      for (let x = 8; x < 40; x++) { const d = (x - 24) / 16; px.rect(sx + x, 57, 1, Math.round(5 * Math.sqrt(Math.max(0, 1 - d * d))), '#8A7A6A'); }
      px.rect(sx, 57, 8, 5, '#8A7A6A'); px.rect(sx + 40, 57, 8, 5, '#8A7A6A');
    },
  },
};

// ---------------------------------------------------------------- the savanna, on safari (Kenya, South Africa, Nigeria, Ghana, Senegal...)

const GIRAFFE = ['.HH.......', 'HHHE......', '..N.......', '..N.......', '..NN......', '...N......', '...NN.....', '....N.....', '....NNNNN.', '....NSNSNN', '....NNNNNT', '....N.N.N.', '....N.N.N.', '....N.N.N.'];
const ELEPHANT = ['....GGGGG.....', '...GGGGGGG....', '.EGGGGGGGGG...', 'GGDDGGGGGGGG..', 'GGDDGGGGGGGGT.', 'G.GGGGGGGGGG..', 'G.GGGGGGGGGG..', 'G..GG...GG....', '...GG...GG....'];
LANDS.savanna = {
  G: 74, mode: 'jeep', outdoor: true, dry: true, events: ['birds', 'balloon', 'shooting', 'birds', 'storks'],
  far(px, ci, r, c) {
    const tone = tod(c, { day: '#B8A890', dusk: '#7A4E5A', dawn: '#8A5E6A', night: '#2A2440' });
    ridgeFill(px, ci, 61, [[50, 6], [14, 2]], 60, 66, tone);
    if (((ci % 8) + 8) % 8 === 5) for (let j = 0; j < 24; j++) { const half = Math.round(j * 1.3); px.rect(32 - half, 36 + j, half * 2 + 1, 1, j < 5 ? '#F4F6FA' : tone); }
  },
  mid(px, ci, r, c, props) {
    const grass = tod(c, { day: '#C8A050', dusk: '#8A6A3A', dawn: '#8A6A3A', night: '#2E2A26' }), tree = c.night ? '#141A14' : '#3A4A22';
    px.rect(0, 62, CW, 12, grass);
    for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 2, 61) < 0.4) px.set(x, 61, grass);
    for (let k = 0; k < 1 + Math.floor(r() * 2); k++) {
      const x = 6 + Math.floor(r() * 50), h = 12 + Math.floor(r() * 6);
      px.rect(x, 62 - h, 1, h, '#4A3424'); px.line(x, 62 - h + 4, x - 4, 62 - h, '#4A3424'); px.line(x, 62 - h + 4, x + 4, 62 - h, '#4A3424');
      for (let j = 0; j < 3; j++) px.rect(x - 9 + j, 62 - h - 3 + j, 18 - j * 2, 1, tree);
    }
    const a = r();
    if (a < 0.3) props.push({ type: 'giraffe', x: 10 + Math.floor(r() * 40), ph: r() * 6 });
    else if (a < 0.5) props.push({ type: 'elephant', x: 10 + Math.floor(r() * 36), ph: r() * 6 });
    else if (a < 0.7) for (let k = 0; k < 3; k++) {   // a few zebras
      const zx = 8 + k * 11 + Math.floor(r() * 4), zy = 56;
      props.push({ type: 'critter', x: zx - 2, y: zy - 2, w: 9, h: 8 });
      for (let i = 0; i < 7; i++) px.rect(zx + i, zy, 1, 3, i % 2 ? '#F4F4F4' : '#1A1A1A');
      px.rect(zx - 2, zy - 2, 3, 2, '#F4F4F4'); px.set(zx - 2, zy - 1, '#1A1A1A');
      for (const lx of [0, 2, 4, 6]) px.rect(zx + lx, zy + 3, 1, 3, lx % 4 ? '#1A1A1A' : '#F4F4F4');
    }
  },
  near(px, ci, r) {
    if (r() < 0.4) { const x = Math.floor(r() * 56); for (let j = 0; j < 9; j++) px.rect(x + 3 - Math.floor(j / 3), 65 + j, 2 + Math.floor(j / 3) * 2, 1, '#A8703A'); }
  },
  ground(px, ci, r, c) {
    const grass = tod(c, { day: '#B8903A', dusk: '#7A5A30', dawn: '#7A5A30', night: '#2A2622' });
    px.rect(0, 70, CW, 10, grass); px.rect(0, 73, CW, 6, c.night ? '#3A2A22' : '#A8603A');
    for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 3, 62) < 0.3) px.set(x, 75 + Math.floor(noise(ci * CW + x, 4, 62) * 3), c.night ? '#2A1E1A' : '#8A4A2A');
  },
  front(px, ci, r, c) {
    const g = c.night ? '#2A2622' : '#D8B060';
    for (let x = 1; x < CW; x += 3) if (noise(ci * CW + x, 9, 63) < 0.5) { const h = 2 + Math.floor(noise(ci * CW + x, 8, 63) * 4); px.rect(x, 80 - h, 1, h, g); }
  },
  props: {
    giraffe(px, sx, p, J, c, e, t) { const bob = Math.round(Math.sin(t * 1.2 + p.ph)); dalgaNudge(px, 0, Math.sin(t * 1.2 + p.ph) - bob); px.sprite(GIRAFFE, sx, 48 + bob, { H: '#E0A040', E: '#1A1A1A', N: '#E0A040', S: '#8A4A1A', T: '#5A3A1A' }); dalgaNudge(px); },
    elephant(px, sx, p, J, c, e, t) {
      px.sprite(ELEPHANT, sx, 53, { G: '#8A8A90', D: '#6A6A70', E: '#1A1A1A', T: '#6A6A70' });
      if (e.drop || (e.beatAge === 0 && noise(Math.floor(t), p.x, 7) < 0.1)) for (let k = 0; k < 8; k++) J.parts.push({ x: sx, y: 56, vx: -0.4 - Math.random() * 0.6, vy: -0.8 - Math.random() * 0.6, g: 0.06, life: 0, max: 20, c: '#9AD0F0' });
    },
  },
};

// ---------------------------------------------------------------- the desert, on a camel (Egypt, Morocco, the Emirates...)

LANDS.desert = {
  G: 74, mode: 'camel', outdoor: true, dry: true, events: ['birds', 'shooting', 'balloon', 'plane'],
  far(px, ci, r, c) {
    const tone = tod(c, { day: '#E0C090', dusk: '#B07A6A', dawn: '#B07A6A', night: '#3A3048' });
    ridgeFill(px, ci, 71, [[60, 8], [20, 3]], 60, 66, tone);
    const pyr = !!c.traits?.has('pyramids') && ((ci % 3) + 3) % 3 === 1;   // pyramids only where there are pyramids (Giza and Cairo, northern Sudan)
    if (pyr) for (const [cx, s] of [[22, 22], [44, 14]]) for (let j = 0; j < s; j++) { px.rect(cx - j, 60 - s + j, j + 1, 1, tod(c, { day: '#E8C890', night: '#4A4058', dusk: '#C89A7A' })); px.rect(cx + 1, 60 - s + j, j, 1, tod(c, { day: '#C8A070', night: '#342C40', dusk: '#9A6A5A' })); }
  },
  mid(px, ci, r, c, props) {
    const lit = tod(c, { day: '#E8B870', dusk: '#B8806A', dawn: '#B8806A', night: '#4A3E50' }), shade = tod(c, { day: '#C8945A', dusk: '#8A5A50', dawn: '#8A5A50', night: '#342C3E' });
    for (let x = 0; x < CW; x++) {
      const wx = ci * CW + x, h = terrain(wx, 72, [[40, 10], [13, 3]]), dh = terrain(wx + 1, 72, [[40, 10], [13, 3]]) - h, top = Math.round(70 - h);
      px.rect(x, top, 1, 74 - top, dh > 0 ? shade : lit);
    }
    if (((ci % 6) + 6) % 6 === 3) {   // an oasis
      px.rect(18, 66, 22, 3, '#3A8AB8'); px.rect(20, 65, 18, 1, '#5AA8D0');
      for (const x of [16, 28, 40]) { px.line(x, 66, x + 2, 52, '#6A4A2A'); for (let k = -1; k <= 1; k++) { px.line(x + 2, 52, x + 2 + k * 5, 55, '#3A7A3A'); px.line(x + 2, 52, x + 2 + k * 4, 50, '#3A7A3A'); } }
    }
  },
  near(px, ci, r) { if (r() < 0.4) { const x = Math.floor(r() * 58); px.disc(x + 3, 72, 3, '#8A6A4A'); px.disc(x + 2, 71, 1.5, '#A88A6A'); } },
  ground(px, ci, r, c) {
    const sand = tod(c, { day: '#F0C888', dusk: '#C8907A', dawn: '#C8907A', night: '#5A4E5E' });
    px.rect(0, 74, CW, 6, sand);
    for (let x = 0; x < CW; x++) { const wx = ci * CW + x; if ((wx + Math.round(Math.sin(wx * 0.2) * 2)) % 5 === 0) px.set(x, 76 + (wx % 3), tod(c, { day: '#D8A868', night: '#4A3E4E', dusk: '#A8706A' })); }
  },
};

// ---------------------------------------------------------------- red canyons and the open road (USA, Mexico, Australia...)

const CACTUS = ['..G..', '..G.G', 'G.G.G', 'G.GGG', 'GGG..', '..G..', '..G..'];
const ROO = [['....EE', '...EEE', '..EE..', '.EEE..', 'EEEE..', 'E.EE..', '...E..'], ['....EE', '...EEE', '..EE..', '.EEE..', 'EEEE..', '..EEE.', '...EE.']];
LANDS.canyon = {
  G: 76, mode: 'car', outdoor: true, dry: true, events: ['birds', 'shooting', 'balloon', 'plane', 'tumbleweed'],
  far(px, ci, r, c) {
    const tone = tod(c, { day: '#C8603A', dusk: '#8A3A3A', dawn: '#9A4A3A', night: '#2A1A2A' }), band = tod(c, { day: '#A84A2A', dusk: '#6A2A30', dawn: '#7A3A30', night: '#221420' });
    for (let x = 0; x < CW; x++) {
      const h = Math.round(terrain(ci * CW + x, 81, [[30, 26], [9, 4]]) / 6) * 6, top = 62 - h;
      px.rect(x, top, 1, 66 - top, tone);
      for (let y = top + 3; y < 62; y += 5) px.set(x, y, band);
    }
  },
  mid(px, ci, r, c, props) {
    const tone = tod(c, { day: '#A84A2A', dusk: '#6A2A2A', dawn: '#7A3A2A', night: '#1E141E' });
    ridgeFill(px, ci, 82, [[20, 10]], 66, 70, tone, 3);
    if (c.flag === 'AU') { if (r() < 0.5) props.push({ type: 'roo', x: 8 + Math.floor(r() * 44), ph: r() * 6 }); }
    else for (let k = 0; k < 2; k++) if (r() < 0.6) px.sprite(CACTUS, Math.floor(r() * 58), 61, { G: c.night ? '#1E2A1E' : '#3A6A3A' });
  },
  near(px, ci, r, c, props) {
    px.rect(32, 40, 1, 30, '#4A3A2A'); px.rect(28, 41, 9, 1, '#4A3A2A');
    for (let x = 0; x < CW; x++) { const d = (x - 32) / 32; px.set(x, Math.round(42 + d * d * 5), '#2A2420'); }
    if (((ci % 6) + 6) % 6 === 4) props.push({ type: 'sign', x: 6 });
  },
  ground(px, ci, r, c) {
    px.rect(0, 66, CW, 4, tod(c, { day: '#D89060', night: '#3A2A2A', dusk: '#9A5A4A' }));
    px.rect(0, 70, CW, 10, '#2A2628'); for (let x = 0; x < CW; x += 12) px.rect(x, 74, 6, 1, '#F2C83A');
  },
  props: {
    roo(px, sx, p, J, c, e, t) {   // tapped, it bounds away
      if (p.away > 0) p.away += 1.6 * F20;
      const hop = Math.abs(Math.sin(t * (p.away ? 6 : 3) + p.ph)) * (p.away ? 8 : 4);
      px.sprite(ROO[hop > 2 ? 1 : 0], sx + (p.away || 0), 60 - hop, { E: '#B07A4A' });
    },
    sign(px, sx, p, J, c, e, t) {
      const label = canRender(c.place) ? c.place : '';
      const w = Math.max(24, label.length * 4 + 14);
      px.rect(sx + 3, 52, 1, 18, '#5A5A62'); px.rect(sx + w - 4, 52, 1, 18, '#5A5A62');
      px.rect(sx - 1, 41, w + 2, 12, '#EDE8DC'); px.rect(sx, 42, w, 10, '#1E6A3A');
      drawText(px, label, sx + 3, 44, '#F4F4F4');
      drawFlag(px, c.flag, sx + w - 11, 43, t);
    },
  },
};

// ---------------------------------------------------------------- a fjord, by kayak (Norway, Sweden, Finland, New Zealand...)

LANDS.fjord = {
  G: 62, mode: 'kayak', outdoor: true, events: ['aurora', 'shooting', 'birds', 'plane', 'aurora'],
  far(px, ci, r, c, props) {
    const rock = tod(c, { day: '#5A6A7A', dusk: '#3A3A54', dawn: '#4A4A64', night: '#1A1C2C' });
    for (let x = 0; x < CW; x++) {
      const h = terrain(ci * CW + x, 91, [[26, 34], [8, 6]]), top = Math.round(56 - h);
      px.rect(x, top, 1, 56 - top, rock);
      if (h > 30) px.rect(x, top, 1, Math.min(5, Math.round(h - 29)), c.night ? '#8A90B0' : '#F4F6FA');
    }
    if (r() < 0.4) props.push({ type: 'fall', x: 10 + Math.floor(r() * 44), top: 56 - Math.round(terrain(ci * CW + 20, 91, [[26, 34], [8, 6]])) });
  },
  afterFar(px, J, c, e, t) { drawWater(px, J, c, e, t, 56); },
  mid(px, ci, r, c, props) {
    if (r() < 0.5) {
      const x = 6 + Math.floor(r() * 46);
      props.push({ type: 'lit', x: x + 3, y: 51, w: 2, h: 2 });
      px.rect(x - 2, 54, 14, 2, c.night ? '#1E2420' : '#4A6A3A');
      px.rect(x, 49, 7, 5, '#A8302A'); for (let k = 0; k < 4; k++) px.rect(x - 1 + k, 48 - k, 9 - k * 2, 1, '#3A2A2A');
      px.rect(x, 54 - 5, 1, 5, '#F4F4F4'); px.rect(x + 6, 49, 1, 5, '#F4F4F4'); px.rect(x + 3, 51, 2, 2, c.night ? '#F2C25E' : '#2A3A4A');
    }
    for (let k = 0; k < 2; k++) { const x = Math.floor(r() * 60); for (let j = 0; j < 8; j++) { const w = Math.floor(j / 2); px.rect(x - w, 47 + j, w * 2 + 1, 1, c.night ? '#14241E' : '#24463A'); } }
  },
  near(px, ci, r) { if (r() < 0.4) { const x = Math.floor(r() * 56); px.disc(x + 4, 62, 4, '#4A4A54'); px.disc(x + 3, 61, 2, '#6A6A74'); } },
  props: {
    fall(px, sx, p, J, c, e, t) {   // a waterfall down the cliff, with mist where it meets the water
      for (let y = p.top + 2; y < 56; y++) for (let i = 0; i < 2; i++) if (noise(sx + i, y - Math.floor(t * 20), 5) < 0.7) px.set(sx + i, y, '#E8F4FF');
      px.dither(sx - 3, 54, 8, 3, '#F4F8FF', 0.5);
    },
  },
};

// ---------------------------------------------------------------- a café boulevard, by bicycle (France, Spain, Argentina...)

LANDS.boulevard = {
  G: 74, mode: 'bike', outdoor: true, people: true, events: ['birds', 'balloon', 'shooting', 'plane'],
  far(px, ci, r, c) {
    const tone = tod(c, { day: '#8A94AC', dusk: '#3A3058', dawn: '#4E3E66', night: '#1C1A34' });
    skyline(px, r, 50, 4, 12, tone, null, 5, 7);
    const tower = c.flag === 'FR' && !!c.traits?.has('paris') && ((ci % 8) + 8) % 8 === 5;   // the Eiffel tower, only in Paris
    if (tower) {   // a tall iron lattice tower on the skyline
      for (let j = 0; j < 46; j++) { const half = Math.round(1 + (j / 46) ** 2 * 10); px.set(32 - half, 4 + j, tone); px.set(32 + half, 4 + j, tone); if (j % 4 === 0) px.rect(32 - half, 4 + j, half * 2 + 1, 1, tone); }
      px.rect(31, 0, 3, 4, tone);
      if (c.night) for (let j = 0; j < 46; j += 3) px.set(32 + (j % 2 ? -3 : 3), 4 + j, '#F2D23E');
    }
  },
  mid(px, ci, r, c) {
    const night = c.phase === 'night', stone = night ? '#4A4450' : '#E8DCC0', roof = night ? '#2E3040' : '#6A7080';
    let x = 0;
    while (x < CW - 3) {
      const bw = Math.min(CW - x, 18 + Math.floor(r() * 8)), top = 26 + Math.floor(r() * 6);
      px.rect(x, top, bw, 70 - top, stone);
      for (let k = 0; k < 5; k++) px.rect(x + k, top - 5 + k, bw - k * 2, 1, roof);
      for (let dx = 3; dx < bw - 3; dx += 6) px.rect(x + dx, top - 4, 2, 3, night ? '#F2C25E' : '#3A4A5A');
      for (let wy = top + 3; wy < 56; wy += 7) {
        for (let wx = x + 2; wx < x + bw - 2; wx += 4) px.rect(wx, wy, 2, 4, night && r() < 0.5 ? '#F2C25E' : '#3A4A5A');
        for (let i = 1; i < bw - 1; i += 2) px.set(x + i, wy + 4, '#1A1A22');
      }
      const awn = pick(r, [['#B5302A', '#F4F4F4'], ['#2E6A4A', '#F4F4F4'], ['#2A3A6A', '#F2C83A']]);
      for (let i = 1; i < bw - 1; i++) { px.set(x + i, 59, awn[Math.floor(i / 2) % 2]); px.set(x + i, 60, awn[Math.floor(i / 2) % 2]); }
      for (let i = 2; i < bw - 2; i += 2) px.set(x + i, 61, awn[0]);
      px.rect(x + 2, 62, bw - 4, 8, night ? '#2A2028' : '#4A3A30');
      x += bw;
    }
  },
  near(px, ci, r, c, props) {
    for (let k = 0; k < 2; k++) {   // café tables on the pavement, with someone sitting at one
      const x = 6 + k * 28 + Math.floor(r() * 10);
      px.rect(x, 66, 5, 1, '#2A2A30'); px.rect(x + 2, 67, 1, 4, '#2A2A30');
      if (r() < 0.6) { drawPerson(px, x + 6, 61, { ...personLook(ci * 7 + k), sit: true }); props.push({ type: 'critter', x: x + 5, y: 61, w: 7, h: 10, say: '♪' }); }
      px.rect(x + 1, 65, 1, 1, '#F4F4F4');
    }
    if (r() < 0.5) { const x = 2 + Math.floor(r() * 58); px.rect(x, 52, 1, 18, '#1A1A22'); px.rect(x - 1, 49, 3, 3, '#1A1A22'); px.set(x, 50, c.phase === 'day' ? '#C8C0B0' : '#FFE08A'); }
  },
  ground(px, ci) {
    for (let y = 70; y < 74; y++) for (let x = 0; x < CW; x++) px.set(x, y, ((ci * CW + x) + y * 2) % 4 === 0 ? '#6A6070' : '#8A8090');
    px.rect(0, 74, CW, 6, '#3A3640'); for (let x = 0; x < CW; x += 10) px.rect(x, 77, 5, 1, '#C8C8C8');
  },
};

// ---------------------------------------------------------------- a tropical beach, in a straw hat (Brazil, Jamaica, the Philippines...)

LANDS.beach = {
  G: 72, mode: 'walk', hat: 'straw', outdoor: true, people: true, events: ['dolphin', 'birds', 'plane', 'balloon', 'shooting'],
  far(px, ci, r, c) { if (r() < 0.5) { const x = Math.floor(r() * 40), w = 14 + Math.floor(r() * 14); for (let i = 0; i < w; i++) { const h = Math.round(Math.sin(i / w * Math.PI) * 6); px.rect(x + i, 44 - h, 1, h, tod(c, { day: '#5A7A6A', night: '#1A1E2A', dusk: '#3A3048' })); } } },
  afterFar(px, J, c, e, t) { drawWater(px, J, c, e, t, 44); },
  mid(px, ci, r, c, props) {
    if (((ci % 4) + 4) % 4 === 1) {   // a beach bar with string lights
      px.rect(20, 46, 22, 12, '#8A5A3A'); for (let k = 0; k < 5; k++) px.rect(17 + k, 45 - k, 28 - k * 2, 1, '#D8B060');
      px.rect(22, 50, 18, 2, '#F2C25E'); props.push({ type: 'bulbs', x: 18 });
    } else {
      for (let k = 0; k < 2; k++) props.push({ type: 'palm', x: 6 + Math.floor(r() * 50), h: 18 + Math.floor(r() * 8), ph: r() * 6 });
      if (r() < 0.6) { const x = 10 + Math.floor(r() * 40), cc = pick(r, [['#E2553A', '#F4F4F4'], ['#3AA197', '#F2D23E'], ['#5A8AE0', '#F4F4F4']]); for (let j = 0; j < 4; j++) for (let i = -6 + j; i <= 6 - j; i++) px.set(x + i, 50 + j - 4, cc[(i + 6) % 4 < 2 ? 0 : 1]); px.rect(x, 50, 1, 8, '#5A4A3A'); px.rect(x - 7, 57, 6, 1, cc[0]); }
    }
  },
  ground(px, ci) {
    px.rect(0, 56, CW, 3, '#C8A870'); px.rect(0, 59, CW, 21, '#F0D8A0');
    for (let y = 60; y < 80; y++) for (let x = 0; x < CW; x++) if (bayer(x, y) < 0.08) px.set(x, y, '#E0C080');
    for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 5, 64) < 0.03) px.set(x, 62 + Math.floor(noise(ci * CW + x, 6, 64) * 16), '#F4E8E0');
  },
  afterGround(px, J, c, e, t) { for (let x = 0; x < px.w; x++) if (Math.sin((x + J.cam) * 0.15 + t * 1.5) > 0.2) { const yf = Math.sin(t * 1.2 + x * 0.05); dalgaNudge(px, 0, yf - Math.round(yf)); px.set(x, 56 + Math.round(yf), '#F4F8FF'); } dalgaNudge(px); },
  props: {
    palm(px, sx, p, J, c, e, t) {
      const sway = Math.sin(t * 1.2 + p.ph) * (0.5 + e.level * 1.5), trunk = c.night ? '#2A2018' : '#8A6A3A', leaf = c.night ? '#14241A' : '#3A8A3A';
      for (let j = 0; j < p.h; j++) { const xf = (j / p.h) ** 2 * 4 + sway * j / p.h; dalgaNudge(px, xf - Math.round(xf)); px.set(sx + Math.round(xf), 58 - j, trunk); } dalgaNudge(px);
      const tx = sx + Math.round(4 + sway), ty = 58 - p.h;
      for (const [dx, dy] of [[-6, 3], [6, 3], [-5, -2], [5, -2], [0, -4]]) dalgaLine(px, tx, ty, tx + dx + Math.round(sway), ty + dy, leaf, sx + 4 + sway, ty, sx + 4 + sway + dx + sway, ty + dy);
    },
    bulbs(px, sx, p, J, c, e) { const pal = ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0']; for (let x = 0; x < 26; x += 3) px.set(sx + x, 47 + Math.round(Math.sin(x / 8) * 1), c.phase === 'day' ? '#C8C0B0' : pal[(x / 3 + e.beats) % 4]); },
  },
};

// ---------------------------------------------------------------- a night forest, with a lantern

LANDS.forest = {
  G: 70, mode: 'walk', extra: 'lantern', outdoor: true, events: ['deer', 'owl', 'shooting', 'deer'],
  far(px, ci, r, c) {
    const tone = tod(c, { day: '#4A6A5A', dusk: '#2A3040', dawn: '#2E3A44', night: '#0E161C' });
    for (let x = 0; x < CW; x++) { const wx = ci * CW + x, top = Math.round(46 - terrain(wx, 101, [[30, 8]]) - Math.abs(((wx % 6) - 3)) * 2); px.rect(x, top, 1, 70 - top, tone); }
  },
  mid(px, ci, r, c, props) {
    const dark = c.night ? '#14241C' : '#1E3A2A', hi = c.night ? '#1E3428' : '#2E5A3A';
    for (let k = 0; k < 4; k++) {
      const x = Math.floor(r() * CW), h = 26 + Math.floor(r() * 16);
      px.rect(x, 70 - 8, 2, 8, '#2A1E16');
      for (let tier = 0; tier < 3; tier++) { const ty = 70 - h + tier * (h / 4); for (let j = 0; j < h / 3; j++) { const w = Math.floor(j / 1.6) + 1; px.rect(x - w + 1, ty + j, w * 2, 1, dark); px.set(x - w + 1, ty + j, hi); } }
      props.push({ type: 'shake', x: x - 6, y: 70 - h, w: 14, h: h - 8, c: c.night ? ['#14241C', '#1E3428', '#3A2A1A'] : ['#2E5A3A', '#4A7A3A', '#8A5A2A'] });
    }
    if (r() < 0.3) props.push({ type: 'owl', x: 10 + Math.floor(r() * 44), y: 40 + Math.floor(r() * 10) });
  },
  near(px, ci, r, c, props) {
    if (((ci % 5) + 5) % 5 === 2) {   // a tent and a campfire
      for (let j = 0; j < 9; j++) px.rect(14 - j, 61 + j, j * 2 + 1, 1, '#C8A060'); px.rect(14, 64, 1, 6, '#4A3A2A');
      px.rect(28, 68, 7, 1, '#5A3A22'); px.rect(29, 67, 5, 1, '#6A4A2A');
      props.push({ type: 'fire', x: 31, y: 67 });
    } else {
      for (let k = 0; k < 2; k++) { const x = Math.floor(r() * 58); px.disc(x + 3, 68, 3, c.night ? '#14201A' : '#2E5A3A'); }
      if (r() < 0.5) { const x = Math.floor(r() * 58); px.rect(x + 1, 67, 1, 3, '#E8DCC0'); px.rect(x, 66, 3, 1, '#C83A2A'); px.set(x + 1, 66, '#F4F4F4'); }
    }
  },
  ground(px, ci, r, c) {
    px.rect(0, 70, CW, 10, c.night ? '#1E160F' : '#3A2A1E');
    for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 1, 102) < 0.25) px.set(x, 71 + Math.floor(noise(ci * CW + x, 2, 102) * 8), pick(Math.random, c.night ? ['#2A1E14', '#3A2A1A'] : ['#8A5A2A', '#A8703A', '#4A6A2A']));
  },
  overlay(px, J, c, e, t) {
    // fireflies at night, butterflies by day, and the lantern's warm glow around the radio
    for (let i = 0; i < px.w / 18; i++) {
      const x = (noise(i, 1, 103) * px.w + Math.sin(t * 0.6 + i) * 8 - J.cam * 0.2 % px.w + px.w) % px.w, y = 40 + noise(i, 2, 103) * 30 + Math.sin(t * 0.9 + i * 2) * 4;
      if (c.night) { if (Math.sin(t * 3 + i * 1.7) > 0.2) px.set(x, y, '#E8FF8A'); }
      else if (i % 3 === 0) { px.set(x, y, '#F2B23E'); if (Math.floor(t * 6 + i) % 2) px.set(x + 1, y - 1, '#F2B23E'); }
    }
    if (c.phase !== 'day' && J.heroBox) { const hb = J.heroBox; for (let j = -14; j <= 14; j++) for (let i = -18; i <= 18; i++) { const d = (i * i) / 324 + (j * j) / 196; if (d < 1 && bayer(hb.x + 14 + i, hb.y + 6 + j) < (1 - d) * 0.18) px.set(hb.x + 14 + i, hb.y + 6 + j, '#5A4A2A'); } }
  },
  props: {
    fire(px, sx, p, J, c, e, t) {
      const h = 3 + Math.round(e.level * 4 + Math.sin(t * 9) * 1.5);
      for (let j = 0; j < h; j++) { const w = Math.max(0, 2 - Math.floor(j / 2)); px.rect(sx - w + Math.round(Math.sin(t * 7 + j)), p.y - j, w * 2 + 1, 1, j < 2 ? '#FFE08A' : j < 4 ? '#F2B23E' : '#E2553A'); }
      if (Math.random() < chance20(0.2 + e.level * 0.3)) J.parts.push({ x: sx, y: p.y - h, vx: Math.random() - 0.5, vy: -0.6 - Math.random() * 0.6, g: 0, life: 0, max: 18, c: '#FFB86A' });
      if (c.phase !== 'day') for (let j = -8; j <= 4; j++) px.dither(sx - 12, p.y + j, 24, 1, '#5A3A1A', 0.12);
    },
    owl(px, sx, p, J, c, e, t) {   // tapped, it opens its eyes wide and hoots
      if (p.hoot > 0) p.hoot = p.hoot - F20 > 1e-6 ? p.hoot - F20 : 0;
      px.rect(sx - 4, p.y + 5, 12, 1, '#2A1E16'); px.sprite(['O..O', 'OOOO', 'YOOY', 'OBBO', '.OO.'], sx, p.y - (Math.ceil(p.hoot - 1e-6) > 20 ? 1 : 0), { O: '#8A6A4A', Y: p.hoot > 0 ? '#FFF6A0' : Math.floor(t * 0.7) % 6 === 0 ? '#8A6A4A' : '#F2D23E', B: '#C8A880' });
      if (p.hoot > 0) drawText(px, '!', sx + 1, p.y - 8, '#F4F4F4', '#1F1A16');
    },
  },
};

// ---------------------------------------------------------------- a steam train through the countryside

LANDS.train = {
  G: 70, mode: 'train', outdoor: true, events: ['tunnel', 'birds', 'balloon', 'tunnel', 'shooting'],
  far(px, ci, r, c) { mountains(px, ci, c); },
  mid(px, ci, r, c, props) {
    hills(px, ci, c, true, r, props);
    if (r() < 0.35) props.push({ type: 'mill', x: 10 + Math.floor(r() * 44), y: 50 });
    if (r() < 0.4) for (let k = 0; k < 3; k++) { const x = 8 + k * 9 + Math.floor(r() * 4), y = 62; props.push({ type: 'critter', x: x - 1, y: y - 1, w: 6, h: 5 }); px.rect(x, y, 4, 2, '#F4F4F4'); px.set(x + 1, y, '#1A1A1A'); px.set(x + 3, y + 1, '#1A1A1A'); px.rect(x - 1, y - 1, 2, 2, '#1A1A1A'); px.set(x, y + 2, '#1A1A1A'); px.set(x + 3, y + 2, '#1A1A1A'); }
  },
  near(px, ci, r, c) {
    px.rect(32, 38, 1, 28, '#3A2A20'); px.rect(29, 39, 7, 1, '#3A2A20');
    for (let x = 0; x < CW; x++) { const d = (x - 32) / 32; px.set(x, Math.round(40 + d * d * 4), c.phase === 'day' ? '#2A2A33' : '#5A5470'); }
  },
  ground(px, ci, r, c) {
    const river = ((ci % 7) + 7) % 7 === 4;
    if (river) {   // an iron bridge over a river
      px.rect(0, 70, CW, 10, '#3A6A9A'); for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 1, 111) < 0.15) px.set(x, 72 + (x % 6), '#8AC0E8');
      for (let x = 0; x < CW; x += 8) { px.line(x, 69, x + 4, 60, '#3A3A44'); px.line(x + 4, 60, x + 8, 69, '#3A3A44'); }
      px.rect(0, 60, CW, 1, '#3A3A44');
    } else {
      px.rect(0, 70, CW, 10, c.night ? '#2A2622' : '#6A5A4A');
      for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 2, 112) < 0.3) px.set(x, 71 + Math.floor(noise(ci * CW + x, 3, 112) * 8), c.night ? '#3A3430' : '#8A7A6A');
    }
    for (let x = 0; x < CW; x += 3) px.rect(x, 69, 2, 1, '#4A3020');
    px.rect(0, 68, CW, 1, '#A8A8B0');
  },
  props: {
    mill(px, sx, p, J, c, e, t) {
      px.rect(sx - 1, p.y, 3, 14, c.night ? '#6A6A78' : '#E8E0D0');
      if (p.boost > 0) { p.boost = p.boost - F20 > 1e-6 ? p.boost - F20 : 0; p.spin = (p.spin || 0) + 0.3 * F20; }
      const a = turned(p, t, 0.5 + e.level * 0.9) + (p.spin || 0);
      for (let k = 0; k < 4; k++) { const ang = a + k * Math.PI / 2; dalgaLine(px, sx, p.y, sx + Math.round(Math.cos(ang) * 8), p.y + Math.round(Math.sin(ang) * 8), c.night ? '#8A8A9A' : '#F4F4F4', sx, p.y, sx + Math.cos(ang) * 8, p.y + Math.sin(ang) * 8); }
    },
  },
};

// ---------------------------------------------------------------- a luna park, holding a balloon

LANDS.fair = {
  G: 72, mode: 'walk', extra: 'balloon', outdoor: true, people: true, events: ['fireworks', 'confetti', 'balloon', 'shooting'],
  far(px, ci, r, c) { skyline(px, r, 56, 6, 20, tod(c, { day: '#9AA6C2', dusk: '#3A3058', dawn: '#4E3E66', night: '#1C1A34' }), c.phase === 'day' ? null : '#F2C25E', 4, 7); },
  mid(px, ci, r, c, props) {
    const k = ((ci % 4) + 4) % 4;
    if (k === 1) { px.line(20, 70, 32, 34, '#4A4A58'); px.line(44, 70, 32, 34, '#4A4A58'); props.push({ type: 'wheel', x: 32, y: 34 }); }
    else if (k === 3) {
      for (let x = 0; x < CW; x++) { const y = Math.round(44 + Math.sin(x / 10) * 10); px.set(x, y, '#C8302A'); px.set(x, y + 1, '#8A1E14'); if (x % 8 === 0) px.rect(x, y + 2, 1, 70 - y - 2, '#5A5A68'); }
      props.push({ type: 'coaster', x: 0 });
    } else {
      for (let j = 0; j < 8; j++) px.rect(20 - j * 2, 46 + j, 24 + j * 4, 1, j % 2 ? '#F4F4F4' : '#E2302A');
      px.rect(10, 54, 44, 14, '#3A2A3A'); props.push({ type: 'carousel', x: 12 });
    }
  },
  near(px, ci, r, c, props) { px.rect(4, 50, 1, 20, '#2A2632'); props.push({ type: 'bulbs', x: 4 }); },
  ground(px, ci) { px.rect(0, 70, CW, 10, '#4A4450'); for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 1, 121) < 0.06) px.set(x, 71 + Math.floor(noise(ci * CW + x, 2, 121) * 8), pick(Math.random, ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0'])); },
  props: {
    wheel(px, sx, p, J, c, e, t) {   // a Ferris wheel turning, its lights chasing on the beat
      if (p.boost > 0) { p.boost = p.boost - F20 > 1e-6 ? p.boost - F20 : 0; p.spin = (p.spin || 0) + 0.05 * F20; }
      const R = 20, a0 = t * 0.25 + (p.spin || 0), pal = ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0', '#C04AA0'];
      px.arc(sx, p.y, R, 0, Math.PI * 2, '#8A8A9A');
      for (let k = 0; k < 8; k++) {
        const a = a0 + k * Math.PI / 4, x = Math.round(sx + Math.cos(a) * R), y = Math.round(p.y + Math.sin(a) * R);
        dalgaLine(px, sx, p.y, x, y, '#6A6A78', sx, p.y, sx + Math.cos(a) * R, p.y + Math.sin(a) * R); dalgaNudge(px, sx + Math.cos(a) * R - x, p.y + Math.sin(a) * R - y);
        px.rect(x - 2, y + 1, 5, 3, pal[k % 5]); px.set(x, y, '#8A8A9A');
        if (c.phase !== 'day') px.set(x, y - 1, (k + e.beats) % 2 ? '#FFF1B0' : pal[k % 5]); dalgaNudge(px);
      }
    },
    coaster(px, sx, p, J, c, e, t) { const xf = turned(p, t, 12 + e.level * 10) % CW, x = Math.round(xf), y = Math.round(44 + Math.sin(x / 10) * 10); dalgaNudge(px, xf - x, 44 + Math.sin(xf / 10) * 10 - y); px.rect(sx + x - 3, y - 3, 7, 3, '#F2B23E'); px.set(sx + x - 2, y - 4, '#E2B48A'); px.set(sx + x + 1, y - 4, '#E2B48A'); dalgaNudge(px); },
    carousel(px, sx, p, J, c, e, t) { for (let k = 0; k < 5; k++) { const x = sx + 3 + k * 8, y = 58 + Math.round(Math.sin(t * 2 + k) * 2); px.rect(x + 1, 54, 1, 14, '#C9A04A'); dalgaNudge(px, 0, Math.sin(t * 2 + k) * 2 - (y - 58)); px.rect(x - 1, y, 5, 3, ['#F4F4F4', '#F2B23E', '#E2553A'][k % 3]); px.set(x - 2, y - 1, '#F4F4F4'); dalgaNudge(px); } },
    bulbs(px, sx, p, J, c, e) { const pal = ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0']; for (let x = 0; x < CW; x += 4) { const d = (x - 32) / 32; px.set(sx + x, Math.round(50 + (1 - d * d) * 5), c.phase === 'day' ? '#C8C0B0' : pal[(x / 4 + e.beats) % 4]); } },
  },
};

// ---------------------------------------------------------------- synthwave: a neon grid road toward a striped sun

LANDS.synthwave = {
  G: 74, mode: 'car', sky: 'synth', neon: true, events: ['shooting', 'comet', 'shooting'],
  afterSky(px, J, c, e, t) {
    const cx = Math.round(px.w * 0.64), cy = 44, R = 22 + (e.beatAge < 2 ? 1 : 0);
    for (let y = cy - R; y <= cy; y++) {
      if (y > cy - R * 0.5 && ((y + Math.floor(t * 4)) % 5) < 1 + Math.floor((y - (cy - R * 0.5)) / 4)) continue;
      const half = Math.round(Math.sqrt(Math.max(0, R * R - (y - cy) ** 2))), k = (y - (cy - R)) / R;
      px.rect(cx - half, y, half * 2 + 1, 1, k < 0.35 ? '#FFE08A' : k < 0.7 ? '#FF9A5A' : '#FF4A8A');
    }
  },
  far(px, ci) {
    for (let x = 0; x < CW; x++) {
      const h = terrain(ci * CW + x, 131, [[24, 16], [7, 4]]), top = Math.round(50 - h);
      px.rect(x, top, 1, 50 - top, '#1A0830'); px.set(x, top, '#3AE8FF');
      if ((ci * CW + x) % 9 === 0) px.line(x, top, x + 4, 50, '#1E4A7A');
    }
  },
  afterFar(px, J, c, e, t) {   // the grid floor: lines rushing toward you, flashing on the beat
    const hz = 50, W = px.w, line = e.beatAge < 2 ? '#FF8AE8' : '#F23AC8';
    px.rect(0, hz, W, H - hz, '#12062A');
    const frac = (J.cam * 0.04) % 1;
    for (let k = 0; k < 9; k++) { const d = (k + frac) / 9, y = Math.round(hz + (H - hz) * d * d); px.rect(0, y, W, 1, line); }
    for (let i = -14; i <= 14; i++) px.line(W / 2 + i * 2, hz, W / 2 + i * 26, H, line);
    px.rect(0, hz, W, 1, '#3AE8FF');
  },
  mid(px, ci, r, c, props) {
    if (r() < 0.45) { const x = 6 + Math.floor(r() * 50), h = 16 + Math.floor(r() * 8); for (let j = 0; j < h; j++) px.set(x + Math.round((j / h) ** 2 * 3), 50 - j, '#1A0A20'); for (const [dx, dy] of [[-6, 3], [6, 3], [-5, -2], [5, -2]]) px.line(x + 3, 50 - h, x + 3 + dx, 50 - h + dy, '#1A0A20'); }
  },
};

// ---------------------------------------------------------------- a covered market: lamps, carpets and spices (Morocco, India, Türkiye...)

LANDS.market = {
  G: 72, mode: 'walk', extra: 'basket', sky: 'bazaar', people: true, events: ['cat', 'cat'],
  far(px, ci) {
    for (let x = 0; x < CW; x++) { const d = ((x % 32) - 16) / 16, y = Math.round(16 - Math.sqrt(Math.max(0, 1 - d * d)) * 12); px.rect(x, 0, 1, y + 2, '#E8D8B8'); px.set(x, y + 2, '#8A5A3A'); if ((x + y) % 7 === 0) px.set(x, Math.max(0, y - 3), '#2A5AA8'); if ((x * 3 + y) % 11 === 0) px.set(x, Math.max(0, y - 6), '#B5302A'); }
    for (let x = 0; x < CW; x += 32) px.rect(x, 0, 2, 70, '#C8B898');
  },
  mid(px, ci, r, c, props) {
    let x = 0;
    while (x < CW - 2) {
      const bw = Math.min(CW - x, 20 + Math.floor(r() * 4));
      px.rect(x, 22, bw, 50, '#5A3A26'); px.rect(x + 2, 26, bw - 4, 44, '#2A160E');
      const kind = Math.floor(r() * 4);
      if (kind === 0) for (let k = 0; k < 2; k++) { const cx = x + 4 + k * 8, cc = pick(r, ['#B5302A', '#2A4A8A', '#C98A2E', '#3A6A3A']); px.rect(cx, 28, 6, 14, cc); px.rect(cx + 1, 29, 4, 12, '#E8D8B8'); px.rect(cx + 2, 31, 2, 8, cc); }
      else if (kind === 1) for (let k = 0; k < 4; k++) { const cx = x + 4 + k * 4, cc = pick(r, ['#E2302A', '#F2B23E', '#C8602A', '#3A8A3A', '#8A3A8A']); for (let j = 0; j < 4; j++) px.rect(cx - j / 2 + 1, 62 + j, 1 + j, 1, cc); }
      else if (kind === 2) for (let k = 0; k < 3; k++) props.push({ type: 'lamp', x: x + 5 + k * 5, y: 28 + (k % 2) * 4, c: pick(r, ['#F2B23E', '#3AA197', '#E2553A', '#5A8AE0']), ph: r() * 6, short: true });
      else for (let k = 0; k < 6; k++) px.disc(x + 4 + (k % 3) * 5, 34 + Math.floor(k / 3) * 7, 2, pick(r, ['#2A5AA8', '#3AA197', '#E8D8B8', '#B5302A']));
      px.rect(x + 2, 66, bw - 4, 1, '#8A5A3A');
      if (r() < 0.5) { drawPerson(px, x + bw - 7, 56, { ...personLook(ci * 5 + x), arm: r() < 0.2 ? 'up' : null }); props.push({ type: 'critter', x: x + bw - 8, y: 56, w: 7, h: 10 }); }
      x += bw;
    }
  },
  near(px, ci, r, c, props) { for (let k = 0; k < 2; k++) props.push({ type: 'lamp', x: 8 + k * 30 + Math.floor(r() * 10), y: 14 + Math.floor(r() * 6), c: pick(r, ['#F2B23E', '#3AA197', '#E2553A', '#5A8AE0', '#C04AA0']), ph: r() * 6 }); },
  ground(px, ci) { for (let y = 72; y < 80; y++) for (let x = 0; x < CW; x++) px.set(x, y, ((ci * CW + x) % 8 === 0 || y % 4 === 0) ? '#6A5444' : '#8A7058'); },
  props: {
    lamp(px, sx, p, J, c, e, t) {   // a hanging mosaic lamp, swinging gently, glowing
      if (p.glow > 0) p.glow = p.glow - F20 > 1e-6 ? p.glow - F20 : 0;
      const sway = Math.round(Math.sin(t * 0.8 + p.ph) * (p.glow > 0 ? 4 : 1.5));
      const swf = Math.sin(t * 0.8 + p.ph) * (p.glow > 0 ? 4 : 1.5); if (!p.short) dalgaLine(px, sx, 0, sx + sway, p.y, '#3A2A1A', sx, 0, sx + swf, p.y);
      const x = sx + sway, y = p.y; dalgaNudge(px, swf - sway);
      px.dither(x - 5, y - 2, 11, 10, p.c, 0.15 + (e.beatAge < 2 ? 0.08 : 0) + (p.glow > 0 ? 0.25 : 0));
      px.rect(x - 2, y, 5, 4, p.c); px.set(x - 1, y + 1, '#FFF1B0'); px.set(x + 1, y + 2, '#FFF1B0'); px.rect(x - 1, y + 4, 3, 1, p.c); px.set(x, y - 1, '#C9A04A'); dalgaNudge(px);
    },
  },
};

export { GIRAFFE, ELEPHANT };
