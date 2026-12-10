// The lands the little radio travels through. Each draws its layers chunk by chunk
// (far, mid, near, ground, front), may draw moving things between layers, and lists what can happen there.
//   G        the ground line the radio stands, sails or rolls on
//   mode     how it travels here (journey.js draws it)
//   outdoor  weather and the season show up here
//   still    an interior that doesn't scroll

import { CW, H, bayer, noise, terrain, clamp, pick, tod, Px, drawText, textWidth, canRender, fit, drawFlag, drawPerson, HEART } from './pixkit.js';

export const LANDS = {};

// ---------------------------------------------------------------- shared painters

const SEA_PAL = {
  night: { water: ['#151A3C', '#1A2148', '#202956'], crest: '#46559A', glint: '#D8DEFF' },
  dawn: { water: ['#4A3A66', '#5A4470', '#3A3460'], crest: '#E8A07A', glint: '#FFE0B0' },
  day: { water: ['#2E6EA8', '#3A80BA', '#2A62A0'], crest: '#B0DAF4', glint: '#E4F4FF' },
  dusk: { water: ['#3A2A5A', '#4A3060', '#2E2650'], crest: '#F0A070', glint: '#FFD08A' },
};
export function drawWater(px, J, c, e, t, top) {
  const pal = SEA_PAL[c.phase];
  const thr = 0.84 - e.level * 0.18 - e.bass * 0.12;
  for (let y = top; y < H; y++) {
    const d = (y - top) / (H - top), off = J.cam * (0.25 + d * 0.75), k = 0.16 + (1 - d) * 0.25;
    for (let x = 0; x < px.w; x++) {
      const wx = x + off;
      const v = Math.sin(wx * k + t * (0.6 + d) + y * 2.3) * 0.62 + Math.sin(wx * 0.07 - t * 0.7 + y * 1.1) * 0.38;
      const band = Math.min(2, Math.max(0, Math.floor(d * 3 + (bayer(x, y) - 0.5) * 0.6)));
      px.set(x, y, v > thr ? pal.crest : pal.water[band]);
    }
    if (J.cel) { const spread = 1 + d * 7; for (let x = Math.floor(J.cel.x - spread); x <= J.cel.x + spread; x++) if (noise(x, y, J.f >> 1) < 0.14 + e.treble * 0.35) px.set(x, y, pal.glint); }
  }
}
const skyline = (px, r, base, min, max, tone, lights = null, w0 = 4, w1 = 8) => {
  let x = 0;
  while (x < CW) { const bw = w0 + Math.floor(r() * w1), bh = min + Math.floor(r() * (max - min)); px.rect(x, base - bh, bw, bh + 6, tone); if (lights && r() < 0.5) px.set(x + 1, base - bh + 2, lights); x += bw; }
};
const glowDown = (px, sx, y0, y1, color, density = 0.18, spread = 0.3) => { for (let y = y0; y < y1; y++) { const half = (y - y0) * spread; px.dither(sx - half, y, half * 2 + 1, 1, color, density); } };
const roadSign = (px, sx, y, c, t) => {
  const label = canRender(c.place) ? fit(c.place, 40) : '';
  const w = Math.max(18, (label ? textWidth(label) : 0) + 16);
  px.rect(sx + 2, y + 9, 1, 22, '#4A4A52'); px.rect(sx + w - 3, y + 9, 1, 22, '#4A4A52');
  px.rect(sx - 1, y - 1, w + 2, 11, '#E8E8E8'); px.rect(sx, y, w, 9, '#1E6A3A');
  if (label) drawText(px, label, sx + 3, y + 2, '#F4F4F4');
  if (!drawFlag(px, c.flag, sx + w - 11, y + 1, t)) drawText(px, '→', sx + w - 6, y + 2, '#F4F4F4');
};

// ---------------------------------------------------------------- the sea, sailing

LANDS.sea = {
  G: 62, mode: 'boat', outdoor: true, events: ['dolphin', 'ferry', 'balloon', 'shooting', 'birds', 'dolphin', 'plane'],
  far(px, ci, r, c) {
    const coast = tod(c, { day: '#6A7E9C', dawn: '#4A3456', dusk: '#3A2A50', night: '#1E1C36' });
    for (let x = 0; x < CW; x++) {
      const wx = ci * CW + x, h = Math.round(1 + terrain(wx, 11, [[48, 7], [13, 2]]));
      for (let y = 50 - h; y < 50; y++) px.set(x, y, coast);
      if (c.night && noise(wx, 3) < 0.14) px.set(x, 49 - Math.floor(noise(wx, 4) * h * 0.7), noise(wx, 5) < 0.6 ? '#F2C25E' : '#E8E0B0');
    }
  },
  afterFar(px, J, c, e, t) { drawWater(px, J, c, e, t, 50); },
  mid(px, ci, r, c, props) {
    const land = tod(c, { day: '#5A7A4A', dawn: '#4A4050', dusk: '#3E3248', night: '#1A1C2A' });
    if (((ci % 5) + 5) % 5 === 2) {
      const x = 30;
      px.rect(x - 6, 52, 15, 2, land); px.rect(x - 3, 50, 9, 2, land);
      for (let y = 38; y < 50; y++) px.rect(x, y, 3, 1, Math.floor((y - 38) / 3) % 2 ? '#F3E6CC' : '#C83A2A');
      px.rect(x - 1, 36, 5, 2, '#2A2A33'); px.set(x + 1, 35, '#2A2A33');
      props.push({ type: 'beam', x: x + 1, y: 37 });
    } else if (r() < 0.5) {
      const x0 = Math.floor(r() * 22), w = 18 + Math.floor(r() * 24), hh = 3 + Math.floor(r() * 5);
      for (let x = 0; x < w && x0 + x < CW; x++) { const h = Math.round(Math.sin(x / w * Math.PI) * hh); px.rect(x0 + x, 52 - h, 1, h + 1, land); }
      for (let k = 0; k < Math.floor(r() * 3); k++) {
        const hx = x0 + Math.floor(w / 2) - 4 + k * 4;
        if (hx + 3 >= CW) break;
        const hy = 52 - Math.round(Math.sin((hx - x0 + 1) / w * Math.PI) * hh) - 2;
        px.rect(hx, hy, 3, 2, '#EDE6D8'); px.rect(hx, hy - 1, 3, 1, '#B5533C');
        if (c.night) px.set(hx + 1, hy + 1, '#F2C25E');
      }
    }
  },
  ground(px, ci, r, c, props) { if (r() < 0.3) props.push({ type: 'buoy', x: Math.floor(r() * CW) }); },
  props: {
    beam(px, sx, p, J, c, e, t) {
      if (p.flash > 0) p.flash = p.flash - F20 > 1e-6 ? p.flash - F20 : 0;
      const on = c.phase !== 'day' || p.flash > 0;
      px.set(sx, p.y, on ? '#FFF1B0' : '#F2C25E');
      if (!on) return;
      const dir = Math.cos(t * 1.1), len = 46 * Math.abs(dir);
      for (let k = 2; k < len; k++) { const x = Math.round(sx + Math.sign(dir) * k), sp = Math.floor(k / 12); for (let j = -sp; j <= sp; j++) if (bayer(x, p.y + j) < 0.38 - k / len * 0.3) px.set(x, p.y + j, '#F6E8B0'); }
    },
    buoy(px, sx, p, J, c, e, t) {
      const y = 59 + Math.round(Math.sin(t * 2 + p.x) * 0.8); dalgaNudge(px, 0, Math.sin(t * 2 + p.x) * 0.8 - (y - 59));
      px.rect(sx, y, 2, 2, '#E2553A'); px.rect(sx, y - 1, 2, 1, '#F3E6CC'); px.set(sx, y - 2, '#2A2A33');
      if (c.night && Math.floor(t * 2 + p.x) % 2) px.set(sx, y - 3, '#FF6A5C'); dalgaNudge(px);
    },
  },
};

// ---------------------------------------------------------------- the Bosphorus, on a city ferry

LANDS.bosphorus = {
  G: 60, mode: 'vapur', outdoor: true, events: ['dolphin', 'birds', 'balloon', 'shooting', 'fireworks', 'plane'],
  far(px, ci, r, c, props) {
    const hill = tod(c, { day: '#8E9CB6', dawn: '#5A4668', dusk: '#45365E', night: '#22203A' });
    const shore = tod(c, { day: '#6E7E9C', dawn: '#4A3A5E', dusk: '#3A2E54', night: '#1A1830' });
    for (let x = 0; x < CW; x++) { const wx = ci * CW + x; const h = Math.round(4 + terrain(wx, 21, [[40, 9], [9, 2]])); px.rect(x, 50 - h - 3, 1, h + 3, hill); }
    for (let x = 0; x < CW; x += 2) {
      const wx = ci * CW + x, hh = 2 + Math.floor(noise(wx, 3, 21) * 5);
      px.rect(x, 50 - hh, 2, hh, shore);
      if (c.phase !== 'day' && noise(wx, 4, 21) < 0.45) px.set(x, 50 - hh + 1, '#F2C25E');
    }
    if (((ci % 6) + 6) % 6 === 2) {
      const steel = c.phase === 'day' ? '#C8C8D4' : '#3A3654';
      for (const tx of [8, 55]) { px.rect(tx, 20, 2, 30, steel); px.rect(tx - 1, 20, 4, 1, steel); }
      px.rect(0, 38, CW, 1, steel);
      for (let x = 0; x < CW; x++) {
        const y = x >= 8 && x <= 56 ? 21 + 13 * (1 - ((x - 32) / 24) ** 2) : 21 + Math.abs(x < 8 ? 8 - x : x - 56) * 2;
        px.set(x, Math.round(y), steel);
        if (x > 9 && x < 55 && x % 3 === 0) px.line(x, Math.round(y) + 1, x, 37, steel, 2);
      }
      props.push({ type: 'bridge', x: 0, y: 38 });
    }
  },
  afterFar(px, J, c, e, t) { drawWater(px, J, c, e, t, 50); },
  mid(px, ci, r, c, props) {
    if (((ci % 7) + 7) % 7 === 4) {
      px.rect(25, 49, 13, 2, '#5A5048'); px.rect(29, 41, 5, 8, '#EDE6D8'); px.rect(30, 38, 3, 3, '#8A8A9A'); px.set(31, 36, '#8A8A9A'); px.set(31, 37, '#8A8A9A');
      px.rect(28, 44, 7, 1, '#B8B0A0'); px.set(31, 45, c.night ? '#F2C25E' : '#3A4A5A');
    } else if (r() < 0.45) props.push({ type: 'boat', x: Math.floor(r() * 54), ph: r() * 6 });
  },
  props: {
    bridge(px, sx, p, J, c, e, t) {   // the bridge's lights change colour, and flash on the beat
      if (c.phase === 'day') return;
      const pal = ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0', '#C04AA0'];
      for (let x = 0; x < CW; x += 3) px.set(sx + x, p.y, pal[(Math.floor(t * 1.5 + x / 12) + (e.beatAge < 2 ? 2 : 0)) % pal.length]);
    },
    boat(px, sx, p, J, c, e, t) {
      const y = 53 + Math.round(Math.sin(t * 1.6 + p.ph)); dalgaNudge(px, 0, Math.sin(t * 1.6 + p.ph) - (y - 53));
      px.rect(sx, y, 8, 2, '#3A6AA8'); px.rect(sx + 1, y + 2, 6, 1, '#2A4A7A'); px.rect(sx + 5, y - 3, 2, 3, '#EDE6D8'); px.rect(sx + 3, y - 5, 1, 5, '#5A3A22'); dalgaNudge(px);
    },
  },
};

// ---------------------------------------------------------------- the city at night, on a skateboard

LANDS.city = {
  G: 70, mode: 'skate', outdoor: true, events: ['fireworks', 'helicopter', 'blimp', 'balloon', 'birds', 'shooting', 'fireworks', 'plane'],
  far(px, ci, r, c) { skyline(px, r, 64, 12, 34, tod(c, { day: '#9AA6C2', dawn: '#4E3E66', dusk: '#3A3058', night: '#1C1A34' })); },
  mid(px, ci, r, c, props) {
    const night = c.phase !== 'day';
    const tones = night ? ['#1A1730', '#221E3A', '#2A2546'] : ['#5E6684', '#6C7492', '#56607A'];
    const lit = night ? ['#F2C25E', '#F6D88A', '#E8A84A'] : ['#8A9CBC', '#93A6C6'];
    const name = canRender(c.name) && textWidth(c.name) <= 44 ? c.name : '';
    const tw = name ? textWidth(name) : 0;
    let x = 0, sign = false, board = false;
    while (x < CW - 3) {
      const wantSign = name && !sign && ((ci % 3) + 3) % 3 === 1 && r() < 0.7;
      const bw = Math.min(CW - x, wantSign ? tw + 6 : 8 + Math.floor(r() * 12));
      const bh = wantSign ? 30 + Math.floor(r() * 10) : 18 + Math.floor(r() * 26), top = 70 - bh;
      px.rect(x, top, bw, bh, pick(r, tones));
      for (let wy = top + 3; wy < 68; wy += 3) for (let wx = x + 1; wx < x + bw - 1; wx += 2) {
        if (wantSign && wy < top + 12) continue;
        if (r() < (night ? 0.36 : 0.16)) px.set(wx, wy, pick(r, lit));
      }
      if (wantSign && bw >= tw + 4) {
        sign = true;
        const sx = x + Math.floor((bw - tw) / 2);
        px.rect(sx - 2, top + 2, tw + 4, 9, '#120E1A');
        props.push({ type: 'neon', x: sx, y: top + 4, text: name });
      } else if (!board && ((ci % 2) + 2) % 2 === 0 && bw >= 10 && bh < 40 && r() < 0.6) {
        board = true;
        const w = 26, bx = Math.max(1, Math.min(CW - w - 1, x + Math.floor(bw / 2 - w / 2)));
        px.rect(bx + 3, top - 3, 1, 3, '#3A3448'); px.rect(bx + w - 4, top - 3, 1, 3, '#3A3448');
        px.rect(bx - 1, top - 17, w + 2, 15, '#4A4258'); px.rect(bx, top - 16, w, 13, '#100C18');
        props.push({ type: 'board', x: bx, y: top - 16, w, h: 13 });
      }
      x += bw;
    }
  },
  near(px, ci, r, c, props) {
    const night = c.phase !== 'day';
    let x = 4 + Math.floor(r() * 10);
    while (x < CW - 4) {
      if (r() < 0.5) { px.rect(x, 52, 1, 18, '#2A2632'); px.rect(x, 52, 3, 1, '#2A2632'); px.set(x + 2, 53, night ? '#FFE8A0' : '#C9C2B0'); if (night) props.push({ type: 'glow', x: x + 2, y: 54 }); }
      else { px.rect(x + 1, 63, 1, 7, '#3A2A1E'); px.disc(x + 1.5, 60, 3.4, night ? '#1E2E26' : '#3E6A42'); px.disc(x + 0.5, 59, 1.6, night ? '#25372E' : '#4E7E50'); props.push({ type: 'shake', x: x - 2, y: 56, w: 8, h: 8, c: night ? ['#1E2E26', '#25372E'] : ['#3E6A42', '#4E7E50', '#7AAA5A'] }); }
      x += 16 + Math.floor(r() * 14);
    }
  },
  ground(px) {
    px.rect(0, 70, CW, 3, '#4A4458'); for (let x = 0; x < CW; x += 6) px.set(x, 71, '#3A3448');
    px.rect(0, 73, CW, 1, '#2A2532'); px.rect(0, 74, CW, 6, '#1E1A24');
    for (let x = 0; x < CW; x += 10) px.rect(x, 77, 5, 1, '#6A6478');
  },
  front(px, ci, r) { if (r() < 0.3) { const x = Math.floor(r() * (CW - 8)); px.rect(x, 75, 7, 5, '#0E0C14'); px.disc(x + 3.5, 75, 3.5, '#0E0C14'); } },
  afterGround(px, J, c, e) { J.traffic(px, e, [75, 78]); },
  props: {
    board(px, sx, p, J, c, e) {   // a billboard that is a spectrum analyser for what's playing
      const ih = p.h - 2, n = Math.floor((p.w - 2) / 2);
      p.peaks ??= new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const hgt = Math.round(e.bins[Math.min(15, Math.floor(i * 16 / n))] * ih);
        p.peaks[i] = Math.max(hgt, p.peaks[i] - 0.35 * F20);
        for (let j = 0; j < hgt; j++) { const fr = j / ih; px.set(sx + 1 + i * 2, p.y + p.h - 2 - j, fr > 0.75 ? '#E2553A' : fr > 0.45 ? '#F2B23E' : '#3AA197'); }
        if (p.peaks[i] >= 1) px.set(sx + 1 + i * 2, p.y + p.h - 2 - Math.round(p.peaks[i]), '#F3E6CC');
      }
    },
    neon(px, sx, p, J, c, e, t) {
      const on = e.beatAge < 3 ? '#FF7A5C' : (noise(Math.floor(t * 2), 9) < 0.04 ? '#5A1E18' : '#E2553A');
      if (p.rainbow > 0) p.rainbow = p.rainbow - F20 > 1e-6 ? p.rainbow - F20 : 0;
      drawText(px, p.text, sx, p.y, p.rainbow > 0 ? ['#FF6A5C', '#F2D23E', '#3AE8FF', '#C04AFF'][Math.floor(Math.ceil(p.rainbow - 1e-6) / 3) % 4] : c.phase === 'day' ? '#B23A22' : on);
    },
    glow(px, sx, p) { glowDown(px, sx, p.y, 70, '#4A4436'); },
  },
};

// ---------------------------------------------------------------- the night highway, at the wheel

LANDS.highway = {
  G: 76, mode: 'car', outdoor: true, events: ['shooting', 'birds', 'helicopter', 'plane', 'balloon', 'shooting'],
  far(px, ci, r, c) { skyline(px, r, 56, 4, 18, tod(c, { day: '#8C9AB8', dawn: '#3E3058', dusk: '#2E2650', night: '#15132A' }), c.phase === 'day' ? null : '#F2C25E', 3, 6); },
  mid(px, ci, r, c, props) {
    const tone = tod(c, { day: '#6E8A6A', dawn: '#3A3048', dusk: '#2E2640', night: '#191828' });
    for (let x = 0; x < CW; x++) { const top = Math.round(62 - terrain(ci * CW + x, 31, [[50, 10], [14, 3]])); px.rect(x, top, 1, 66 - top, tone); }
    if (r() < 0.3) { const x = 10 + Math.floor(r() * 44); px.rect(x, 40, 1, 14, tone); props.push({ type: 'mast', x, y: 39 }); }
  },
  near(px, ci, r, c, props) {
    const pole = '#3A3A44';
    px.rect(12, 40, 1, 26, pole); px.rect(12, 40, 6, 1, pole); px.rect(17, 41, 3, 1, c.phase === 'day' ? '#B8B8C0' : '#FFE8A0');
    if (c.phase !== 'day') props.push({ type: 'glow', x: 18, y: 42 });
    if (((ci % 5) + 5) % 5 === 3) { px.rect(32, 34, 1, 32, pole); px.rect(60, 34, 1, 32, pole); props.push({ type: 'sign', x: 30, y: 30 }); }
  },
  ground(px, ci) {
    px.rect(0, 64, CW, 3, '#2A2A30'); for (let x = 0; x < CW; x += 8) px.rect(x, 64, 1, 3, '#8A8A90');
    px.rect(0, 64, CW, 1, '#B8B8C0');
    px.rect(0, 67, CW, 13, '#1E1C24'); px.rect(0, 68, CW, 1, '#D8D8D8'); px.rect(0, 79, CW, 1, '#D8D8D8');
    for (let x = 0; x < CW; x += 12) px.rect(x, 73, 6, 1, '#F2C83A');
  },
  afterGround(px, J, c, e) { J.traffic(px, e, [71, 76], 1.6); },
  props: {
    glow(px, sx, p) { glowDown(px, sx, p.y, 67, '#3A3628', 0.2, 0.4); },
    mast(px, sx, p, J, c, e, t) { px.set(sx, p.y, Math.floor(t * 1.5) % 2 ? '#FF3B2F' : '#5A1A14'); },
    sign(px, sx, p, J, c, e, t) { roadSign(px, sx, p.y, c, t); },   // a green motorway sign to the station's city
  },
};

// ---------------------------------------------------------------- radio towers and a news ticker, in a paper hat

LANDS.tower = {
  G: 66, mode: 'walk', hat: 'paper', outdoor: true, events: ['paperPlanes', 'helicopter', 'balloon', 'birds', 'shooting'],
  far(px, ci, r, c) { skyline(px, r, 62, 3, 15, tod(c, { day: '#8C97B4', dawn: '#3A3058', dusk: '#3A3058', night: '#17152C' }), c.night ? '#F2C25E' : null, 3, 7); },
  mid(px, ci, r, c, props) {
    if (((ci % 3) + 3) % 3 !== 0) return;
    const steel = c.phase === 'day' ? '#D8D2E4' : '#4E4870', tx = 32, top = 16, base = 64;
    px.line(tx - 7, base, tx - 1, top + 8, steel); px.line(tx + 7, base, tx + 1, top + 8, steel); px.rect(tx, top, 1, 9, steel);
    for (let y = base - 6; y > top + 10; y -= 6) {
      const h1 = 1 + Math.round((y - top - 8) / (base - top - 8) * 6), h2 = 1 + Math.round((y - 6 - top - 8) / (base - top - 8) * 6);
      px.line(tx - h1, y, tx + h2, y - 6, steel); px.line(tx + h1, y, tx - h2, y - 6, steel); px.rect(tx - h1, y, h1 * 2 + 1, 1, steel);
    }
    props.push({ type: 'tower', x: tx, y: top, rings: [] });
  },
  near(px, ci, r, c) {
    px.rect(32, 34, 1, 32, '#3A2A20'); px.rect(28, 35, 9, 1, '#3A2A20');
    const wire = c.phase === 'day' ? '#2A2A33' : '#5A5470';
    for (let x = 0; x < CW; x++) { const d = (x - 32) / 32; px.set(x, Math.round(36 + d * d * 5), wire); }
  },
  ground(px, ci, r, c) {
    const grass = tod(c, { day: '#6E8A3E', dusk: '#3E4A2E', dawn: '#3E4A2E', night: '#1E2620' });
    px.rect(0, 66, CW, 6, grass);
    for (let x = 0; x < CW; x += 2) if (noise(ci * CW + x, 8) < 0.4) px.set(x, 65, grass);
  },
  overlay(px, J, c, e, t) {   // the ticker: what's on, and on which station
    px.rect(0, H - 8, px.w, 8, '#120E0A'); px.rect(0, H - 8, px.w, 1, '#E0A630');
    const parts = [c.show, c.name].filter(canRender);
    if (!parts.length) return;
    const text = parts.join('  •  ') + '  •  ';
    const tw = textWidth(text) + 1, x = px.w - ((t * 16) % (tw + px.w));
    for (let k = 0; k < 3; k++) drawText(px, text, x + k * tw, H - 6, '#F2B23E');
  },
  props: {
    tower(px, sx, p, J, c, e, t, f) {
      if ((e.onset || e.beat) && f - (p.last ?? -9) > 5 && p.rings.length < 6) { p.rings.push(3); p.last = f; }
      p.rings = p.rings.map(r => r + 1.1 * F20 + e.level * 0.8 * F20).filter(r => r < J.W * 0.8);
      for (const r of p.rings) { const fade = r / (J.W * 0.8); px.arc(sx, p.y, r, Math.PI * 1.08, Math.PI * 1.92, fade < 0.3 ? '#F2B23E' : '#C98A2E', clamp(fade * 1.1)); }
      px.set(sx, p.y - 1, Math.floor(t * 1.5) % 2 ? '#FF3B2F' : '#5A1A14');
    },
  },
};

// ---------------------------------------------------------------- a radio studio, on the air

LANDS.studio = {
  G: 64, mode: 'studio', still: true, events: ['phone', 'cat', 'phone', 'coffee'],
  afterGround(px, J, c, e, t) {
    const W = px.w;
    const win = { x: Math.round(W * 0.05), y: 6, w: Math.max(30, Math.round(W * 0.3)), h: 26 };
    for (let y = 0; y < 62; y++) for (let x = 0; x < W; x++) {
      if (x >= win.x && x < win.x + win.w && y >= win.y && y < win.y + win.h) continue;   // the window shows the real sky
      const tile = (Math.floor(x / 4) + Math.floor(y / 4)) % 2;
      px.set(x, y, tile ? '#2E3344' : '#262A38');
    }
    for (let x = win.x; x < win.x + win.w; x++) { const h = 3 + Math.floor(noise(x >> 1, 4, 51) * 9); for (let y = win.y + win.h - h; y < win.y + win.h; y++) px.set(x, y, c.phase === 'day' ? '#6E7896' : '#16142A'); if (c.phase !== 'day' && noise(x, 5, 51) < 0.2) px.set(x, win.y + win.h - h + 2, '#F2C25E'); }
    px.rect(win.x - 2, win.y - 2, win.w + 4, 2, '#12141C'); px.rect(win.x - 2, win.y + win.h, win.w + 4, 2, '#12141C');
    px.rect(win.x - 2, win.y, 2, win.h, '#12141C'); px.rect(win.x + win.w, win.y, 2, win.h, '#12141C'); px.rect(win.x + Math.floor(win.w / 2), win.y, 1, win.h, '#12141C');
    // the ON AIR lamp
    const onAir = J.words.onAir, lw = textWidth(onAir) + 8, lx = W - lw - 44;
    const lit = J.state === 'playing';
    if (lit) px.dither(lx - 3, 3, lw + 6, 15, '#5A1E1E', 0.4);
    px.rect(lx, 5, lw, 11, '#12141C'); px.rect(lx + 1, 6, lw - 2, 9, lit ? (e.beatAge < 2 ? '#FF4A3A' : '#E2302A') : '#4A1A1A');
    drawText(px, onAir, lx + 4, 8, lit ? '#FFF4E8' : '#8A5A5A');
    // the monitor: what's on, the live signal, the time
    const mw = Math.max(46, Math.round(W * 0.36)), mx = W - mw - 6, my = 20, mh = 26;
    px.rect(mx - 2, my - 2, mw + 4, mh + 4, '#0E0F14'); px.rect(mx, my, mw, mh, '#0A1A24');
    const show = canRender(c.show) ? c.show : canRender(c.title) ? c.title : '';
    if (show) {
      const sw = textWidth(show);
      if (sw <= mw - 6) drawText(px, show, mx + 3, my + 3, '#7AD8FF');
      else { const off = (t * 10) % (sw + mw); drawClip(px, show, mx + mw - off, my + 3, '#7AD8FF', mx + 2, mx + mw - 2); }
    }
    for (let i = 0; i < Math.floor((mw - 6) / 2); i++) {
      const v = e.bins[Math.min(15, Math.floor(i * 16 / ((mw - 6) / 2)))], hgt = Math.round(v * 9);
      for (let j = 0; j < hgt; j++) px.set(mx + 3 + i * 2, my + 18 - j, '#3AA197');
    }
    drawText(px, J.clock(), mx + mw - 22, my + mh - 7, '#F2B23E');
    // the back of the desk
    px.rect(0, 62, W, 2, '#4A2C1C');
  },
  overlay(px, J, c, e, t) {
    const W = px.w, hb = J.heroBox || { x: J.mx, y: 53 };
    px.rect(0, 64, W, 2, '#8A5636'); px.rect(0, 66, W, 5, '#6A4028'); px.rect(0, 71, W, 9, '#3A2418');
    // the mixing desk: its faders follow the music
    const cx = Math.round(W * 0.5), cw = Math.round(W * 0.42);
    px.rect(cx, 61, cw, 4, '#2A2A33'); px.rect(cx, 61, cw, 1, '#4A4A58');
    for (let i = 0; i < Math.floor((cw - 4) / 4); i++) {
      const v = e.bins[Math.min(15, i * 2)];
      px.rect(cx + 3 + i * 4, 62, 1, 2, '#111'); px.rect(cx + 2 + i * 4, 63 - Math.round(v * 2), 3, 1, '#D8D8D8');
      px.set(cx + 3 + i * 4, 61, v > 0.7 ? '#E2553A' : v > 0.4 ? '#F2B23E' : '#3AA197');
    }
    // the microphone in front of the radio
    const mx = hb.x + 13;
    px.rect(mx, 52, 1, 12, '#2A2A33'); px.rect(mx - 1, 48, 3, 5, '#3A3A44'); px.set(mx, 49, '#6A6A78'); px.set(mx, 51, '#6A6A78');
    // a mug of tea
    const ux = Math.max(2, hb.x - 12);
    px.rect(ux, 60, 4, 4, '#EDE6D8'); px.set(ux + 4, 61, '#EDE6D8'); px.set(ux + 4, 62, '#EDE6D8'); px.rect(ux + 1, 60, 2, 1, '#8A3A1E');
    for (let k = 0; k < 3; k++) { const a = (t * 1.2 + k * 0.6) % 1.8; if (bayer(ux + 1 + Math.round(Math.sin(a * 3 + k)), 59 - Math.round(a * 4)) < 0.8 - a / 2) px.set(ux + 1 + Math.round(Math.sin(a * 3 + k)), 59 - Math.round(a * 4), '#C8C0B8'); }
  },
};
function drawClip(px, text, x, y, c, x0, x1) {
  const tmp = new Px(px.w, px.h);
  drawText(tmp, text, x, y, c);
  for (let yy = y - 2; yy < y + 6; yy++) for (let xx = x0; xx < x1; xx++) { const v = tmp.buf[yy * px.w + xx]; if (v) px.buf[yy * px.w + xx] = v; }
}

// ---------------------------------------------------------------- the stadium, dribbling: sports programmes

LANDS.stadium = {
  G: 72, mode: 'ball', outdoor: true, events: ['crowdWave', 'flares', 'fireworks', 'crowdWave', 'confetti'],
  far(px, ci, r, c, props) {
    px.rect(0, 14, CW, 3, '#2A2A33');
    for (let y = 17; y < 60; y++) px.rect(0, y, CW, 1, Math.floor((y - 17) / 4) % 2 ? '#3A3448' : '#443E52');
    props.push({ type: 'stand', x: 0 });
    if (((ci % 3) + 3) % 3 === 0) { px.rect(30, 2, 2, 14, '#3A3A44'); px.rect(25, 0, 12, 4, '#4A4A58'); props.push({ type: 'flood', x: 31, y: 4 }); }
  },
  mid(px, ci, r, c, props) {
    const ads = ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0', '#EDE6D8', '#C04AA0'];
    for (let x = 0; x < CW; x += 16) { const a = pick(r, ads); px.rect(x, 60, 16, 5, a); px.rect(x, 62, 16, 1, '#FFFFFF'); px.rect(x + 15, 60, 1, 5, '#1A1A22'); }
    if (((ci % 5) + 5) % 5 === 2) { px.rect(14, 4, 36, 15, '#0E0F14'); px.rect(31, 19, 2, 41, '#3A3A44'); props.push({ type: 'score', x: 15, y: 5, w: 34 }); }
  },
  ground(px, ci) {
    for (let y = 65; y < 80; y++) for (let x = 0; x < CW; x++) px.set(x, y, Math.floor((ci * CW + x) / 12) % 2 ? '#3E8A3A' : '#4A9A44');
    px.rect(0, 66, CW, 1, '#E8F0E0');
    if (((ci % 4) + 4) % 4 === 1) px.rect(30, 66, 1, 14, '#E8F0E0');
  },
  props: {
    stand(px, sx, p, J, c, e, t) {   // the crowd: colours from the station's label, jumping on the beat
      const team = [J.ctx.label?.bg || '#E2553A', J.ctx.label?.fg || '#F2B23E', '#EDE6D8'];
      for (let x = 0; x < CW; x += 2) for (let row = 0; row < 10; row++) {
        const wx = Math.round(sx + x), y = 18 + row * 4;
        if (wx < 0 || wx >= px.w) continue;
        const n = noise(Math.floor((wx + J.cam * 0.1)), row, 61);
        let lift = e.beatAge < 3 && n < 0.5 ? 1 : 0;
        if (J.crowdWave > 0) { const front = px.w - (60 - J.crowdWave) * (px.w / 40); if (Math.abs(wx - front) < 5) lift += 2; }
        px.set(wx, y - lift, team[Math.floor(n * 3)]);
        if (lift > 1) px.set(wx, y - lift - 1, team[Math.floor(n * 3)]);
      }
    },
    flood(px, sx, p, J, c) { if (c.phase !== 'day') { for (let i = -5; i <= 5; i += 2) px.set(sx + i, p.y, '#FFFFE8'); px.dither(sx - 30, p.y + 1, 60, 30, '#3A3A4A', 0.06); } },
    score(px, sx, p, J, c, e, t) {
      const show = canRender(c.show) ? c.show : J.words.live;
      const sw = textWidth(show);
      if (sw <= p.w - 4) drawText(px, show, sx + 2, p.y + 1, '#F2B23E');
      else drawClip(px, show, sx + p.w - (t * 10) % (sw + p.w), p.y + 1, '#F2B23E', Math.max(0, sx + 1), Math.min(px.w, sx + p.w - 1));
      drawText(px, J.clock(), sx + Math.floor(p.w / 2) - 9, p.y + 8, '#E2553A');
    },
  },
};

// ---------------------------------------------------------------- Anatolian hills, with a kite

const STEPPE_PAL = {
  day: { far: '#9AAACC', mid: '#7C946C', near: '#8FA050', road: '#B9935E', rut: '#9A7748', wall: '#F0E4C8', roof: '#B5533C', tree: '#3E6A42', trunk: '#5A4030', grass: '#6E8A3E' },
  dawn: { far: '#7A5E86', mid: '#5E4C66', near: '#6E5E48', road: '#8A6A50', rut: '#6A503C', wall: '#D8B8A0', roof: '#8A3E30', tree: '#2E4436', trunk: '#3A2A22', grass: '#4E5A3A' },
  dusk: { far: '#6A4E7A', mid: '#4E3E5E', near: '#5A4A3A', road: '#6E5644', rut: '#54402E', wall: '#C8A890', roof: '#7A3428', tree: '#26382E', trunk: '#30221C', grass: '#3E4632' },
  night: { far: '#3A3766', mid: '#2C2A4C', near: '#23253C', road: '#34303E', rut: '#2A2632', wall: '#5E5A78', roof: '#4A3448', tree: '#1C2E28', trunk: '#241E24', grass: '#222A2E' },
};
const hills = (px, ci, c, withHouses, r, props) => {
  const pal = STEPPE_PAL[c.phase];
  const topAt = x => Math.round(66 - terrain(ci * CW + x, 6, [[34, 9], [10, 2]]));
  for (let x = 0; x < CW; x++) { const top = topAt(x); px.rect(x, top, 1, 70 - top, pal.mid); }
  if (withHouses && r() < 0.5) {
    const hx = 6 + Math.floor(r() * 36), n = 1 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const x = hx + k * 8;
      if (x + 6 >= CW) break;
      const y = topAt(x + 3) - 3;
      px.rect(x, y, 6, 3, pal.wall); px.rect(x - 1, y - 1, 8, 1, pal.roof); px.set(x + 2, y + 1, c.night ? '#F2C25E' : '#4A4A5A');
      if (k === 0) props.push({ type: 'smoke', x: x + 4, y: y - 2 });
    }
  }
  return topAt;
};
const mountains = (px, ci, c, snowLine = 22, white = false) => {
  const pal = STEPPE_PAL[c.phase];
  for (let x = 0; x < CW; x++) {
    const h = terrain(ci * CW + x, 5, [[70, 22], [23, 8], [7, 2]]), top = Math.round(60 - h);
    px.rect(x, top, 1, 70 - top, white ? tod(c, { day: '#C8D4EA', night: '#4A5070', dusk: '#7A7098' }) : pal.far);
    if ((c.phase === 'day' || white) && h > snowLine) px.rect(x, top, 1, Math.min(white ? 8 : 3, Math.round(h - snowLine + 1)), c.night ? '#8A90B0' : '#F4F6FA');
  }
};
const smokeProp = (px, sx, p, J, c, e, t) => {
  for (let k = 0; k < 6; k++) {
    const age = (t * 1.5 + k * 0.7) % 4.2, x = Math.round(sx + age * 1.4 + Math.sin(age * 2 + k) * 0.6), y = Math.round(p.y - age * 3);
    if (bayer(x, y) < 0.85 - age / 5) { dalgaNudge(px, sx + age * 1.4 + Math.sin(age * 2 + k) * 0.6 - x, p.y - age * 3 - y); px.set(x, y, c.night ? '#4A4860' : '#D8D4CC'); dalgaNudge(px); }
  }
};

LANDS.steppe = {
  G: 70, mode: 'walk', extra: 'kite', outdoor: true, events: ['balloon', 'storks', 'balloon', 'birds', 'shooting', 'plane'],
  far(px, ci, r, c) { mountains(px, ci, c); },
  mid(px, ci, r, c, props) {
    const topAt = hills(px, ci, c, true, r, props);
    if (r() < 0.4) {
      const n = 2 + Math.floor(r() * 3), sx = Math.floor(r() * 40);
      for (let k = 0; k < n; k++) { const x = sx + k * 4 + Math.floor(r() * 2); if (x + 4 >= CW) break; const y = topAt(x + 1) - 2; px.rect(x, y, 3, 2, c.night ? '#8A8AA0' : '#EEE8DC'); px.set(x + 3, y, '#2A2420'); }
    }
  },
  near(px, ci, r, c, props) {
    for (let k = 0; k < 1 + Math.floor(r() * 2); k++) { const x = 6 + Math.floor(r() * (CW - 12)); px.rect(x, 64, 1, 6, STEPPE_PAL[c.phase].trunk); props.push({ type: 'poplar', x, base: 64, h: 9 + Math.floor(r() * 6), ph: r() * 6 }); }
  },
  ground(px, ci, r, c) {
    const pal = STEPPE_PAL[c.phase];
    px.rect(0, 70, CW, 2, pal.grass); px.rect(0, 72, CW, 8, pal.road);
    for (let x = 0; x < CW; x++) {
      const wx = ci * CW + x;
      if (noise(wx, 1, 4) < 0.5) px.set(x, 74, pal.rut);
      if (noise(wx, 2, 4) < 0.5) px.set(x, 77, pal.rut);
      if (noise(wx, 3, 4) < 0.05) px.set(x, 75 + Math.floor(noise(wx, 5) * 4), '#D8D0C0');
      if (noise(wx, 6, 4) < 0.3) px.set(x, 69, pal.grass);
    }
  },
  front(px, ci, r, c) {
    const g = STEPPE_PAL[c.phase].grass;
    for (let x = 2; x < CW; x += 5) { const wx = ci * CW + x; if (noise(wx, 9) < 0.45) { px.set(x, 78, g); px.set(x - 1, 77, g); px.set(x + 1, 77, g); px.set(x, 76, g); if (noise(wx, 10) < 0.25) px.set(x, 75, '#D2442A'); } }
  },
  props: {
    poplar(px, sx, p, J, c, e, t) {
      const color = STEPPE_PAL[c.phase].tree, sway = Math.sin(t * 1.4 + p.ph) * (0.3 + e.level * 1.6);
      for (let j = 0; j < p.h; j++) { const y = p.base - 1 - j, off = Math.round(sway * (j / p.h)), half = j < 1 || j > p.h - 2 ? 0 : 1; dalgaNudge(px, sway * (j / p.h) - off); for (let i = -half; i <= half; i++) px.set(sx + i + off, y, color); } dalgaNudge(px);
    },
    smoke: smokeProp,
  },
};

// ---------------------------------------------------------------- a village wedding: dancing the halay

LANDS.halay = {
  G: 70, mode: 'dance', outdoor: true, events: ['fireworks', 'confetti', 'birds', 'cat', 'shooting'],
  far(px, ci, r, c) { mountains(px, ci, c); },
  mid(px, ci, r, c, props) { hills(px, ci, c, true, r, props); },
  near(px, ci, r, c, props) {
    px.rect(0, 40, 1, 30, '#3A2A20');
    props.push({ type: 'bulbs', x: 0 });
    if (r() < 0.35) { const x = 20 + Math.floor(r() * 30); px.rect(x, 50, 2, 20, '#4A3424'); px.disc(x + 1, 44, 8, STEPPE_PAL[c.phase].tree); px.disc(x - 3, 47, 5, STEPPE_PAL[c.phase].tree); }
  },
  ground(px, ci, r, c, props) {
    const earth = tod(c, { day: '#A8845A', dusk: '#6A5240', dawn: '#6A5240', night: '#3A2E28' });
    px.rect(0, 70, CW, 10, earth);
    for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 3, 8) < 0.1) px.set(x, 72 + Math.floor(noise(ci * CW + x, 4, 8) * 7), '#5A4434');
    if (((ci % 4) + 4) % 4 === 2) props.push({ type: 'band', x: 30 });
  },
  props: {
    bulbs(px, sx, p, J, c, e, t) {   // a string of lights between the poles: they change colour on the beat
      const pal = ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0', '#F3EEE4'];
      for (let x = 0; x < CW; x++) {
        const d = (x - CW / 2) / (CW / 2), y = Math.round(40 + (1 - d * d) * 6);
        px.set(sx + x, y, '#2A2420');
        if (x % 4 === 2) px.set(sx + x, y + 1, c.phase === 'day' ? '#C8C0B0' : pal[(Math.floor(x / 4) + e.beats) % pal.length]);
      }
    },
    band(px, sx, p, J, c, e, t) {   // davul and zurna
      const hit = e.beatAge < 2;
      drawPerson(px, sx, 60, { vest: '#2A4A8A' });
      px.disc(sx + 2.5, 65, 3, '#C9A27A'); px.disc(sx + 2.5, 65, 1.6, '#E8D8B8');
      px.line(sx + 5, 62, sx + 7, hit ? 64 : 60, '#5A3A22');
      drawPerson(px, sx + 10, 60, { vest: '#3A6A3A' });
      px.line(sx + 15, 62, sx + 19, 66, '#D9A441'); px.rect(sx + 18, 66, 2, 2, '#D9A441');
      if (e.onset && J.notes.length < 5 && Math.random() < 0.25) J.notes.push({ x: sx + 19, y: 62, vx: 0.2, vy: -0.4, life: 0, c: '#F2B23E' });
    },
    smoke: smokeProp,
  },
};

// ---------------------------------------------------------------- rain on a city street, under an umbrella

LANDS.rain = {
  G: 70, mode: 'walk', extra: 'umbrella', sky: 'rain', events: ['lightning', 'rainbow', 'cat', 'lightning'],
  far(px, ci, r) { skyline(px, r, 66, 14, 38, '#1A1824', '#7A5A3A', 6, 10); },
  mid(px, ci, r, c, props) {
    let x = 0, heart = false;
    while (x < CW - 2) {
      const bw = Math.min(CW - x, 14 + Math.floor(r() * 10)), bh = 24 + Math.floor(r() * 18), top = 70 - bh;
      px.rect(x, top, bw, bh, pick(r, ['#22202E', '#272433', '#1E1C29']));
      for (let wy = top + 3; wy < 66; wy += 4) for (let wx = x + 2; wx < x + bw - 2; wx += 4) if (r() < 0.24) px.rect(wx, wy, 2, 2, pick(r, ['#C98A3E', '#B5703A', '#D8A050']));
      if (!heart && ((ci % 2) + 2) % 2 === 1 && bw >= 12 && r() < 0.7) { heart = true; const hx = x + Math.floor(bw / 2) - 3; px.rect(hx - 2, top + 3, 11, 9, '#140E18'); props.push({ type: 'heart', x: hx, y: top + 4 }); }
      x += bw;
    }
  },
  near(px, ci, r, c, props) {
    if (((ci % 2) + 2) % 2) return;
    const x = 20 + Math.floor(r() * 20);
    px.rect(x, 46, 1, 24, '#2A2632'); px.rect(x, 46, 4, 1, '#2A2632'); px.rect(x + 3, 47, 3, 1, '#F2D49A');
    props.push({ type: 'cone', x: x + 4, y: 48 });
  },
  ground(px, ci) { px.rect(0, 70, CW, 10, '#14121A'); for (let y = 71; y < 80; y += 2) for (let x = 0; x < CW; x++) if (noise(ci * CW + x, y, 3) < 0.12) px.set(x, y, '#24222E'); },
  overlay(px, J, c, e, t, f) { J.rain(px, e, t, f, (px.w / 3) * (0.35 + e.level * 1.1) * (J.rainbow > 0 ? 0.25 : 1)); },
  props: {
    heart(px, sx, p, J, c, e, t) { px.sprite(HEART, sx, p.y, { X: e.beatAge < 4 ? '#FF6A8E' : noise(Math.floor(t * 3), 21) < 0.05 ? '#3A1420' : '#D0405F' }); },
    cone(px, sx, p, J, c, e, t) {
      if (p.off > 0) p.off = p.off - F20 > 1e-6 ? p.off - F20 : 0;
      glowDown(px, sx, p.y, 70, '#4A4436', p.off > 0 && Math.ceil(p.off - 1e-6) % 6 < 4 ? 0 : noise(Math.floor(t * 6), 7) < 0.04 ? 0.05 : 0.22, 0.32);
      for (let y = 71; y < 80; y++) px.dither(sx - 2, y, 4, 1, '#5A5040', 0.35 - (y - 70) * 0.03);
    },
  },
};

// ---------------------------------------------------------------- a jazz street, in a fedora

LANDS.jazz = {
  G: 70, mode: 'walk', hat: 'fedora', outdoor: true, events: ['cat', 'shooting', 'birds', 'balloon', 'cat'],
  far(px, ci, r, c) { skyline(px, r, 66, 16, 38, tod(c, { day: '#7A6A80', dusk: '#2E2234', dawn: '#2E2234', night: '#1A1420' }), null, 5, 8); },
  mid(px, ci, r, c, props) {
    const night = c.phase !== 'day';
    let x = 0, sign = false;
    while (x < CW - 3) {
      const bw = Math.min(CW - x, 16 + Math.floor(r() * 10)), bh = 30 + Math.floor(r() * 14), top = 70 - bh;
      const brick = pick(r, night ? ['#4A2620', '#40221C'] : ['#8A4A36', '#7A4230']), mortar = night ? '#24120E' : '#5A2E22';
      for (let y = top; y < 70; y++) { const row = Math.floor((y - top) / 3); for (let i = 0; i < bw; i++) px.set(x + i, y, (y - top) % 3 === 2 || ((i + (row % 2) * 3) % 6 === 5) ? mortar : brick); }
      for (let wy = top + 4; wy < 60; wy += 9) for (let wx = x + 2; wx < x + bw - 4; wx += 6) {
        const lit = r() < (night ? 0.55 : 0.25), glass = lit ? '#F2B860' : '#1A0E0A';
        px.rect(wx, wy + 1, 3, 4, glass); px.set(wx + 1, wy, glass);
        if (lit && r() < 0.3) props.push({ type: 'musician', x: wx, y: wy, kind: c.genre === 'classical' ? 'piano' : pick(r, ['sax', 'bass']) });
      }
      px.rect(x + Math.floor(bw / 2) - 2, 63, 5, 7, '#1A0E0A');
      for (let i = -3; i <= 3; i++) px.set(x + Math.floor(bw / 2) + i, 62, i % 2 ? '#B23A22' : '#E8DCC0');
      if (!sign && r() < 0.55) { sign = true; px.rect(x + 1, top + 2, 19, 8, '#120E1A'); props.push({ type: 'sign', x: x + 3, y: top + 3 }); }
      x += bw;
    }
  },
  near(px, ci, r, c, props) {
    let x = 8 + Math.floor(r() * 12);
    while (x < CW - 4) { px.rect(x, 50, 1, 20, '#1A1416'); px.rect(x - 1, 47, 3, 3, '#1A1416'); px.set(x, 48, '#FFD27A'); props.push({ type: 'glow', x, y: 50 }); x += 30 + Math.floor(r() * 16); }
  },
  ground(px, ci) { for (let y = 70; y < 80; y++) for (let x = 0; x < CW; x++) px.set(x, y, ((ci * CW + x) + (y % 2) * 2) % 4 === 0 || y % 3 === 0 ? '#2A2228' : '#463A40'); },
  props: {
    musician(px, sx, p, J, c, e, t, f) {
      px.set(sx + 1, p.y + 1, '#2A1610'); px.rect(sx, p.y + 2, 3, 3, '#2A1610');
      px.set(sx + 2, p.y + 3, p.kind === 'bass' ? '#8A4A2A' : '#D9A441');
      if (e.onset && J.notes.length < 8 && noise(sx | 0, f, 3) < 0.07) J.notes.push({ x: sx + 1, y: p.y, vx: 0.15, vy: -0.4, life: 0, c: pick(Math.random, ['#F2B23E', '#3AA197', '#F3E6CC']) });
    },
    sign(px, sx, p, J, c, e, t) { drawText(px, c.genre === 'classical' ? '♪ ♪ ♪' : 'JAZZ', sx, p.y, e.beatAge < 3 ? '#FFFFFF' : Math.floor(t * 1.2) % 2 ? '#5AB4FF' : '#FF6AA8'); },
    glow(px, sx, p) { glowDown(px, sx, p.y, 70, '#6A4A30', 0.16, 0.35); },
  },
};

// ---------------------------------------------------------------- a festival at night, crowd-surfing

LANDS.rock = {
  G: 58, mode: 'surf', sky: 'night', events: ['pyro', 'crowdWave', 'fireworks', 'pyro', 'shooting'],
  far(px, ci, r, c, props) {
    if (((ci % 4) + 4) % 4 === 1) {
      const t = '#3A3A46';
      px.rect(2, 20, 60, 2, t); px.rect(2, 20, 2, 40, t); px.rect(60, 20, 2, 40, t);
      for (let x = 2; x < 62; x += 4) px.line(x, 20, x + 3, 17, t);
      px.rect(2, 16, 60, 1, t); px.rect(0, 52, 64, 6, '#2A2028');
      px.rect(14, 26, 36, 18, '#16142A'); px.rect(13, 25, 38, 1, t); px.rect(13, 44, 38, 1, t);
      props.push({ type: 'stage', x: 2, y: 22, w: 60 }); props.push({ type: 'screen', x: 14, y: 26, w: 36, h: 18 });
    } else {
      if (r() < 0.6) { const x = Math.floor(r() * 40), w = 14 + Math.floor(r() * 8), a = pick(r, ['#B5302A', '#2E6A8A', '#C98A2E']); for (let k = 0; k < 8; k++) px.rect(x + k, 58 - k, w - k * 2, 1, k % 2 ? a : '#E8DCC0'); }
      if (r() < 0.5) { const x = 8 + Math.floor(r() * 48); px.rect(x, 22, 2, 38, '#2A2A33'); for (let y = 24; y < 60; y += 4) px.line(x, y, x + 1, y + 3, '#3A3A46'); props.push({ type: 'spot', x: x + 1, y: 22, ph: r() * 6 }); }
    }
  },
  afterGround(px, J, c, e, t) {
    const n0 = Math.floor(J.cam / 4) - 1, n1 = Math.floor((J.cam + J.W) / 4) + 1, hb = J.heroBox;
    for (let n = n0; n <= n1; n++) {
      const x = Math.round(n * 4 - J.cam + noise(n, 1) * 2);
      let lift = e.beatAge < 3 && noise(n, Math.floor(t * 2)) < 0.6 ? 2 : 0;
      if (J.crowdWave > 0) { const front = J.W - (60 - J.crowdWave) * (J.W / 40); if (Math.abs(x - front) < 6) lift += 4; }
      const y = 62 + Math.floor(noise(n, 2) * 3) - lift, tone = noise(n, 3) < 0.5 ? '#0C0910' : '#151018';
      px.disc(x + 1, y, 1.5, tone); px.rect(x - 1, y + 2, 5, H - y, tone);
      const under = hb && x > hb.x - 4 && x < hb.x + hb.w + 2;
      const lighter = e.quiet > 4 && noise(n, 77) < 0.25;
      if (under || (e.level > 0.5 && noise(n, Math.floor(t * 1.5)) < 0.3) || lighter) {
        const hy = under ? hb.y + hb.h : y - 4;
        px.line(x - 1, y + 1, x - 1, hy, tone); px.line(x + 3, y + 1, x + 3, hy, tone);
        if (!under && lighter) px.set(x + 3, hy - 1, noise(n, Math.floor(t * 8)) < 0.5 ? '#FFD27A' : '#FF9A3A');
      }
    }
  },
  props: {
    stage(px, sx, p, J, c, e, t) {
      J.stages.push(sx + p.w / 2);
      const pal = ['#E2553A', '#F2B23E', '#3AA197', '#C04AA0', '#F3E6CC'];
      for (let i = 0; i < 4; i++) {
        const lx = sx + 6 + i * 16, ang = Math.sin(t * 0.8 + i * 1.7) * 0.6, color = pal[(Math.floor(t / 2) + i) % pal.length];
        for (let y = p.y; y < 58; y++) { const cx = lx + (y - p.y) * Math.tan(ang), half = 0.5 + (y - p.y) * 0.12; for (let x = Math.floor(cx - half); x <= cx + half; x++) if (bayer(x, y) < 0.06 + e.level * 0.36) px.set(x, y, color); }
        px.rect(lx - 1, p.y - 1, 3, 2, '#22222A');
      }
    },
    screen(px, sx, p, J, c, e) {
      const n = Math.floor((p.w - 2) / 2), ih = p.h - 2;
      for (let i = 0; i < n; i++) { const hgt = Math.round(e.bins[Math.min(15, Math.floor(i * 16 / n))] * ih); for (let j = 0; j < hgt; j++) px.set(sx + 1 + i * 2, p.y + p.h - 2 - j, j / ih > 0.7 ? '#FF6A8E' : '#8A5AFF'); }
    },
    spot(px, sx, p, J, c, e, t) {
      const ang = Math.sin(t * 0.6 + p.ph) * 0.9, color = e.beatAge < 3 ? '#FFFFFF' : '#C8C0FF';
      for (let k = 0; k < 30; k++) { const x = Math.round(sx + Math.sin(ang) * k), y = Math.round(p.y - Math.cos(ang) * k); if (bayer(x, y) < 0.3 + e.level * 0.3 - k / 60) px.set(x, y, color); }
    },
  },
};

// ---------------------------------------------------------------- the old city, on the nostalgic tram

LANDS.oldies = {
  G: 72, mode: 'tram', post: 'sepia', outdoor: true, events: ['pigeons', 'cat', 'balloon', 'birds', 'shooting', 'pigeons'],
  far(px, ci, r, c) {
    const tone = tod(c, { day: '#8A7A6A', dusk: '#3E3238', dawn: '#3E3238', night: '#2A2430' });
    skyline(px, r, 66, 14, 30, tone, null, 5, 8);
    if (((ci % 6) + 6) % 6 === 3) { px.rect(30, 22, 7, 44, tone); px.rect(29, 20, 9, 3, tone); for (let k = 0; k < 8; k++) px.rect(33 - Math.floor(k / 2), 12 + k, 1 + Math.floor(k / 2) * 2, 1, tone); }
  },
  mid(px, ci, r, c) {
    const night = c.phase === 'night';
    let x = 0;
    while (x < CW - 3) {
      const bw = Math.min(CW - x, 14 + Math.floor(r() * 7)), bh = 26 + Math.floor(r() * 12), top = 72 - bh;
      const wall = night ? '#4A3A44' : pick(r, ['#C98A6A', '#8AA0B4', '#D8B878', '#9AB08A', '#C8A0A8']), frame = night ? '#2A2028' : '#5A3A2A';
      px.rect(x, top, bw, bh, wall); px.rect(x, top, bw, 1, frame);
      px.rect(x + 2, top + 5, bw - 4, 9, frame); px.rect(x + 3, top + 6, bw - 6, 7, wall);
      for (let wx = x + 4; wx < x + bw - 4; wx += 3) px.rect(wx, top + 7, 2, 4, night ? '#F2C25E' : '#3A4A5A');
      for (let wx = x + 2; wx < x + bw - 2; wx += 4) px.rect(wx, top + 18, 2, 3, night && r() < 0.5 ? '#F2C25E' : '#3A4A5A');
      for (let i = 1; i < bw - 1; i++) px.set(x + i, 61, i % 3 === 0 ? '#B23A22' : '#E8DCC0');
      for (let i = 1; i < bw - 1; i += 2) px.set(x + i, 62, '#B23A22');
      px.rect(x + 2, 65, bw - 4, 7, night ? '#2A2028' : '#3A2A22');
      x += bw;
    }
  },
  near(px, ci) { px.rect(0, 30, CW, 1, '#2A2420'); if (((ci % 2) + 2) % 2 === 0) { px.rect(40, 27, 1, 45, '#3A3030'); px.rect(36, 30, 5, 1, '#3A3030'); } },
  ground(px, ci) {
    for (let y = 72; y < 80; y++) for (let x = 0; x < CW; x++) px.set(x, y, ((ci * CW + x) + (y % 2) * 2) % 4 === 0 || y % 2 === 0 ? '#4A3A32' : '#6A564A');
    px.rect(0, 75, CW, 1, '#B8B8C0'); px.rect(0, 78, CW, 1, '#B8B8C0');
  },
  props: {},
};

// ---------------------------------------------------------------- snowy mountains, on a sled

LANDS.snow = {
  G: 70, mode: 'sled', hat: 'beanie', events: ['aurora', 'shooting', 'birds', 'aurora', 'plane'],
  far(px, ci, r, c) { mountains(px, ci, c, 10, true); },
  mid(px, ci, r, c, props) {
    const tone = c.night ? '#14241E' : '#1E3A2E';
    for (let k = 0; k < 6; k++) { const x = Math.floor(r() * CW), h = 7 + Math.floor(r() * 7), base = 66; for (let j = 0; j < h; j++) { const w = Math.floor(j / 2); px.rect(x - w, base - h + j, w * 2 + 1, 1, j < 2 ? '#F4F6FA' : tone); } props.push({ type: 'shake', x: x - 3, y: base - h, w: 7, h, c: ['#FFFFFF', '#E8F0FF', '#F4F6FA'] }); }
    if (r() < 0.45) { const x = 8 + Math.floor(r() * 40); px.rect(x, 60, 9, 6, '#6A3A22'); for (let k = 0; k < 5; k++) px.rect(x - 1 + k, 59 - k, 11 - k * 2, 1, '#F4F6FA'); px.rect(x + 3, 62, 2, 2, c.phase === 'day' ? '#3A4A5A' : '#F2C25E'); props.push({ type: 'smoke', x: x + 7, y: 54 }); }
    px.rect(0, 66, CW, 4, c.night ? '#8A94B4' : '#E4EAF6');
  },
  near(px, ci, r, c, props) {
    for (let k = 0; k < 2; k++) { const x = Math.floor(r() * CW), h = 14 + Math.floor(r() * 8), base = 70; for (let j = 0; j < h; j++) { const w = Math.floor(j / 2.2); px.rect(x - w, base - h + j, w * 2 + 1, 1, j % 4 === 0 ? '#F4F6FA' : (c.night ? '#14241E' : '#24463A')); } props.push({ type: 'shake', x: x - 5, y: base - h, w: 11, h, c: ['#FFFFFF', '#E8F0FF', '#F4F6FA'] }); }
  },
  ground(px, ci, r, c, props) {
    for (let y = 70; y < 80; y++) for (let x = 0; x < CW; x++) px.set(x, y, bayer(x, y) < (y - 70) * 0.04 ? '#C8D4EA' : c.night ? '#B8C4DE' : '#F4F6FA');
    if (r() < 0.25) { const x = 10 + Math.floor(r() * 40); px.disc(x, 66, 3.2, '#F8FAFF'); px.disc(x, 61, 2.4, '#F8FAFF'); px.set(x + 2, 61, '#F08A2A'); px.set(x - 1, 60, '#1A1A1A'); px.set(x + 1, 60, '#1A1A1A'); px.rect(x - 2, 63, 5, 1, '#E2553A'); props.push({ type: 'critter', x: x - 3, y: 58, w: 7, h: 11, say: '♪' }); }
  },
  overlay(px, J, c, e, t) { J.snowfall(px, e, t, 0.6 + e.level); },
  props: { smoke: smokeProp },
};

// ---------------------------------------------------------------- space, in a little rocket

LANDS.space = {
  G: 40, mode: 'rocket', sky: 'space', events: ['shooting', 'ufo', 'satellite', 'shooting', 'comet'],
  far(px, ci, r) {
    for (let k = 0; k < 34; k++) px.set(Math.floor(r() * CW), Math.floor(r() * H), pick(r, ['#5A5A88', '#8A8AC0', '#C8C8F0', '#FFFFFF']));
    if (r() < 0.35) { const cx = Math.floor(r() * CW), cy = 10 + Math.floor(r() * 60), cc = pick(r, ['#3A1E5A', '#1E3A5A', '#5A1E3A']); for (let j = -10; j <= 10; j++) for (let i = -16; i <= 16; i++) if ((i * i) / 256 + (j * j) / 100 < 1 && bayer(cx + i, cy + j) < 0.35 * (1 - Math.hypot(i / 16, j / 10))) px.set(cx + i, cy + j, cc); }
  },
  mid(px, ci, r) {
    const k = ((ci % 4) + 4) % 4;
    if (k === 1) {
      const cx = 32, cy = 14 + Math.floor(r() * 14);
      const [c1, c2] = pick(r, [['#E07B39', '#B85A2A'], ['#C8A06A', '#A07A4A'], ['#5AA0C8', '#3A7AA0'], ['#C86A8A', '#A04A6A']]);
      for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) if (i * i + j * j <= 64) px.set(cx + i, cy + j, (j + 9) % 4 === 0 ? c2 : c1);
      px.disc(cx - 2, cy - 2, 3, '#FFFFFF', 0.25);
      for (let i = -15; i <= 15; i++) { const y = Math.round(cy + i * 0.25); if (Math.abs(i) > 6) px.set(cx + i, y, '#E8D8B8'); else if (y > cy) px.set(cx + i, y, '#E8D8B8'); }
    } else if (k === 3) {
      const cx = 20, cy = 54 + Math.floor(r() * 16);
      px.disc(cx, cy, 5, '#B8B8C8'); px.disc(cx - 2, cy - 1, 1.2, '#8A8A9A'); px.disc(cx + 2, cy + 2, 1, '#8A8A9A');
    } else for (let n = 0; n < 6; n++) { const x = Math.floor(r() * CW), y = Math.floor(r() * H); px.set(x, y, '#FFFFFF'); px.set(x - 1, y, '#8A8AC0'); px.set(x + 1, y, '#8A8AC0'); px.set(x, y - 1, '#8A8AC0'); px.set(x, y + 1, '#8A8AC0'); }
  },
  near(px, ci, r) { if (r() < 0.4) { const x = Math.floor(r() * 56), y = Math.floor(r() * 70); px.disc(x + 3, y + 3, 3, '#6A6070'); px.disc(x + 2, y + 2, 1.5, '#8A8090'); px.set(x + 4, y + 4, '#4A4050'); } },
};

// ---------------------------------------------------------------- underwater, in a yellow submarine

LANDS.underwater = {
  G: 40, mode: 'sub', sky: 'water', events: ['whale', 'turtle', 'treasure', 'whale'],
  far(px, ci, r) { for (let x = 0; x < CW; x++) { const top = Math.round(70 - terrain(ci * CW + x, 41, [[30, 12], [8, 3]])); px.rect(x, top, 1, H - top, '#0A2A44'); } },
  afterFar(px, J, c, e, t) {   // light coming down through the water
    for (let k = 0; k < 4; k++) {
      const x0 = ((k * 53 + t * 3 - J.cam * 0.05) % (px.w + 40)) - 20;
      for (let y = 0; y < 60; y++) { const x = Math.round(x0 + y * 0.4); px.dither(x, y, 4, 1, '#3A8AB0', 0.18 * (1 - y / 60) * (0.7 + 0.3 * Math.sin(t + k))); }
    }
  },
  mid(px, ci, r, c, props) {
    for (let k = 0; k < 2; k++) { const x = Math.floor(r() * 56); px.disc(x + 4, 72, 5, pick(r, ['#C85A6A', '#E07B39', '#8A5AC8'])); px.disc(x + 2, 69, 2, '#F0A0A0'); }
    for (let k = 0; k < 3; k++) props.push({ type: 'weed', x: Math.floor(r() * CW), h: 8 + Math.floor(r() * 10), ph: r() * 6, c: pick(r, ['#2E8A4A', '#3AA160', '#4A7A2A']) });
  },
  near(px, ci, r, c, props) { if (r() < 0.5) props.push({ type: 'jelly', x: Math.floor(r() * CW), y: 10 + Math.floor(r() * 40), ph: r() * 6 }); },
  ground(px, ci, r) {
    for (let y = 74; y < 80; y++) for (let x = 0; x < CW; x++) px.set(x, y, bayer(x, y) < 0.3 ? '#B09868' : '#C8B080');
    if (r() < 0.4) { const x = Math.floor(r() * 60); px.set(x, 74, '#F08A6A'); px.set(x - 1, 75, '#F08A6A'); px.set(x + 1, 75, '#F08A6A'); px.set(x, 76, '#F08A6A'); }
  },
  overlay(px, J, c, e, t) { J.underwaterLife(px, e, t); },
  props: {
    weed(px, sx, p, J, c, e, t) { for (let j = 0; j < p.h; j++) { const xf = Math.sin(t * 1.5 + p.ph + j * 0.4) * (0.6 + e.level) * (j / p.h) * 2; dalgaNudge(px, xf - Math.round(xf)); px.set(sx + Math.round(xf), 74 - j, p.c); } dalgaNudge(px); },
    jelly(px, sx, p, J, c, e, t) {
      if (p.zip > 0) { p.zip = p.zip - F20 > 1e-6 ? p.zip - F20 : 0; p.lift = (p.lift || 0) + 0.6 * F20; } else if (p.lift > 0) p.lift -= 0.1 * F20;
      const pulse = e.bass > 0.6 || p.zip > 0 ? 1 : 0, y = p.y + Math.sin(t * 0.8 + p.ph) * 3 - (p.lift || 0);
      px.disc(sx, y, 3 + pulse, '#E8A0D8', 0.7); px.disc(sx, y, 1.5, '#FFD8F0');
      for (let i = -2; i <= 2; i += 2) for (let j = 1; j < 5; j++) { const xf = Math.sin(t * 3 + j + i); dalgaNudge(px, xf - Math.round(xf), y - Math.round(y)); px.set(sx + i + Math.round(xf), y + 3 + j, '#C88AC0'); } dalgaNudge(px);
    },
  },
};

export { skyline, glowDown, mountains, hills, smokeProp, drawClip, STEPPE_PAL };
