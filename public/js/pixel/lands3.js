// Twelve more places, so a long listen keeps going somewhere new: a temple garden in blossom, rice terraces,
// a rainforest river, the Andes, a busy South Asian street, Cappadocia by balloon, above the clouds, the Arctic,
// a concert hall, a dance club, an Aegean island village and the flower fields.
// Most bring their own way to travel: RIDES[mode](px, J, k) draws the radio and what it rides, and returns
// { top, box? } (journey.js calls it). EXTRAS[extra] draws something the radio carries on foot.

import { CW, H, bayer, noise, terrain, pick, tod, drawPerson, personLook, BALLOON, DEER, turned } from './pixkit.js';
import { LANDS, drawWater } from './lands.js';

export const RIDES = {};
export const EXTRAS = {};

const mod = (a, n) => ((a % n) + n) % n;
const NEON = ['#FF3A8A', '#3AE8FF', '#F2E23A', '#8A5AFF', '#3AFF8A', '#FF8A3A'];
const ridge = (px, ci, seed, octs, base, bottom, color, step = 1) => {
  for (let x = 0; x < CW; x++) {
    let h = terrain(ci * CW + x, seed, octs);
    if (step > 1) h = Math.round(h / step) * step;
    const top = Math.round(base - h);
    px.rect(x, top, 1, bottom - top, color);
  }
};
/** Fireflies after dark, or a few butterflies by day, drifting over a strip of the scene. */
const flutter = (px, J, c, t, y0, y1, seed, day = ['#F2B23E']) => {
  for (let i = 0; i < px.w / 18; i++) {
    const x = (noise(i, 1, seed) * px.w + Math.sin(t * 0.6 + i) * 8 - (J.cam * 0.2) % px.w + px.w) % px.w;
    const y = y0 + noise(i, 2, seed) * (y1 - y0) + Math.sin(t * 0.9 + i * 2) * 4;
    if (c.night) { if (Math.sin(t * 3 + i * 1.7) > 0.2) px.set(x, y, '#E8FF8A'); }
    else if (i % 3 === 0) { const cc = day[i % day.length]; px.set(x, y, cc); if (Math.floor(t * 6 + i) % 2) { px.set(x - 1, y - 1, cc); px.set(x + 1, y - 1, cc); } }
  }
};

// ---------------------------------------------------------------- a temple garden in blossom, with a paper parasol (Japan, Korea...)

const SAKURA = { day: ['#F2A8C4', '#FFE0EA', '#D8849E'], night: ['#7A4E6E', '#A8789A', '#5A3A56'] };
const PETALS = ['#F8C8D8', '#F4A8C0', '#FFE6EE'];
function pagoda(px, cx, base, tone, lit) {
  for (let k = 0; k < 4; k++) {
    const y = base - k * 8, bw = 9 - k * 2, half = 8 - k * 2;
    px.rect(cx - (bw >> 1), y - 6, bw, 6, tone);
    if (lit) px.set(cx, y - 4, '#F2C25E');
    px.rect(cx - half, y - 7, half * 2 + 1, 1, tone);
    px.rect(cx - half + 2, y - 8, Math.max(1, half * 2 - 3), 1, tone);
    px.set(cx - half, y - 8, tone); px.set(cx + half, y - 8, tone);
  }
  px.rect(cx, base - 37, 1, 6, tone);
}
function cherry(px, x, base, h, r, c) {
  const pal = c.night ? SAKURA.night : SAKURA.day, trunk = c.night ? '#2A1E26' : '#4A3034', top = base - h;
  px.rect(x, top, 2, h, trunk);
  px.line(x, top + 4, x - 5, top, trunk); px.line(x + 1, top + 3, x + 6, top - 1, trunk);
  for (const [dx, dy, rr] of [[-6, 0, 4], [6, -1, 4.5], [0, -4, 5], [-3, 2, 3.5], [4, 3, 3.5]]) px.disc(x + 1 + dx, top + dy, rr, pal[0]);
  for (const [dx, dy, rr] of [[-7, -1, 2.5], [-1, -6, 3], [5, -3, 2.5]]) px.disc(x + 1 + dx, top + dy, rr, pal[1], 0.55);
  for (let k = 0; k < 10; k++) px.set(x + 1 + Math.floor(r() * 16) - 8, top + 3 + Math.floor(r() * 4), pal[2]);
}
function hall(px, x, base, c) {   // a temple hall with a sweeping roof
  const wall = c.night ? '#4A4458' : '#EDE4D2', post = c.night ? '#5A2A30' : '#B5302A', roof = c.night ? '#1A1A26' : '#3A3A48';
  px.rect(x, base - 12, 34, 12, wall);
  for (let i = 1; i < 34; i += 6) px.rect(x + i, base - 12, 1, 12, post);
  if (c.phase !== 'day') for (let i = 3; i < 32; i += 6) px.rect(x + i, base - 9, 3, 4, '#F2C25E');
  for (let j = 0; j < 6; j++) px.rect(x + 6 - j * 2, base - 18 + j, 22 + j * 4, 1, roof);
  px.set(x - 5, base - 14, roof); px.set(x + 38, base - 14, roof);
  px.rect(x + 14, base - 20, 6, 2, roof);
}
function paifang(px, x, G, c) {   // a red gate with a tiled roof (China, Korea, Taiwan)
  const red = c.night ? '#7A2A30' : '#C8302A', roof = c.night ? '#14161E' : '#2E4A3A', gold = c.night ? '#6A5A30' : '#E8B83A';
  for (const px0 of [x + 1, x + 19]) px.rect(px0, G - 20, 2, 20, red);
  px.rect(x, G - 20, 22, 4, red); px.rect(x + 7, G - 19, 8, 2, gold);
  for (let j = 0; j < 3; j++) px.rect(x - 3 + j, G - 23 + j, 28 - j * 2, 1, roof);
  px.set(x - 4, G - 24, roof); px.set(x + 25, G - 24, roof); px.rect(x + 9, G - 25, 4, 2, roof);
}
function torii(px, x, G, c) {   // the red gate of a Japanese shrine
  const red = c.night ? '#7A2A30' : '#D2302A', dark = c.night ? '#14101A' : '#2A1A1A';
  px.rect(x + 2, G - 22, 2, 22, red); px.rect(x + 18, G - 22, 2, 22, red);
  px.rect(x + 1, G - 2, 4, 2, dark); px.rect(x + 17, G - 2, 4, 2, dark);
  px.rect(x - 1, G - 17, 24, 1, red); px.rect(x + 10, G - 21, 2, 4, red);
  px.rect(x - 2, G - 22, 26, 2, red); px.rect(x - 3, G - 24, 28, 2, dark);
  px.set(x - 4, G - 25, dark); px.set(x + 25, G - 25, dark);
}

LANDS.blossom = {
  G: 70, mode: 'walk', extra: 'parasol', outdoor: true, people: true, noSeason: true, events: ['petals', 'birds', 'plane', 'shooting', 'petals', 'cat'],
  far(px, ci, r, c) {
    const tone = tod(c, { day: '#AEB8D2', dawn: '#6E5A7E', dusk: '#5E4A72', night: '#24223E' });
    ridge(px, ci, 141, [[44, 16], [12, 4]], 58, 70, tone);
    if (mod(ci, 5) === 2) pagoda(px, 32, Math.round(58 - terrain(ci * CW + 32, 141, [[44, 16], [12, 4]])) + 2, tod(c, { day: '#7E7094', dawn: '#4A3A5E', dusk: '#3E3054', night: '#16142A' }), c.phase !== 'day');
  },
  mid(px, ci, r, c, props) {
    const grass = tod(c, { day: '#7A9A5A', dawn: '#4A5048', dusk: '#3E4440', night: '#1A2220' });
    px.rect(0, 64, CW, 6, grass);
    if (mod(ci, 6) === 4) hall(px, 14, 66, c);
    for (let k = 0; k < 2; k++) { const x = 6 + k * 30 + Math.floor(r() * 14), h = 12 + Math.floor(r() * 7); cherry(px, x, 66, h, r, c); props.push({ type: 'shake', x: x - 7, y: 66 - h - 6, w: 17, h: 12, c: PETALS }); }
  },
  near(px, ci, r, c, props) {
    if (mod(ci, 3) === 1) { (c.flag === 'JP' ? torii : paifang)(px, 20, 70, c); return; }
    if (r() < 0.5) {   // a stone lantern
      const x = 8 + Math.floor(r() * 44), st = c.night ? '#5A5A6A' : '#A8A69C', dk = c.night ? '#3A3A48' : '#7A7870';
      px.rect(x - 2, 68, 7, 2, dk); px.rect(x, 62, 3, 6, st);
      px.rect(x - 1, 58, 5, 4, st); px.rect(x, 59, 3, 2, '#2A2A30');
      px.rect(x - 3, 57, 9, 1, dk); px.rect(x - 2, 56, 7, 1, st); px.set(x + 1, 55, st);
      props.push({ type: 'toro', x: x + 1, y: 59 });
    }
    if (r() < 0.45) {   // a clump of bamboo
      const x = 4 + Math.floor(r() * 52), stalk = c.night ? '#1E3424' : '#6AA04A', node = c.night ? '#14241A' : '#3E7030';
      for (let k = 0; k < 4; k++) {
        const bx = x + k * 3, top = 14 + ((k * 7) % 11);
        px.rect(bx, top, 1, 70 - top, stalk);
        for (let y = top + 4; y < 70; y += 6) px.set(bx, y + (k % 3), node);
        px.line(bx, top, bx + 4, top - 2, node); px.line(bx, top + 3, bx - 3, top + 1, node);
      }
    }
  },
  ground(px, ci, r, c) {   // a raked gravel path with stepping stones
    const sand = tod(c, { day: '#DCD4C4', dawn: '#A8988C', dusk: '#9A8A8A', night: '#4A4658' }), line = tod(c, { day: '#C2BAA8', dawn: '#8A7C74', dusk: '#7E7078', night: '#3A3848' });
    px.rect(0, 70, CW, 10, sand);
    for (const y of [74, 77]) for (let x = 0; x < CW; x++) px.set(x, y + Math.round(Math.sin((ci * CW + x) * 0.21) * 0.7), line);
    px.rect(0, 70, CW, 1, tod(c, { day: '#6A8A4A', night: '#1E2A24', dusk: '#3A4A3A' }));
    const stone = tod(c, { day: '#8E8A84', night: '#2E2C3A', dusk: '#5A5460' });
    for (let x = 3 + Math.floor(r() * 6); x < CW - 6; x += 11 + Math.floor(r() * 6)) { px.rect(x, 71, 6, 2, stone); px.rect(x + 1, 73, 4, 1, stone); }
  },
  front(px, ci, r, c) {   // azalea bushes along the front
    if (r() < 0.4) { const x = Math.floor(r() * 50), g = c.night ? '#14241C' : '#2E5A34'; px.disc(x + 6, 80, 6, g); for (let k = 0; k < 8; k++) px.set(x + 1 + Math.floor(r() * 10), 75 + Math.floor(r() * 5), c.night ? '#6A3050' : pick(r, ['#E2557A', '#F28AA8', '#FFFFFF'])); }
  },
  overlay(px, J, c, e, t) {   // petals in the air, more of them when the music swells
    const n = Math.round(px.w / 10 * (0.5 + e.level));
    for (let i = 0; i < n; i++) {
      const v = 7 + noise(i, 2, 141) * 6, y = ((t * v + noise(i, 3, 141) * H * 3) % (H + 6)) - 3;
      const x = ((noise(i, 1, 141) * px.w * 1.4 + Math.sin(t * 1.6 + i) * 4 - J.cam * 0.6 - t * 5) % px.w + px.w) % px.w;
      const cc = PETALS[i % 3];
      px.set(x, y, cc);
      if (Math.floor(t * 3 + i) % 3 === 0) px.set(x + 1, y, cc);
    }
  },
  props: {
    toro(px, sx, p, J, c, e) { if (c.phase === 'day' && !p.lit) return; px.rect(sx - 1, p.y, 3, 2, e.beatAge < 2 ? '#FFF1B0' : '#F2C25E'); px.dither(sx - 5, p.y - 4, 11, 10, '#8A6A3A', 0.18); },
  },
};
EXTRAS.parasol = (px, J, x, top, t, e, o) => {   // a red paper parasol with a pale centre
  const cx = x + 5, y0 = top - 10;
  [3, 6, 8, 9].forEach((half, j) => { for (let i = -half; i <= half; i++) px.set(cx + i, y0 + j, Math.abs(i) < 2 && j < 2 ? '#F4E4C8' : (i + 9) % 3 === 0 ? '#A8202A' : '#D2302A'); });
  for (let i = -9; i <= 9; i += 2) px.set(cx + i, y0 + 4, '#F4E4C8');
  px.set(cx, y0 - 1, '#1A1A1A');
  px.rect(cx + 7, y0 + 4, 1, o.pose === 'sit' ? 9 : 11, '#8A5A2A');
};

// ---------------------------------------------------------------- rice terraces, on a water buffalo (Vietnam, Indonesia, the Philippines...)

LANDS.terraces = {
  G: 72, mode: 'buffalo', hat: c => (c.zone === 'seasia' || c.zone === 'eastasia' ? 'conical' : undefined), outdoor: true, events: ['storks', 'birds', 'plane', 'shooting', 'kites'],
  far(px, ci, r, c) {
    const tone = tod(c, { day: '#7E9E94', dawn: '#5E5474', dusk: '#4E4264', night: '#1C2232' }), mist = tod(c, { day: '#A8C4C0', dawn: '#86708E', dusk: '#74608A', night: '#283046' });
    for (let x = 0; x < CW; x++) {   // steep green peaks, their feet lost in the morning haze
      const top = Math.round(54 - terrain(ci * CW + x, 151, [[26, 22], [8, 5]])), m = Math.max(top, 46);
      px.rect(x, top, 1, 72 - top, tone); px.rect(x, m, 1, 72 - m, mist);
    }
  },
  mid(px, ci, r, c, props) {   // a hillside cut into steps: some flooded (they mirror the sky), some green with rice
    const water = tod(c, { day: '#A8D4EC', dawn: '#D898A8', dusk: '#C8789A', night: '#2A3458' });
    const rice = tod(c, { day: '#7AB84A', dawn: '#5A7A4A', dusk: '#4A6A42', night: '#1E3026' });
    const lip = tod(c, { day: '#4E7E30', dawn: '#3A503A', dusk: '#344A34', night: '#141E1A' });
    const topAt = x => 70 - Math.round(terrain(ci * CW + x, 152, [[50, 24], [16, 6]]) / 3) * 3;
    for (let x = 0; x < CW; x++) {
      const wx = ci * CW + x;
      for (let y = topAt(x); y < 72; y++) {
        const band = Math.floor((72 - y) / 3), row = (72 - y) % 3;
        const flooded = noise(band, Math.floor(wx / 14), 153) < 0.5;
        px.set(x, y, row === 0 ? lip : flooded ? (noise(wx, y, 154) < 0.05 ? '#FFFFFF' : water) : rice);
      }
    }
    if (mod(ci, 5) === 2) {   // a house on stilts
      const x = 30, base = topAt(34) + 1, wood = c.night ? '#2A2220' : '#8A6A44', thatch = c.night ? '#3A3428' : '#C8A868';
      for (const lx of [x + 1, x + 9]) px.rect(lx, base - 4, 1, 4, wood);
      px.rect(x, base - 9, 11, 5, wood); px.rect(x + 4, base - 8, 3, 3, c.night ? '#F2C25E' : '#3A2A1A');
      for (let j = 0; j < 4; j++) px.rect(x - 2 + j, base - 10 - j, 15 - j * 2, 1, thatch);
    }
    for (let k = 0; k < 2; k++) if (r() < 0.6) {
      const x = 6 + Math.floor(r() * 52), top = topAt(x);
      props.push({ type: 'farmer', x, y: Math.min(70, top + 3 * (1 + Math.floor(r() * 2))), ph: r() * 6, look: personLook(ci * 3 + k) });
    }
    if (r() < 0.5) {   // a palm on the ridge
      const x = 4 + Math.floor(r() * 56), base = topAt(x), trunk = c.night ? '#1E1A18' : '#6A5A3A', leaf = c.night ? '#14201A' : '#3A7A3A';
      for (let j = 0; j < 12; j++) px.set(x + Math.round((j / 12) ** 2 * 3), base - j, trunk);
      for (const [dx, dy] of [[-5, 3], [5, 3], [-4, -2], [4, -2], [0, -3]]) px.line(x + 3, base - 12, x + 3 + dx, base - 12 + dy, leaf);
    }
  },
  near(px, ci, r, c) {
    if (r() < 0.4) {   // a banana plant by the path
      const x = 6 + Math.floor(r() * 50), leaf = c.night ? '#12201A' : '#4A8A3A', dk = c.night ? '#0C160F' : '#2E6A2A';
      px.rect(x, 60, 2, 12, dk);
      for (const [dx, dy] of [[-8, 4], [8, 3], [-6, -3], [7, -4], [1, -7]]) { px.line(x + 1, 60, x + 1 + dx, 60 + dy, leaf); px.line(x + 1, 61, x + 1 + dx, 61 + dy, dk); }
    }
  },
  ground(px, ci, r, c) {   // the dike the buffalo walks on, and a flooded paddy of young rice in front
    const dike = tod(c, { day: '#8A6A44', dawn: '#5E4A40', dusk: '#54403A', night: '#2E2620' }), grass = tod(c, { day: '#5A9A3A', dawn: '#3E5A3A', dusk: '#3A5034', night: '#1A2A1E' });
    const water = tod(c, { day: '#8AC4E0', dawn: '#C890A0', dusk: '#B87A98', night: '#1E2848' });
    px.rect(0, 72, CW, 2, grass); px.rect(0, 74, CW, 2, dike); px.rect(0, 76, CW, 4, water);
    for (let x = 1; x < CW; x += 3) for (const y of [78, 80]) { const xx = x + (y === 80 ? 1 : 0); px.set(xx, y - 1, grass); px.set(xx, y - 2, grass); }
  },
  overlay(px, J, c, e, t) { flutter(px, J, c, t, 46, 70, 155, ['#E2553A', '#F2B23E']); },
  props: {
    farmer(px, sx, p, J, c, e, t) {   // bent over planting, standing up now and then
      const bend = Math.floor(t * 0.5 + p.ph) % 3 !== 0, y = p.y, hat = c.night ? '#6A6450' : '#E8D49A', dk = '#2A2420';
      if (bend) { px.rect(sx, y - 4, 4, 2, p.look.shirt); px.set(sx, y - 2, dk); px.set(sx + 3, y - 2, dk); px.set(sx, y - 1, dk); px.set(sx + 3, y - 1, dk); px.rect(sx + 3, y - 5, 3, 1, hat); px.set(sx + 4, y - 6, hat); px.set(sx + 5, y - 3, '#4A8A3A'); }
      else { px.rect(sx + 1, y - 6, 2, 4, p.look.shirt); px.set(sx + 1, y - 2, dk); px.set(sx + 2, y - 1, dk); px.set(sx + 1, y - 1, dk); px.rect(sx, y - 7, 4, 1, hat); px.rect(sx + 1, y - 8, 2, 1, hat); }
    },
  },
};
RIDES.buffalo = (px, J, { mx, G, e, t, hopY, blitHero }) => {   // a slow, dark water buffalo with crescent horns
  const night = J.ctx.night, body = night ? '#2E2E3A' : '#4A4A56', hi = night ? '#3E3E4C' : '#62626E', horn = night ? '#8A8478' : '#E0D6C0';
  const moving = J.speed > 1.5, fr = moving ? Math.floor(J.cam / 6) % 2 : 0, x = mx - 2, y = G;
  for (const [lx, front] of [[x + 1, 0], [x + 4, 1], [x + 10, 0], [x + 13, 1]]) { const sw = moving ? ((front ^ fr) ? 1 : -1) : 0; px.rect(lx + (sw > 0 ? 1 : 0), y - 4, 2, 3, body); px.rect(lx + (sw > 0 ? 1 : 0) + sw, y - 1, 2, 1, '#1A1A20'); }
  px.rect(x + 1, y - 10, 13, 1, body); px.rect(x, y - 9, 15, 5, body); px.rect(x + 1, y - 4, 13, 1, body); px.rect(x + 9, y - 11, 5, 1, body);
  px.rect(x + 2, y - 9, 9, 1, hi);
  px.rect(x + 14, y - 9, 4, 4, body); px.rect(x + 17, y - 7, 2, 2, hi); px.set(x + 15, y - 8, '#1A1A1A');
  for (const [hx, hy] of [[x + 14, y - 10], [x + 13, y - 11], [x + 13, y - 12], [x + 14, y - 13]]) px.set(hx, hy, horn);
  for (const [hx, hy] of [[x + 17, y - 10], [x + 18, y - 11], [x + 18, y - 12], [x + 17, y - 13]]) px.set(hx, hy, horn);
  px.line(x - 1, y - 9, x - 2, y - 5, body); px.set(x - 2, y - 4, '#1A1A20');
  const top = y - 19 + Math.round(hopY * 0.5) + (moving && fr ? 1 : 0);
  blitHero(mx, top, { pose: 'sit' });
  return { top };
};

// ---------------------------------------------------------------- a rainforest river, by dugout canoe (the Amazon, the Congo, Borneo...)

const RIVER = {
  day: ['#4E7E5A', '#3E6C4C', '#325A40', '#A8C8A0'], dawn: ['#4A4458', '#3E3A4E', '#323044', '#C898A0'],
  dusk: ['#3E3450', '#342C46', '#28243A', '#D09880'], night: ['#14241E', '#101E18', '#0C1612', '#3A5A4A'],
};
function drawRiver(px, J, c, e, t, top) {
  const p = RIVER[c.phase], thr = 0.86 - e.level * 0.16;
  for (let y = top; y < H; y++) {
    const d = (y - top) / (H - top), off = J.cam * (0.3 + d * 0.7);
    for (let x = 0; x < px.w; x++) {
      const v = Math.sin((x + off) * (0.18 + (1 - d) * 0.2) + t * (0.5 + d) + y * 2.1) * 0.6 + Math.sin((x + off) * 0.05 - t * 0.6 + y) * 0.4;
      px.set(x, y, v > thr ? p[3] : p[Math.min(2, Math.max(0, Math.floor(d * 3 + (bayer(x, y) - 0.5) * 0.6)))]);
    }
  }
}
const TOUCAN = ['.KK....', 'KKWOOOY', 'KKWOOO.', 'KKKK...', '.KKK...', '..K....'];
LANDS.jungle = {
  G: 64, mode: 'canoe', outdoor: true, events: ['parrots', 'birds', 'parrots', 'shooting'],
  far(px, ci, r, c) {   // the canopy, crown after crown: a hazy far layer, then a darker near one
    const back = tod(c, { day: '#7AA88E', dawn: '#5A5670', dusk: '#4A4464', night: '#13201E' }), tone = tod(c, { day: '#3E6E52', dawn: '#3A3E50', dusk: '#2E3044', night: '#0E1A18' }), hi = tod(c, { day: '#4E8460', dawn: '#4A4A5E', dusk: '#3A3A52', night: '#14221E' });
    for (let x = 0; x < CW; x++) {
      const wx = ci * CW + x;
      const t0 = Math.round(28 - terrain(wx, 165, [[30, 8]]) - Math.abs(Math.sin(wx * 0.23)) * 4);
      px.rect(x, t0, 1, 60 - t0, back);
      const top = Math.round(42 - terrain(wx, 161, [[40, 10]]) - Math.abs(Math.sin(wx * 0.19)) * 4 - Math.abs(Math.sin(wx * 0.07 + 1)) * 6);
      px.rect(x, top, 1, 60 - top, tone); px.set(x, top, hi);
    }
  },
  afterFar(px, J, c, e, t) { drawRiver(px, J, c, e, t, 56); },
  mid(px, ci, r, c, props) {
    const dark = tod(c, { day: '#24502E', dawn: '#2A3040', dusk: '#222838', night: '#0A1410' }), leaf = tod(c, { day: '#3A8044', dawn: '#3A4450', dusk: '#303A48', night: '#10201A' }), bark = tod(c, { day: '#5A4632', dawn: '#3A3238', dusk: '#302A30', night: '#1A1612' });
    for (let x = 0; x < CW; x++) { const top = 52 + Math.round(noise((ci * CW + x) >> 2, 1, 162) * 3); px.rect(x, top, 1, 57 - top, dark); }
    if (mod(ci, 6) === 3) {   // a waterfall off a rock face
      const rock = tod(c, { day: '#5A5A54', night: '#1A1A1E', dusk: '#34303A' });
      px.rect(14, 26, 20, 30, rock); px.rect(16, 24, 16, 2, rock); px.disc(24, 26, 8, dark);
      props.push({ type: 'fall', x: 22, top: 30 });
      return;
    }
    for (let k = 0; k < 2 + Math.floor(r() * 2); k++) {   // giant trees, lianas hanging from their crowns
      const x = 8 + Math.floor(r() * 46), w = 3 + Math.floor(r() * 2), crown = 8 + Math.floor(r() * 12);
      px.rect(x, crown, w, 54 - crown, bark);
      px.line(x - 1, 53, x - 4, 56, bark); px.line(x + w, 53, x + w + 3, 56, bark);
      for (const [dx, dy, rr] of [[-8, 2, 6], [8, 1, 6], [0, -3, 7], [-14, 5, 4], [14, 5, 4]]) px.disc(x + 1 + dx, crown + dy, rr, dark);
      for (const [dx, dy, rr] of [[-7, -1, 2.5], [6, -2, 3], [1, -6, 3], [-12, 4, 2]]) px.disc(x + 1 + dx, crown + dy, rr, leaf);
      props.push({ type: 'liana', x: x + 7, y: crown + 5, len: 14 + Math.floor(r() * 16), ph: r() * 6 });
      props.push({ type: 'shake', x: x - 12, y: crown - 8, w: 26, h: 14, c: c.night ? ['#10201A', '#1A2E22'] : ['#3A8044', '#5AA04A', '#F2D23E'] });
    }
  },
  near(px, ci, r, c, props) {   // leaves hanging in from above
    const leaf = tod(c, { day: '#2A5E34', dawn: '#262C38', dusk: '#1E2430', night: '#0A160F' });
    for (let x = 0; x < CW; x++) { const wx = ci * CW + x; px.rect(x, 0, 1, Math.round(4 + noise(wx >> 2, 3, 163) * 6 + Math.sin(wx * 0.3) * 2), leaf); }
    if (r() < 0.7) props.push({ type: 'liana', x: Math.floor(r() * 60), y: 6, len: 18 + Math.floor(r() * 22), ph: r() * 6 });
    if (r() < 0.35) { const x = 10 + Math.floor(r() * 40), y = 12 + Math.floor(r() * 8); px.line(x - 10, y + 6, x + 6, y + 6, tod(c, { day: '#4A3A26', night: '#140E0A', dusk: '#2A2020' })); props.push({ type: 'toucan', x, y }); }
  },
  front(px, ci, r, c) {   // giant leaves right in front
    if (r() < 0.45) {
      const x = Math.floor(r() * 44), g = c.night ? '#0A1A10' : '#1E4A26', hi = c.night ? '#12261A' : '#2E6A34', up = r() < 0.5;
      for (let j = 0; j < 12; j++) { const half = Math.round(Math.sin(j / 12 * Math.PI) * 6); px.rect(x + 8 - half + (up ? j : -j) * 0.4, 80 - j, half * 2 + 1, 1, g); }
      px.line(x + 8, 80, x + 8 + (up ? 4 : -4), 69, hi);
    }
  },
  overlay(px, J, c, e, t) { flutter(px, J, c, t, 20, 54, 164, ['#3A8AFF', '#5AB4FF']); },
  props: {
    liana(px, sx, p, J, c, e, t) {
      const col = c.night ? '#14261A' : '#3A6A2A', lf = c.night ? '#1E3A24' : '#5AA040';
      if (p.swing > 0) p.swing = p.swing - F20 > 1e-6 ? p.swing - F20 : 0;
      for (let j = 0; j < p.len; j++) { const xf = Math.sin(t * (p.swing > 0 ? 2.4 : 0.9) + p.ph + j * 0.15) * (j / p.len) * (2 + (p.swing || 0) / 8), x = sx + Math.round(xf); dalgaNudge(px, xf - Math.round(xf)); px.set(x, p.y + j, col); if (j % 4 === 2) px.set(x + 1, p.y + j, lf); } dalgaNudge(px);
    },
    toucan(px, sx, p, J, c, e, t) {   // a toucan in the Americas, a hornbill in Africa and Asia
      const am = c.zone === 'latam' || c.zone === 'northam';
      if (p.gone > 0) { p.gone += F20; if (p.gone < 80) px.sprite([['K.K', '.K.'], ['.K.', 'K.K']][Math.floor(t * 8) % 2], sx + p.gone * 1.4, p.y - p.gone * 0.6, { K: am ? '#F28A2A' : '#F2D23E' }); return; }
      px.sprite(TOUCAN, sx, p.y + (e.beatAge < 2 ? -1 : 0), am ? { K: '#141414', W: '#F4F0E0', O: '#F28A2A', Y: '#F2D23E' } : { K: '#1E1E22', W: '#F4F0E0', O: '#F2D23E', Y: '#E2302A' });
      if (am && Math.floor(t * 0.5 + sx) % 7 === 0) px.set(sx + 1, p.y + 1, '#3AA0E8');
    },
    fall(px, sx, p, J, c, e, t) {
      for (let y = p.top; y < 57; y++) for (let i = 0; i < 4; i++) if (noise(sx + i, y - Math.floor(t * 22), 5) < 0.7) px.set(sx + i, y, c.night ? '#8AA0B0' : '#E8F4FF');
      px.dither(sx - 4, 54, 12, 4, '#F4F8FF', 0.45);
    },
  },
};
RIDES.canoe = (px, J, { mx, G, t, f, hopY, blitHero }) => {
  const bob = Math.round(Math.sin(t * 1.8)), top = G - 9 + bob + Math.round(hopY * 0.6);
  blitHero(mx, top, { pose: 'sit' });
  // a single-bladed paddle, dipped on one side, then the other
  const side = Math.floor(J.cam / 10) % 2, a = (J.cam % 10) / 10, cx = mx + 5;
  const tx = cx + (side ? 6 : -4) - Math.round(a * 6), ty = G + 2 + bob;
  px.line(cx + (side ? 2 : -2), top + 3, tx, ty, '#8A5A2A'); px.rect(tx - 1, ty - 1, 2, 3, '#6A4020');
  // the dugout: a long hollowed log, pointed at both ends
  for (let i = -10; i <= 22; i++) { const end = Math.min(i + 10, 22 - i); px.rect(mx + i, G - 2 + bob + (end < 2 ? 1 : 0), 1, end < 2 ? 1 : 2, i % 6 === 0 ? '#5A3218' : '#7A4A26'); }
  px.rect(mx - 8, G + bob, 28, 1, '#4A2810');
  if (J.speed > 2 && TICK20 && f % 4 === 0) J.burst(mx - 10, G + 1, 'splash', 2);
  return { top };
};

// ---------------------------------------------------------------- the Andes, on a llama (Peru, Bolivia, Ecuador, Chile...)

const LLAMA_BODY = ['............r.r.', '............W.W.', '...........WWWW.', '...........WWKWW', '...........WWWW.', '............WW..', '............WW..', '............WW..', '.WWWWWWWWWWWWW..', 'TWWWWWBBWWWWWW..', 'TWWWWBBBWWWWWW..', '.WWWWWWWWWWWW...'];
const LLAMA = [
  [...LLAMA_BODY, '..W..W....W..W..', '..W..W....W..W..', '..W..W....W..W..', '..L..L....L..L..'],
  [...LLAMA_BODY, '...W.W....W.W...', '...W..W..W...W..', '..W...W..W...W..', '..L...L..L...L..'],
];
function ruins(px, x, base, c) {   // fitted grey stone: terraces and roofless houses on a ridge
  const stone = c.night ? '#4A4A5A' : '#ACA89E', dk = c.night ? '#2E2E3A' : '#7A766E';
  for (let k = 0; k < 3; k++) { const y = base + k * 3, x0 = x - 4 - k * 3, w = 36 + k * 6; px.rect(x0, y, w, 3, stone); for (let i = k % 2; i < w; i += 3) px.set(x0 + i, y + 1, dk); }
  for (let k = 0; k < 3; k++) { const hx = x + k * 11, hh = 5 + (k % 2) * 2; px.rect(hx, base - hh, 9, hh, stone); px.rect(hx + 3, base - hh + 1, 2, 3, dk); px.set(hx + 2, base - hh + 3, dk); px.set(hx + 5, base - hh + 3, dk); }
}
LANDS.andes = {
  G: 72, mode: 'llama', hat: 'chullo', outdoor: true, events: ['birds', 'plane', 'shooting', 'balloon', 'birds'],
  far(px, ci, r, c) {
    const rock = tod(c, { day: '#8A8EAA', dawn: '#6A5478', dusk: '#584668', night: '#22223A' }), snow = c.night ? '#9AA0C0' : '#F4F6FA';
    for (let x = 0; x < CW; x++) {
      const h = terrain(ci * CW + x, 171, [[34, 30], [10, 8], [4, 2]]), top = Math.round(62 - h);
      px.rect(x, top, 1, 66 - top, rock);
      if (h > 25) px.rect(x, top, 1, Math.min(7, Math.round(h - 24)), snow);
    }
  },
  mid(px, ci, r, c, props) {
    const g1 = tod(c, { day: '#8EA452', dawn: '#5A5E4A', dusk: '#4E4C40', night: '#1E2424' }), g2 = tod(c, { day: '#B0AA62', dawn: '#6A664E', dusk: '#5A5444', night: '#242A28' }), wall = tod(c, { day: '#8A8478', night: '#2A2A30', dusk: '#4A4444' });
    const topAt = x => Math.round(70 - terrain(ci * CW + x, 172, [[40, 16], [12, 4]]));
    for (let x = 0; x < CW; x++) { const top = topAt(x); for (let y = top; y < 72; y++) px.set(x, y, bayer(x, y) < (y - top) / 14 ? g1 : g2); }
    for (let k = 0; k < 2; k++) { const y0 = 4 + k * 5; for (let x = 0; x < CW; x += 2) { const top = topAt(x); if (top + y0 < 70) px.set(x, top + y0, wall); } }
    if (mod(ci, 6) === 2) ruins(px, 16, topAt(30) + 1, c);
    else if (r() < 0.55) {   // adobe houses with red roofs
      const hx = 6 + Math.floor(r() * 36);
      for (let k = 0; k < 1 + Math.floor(r() * 3); k++) {
        const x = hx + k * 9, y = topAt(x + 3);
        if (x + 7 >= CW) break;
        px.rect(x, y - 4, 7, 5, c.night ? '#4A4050' : '#C89A6A'); px.rect(x - 1, y - 5, 9, 1, c.night ? '#3A2A34' : '#A8402A');
        px.rect(x + 2, y - 2, 2, 3, c.night ? '#F2C25E' : '#4A3020');
      }
    }
    if (r() < 0.5) for (let k = 0; k < 2 + Math.floor(r() * 2); k++) {   // alpacas grazing
      const x = 6 + Math.floor(r() * 52), y = topAt(x) + 3 + k, wool = pick(r, ['#F4ECDC', '#8A5A3A', '#E8D8B8', '#3A2A22']);
      if (y > 69) continue;
      props.push({ type: 'critter', x: x - 1, y: y - 7, w: 7, h: 8 });
      px.rect(x, y - 3, 4, 2, wool); px.rect(x + 3, y - 6, 1, 3, wool); px.set(x + 4, y - 6, wool); px.set(x, y - 1, wool); px.set(x + 3, y - 1, wool);
    }
  },
  near(px, ci, r, c) {
    const ichu = c.night ? '#3A3A30' : '#D8B868';
    for (let k = 0; k < 3; k++) if (r() < 0.7) { const x = Math.floor(r() * 60), y = 66 + Math.floor(r() * 5); for (let i = -3; i <= 3; i++) px.line(x, y, x + i, y - 4 + Math.abs(i) / 2, ichu); }
    if (r() < 0.3) { const x = 8 + Math.floor(r() * 46), g = c.night ? '#16241A' : '#4A7A4A'; px.rect(x, 54, 3, 18, g); px.rect(x - 3, 60, 2, 6, g); px.rect(x - 3, 65, 3, 1, g); px.rect(x + 4, 58, 2, 5, g); px.rect(x + 3, 62, 3, 1, g); }
  },
  ground(px, ci, r, c) {
    const path = tod(c, { day: '#B08A5A', dawn: '#7A6050', dusk: '#6A5048', night: '#30282A' }), grass = tod(c, { day: '#8A9A4A', dawn: '#5A5A44', dusk: '#4A4A3E', night: '#1E2422' });
    px.rect(0, 72, CW, 2, grass); px.rect(0, 74, CW, 6, path);
    for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 1, 173) < 0.08) px.rect(x, 75 + Math.floor(noise(ci * CW + x, 2, 173) * 4), 2, 1, c.night ? '#4A4248' : '#D0C0A8');
  },
  front(px, ci, r, c) { const g = c.night ? '#3A3A30' : '#E0C070'; for (let x = 3; x < CW; x += 7) if (noise(ci * CW + x, 9, 174) < 0.4) for (let i = -2; i <= 2; i++) px.line(x, 80, x + i * 2, 75 + Math.abs(i), g); },
};
RIDES.llama = (px, J, { mx, G, e, t, hopY, blitHero }) => {   // a cream llama with tassels in its ears and a striped blanket
  const moving = J.speed > 1.5, fr = moving ? Math.floor(J.cam / 5) % 2 : 0, x = mx - 1, y = G - 16 + (moving && fr ? -1 : 0);
  const wool = J.ctx.night ? '#A8A0A0' : '#F0E8D6', patch = J.ctx.night ? '#6A5048' : '#9A6A42';
  px.sprite(LLAMA[fr], x, y, { W: wool, B: patch, K: '#1A1A1A', T: wool, L: '#3A2A22', r: Math.floor(t * 2) % 2 ? '#E2306A' : '#F2B23E' });
  const stripes = ['#E2302A', '#F28A2A', '#E2306A', '#3AA197', '#F2D23E'];
  for (let i = 1; i < 12; i++) { px.set(x + i, y + 8, stripes[i % 5]); px.set(x + i, y + 9, stripes[(i + 2) % 5]); }
  const top = y - 1 + Math.round(hopY * 0.5) + (e.beatAge < 2 ? -1 : 0);
  blitHero(mx, top, { pose: 'sit' });
  px.sprite(LLAMA[fr].slice(0, 8), x + 1, y, { W: wool, K: '#1A1A1A', r: Math.floor(t * 2) % 2 ? '#E2306A' : '#F2B23E' });   // its long neck and head in front
  return { top };
};

// ---------------------------------------------------------------- a busy street, by auto-rickshaw (India, Pakistan, Bangladesh, Sri Lanka, Nepal)

const WALLS = ['#E8708A', '#3AB0A8', '#F2C84A', '#7AB84A', '#E8904A', '#8A7AD0', '#4A9AD8'];
LANDS.tuktuk = {
  G: 74, mode: 'rickshaw', outdoor: true, people: true, events: ['kites', 'birds', 'kites', 'fireworks', 'shooting'],
  far(px, ci, r, c) {   // a hazy skyline of domes and temple towers
    const tone = tod(c, { day: '#C8A898', dawn: '#7A5468', dusk: '#6A4460', night: '#1E1A30' });
    let x = 0;
    while (x < CW) {
      const bw = 6 + Math.floor(r() * 8), bh = 6 + Math.floor(r() * 14), top = 56 - bh, k = r();
      px.rect(x, top, bw, bh + 4, tone);
      if (k < 0.2) px.disc(x + bw / 2, top, bw / 2, tone);
      else if (k < 0.32) for (let j = 0; j < 12; j++) px.rect(x + Math.floor(j / 3), top - j, Math.max(1, bw - Math.floor(j / 3) * 2), 1, tone);
      x += bw;
    }
  },
  mid(px, ci, r, c, props) {   // painted house fronts, shops at street level, garlands of marigolds
    const night = c.phase === 'night';
    let x = 0;
    while (x < CW - 2) {
      const bw = Math.min(CW - x, 12 + Math.floor(r() * 8)), bh = 26 + Math.floor(r() * 14), top = 74 - bh;
      const wall = night ? pick(r, ['#4A3A5A', '#3A4A5A', '#4A4038', '#3A4A40']) : pick(r, WALLS), trim = night ? '#2A2436' : '#F4F0E8';
      px.rect(x, top, bw, bh, wall); px.rect(x, top, bw, 1, trim);
      for (let wy = top + 4; wy < 54; wy += 9) for (let wx = x + 2; wx < x + bw - 3; wx += 5) {
        px.rect(wx, wy + 1, 3, 4, night && r() < 0.6 ? '#F2C25E' : '#2A2030'); px.set(wx + 1, wy, '#2A2030');
        px.set(wx - 1, wy + 2, pick(r, ['#2E8A4A', '#2A5AB8', '#B5302A'])); px.set(wx + 3, wy + 2, pick(r, ['#2E8A4A', '#2A5AB8', '#B5302A']));
        if (wy > top + 10) for (let i = -1; i < 5; i += 2) px.set(wx + i, wy + 5, trim);
      }
      const sign = pick(r, ['#B5302A', '#2A4A8A', '#F2C83A', '#2E6A4A', '#F4F0E8']);
      px.rect(x + 1, 57, bw - 2, 3, sign);
      for (let i = 3; i < bw - 3; i += 3) px.set(x + i, 58, sign === '#F4F0E8' || sign === '#F2C83A' ? '#B5302A' : '#F4F0E8');
      const aw = pick(r, [['#E2553A', '#F4F0E8'], ['#3AA197', '#F4F0E8'], ['#F2B23E', '#B5302A']]);
      for (let i = 0; i < bw; i++) px.set(x + i, 61, aw[Math.floor(i / 2) % 2]);
      px.rect(x + 1, 62, bw - 2, 12, night ? '#1A1420' : '#3A2A22');
      for (let k = 0; k < 4; k++) px.rect(x + 2 + Math.floor(r() * (bw - 5)), 66 + Math.floor(r() * 5), 2, 2, pick(r, ['#F2B23E', '#E2302A', '#3AA197', '#F28A2A', '#7AB84A']));
      if (night) props.push({ type: 'shop', x: x + 1, w: bw - 2 });
      x += bw;
    }
    for (let k = 0; k < 2; k++) { const y = 24 + k * 9 + Math.floor(r() * 4); for (let x2 = 0; x2 < CW; x2++) px.set(x2, y + Math.round(Math.sin(x2 / 10 + k) * 2), night ? '#0E0C14' : '#4A4250'); }
    props.push({ type: 'garland', x: 0, y: 52 + Math.floor(r() * 3) });
  },
  near(px, ci, r, c, props) {
    if (r() < 0.3) {   // a cow resting at the side of the road
      const x = 8 + Math.floor(r() * 44), w = c.night ? '#8A8A98' : '#F0ECE4', s = c.night ? '#6A6A78' : '#D8D0C4';
      px.rect(x, 69, 10, 4, w); px.rect(x + 2, 68, 4, 1, w); px.rect(x + 9, 67, 3, 3, w); px.set(x + 11, 69, s); px.set(x + 10, 66, '#C8A060'); px.set(x + 12, 66, '#C8A060'); px.rect(x, 72, 10, 1, s); px.set(x + 10, 68, '#1A1A1A'); props.push({ type: 'critter', x: x - 1, y: 65, w: 14, h: 8 });
    } else if (r() < 0.4) {   // a fruit cart
      const x = 6 + Math.floor(r() * 44);
      px.rect(x, 66, 14, 2, '#8A5A2A'); px.rect(x + 1, 68, 1, 4, '#5A3A22'); px.rect(x + 12, 68, 1, 4, '#5A3A22'); px.disc(x + 7, 72, 2, '#3A2A1A');
      for (let i = 0; i < 12; i += 2) px.set(x + 1 + i, 65 - (i % 4 === 0 ? 1 : 0), pick(r, ['#F2B23E', '#E2302A', '#7AB84A', '#F28A2A']));
    }
  },
  ground(px, ci, r, c) {
    const road = tod(c, { day: '#8A7A6A', dawn: '#5E5054', dusk: '#54464C', night: '#2A2430' });
    px.rect(0, 74, CW, 6, road); px.rect(0, 74, CW, 1, tod(c, { day: '#A89078', night: '#3A3240', dusk: '#6A5A5A' }));
    for (let x = 0; x < CW; x++) if (noise(ci * CW + x, 1, 181) < 0.1) px.set(x, 75 + Math.floor(noise(ci * CW + x, 2, 181) * 5), tod(c, { day: '#A08A74', night: '#3A3240', dusk: '#6A5A5A' }));
  },
  afterGround(px, J, c, e) { J.traffic(px, e, [77, 79]); },
  props: {
    garland(px, sx, p, J, c, e) {   // marigolds strung across the street, swinging on the beat
      for (let x = 0; x < CW; x++) { const d = ((x % 16) - 8) / 8, y = Math.round(p.y - 4 + (1 - d * d) * 4 + (e.beatAge < 2 ? 1 : 0)); px.set(sx + x, y, x % 2 ? '#F28A1A' : '#F2C83A'); }
    },
    shop(px, sx, p) { px.dither(sx, 62, p.w, 12, '#F2C25E', 0.12); },
  },
};
RIDES.rickshaw = (px, J, { mx, G, e, t, hopY, blitHero }) => {   // a green and yellow three-wheeler, open at the side
  const bounce = e.beatAge < 2 ? -1 : 0, y = G + bounce, night = J.ctx.phase !== 'day';
  const top = y - 17 + Math.round(hopY * 0.4);
  blitHero(mx, top, { pose: 'sit' });
  const green = '#2E8A4A', dk = '#1E5A32', yel = '#F2C83A', blk = '#1A1A1A';
  px.rect(mx - 5, y - 21, 23, 2, yel); px.rect(mx - 4, y - 22, 21, 1, yel); px.rect(mx - 5, y - 19, 23, 1, '#C89A1A');
  px.rect(mx - 6, y - 20, 1, 12, blk); px.rect(mx + 15, y - 19, 1, 11, '#9AD0F0');
  px.rect(mx - 6, y - 8, 22, 5, green); px.rect(mx - 6, y - 9, 22, 1, yel); px.rect(mx - 6, y - 3, 22, 1, dk);
  px.rect(mx + 16, y - 13, 4, 9, green); px.rect(mx + 16, y - 13, 4, 1, yel); px.set(mx + 19, y - 11, night ? '#FFF2B0' : '#E8E8E0');
  const spin = Math.floor(J.speed > 1 ? t * 12 : 0) % 2;
  for (const wx of [mx - 3, mx + 17]) { px.disc(wx + 1.5, y - 1.5, 2.3, blk); px.set(wx + 1 + spin, y - 2, '#8A8A90'); }
  if (night) for (let k = 1; k < 22; k++) px.dither(mx + 20 + k, y - 11 + k * 0.2, 1, 1 + k * 0.25, '#8A7A4A', 0.32 - k / 70);
  return { top };
};

// ---------------------------------------------------------------- Cappadocia, in a hot-air balloon over the fairy chimneys (Türkiye)

function chimney(px, cx, base, w, h, tuff, shade, cap, lit, r) {   // a cone of soft rock with a hard dark cap and carved windows
  for (let j = 0; j < h; j++) {
    const k = j / h, half = Math.max(1, (w / 2) * (1 - k * k * 0.75) * (1 - k * 0.2)), y = base - j;
    const x0 = Math.round(cx - half), x1 = Math.round(cx + half), xs = Math.round(cx + half * 0.3);
    px.rect(x0, y, x1 - x0 + 1, 1, tuff); px.rect(xs, y, x1 - xs + 1, 1, shade);
  }
  const ty = base - h, c0 = Math.round(cx);
  px.rect(c0 - 2, ty - 1, 5, 2, cap); px.rect(c0 - 1, ty - 2, 3, 1, cap);
  for (let k = 0; k < 1 + Math.floor(r() * 3); k++) { const wy = base - 4 - Math.floor(r() * h * 0.6), wx = Math.round(cx - 1 + (r() - 0.5) * w * 0.4); px.rect(wx, wy, 1, 2, lit && r() < 0.6 ? '#F2C25E' : '#5A3A2E'); }
}
const ENVELOPES = [['#E2553A', '#F3E6CC', '#3AA197'], ['#F2B23E', '#E2302A', '#F3E6CC'], ['#5A8AE0', '#F2D23E', '#F3E6CC'], ['#C04AA0', '#F2B23E', '#3AA197'], ['#3AA197', '#F3E6CC', '#E2553A']];
function envelope(px, cx, cy, rx, ry, pal) {   // a balloon envelope: striped gores that curve with it, narrowing to the skirt
  for (let j = -ry; j <= ry; j++) {
    let half = rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2));
    if (j > ry * 0.3) half = Math.min(half, rx * 0.3 + (ry - j) * rx / ry * 0.9);
    const hw = Math.max(1, Math.round(half));
    for (let i = -hw; i <= hw; i++) {
      const g = Math.floor((Math.asin(Math.max(-1, Math.min(1, i / (hw + 0.5)))) / Math.PI + 0.5) * 6);
      px.set(cx + i, cy + j, pal[g % pal.length]);
    }
  }
  for (let j = 0; j < 4; j++) px.set(cx - Math.round(rx * 0.55) + (j > 2 ? 1 : 0), cy - Math.round(ry * 0.55) + j, '#FFFFFF');
}
LANDS.cappadocia = {
  G: 46, mode: 'balloon', outdoor: true, noSign: true, events: ['balloon', 'birds', 'storks', 'shooting', 'balloon', 'plane'],
  far(px, ci, r, c) {   // flat-topped mesas far away
    const tone = tod(c, { day: '#D8BCB0', dawn: '#9A7088', dusk: '#86607A', night: '#2A2238' });
    ridge(px, ci, 181, [[30, 14], [10, 3]], 62, 72, tone, 4);
  },
  mid(px, ci, r, c, props) {
    const tuff = tod(c, { day: '#EAD0B2', dawn: '#B8908E', dusk: '#A07882', night: '#3E3448' }), shade = tod(c, { day: '#CCA88A', dawn: '#98707A', dusk: '#80606E', night: '#2C2638' }), cap = tod(c, { day: '#7A6258', dawn: '#4A3A44', dusk: '#4A3A44', night: '#1E1824' });
    px.rect(0, 70, CW, 10, tod(c, { day: '#D8B894', dawn: '#9A7884', dusk: '#86687A', night: '#2E2838' }));
    let x = Math.floor(r() * 6);
    while (x < CW - 4) { const w = 6 + Math.floor(r() * 6), h = 14 + Math.floor(r() * 20); chimney(px, x + w / 2, 72, w, h, tuff, shade, cap, c.phase !== 'day', r); x += w + 2 + Math.floor(r() * 7); }
    for (let k = 0; k < 2; k++) if (r() < 0.55) props.push({ type: 'hab', x: Math.floor(r() * 56), y: 6 + Math.floor(r() * 34), pal: Math.floor(r() * 5), ph: r() * 6 });
  },
  near(px, ci, r, c) {   // bigger chimneys close by
    if (r() < 0.55) {
      const tuff = tod(c, { day: '#D8B898', dawn: '#9A7478', dusk: '#86626E', night: '#2E2838' }), shade = tod(c, { day: '#B89272', dawn: '#7E5A66', dusk: '#6A4E5E', night: '#221E2C' }), cap = tod(c, { day: '#5A4640', night: '#141018', dusk: '#3A2A34' });
      chimney(px, 12 + Math.floor(r() * 40), 84, 12 + Math.floor(r() * 6), 22 + Math.floor(r() * 14), tuff, shade, cap, c.phase !== 'day', r);
    }
  },
  ground(px, ci, r, c) {   // the valley floor, with rows of vines
    const soil = tod(c, { day: '#C8A47E', dawn: '#8A6A72', dusk: '#7A5E6A', night: '#2A2430' }), vine = tod(c, { day: '#6A8A3A', night: '#1A2420', dusk: '#3A4A34' });
    px.rect(0, 76, CW, 4, soil);
    for (let x = 1; x < CW; x += 3) { px.set(x, 77, vine); px.set(x + 1, 79, vine); }
  },
  props: {
    hab(px, sx, p, J, c, e, t) { if (p.fire > 0) { p.fire = p.fire - F20 > 1e-6 ? p.fire - F20 : 0; p.rise = (p.rise || 0) + 0.15 * F20; } const y = Math.round(p.y + Math.sin(t * 0.5 + p.ph) * 2 - (p.rise || 0)); dalgaNudge(px, 0, p.y + Math.sin(t * 0.5 + p.ph) * 2 - (p.rise || 0) - y); if (p.fire > 0) { px.set(sx + 4, y + 8, '#FFF1B0'); px.set(sx + 4, y + 7, '#F2A23E'); } const pal = ENVELOPES[p.pal]; px.sprite(BALLOON, sx, y, { A: pal[0], B: pal[1], l: '#5A4A3A', k: '#8A5A2A' }); if (Math.floor(t * 2 + p.ph) % 4 === 0) px.set(sx + 4, y + 8, '#FFD27A'); dalgaNudge(px); },
  },
};
RIDES.balloon = (px, J, { mx, G, e, t, hopY, blitHero }) => {   // in the basket under a big striped balloon; the burner roars on the beat
  const st = J.story, lift = st?.lift ?? 0, fire = (st?.fire ?? 0) > 0 || J.flare > 0 || (e.beatAge < 2 && e.bass > 0.55);
  const bt = Math.round(G + Math.sin(t * 0.8) * 2.5 - lift * 22 + hopY * 0.3), cx = mx + 5;
  envelope(px, cx, bt - 27, 12, 13, ENVELOPES[0]);
  px.line(cx - 4, bt - 13, mx - 1, bt, '#5A4A3A'); px.line(cx + 4, bt - 13, mx + 11, bt, '#5A4A3A');
  px.rect(cx - 1, bt - 12, 3, 2, '#3A3A40');
  if (fire) { px.rect(cx - 1, bt - 15, 3, 3, '#FFD27A'); px.set(cx, bt - 16, '#F2A23E'); px.set(cx, bt - 13, '#FFFFFF'); }
  const top = bt - 8;
  blitHero(mx, top, { pose: 'stand' });
  px.rect(mx - 2, bt, 15, 6, '#A8743A'); px.rect(mx - 3, bt, 17, 1, '#6A4020');
  for (let i = 0; i < 15; i += 2) for (let j = 2; j < 6; j += 2) px.set(mx - 2 + i + (j % 4 ? 1 : 0), bt + j, '#8A5A2A');
  return { top };
};

// ---------------------------------------------------------------- above the clouds, on a paper plane

const CLOUD = { day: ['#FFFFFF', '#E6ECF6', '#C4CEE2'], dawn: ['#FFE8E0', '#F2B8B8', '#B88AA8'], dusk: ['#FFD8C0', '#E8A0A8', '#9A7098'], night: ['#6A6A90', '#4A4A72', '#30304E'] };
function puff(px, x, y, w, pal) {
  const n = Math.max(2, Math.round(w / 6));
  for (let k = 0; k < n; k++) { const cx = x + 3 + k * (w - 6) / Math.max(1, n - 1), rr = 3 + Math.sin(k * 2.3) * 1.5 + (k === Math.floor(n / 2) ? 2 : 0); px.disc(cx, y + 4 - rr * 0.4, rr, pal[1]); }
  for (let k = 0; k < n; k++) { const cx = x + 2 + k * (w - 6) / Math.max(1, n - 1); px.disc(cx, y + 1, 2, pal[0], 0.7); }
  px.rect(x + 1, y + 5, w - 2, 2, pal[2]);
}
LANDS.clouds = {
  G: 44, mode: 'glider', hat: 'aviator', noSign: true, events: ['birds', 'storks', 'plane', 'shooting', 'comet', 'balloon'],
  far(px, ci, r, c) {   // a mountain top poking out of the cloud sea now and then
    if (r() < 0.45) {
      const x = 10 + Math.floor(r() * 40), h = 10 + Math.floor(r() * 14), rock = tod(c, { day: '#8A94B4', dawn: '#7A6088', dusk: '#6A5078', night: '#2A2A48' }), snow = c.night ? '#8A90B0' : '#F4F6FA';
      for (let j = 0; j < h; j++) { const half = Math.round(j * 0.9); px.rect(x - half, 64 - h + j, half * 2 + 1, 1, j < 4 ? snow : rock); }
    }
  },
  afterFar(px, J, c, e, t) {   // the cloud sea
    const p = CLOUD[c.phase];
    for (let x = 0; x < px.w; x++) {
      const wx = x + J.cam * 0.35, top = Math.round(60 + Math.sin(wx * 0.11) * 2 + Math.sin(wx * 0.037 + 1) * 3 - Math.abs(Math.sin(wx * 0.23)) * 2);
      for (let y = top; y < H; y++) { const d = y - top; px.set(x, y, d < 1 ? p[0] : d < 4 ? (bayer(x, y) < 0.5 ? p[0] : p[1]) : y > 72 && bayer(x, y) < 0.5 ? p[2] : p[1]); }
    }
  },
  mid(px, ci, r, c, props) {
    if (mod(ci, 4) === 1) props.push({ type: 'isle', x: 8 + Math.floor(r() * 20), y: 18 + Math.floor(r() * 14), w: 18 + Math.floor(r() * 12), tree: r() < 0.6, ph: r() * 6 });
    else if (r() < 0.6) props.push({ type: 'puff', x: Math.floor(r() * 44), y: 8 + Math.floor(r() * 40), w: 14 + Math.floor(r() * 12) });
  },
  near(px, ci, r, c, props) { if (r() < 0.55) props.push({ type: 'puff', x: Math.floor(r() * 44), y: 4 + Math.floor(r() * 52), w: 18 + Math.floor(r() * 16) }); },
  front(px, ci, r, c, props) { if (r() < 0.35) props.push({ type: 'wisp', x: Math.floor(r() * 30), y: 12 + Math.floor(r() * 60), w: 20 + Math.floor(r() * 24) }); },
  props: {
    isle(px, sx, p, J, c, e, t) {   // a floating island: grass on top, a rocky underside, a tree and a little waterfall
      const y = Math.round(p.y + Math.sin(t * 0.7 + p.ph) * 2), w = p.w, grass = tod(c, { day: '#6AAA4A', dawn: '#5A6A4A', dusk: '#4A5A44', night: '#1E3026' }), rock = tod(c, { day: '#8A7A6A', dawn: '#5A4A5A', dusk: '#4A3E50', night: '#24202E' });
      dalgaNudge(px, 0, p.y + Math.sin(t * 0.7 + p.ph) * 2 - y); for (let j = 0; j < 9; j++) { const half = Math.round((w / 2) * (1 - j / 9)); px.rect(sx + w / 2 - half, y + 2 + j, half * 2, 1, rock); }
      px.rect(sx, y, w, 2, grass); px.rect(sx + 1, y - 1, w - 2, 1, grass);
      if (p.tree) { px.rect(sx + w * 0.3, y - 5, 1, 5, '#5A3A22'); px.disc(sx + w * 0.3 + 0.5, y - 6, 3, tod(c, { day: '#3A8A3A', night: '#14261A', dusk: '#2A4A30' })); }
      else { px.rect(sx + w * 0.5, y - 4, 5, 3, c.night ? '#6A6A88' : '#F4ECDC'); px.rect(sx + w * 0.5 - 1, y - 5, 7, 1, '#B5302A'); px.set(sx + w * 0.5 + 2, y - 3, c.night ? '#F2C25E' : '#3A4A5A'); }
      for (let k = y + 2; k < 62; k++) if (noise(sx >> 0, k - Math.floor(t * 18), 7) < 0.6) px.set(sx + w - 3, k, c.night ? '#8AA0C8' : '#CFE8FF'); dalgaNudge(px);
    },
    puff(px, sx, p, J, c) {   // tapped, it bursts into wisps and is gone
      if (p.poof > 0) { p.poof += F20; if (p.poof < 24) px.dither(sx, p.y - 2, p.w, 8, CLOUD[c.phase][0], 0.6 - p.poof / 40); return; }
      puff(px, sx, p.y, p.w, CLOUD[c.phase]);
    },
    wisp(px, sx, p, J, c) { const pal = CLOUD[c.phase]; px.dither(sx, p.y, p.w, 1, pal[0], 0.6); px.dither(sx + 5, p.y + 1, p.w - 10, 1, pal[1], 0.5); },
  },
};
RIDES.glider = (px, J, { mx, G, t, hopY, blitHero }) => {   // a big folded paper plane, the radio riding on top
  const y = Math.round(G + Math.sin(t * 1.1) * 3 + hopY * 0.4);
  const paper = J.ctx.night ? '#C8C8D8' : '#F6F2EA', fold = J.ctx.night ? '#9A9AB0' : '#D4CCC0', edge = J.ctx.night ? '#6A6A80' : '#9A9284';
  const top = y - 10;
  blitHero(mx, top, { pose: 'sit' });
  for (let x = mx - 8; x <= mx + 20; x++) {
    const a = (x - (mx - 8)) / 28, t0 = Math.round(y - 2 + a * 2), b0 = Math.round(y + 4 - Math.max(0, x - (mx - 6)) / 26 * 4), crease = Math.round(y + 1 - a);
    for (let yy = t0; yy <= b0; yy++) px.set(x, yy, yy === crease ? edge : yy > crease ? fold : paper);
    px.set(x, b0, edge);
  }
  return { top };
};

// ---------------------------------------------------------------- the Arctic, by dog sled (Greenland, the far north of Canada, Norway, Russia...)

const BEAR = [['.........WWE.', '..WWWWWWWWWWK', '.WWWWWWWWWWW.', '.WWWWWWWWWW..', '.SWWWWWWWWS..', '.WW.WW..WW.W.', '.WW.WW..WW.W.'], ['.........WWE.', '..WWWWWWWWWWK', '.WWWWWWWWWWW.', '.WWWWWWWWWW..', '.SWWWWWWWWS..', '..WW.W..W.WW.', '..WW.W..W.WW.']];
const COATS = ['#7A7A86', '#8A5A3A', '#4A4A56', '#A8A8B4'];
function husky(px, x, y, fr, night, coat) {   // 9×7, running to the right
  const g = night ? '#4A4A58' : coat, w = night ? '#B8B8C8' : '#F4F4F4';
  px.rect(x, y - 5, 7, 2, g); px.rect(x + 1, y - 3, 5, 1, w); px.rect(x + 6, y - 7, 3, 3, g); px.set(x + 9, y - 5, w); px.set(x + 8, y - 5, w);
  px.set(x + 6, y - 8, g); px.set(x + 8, y - 8, g); px.set(x + 8, y - 6, '#1A1A1A'); px.set(x - 1, y - 6, w); px.set(x - 1, y - 7, w); px.set(x, y - 7, g);
  const legs = fr % 2 ? [[x, y - 2], [x - 1, y - 1], [x + 6, y - 2], [x + 7, y - 1]] : [[x + 1, y - 2], [x + 1, y - 1], [x + 5, y - 2], [x + 5, y - 1]];
  for (const [lx, ly] of legs) px.set(lx, ly, g);
}
LANDS.arctic = {
  G: 72, mode: 'dogsled', outdoor: true, events: ['aurora', 'shooting', 'birds', 'aurora', 'plane'],
  far(px, ci, r, c) {   // icebergs out at sea
    const ice = tod(c, { day: '#F4F8FF', dawn: '#E8C8D8', dusk: '#D8B0C8', night: '#8A90B8' }), shade = tod(c, { day: '#A8D4F0', dawn: '#A890B8', dusk: '#9A80A8', night: '#4A5888' });
    for (let k = 0; k < 2; k++) if (r() < 0.6) {
      const x = Math.floor(r() * 44), w = 10 + Math.floor(r() * 16), h = 5 + Math.floor(r() * 10);
      for (let i = 0; i < w; i++) { const hh = Math.round(h * (1 - Math.abs(i - w * 0.4) / w * 1.3) / 2) * 2; if (hh > 0) px.rect(x + i, 54 - hh, 1, hh, i > w * 0.55 ? shade : ice); }
    }
  },
  afterFar(px, J, c, e, t) { drawWater(px, J, c, e, t, 54); },
  mid(px, ci, r, c, props) {   // the ice shelf, with pressure ridges, an igloo, a polar bear on its way somewhere
    const ice = tod(c, { day: '#EEF4FC', dawn: '#D8C0D0', dusk: '#C8A8C0', night: '#6A7098' }), edge = tod(c, { day: '#9ACCEC', dawn: '#9A88B0', dusk: '#8A7AA0', night: '#3A4878' }), crack = tod(c, { day: '#C4DCF0', night: '#4E5884', dusk: '#A890B0' });
    for (let x = 0; x < CW; x++) { const top = 58 + Math.round(noise((ci * CW + x) >> 3, 1, 191) * 2); px.rect(x, top, 1, 72 - top, ice); px.set(x, top, edge); if (noise(ci * CW + x, 2, 191) < 0.06) px.line(x, top + 2, x + 3, top + 6, crack); }
    for (let k = 0; k < 2; k++) if (r() < 0.6) { const x = Math.floor(r() * 56), h = 3 + Math.floor(r() * 4); for (let j = 0; j < h; j++) px.rect(x + j, 58 - h + j + 1, Math.max(1, (h - j) * 2), 1, j === 0 ? edge : ice); }
    if (mod(ci, 5) === 2) {   // an igloo of snow blocks, glowing after dark
      const x = 30, y = 66;
      for (let j = -7; j <= 0; j++) { const half = Math.round(Math.sqrt(1 - (j / 7.5) ** 2) * 9); px.rect(x - half, y + j, half * 2 + 1, 1, ice); if (j % 2 === 0) for (let i = -half + (j % 4 ? 2 : 0); i < half; i += 4) px.set(x + i, y + j, crack); }
      px.rect(x + 5, y - 3, 6, 4, ice); px.rect(x + 8, y - 2, 3, 3, c.phase === 'day' ? '#3A4A6A' : '#F2C25E');
      if (c.phase !== 'day') props.push({ type: 'glow', x: x + 9, y: y - 1 });
    } else if (r() < 0.4 && ['CA', 'GL', 'RU', 'NO', 'SJ'].includes(c.flag)) props.push({ type: 'bear', x: 8 + Math.floor(r() * 40), ph: r() * 6 });
    else if (r() < 0.45 && ['NO', 'SE', 'FI', 'RU', 'IS'].includes(c.flag)) props.push({ type: 'reindeer', x: 8 + Math.floor(r() * 40), ph: r() * 6 });
    else if (r() < 0.4 && ['CA', 'GL'].includes(c.flag)) {   // an inukshuk: a stone figure, someone was here
      const x = 10 + Math.floor(r() * 40), st = c.night ? '#3A3A4A' : '#6A6A72';
      px.rect(x, 64, 2, 4, st); px.rect(x + 4, 64, 2, 4, st); px.rect(x - 1, 61, 8, 3, st); px.rect(x + 1, 57, 4, 4, st); px.rect(x - 3, 59, 12, 2, st);
    }
  },
  near(px, ci, r, c) { if (r() < 0.5) { const x = Math.floor(r() * 56), s = tod(c, { day: '#F8FBFF', night: '#8A92BC', dusk: '#D8BCD0' }); px.disc(x + 6, 72, 6, s); px.disc(x + 12, 73, 4, s); } },
  ground(px, ci, r, c) {
    const snow = tod(c, { day: '#F4F8FF', dawn: '#E8D8E4', dusk: '#D8C4D8', night: '#8A92BC' }), blue = tod(c, { day: '#D8E4F4', dawn: '#C8B4CC', dusk: '#B8A0C0', night: '#6A7098' });
    for (let y = 72; y < 80; y++) for (let x = 0; x < CW; x++) px.set(x, y, bayer(x, y) < (y - 72) * 0.05 ? blue : snow);
    for (const y of [75, 78]) for (let x = 0; x < CW; x += 2) px.set(x, y, blue);
  },
  overlay(px, J, c, e, t) {   // snow blowing across the ice
    for (let i = 0; i < px.w / 10; i++) { const y = 20 + noise(i, 1, 192) * 58, x = ((noise(i, 2, 192) * px.w * 3 - t * (40 + noise(i, 3, 192) * 30) - J.cam * 0.4) % px.w + px.w) % px.w; px.set(x, y, '#FFFFFF'); px.set(x + 1, y, '#E0ECFA'); if (i % 3 === 0) px.set(x + 2, y, '#E0ECFA'); }
    J.snowfall(px, e, t, 0.25);
  },
  props: {
    bear(px, sx, p, J, c, e, t) { const fr = Math.floor(t * 2 + p.ph) % 2; dalgaNudge(px, (t * 2 + p.ph * 10) % 30 - Math.round((t * 2 + p.ph * 10) % 30)); px.sprite(BEAR[fr], sx + Math.round((t * 2 + p.ph * 10) % 30) - 15, 59, { W: c.night ? '#C8C4C0' : '#F4F0E0', S: c.night ? '#9A96A0' : '#D8D0BC', K: '#1A1A1A', E: '#1A1A1A' }); dalgaNudge(px); },
    glow(px, sx, p) { px.dither(sx - 8, p.y - 6, 16, 10, '#8A6A3A', 0.16); },
    reindeer(px, sx, p, J, c, e, t) { if (p.run > 0) p.run += 1.4 * F20; for (let k = 0; k < 2; k++) px.sprite(DEER[Math.floor(t * (p.run ? 8 : 2) + p.ph + k) % 2], sx + k * 12 + (p.run || 0), 60 + k, { A: c.night ? '#4A4038' : '#8A6A4A', H: c.night ? '#6A6068' : '#9A8A7A', E: '#1A1A1A', T: '#F4F4F4' }); },
  },
};
RIDES.dogsled = (px, J, { mx, G, f, hopY, blitHero }) => {   // a wooden sled and a team of four huskies in pairs
  const run = J.speed > 1.5, fr = run ? Math.floor(J.cam / 3) : 0, night = J.ctx.night;
  const top = G - 13 + Math.round(hopY * 0.6);
  blitHero(mx, top, { pose: 'sit' });
  const wood = '#8A5A2A', dark = '#5A3A1E';
  px.rect(mx - 3, G - 5, 16, 1, wood); px.rect(mx - 3, G - 4, 1, 3, wood); px.rect(mx + 12, G - 4, 1, 3, wood); px.rect(mx + 4, G - 4, 1, 3, wood);
  px.rect(mx - 5, G - 1, 22, 1, dark); px.set(mx + 17, G - 2, dark); px.set(mx + 18, G - 3, dark);
  px.rect(mx - 5, G - 11, 1, 10, dark); px.rect(mx - 6, G - 11, 3, 1, dark);
  px.line(mx + 18, G - 3, mx + 55, G - 4, '#3A3A40');
  for (let k = 3; k >= 0; k--) husky(px, mx + 20 + k * 11, G - (k % 2), fr + k, night, COATS[k]);
  if (run && TICK20 && f % 2 === 0) J.parts.push({ x: mx - 6, y: G - 1, vx: -0.6 - Math.random() * 0.4, vy: -0.3 - Math.random() * 0.3, g: 0.03, life: 0, max: 16, c: '#FFFFFF' });
  return { top };
};

// ---------------------------------------------------------------- a concert hall: the radio conducts the orchestra (classical music)

const BLACK = { shirt: '#1A1A22', vest: '#1A1A22', pants: '#1A1A22', sit: true, flip: true };
LANDS.concert = {
  G: 64, mode: 'conduct', still: true, indoor: true, events: [],
  drop(J) { J.burst(J.W / 2, 8, 'sparkle', 16); },
  afterGround(px, J, c, e, t) {
    const W = px.w, mx = J.mx;
    for (let y = 0; y < 52; y++) for (let x = 0; x < W; x++) px.set(x, y, x % 12 === 0 ? '#4A1418' : y < 3 ? '#2A0A0E' : '#5E1A22');
    const ox = Math.round(W * 0.42), ow = Math.round(W * 0.42);   // organ pipes, lit up by the music
    for (let i = 0; i < ow; i += 3) { const h = 10 + Math.round(Math.abs(Math.sin(i * 0.21 + 0.5)) * 14), lit = e.bins[Math.min(15, Math.floor(i / ow * 16))] > 0.6; px.rect(ox + i, 30 - h, 2, h, lit ? '#D8B050' : '#A8803A'); px.set(ox + i, 30 - h, '#F2D27A'); }
    for (const bx of [0, W - 16]) {   // boxes up the sides, people watching
      px.rect(bx, 14, 16, 10, '#2A0A0E'); px.rect(bx, 24, 16, 2, '#C9A04A');
      for (let i = 2; i < 15; i += 4) { const lk = personLook(bx + i); px.rect(bx + i, 20, 2, 2, lk.skin); px.rect(bx + i, 19, 2, 1, lk.hair); px.rect(bx + i - 1, 22, 4, 2, lk.shirt); }
    }
    const cx = Math.round(W * 0.62);   // the chandelier
    px.line(cx, 0, cx, 5, '#8A6A3A'); px.rect(cx - 6, 6, 13, 1, '#C9A04A');
    for (let i = -6; i <= 6; i += 3) { px.set(cx + i, 5, e.beatAge < 2 ? '#FFFFFF' : '#FFE08A'); px.set(cx + i, 7, '#C9A04A'); }
    px.dither(cx - 9, 2, 19, 9, '#FFE08A', 0.12);
    px.rect(0, 52, W, 12, '#7A4A26'); for (let x = 0; x < W; x += 7) px.rect(x, 52, 1, 12, '#6A3E1E'); px.rect(0, 52, W, 1, '#9A6A3A');
    // the orchestra, facing the radio: brass and timpani at the back, cellos, then violins in front
    const right = x => mx + 18 + Math.round(x * (W - mx - 24));
    for (let k = 0; k < 4; k++) { const x = right(0.15 + k * 0.17); drawPerson(px, x, 33, BLACK); px.rect(x - 4, 36, 4, 1, '#E8C04A'); px.set(x - 5, 35, '#E8C04A'); px.set(x - 5, 37, '#E8C04A'); if (e.onset && (k + e.beats) % 3 === 0) px.set(x - 6, 35, '#FFF1B0'); }
    for (const k of [0, 1]) { const x = right(0.86) + k * 7, hit = e.beatAge < 2 && e.bass > 0.5; px.disc(x + 2, 44, 3, '#C87A3A'); px.rect(x - 1, 41, 7, 1, '#E8DCC0'); px.line(x + 2, 36 + (hit ? 4 : 0), x + 4, 40, '#E8DCC0'); }
    for (let k = 0; k < 4; k++) { const x = right(0.1 + k * 0.2); drawPerson(px, x, 40, BLACK); px.rect(x - 3, 42, 3, 7, '#8A4A22'); px.set(x - 2, 49, '#3A2A1A'); const b = (e.beats + k) % 2 ? 2 : -2; px.line(x - 6, 45 + (b > 0 ? 0 : 1), x + 1, 45 + (b > 0 ? 1 : 0), '#E8DCC0'); }
    for (let k = 0; k < 6; k++) { const x = right(0.02 + k * 0.17); drawPerson(px, x, 47, BLACK); px.rect(x - 2, 49, 3, 1, '#9A4A1A'); const b = ((e.beats + k) % 2 ? 1 : -1) * (e.beatAge < 5 ? 1 : 0.5); px.line(x - 1, 48, x + 3 + Math.round(b * 2), 52 - Math.round(b), '#E8DCC0'); }
    const hx = Math.round(W * 0.06);   // a harp on the left, a grand piano behind it
    px.line(hx, 38, hx + 6, 52, '#D8B050'); px.line(hx, 38, hx + 8, 36, '#D8B050'); px.rect(hx + 7, 36, 1, 16, '#D8B050');
    for (let s = 1; s < 7; s++) px.line(hx + s, 38 + s * 2, hx + s, 37, '#F4E8C8');
    const pxx = Math.round(W * 0.1);
    if (pxx + 20 < mx - 2) { px.rect(pxx + 2, 44, 16, 4, '#141418'); px.line(pxx + 4, 44, pxx + 14, 37, '#141418'); px.rect(pxx + 2, 48, 1, 4, '#141418'); px.rect(pxx + 16, 48, 1, 4, '#141418'); for (let i = 0; i < 8; i++) px.set(pxx + 3 + i, 47, (i + (e.onset ? 1 : 0)) % 2 ? '#F4F4F4' : '#2A2A2A'); }
    for (let j = 0; j < 7; j++) { const half = Math.round(Math.sqrt(1 - ((j - 3) / 3.6) ** 2) * 14); px.rect(mx + 5 - half, 56 + j, half * 2, 1, j % 2 ? '#A8744A' : '#B07C50'); }   // a pool of light round the podium
    px.rect(0, 63, W, 1, '#4A2A14');
  },
  overlay(px, J, c, e, t) {   // the audience, in rows; on their feet for a bravo
    const W = px.w, up = J.story?.key === 'bravo' || J.applause > 0;
    px.rect(0, 64, W, 16, '#1E060A');
    for (let row = 0; row < 3; row++) for (let x = (row % 2) * 3 + 1; x < W; x += 6) {
      const n = noise(x, row, 201), y = 67 + row * 4 - (up ? 3 : 0) - (e.beatAge < 2 && n < 0.3 ? 1 : 0);
      const head = ['#4A2A2A', '#3A2224', '#5A3A30', '#2E1C1E'][Math.floor(n * 4)], body = row === 2 ? '#2A0E14' : '#3A141C';
      px.rect(x, y, 3, 3, head); px.rect(x - 1, y + 3, 5, 6, body);
      if (up && Math.floor(t * 6 + n * 9) % 2) { px.set(x - 1, y - 1, head); px.set(x + 3, y - 1, head); }
    }
  },
};
RIDES.conduct = (px, J, { mx, G, e, t, hopY, blitHero }) => {   // on the podium, a white baton keeping time
  px.rect(mx - 3, G - 3, 17, 3, '#3A2418'); px.rect(mx - 3, G - 3, 17, 1, '#5A3A28');
  const top = G - 14 + Math.round(hopY * 0.4);
  blitHero(mx, top, { pose: 'stand' });
  const shape = [[0, 4], [-3, 1], [4, 1], [1, -4]], k = e.beats % 4, a = shape[k], b = shape[(k + 3) % 4], f = Math.min(1, e.beatAge / 4);
  const bx = Math.round(b[0] + (a[0] - b[0]) * f), by = Math.round(b[1] + (a[1] - b[1]) * f);
  px.line(mx + 11, top + 5, mx + 15 + bx, top + 1 + by, '#F4F4F4');
  return { top };
};

// ---------------------------------------------------------------- a dance club: the radio is the DJ (electronic and dance music)

LANDS.club = {
  G: 64, mode: 'dj', still: true, indoor: true, phones: true, events: ['confetti'],
  drop(J) { J.burst(J.W * 0.25, 4, 'confetti', 30); J.burst(J.W * 0.75, 4, 'confetti', 30); J.flash = 2; },
  afterGround(px, J, c, e, t) {
    const W = px.w;
    px.rect(0, 0, W, H, '#0A0812');
    for (let ty = 64; ty < H; ty += 4) for (let tx = 0; tx < W; tx += 6) {   // a dance floor of tiles that light up on the beat
      const n = noise(tx, ty, 215 + e.beats), lit = n < 0.18 + e.level * 0.25;
      px.rect(tx, ty, 5, 3, lit ? NEON[Math.floor(n * 97) % NEON.length] : '#16121E');
    }
    const lx = Math.round(W * 0.1), lw = Math.round(W * 0.8), ly = 6, lh = 36, cols = Math.floor(lw / 3), rows = Math.floor(lh / 3);
    for (let i = 0; i < cols; i++) {   // the LED wall: the music as columns of light
      const v = e.bins[Math.min(15, Math.floor(i / cols * 16))], hgt = Math.round(v * rows), hue = (i + e.beats * 2) % NEON.length;
      for (let j = 0; j < rows; j++) px.rect(lx + i * 3, ly + lh - 3 - j * 3, 2, 2, j < hgt ? NEON[(hue + (j > rows * 0.7 ? 2 : 0)) % NEON.length] : '#16121E');
    }
    const bx = Math.round(W * 0.5), by = 4, spin = t * 1.5;   // the mirror ball and its dots of light
    px.line(bx, 0, bx, 1, '#5A5A68'); px.disc(bx, by, 3.2, '#B8B8C8');
    for (let k = 0; k < 6; k++) px.set(bx - 2 + (k * 2) % 5, by - 2 + Math.floor(k / 2) * 2, (k + Math.floor(t * 6)) % 3 ? '#FFFFFF' : '#6A6A7A');
    for (let k = 0; k < W / 6; k++) { const x = ((noise(k, 1, 211) * W + spin * 30 * (k % 2 ? 1 : -1)) % W + W) % W, y = 8 + noise(k, 2, 211) * 52; px.set(x, y, k % 5 ? '#E8E8FF' : NEON[k % NEON.length]); }
  },
  overlay(px, J, c, e, t) {
    const W = px.w, boom = (J.story?.boom ?? 0) > 0 || J.boom > 0;
    for (let k = 0; k < 4; k++) {   // lasers from the ceiling, sweeping over the crowd
      const x0 = W * (0.12 + k * 0.25), a = Math.sin(t * (0.7 + k * 0.2) + k) * 0.8, color = boom || e.beatAge < 2 ? '#FFFFFF' : k % 2 ? '#3AFF8A' : '#FF3AC8';
      for (let s = 0; s < 70; s++) { const x = Math.round(x0 + Math.sin(a) * s), y = Math.round(s * Math.cos(a)); if (y > 79) break; if (bayer(x, y) < 0.35 + e.level * 0.4) px.set(x, y, color); }
    }
    for (let n = 0; n < W / 4; n++) {   // the crowd: jumping on the beat, hands up for the drop
      const x = n * 4 + Math.round(noise(n, 1, 212) * 2), jump = (e.beatAge < 3 && noise(n, e.beats, 213) < 0.6 ? 2 : 0) + (boom ? 3 : 0);
      const y = 68 + Math.floor(noise(n, 2, 212) * 3) - jump, tone = noise(n, 3, 212) < 0.5 ? '#0C0910' : '#151018';
      px.disc(x + 1, y, 1.5, tone); px.rect(x - 1, y + 2, 5, H - y, tone);
      if (boom || e.level > 0.6 && noise(n, Math.floor(t * 2), 214) < 0.35) { px.line(x - 1, y + 1, x - 2, y - 4, tone); px.line(x + 3, y + 1, x + 4, y - 4, tone); }
      else if (noise(n, 77, 212) < 0.12) { px.line(x + 3, y + 1, x + 4, y - 3, tone); px.set(x + 4, y - 4, NEON[n % NEON.length]); }
    }
  },
};
RIDES.dj = (px, J, { mx, G, e, t, hopY, blitHero }) => {   // behind the decks: two turntables, a mixer, a strip of lights
  const top = G - 16 + Math.round(hopY * 0.4) + (e.beatAge < 2 ? 1 : 0);
  blitHero(mx, top, { pose: 'stand', cheer: J.cheer > 0 || (J.story?.boom ?? 0) > 0 || J.boom > 0 });
  const bx = mx - 10, bw = 32, by = G - 8;
  px.rect(bx, by, bw, 8, '#16141E'); px.rect(bx, by, bw, 1, '#3A3648');
  for (let i = 1; i < bw - 1; i += 2) px.set(bx + i, by + 4, NEON[(Math.floor(i / 2) + e.beats) % NEON.length]);
  for (const [cx, dir] of [[bx + 4, 1], [bx + 26, -1]]) { px.rect(cx - 3, by - 1, 7, 1, '#2A2A32'); px.set(cx - 3 + mod(Math.floor(t * 8 * dir), 7), by - 1, '#F2B23E'); }
  px.rect(bx + 12, by - 2, 8, 2, '#24222E');
  for (let i = 0; i < 4; i++) px.set(bx + 13 + i * 2, by - 2, e.bins[i * 4] > 0.5 ? '#3AFF8A' : '#2A4A3A');
  return { top };
};

// ---------------------------------------------------------------- an island village of white houses and blue domes, on a donkey (Greece, Cyprus, the Aegean...)

const DONKEY_BODY = ['...........E.E.', '...........E.E.', '..........DDDD.', '..........DDKDD', '..........DDDLL', '.........MDD...', '.DDDDDDDDDDD...', 'TDDDDDDDDDDD...', 'TDDDDDDDDDD....', '.LLLLLLLLLL....'];
const DONKEY = [
  [...DONKEY_BODY, '.D..D....D..D..', '.D..D....D..D..', '.K..K....K..K..'],
  [...DONKEY_BODY, '..D.D...D.D....', '..D..D..D..D...', '..K..K..K...K..'],
];
LANDS.island = {
  G: 72, mode: 'donkey', outdoor: true, people: true, events: ['birds', 'plane', 'shooting', 'balloon', 'cat'],
  far(px, ci, r, c) { if (r() < 0.5) { const x = Math.floor(r() * 40), w = 14 + Math.floor(r() * 16); for (let i = 0; i < w; i++) { const h = Math.round(Math.sin(i / w * Math.PI) * 5); px.rect(x + i, 42 - h, 1, h, tod(c, { day: '#8A9AB8', dawn: '#6A5478', dusk: '#584668', night: '#1A1C30' })); } } },
  afterFar(px, J, c, e, t) { drawWater(px, J, c, e, t, 42); },
  mid(px, ci, r, c, props) {
    const white = tod(c, { day: '#F8F6F0', dawn: '#E0C8CC', dusk: '#D0B0BC', night: '#5E5E80' }), side = tod(c, { day: '#D4DAE6', dawn: '#B09AAE', dusk: '#9A8098', night: '#44446A' }), blue = tod(c, { day: '#2A5AB8', dawn: '#3A4A90', dusk: '#34407E', night: '#1E2A5A' }), rock = tod(c, { day: '#B8A088', dawn: '#7A6470', dusk: '#6A5462', night: '#2A2638' });
    const topAt = x => Math.round(64 - terrain(ci * CW + x, 191, [[44, 20], [12, 4]]));
    for (let x = 0; x < CW; x++) { const top = topAt(x); px.rect(x, top, 1, 72 - top, rock); }
    const houses = [];
    for (let k = 0; k < 10; k++) { const x = Math.floor(r() * (CW - 8)), top = topAt(x + 4); houses.push({ x, y: top + 2 + Math.floor(r() * Math.max(1, 66 - top)), w: 6 + Math.floor(r() * 5), h: 4 + Math.floor(r() * 3), door: r() < 0.6, flower: r() < 0.3 }); }
    houses.sort((a, b) => a.y - b.y);
    for (const hs of houses) {
      px.rect(hs.x, hs.y, hs.w, hs.h, white); px.rect(hs.x + hs.w - 1, hs.y, 1, hs.h, side); px.rect(hs.x, hs.y + hs.h, hs.w, 1, side);
      if (hs.door) px.rect(hs.x + 1, hs.y + hs.h - 3, 2, 3, blue);
      px.set(hs.x + hs.w - 3, hs.y + 1, c.phase === 'night' ? '#F2C25E' : blue);
      if (hs.flower) for (let i = 0; i < 4; i++) px.set(hs.x + i, hs.y + 1 + (i % 2), c.night ? '#6A2A5A' : '#D8308A');
    }
    if (mod(ci, 3) === 1) {   // a little church with a blue dome and a bell in Greece and Cyprus, a mosque in Türkiye, a bell tower elsewhere
      const x = 26, y = Math.min(64, topAt(32) + 6), greek = c.flag === 'GR' || c.flag === 'CY', tr = c.flag === 'TR';
      px.rect(x, y - 7, 12, 8, white); px.rect(x + 11, y - 7, 1, 8, side);
      if (greek || tr) for (let j = 0; j < 5; j++) { const half = Math.round(Math.sqrt(1 - (j / 5.2) ** 2) * 5); px.rect(x + 6 - half, y - 8 - j, half * 2, 1, greek ? blue : white); }
      if (tr) { px.rect(x - 3, y - 16, 2, 17, white); px.rect(x - 4, y - 11, 4, 1, side); px.set(x - 3, y - 17, side); px.set(x - 2, y - 17, side); px.set(x - 2, y - 18, side); }
      else { px.rect(x - 4, y - 11, 4, 12, white); px.rect(x - 3, y - 9, 2, 2, '#2A2A3A'); px.set(x - 2, y - 8, '#C9A04A'); if (!greek) { px.rect(x - 4, y - 12, 4, 1, '#B5533C'); px.set(x - 3, y - 13, '#B5533C'); px.set(x - 2, y - 13, '#B5533C'); } }
      px.rect(x + 4, y - 4, 3, 5, greek || tr ? blue : '#8A5A3A');
    }
    if (mod(ci, 5) === 3) props.push({ type: 'mill', x: 48, y: topAt(48) - 1 });
  },
  near(px, ci, r, c) {
    const white = tod(c, { day: '#FAF8F2', dawn: '#E4CCD0', dusk: '#D4B4C0', night: '#64648A' }), blue = tod(c, { day: '#2A5AB8', night: '#1E2A5A', dusk: '#34407E' });
    if (r() < 0.55) { const x = Math.floor(r() * 30), w = 20 + Math.floor(r() * 14); px.rect(x, 66, w, 6, white); px.rect(x, 66, w, 1, blue); for (let k = 0; k < 3; k++) { const pxx = x + 3 + k * Math.floor(w / 3); px.rect(pxx, 63, 3, 3, '#B8603A'); px.set(pxx + 1, 62, c.night ? '#6A2A3A' : '#E2302A'); px.set(pxx, 61, c.night ? '#1E3A24' : '#3A8A3A'); px.set(pxx + 2, 62, c.night ? '#6A2A3A' : '#E2302A'); } }
    else if (r() < 0.5) { const x = 10 + Math.floor(r() * 40), tr = c.night ? '#2A2420' : '#6A5A44', lf = c.night ? '#2A3430' : '#8A9A6A'; px.line(x, 72, x + 2, 60, tr); px.line(x + 2, 60, x - 1, 56, tr); px.disc(x + 1, 55, 6, lf); px.disc(x + 6, 57, 4, lf); px.dither(x - 4, 50, 14, 8, c.night ? '#3A4440' : '#A8B48A', 0.4); }
  },
  ground(px, ci, r, c) {   // grey flagstones with whitewashed joints
    const stone = tod(c, { day: '#B8B2A6', dawn: '#8E8490', dusk: '#7E7486', night: '#3A3A50' }), joint = tod(c, { day: '#FAF8F2', dawn: '#D8C4CC', dusk: '#C8B0BE', night: '#5E5E80' });
    px.rect(0, 72, CW, 8, stone);
    for (const y of [72, 75, 78]) px.rect(0, y, CW, 1, joint);
    for (let row = 0; row < 3; row++) for (let x = Math.floor(noise(ci, row, 193) * 6); x < CW; x += 5 + Math.floor(noise(ci * CW + x, row, 194) * 6)) px.rect(x, 73 + row * 3, 1, 2, joint);
  },
  props: {
    mill(px, sx, p, J, c, e, t) {   // a round windmill with a thatched cap, its sails turning
      const white = c.night ? '#6A6A88' : '#F8F6F0', thatch = c.night ? '#3A3028' : '#8A6A3A';
      px.rect(sx - 3, p.y - 12, 7, 12, white); px.rect(sx - 1, p.y - 4, 2, 4, c.night ? '#F2C25E' : '#2A5AB8');
      for (let j = 0; j < 4; j++) px.rect(sx - 3 + j, p.y - 13 - j, 7 - j * 2, 1, thatch); if (p.boost > 0) { p.boost20 = p.boost; p.boost = 0; } if (p.boost20 > 0) { p.boost20 = p.boost20 - F20 > 1e-6 ? p.boost20 - F20 : 0; p.spin = (p.spin || 0) + 0.3 * F20; }
      if (p.boost > 0) { p.boost--; p.spin = (p.spin || 0) + 0.3; }
      const a = turned(p, t, 0.45 + e.level * 0.8) + (p.spin || 0);
      for (let k = 0; k < 6; k++) { const ang = a + k * Math.PI / 3, ex = sx + 4 + Math.round(Math.cos(ang) * 9), ey = p.y - 12 + Math.round(Math.sin(ang) * 9); dalgaLine(px, sx + 4, p.y - 12, ex, ey, '#5A4A3A', sx + 4, p.y - 12, sx + 4 + Math.cos(ang) * 9, p.y - 12 + Math.sin(ang) * 9); dalgaNudge(px, sx + 4 + Math.cos(ang) * 9 - ex, p.y - 12 + Math.sin(ang) * 9 - ey); px.set(ex, ey, white); dalgaNudge(px); }
    },
  },
};
RIDES.donkey = (px, J, { mx, G, e, hopY, blitHero }) => {   // a grey donkey with long ears and woven panniers
  const moving = J.speed > 1.5, fr = moving ? Math.floor(J.cam / 4) % 2 : 0, x = mx + 1, y = G - 13 + (moving && fr ? -1 : 0), night = J.ctx.night;
  const map = { D: night ? '#4E4854' : '#7A6A5E', L: night ? '#8A8690' : '#D4C8B6', E: night ? '#4E4854' : '#7A6A5E', K: '#1A1A1A', M: '#2E2622', T: '#2E2622' };
  px.sprite(DONKEY[fr], x, y, map);
  px.rect(x + 1, y + 6, 9, 1, '#B5302A'); for (let i = 1; i < 10; i += 2) px.set(x + i, y + 7, '#F2B23E');
  px.rect(x + 2, y + 8, 4, 4, '#A8743A'); for (let j = 0; j < 4; j += 2) px.rect(x + 2, y + 8 + j, 4, 1, '#8A5A2A');
  const top = y - 3 + Math.round(hopY * 0.5) + (e.beatAge < 2 ? -1 : 0);
  blitHero(mx, top, { pose: 'sit' });
  px.sprite(DONKEY[fr].slice(0, 6), x + 2, y, map);   // its long ears and head in front
  return { top };
};

// ---------------------------------------------------------------- fields of flowers, by tractor (lavender in France, tulips in the Netherlands, sunflowers, wheat...)

const FIELD_KINDS = { IN: ['wheat', 'sunflower'], PK: ['wheat', 'sunflower'], BD: ['wheat'], NP: ['wheat'], LK: ['wheat'], FR: ['lavender', 'sunflower', 'lavender', 'wheat'], NL: ['tulip'], BE: ['tulip', 'wheat'], IT: ['sunflower', 'wheat', 'lavender'], ES: ['sunflower', 'wheat'], PT: ['sunflower', 'wheat'], UA: ['sunflower', 'wheat'], HU: ['sunflower', 'wheat'], _: ['wheat', 'sunflower', 'lavender', 'tulip'] };
const TULIPS = ['#E2302A', '#F2D23E', '#F28AB8', '#F4F4F4', '#F28A2A', '#C04AA0'];
LANDS.fields = {
  G: 72, mode: 'tractor', hat: 'straw', outdoor: true, events: ['balloon', 'storks', 'birds', 'kites', 'shooting', 'plane'],
  far(px, ci, r, c, props) {
    const hill = tod(c, { day: '#8AAA6A', dawn: '#5A5E5A', dusk: '#4A4E50', night: '#1A2422' }), tree = tod(c, { day: '#4A6A3A', night: '#0E1812', dusk: '#2A3A30' });
    ridge(px, ci, 201, [[50, 8], [16, 3]], 56, 60, hill);
    for (let k = 0; k < 3; k++) if (r() < 0.5) { const x = Math.floor(r() * CW); if (c.flag === 'IT') px.rect(x, 44, 2, 8, tree); else px.disc(x, 50, 2.5, tree); }
    if (r() < 0.3) { const x = 10 + Math.floor(r() * 40); px.rect(x, 48, 8, 4, c.night ? '#4A4458' : '#EDE0C8'); px.rect(x - 1, 47, 10, 1, c.night ? '#3A2A34' : '#B5533C'); if (c.night) px.set(x + 3, 49, '#F2C25E'); }
  },
  mid(px, ci, r, c, props) {   // rows of flowers into the distance: thin and pale far off, wide and bright up close
    const kinds = FIELD_KINDS[c.flag] || FIELD_KINDS._, kind = kinds[mod(Math.floor(ci / 3), kinds.length)], night = c.night;
    const green = tod(c, { day: '#5A8A3A', dawn: '#3E4E3A', dusk: '#3A4636', night: '#16201A' });
    px.rect(0, 52, CW, 20, green);
    let y = 53, k = 0;
    while (y < 72) {
      const h = 1 + Math.floor((y - 53) / 5);
      for (let x = 0; x < CW; x++) {
        const wx = ci * CW + x;
        let cc;
        if (kind === 'lavender') cc = night ? '#3A2A5A' : bayer(x, y) < 0.3 ? '#A88AE0' : '#7A5AB8';
        else if (kind === 'tulip') cc = night ? '#3A2A3A' : TULIPS[(k + Math.floor(ci / 3)) % TULIPS.length];
        else if (kind === 'sunflower') cc = night ? '#3A3420' : (wx + k) % 3 === 0 && h > 1 ? '#6A4A1A' : '#F2C83A';
        else cc = night ? '#3A3424' : bayer(x, y) < 0.25 ? '#F4E0A0' : noise(wx, y, 202) < 0.03 ? '#E2302A' : '#E0BE60';
        px.rect(x, y, 1, h, cc);
      }
      y += h + 1; k++;
    }
    if (kind === 'tulip' || c.flag === 'NL') { if (mod(ci, 4) === 2) props.push({ type: 'mill', x: 30, y: 50 }); }
    else if (r() < 0.4) { const x = 8 + Math.floor(r() * 46); px.rect(x, 44, 2, 10, c.night ? '#1E1612' : '#5A4030'); px.disc(x + 1, 42, 6, tod(c, { day: '#3E7A3A', night: '#10201A', dusk: '#2A4030' })); props.push({ type: 'shake', x: x - 5, y: 36, w: 12, h: 12, c: c.night ? ['#10201A', '#1A2E22'] : ['#3E7A3A', '#5A9A4A', '#E2302A'] }); }
    if (kind === 'wheat' && r() < 0.5) { const x = 6 + Math.floor(r() * 50); px.disc(x, 64, 3.5, night ? '#4A4030' : '#D8B060'); px.rect(x - 3, 64, 7, 3, night ? '#4A4030' : '#D8B060'); px.rect(x - 3, 65, 7, 1, night ? '#3A3226' : '#B89040'); }
  },
  near(px, ci, r, c) {
    const post = c.night ? '#2A2018' : '#7A5A3A';
    for (let x = 4; x < CW; x += 12) { px.rect(x, 64, 1, 8, post); }
    for (let x = 0; x < CW; x++) px.set(x, 66, c.night ? '#3A3A40' : '#8A8A90');
    const kinds = FIELD_KINDS[c.flag] || FIELD_KINDS._;
    if (kinds[mod(Math.floor(ci / 3), kinds.length)] === 'sunflower') for (let k = 0; k < 3; k++) if (r() < 0.6) {   // big sunflowers along the fence, faces to the sun
      const x = 6 + Math.floor(r() * 52), h = 12 + Math.floor(r() * 6);
      px.rect(x, 72 - h, 1, h, '#3A6A2A'); px.set(x - 1, 72 - h + 5, '#4A8A3A'); px.set(x + 1, 72 - h + 7, '#4A8A3A');
      px.disc(x + 0.5, 72 - h - 1, 2.6, c.night ? '#5A4A20' : '#F2C83A'); px.disc(x + 0.5, 72 - h - 1, 1.2, '#5A3A1A');
    }
  },
  ground(px, ci, r, c) {
    const road = tod(c, { day: '#A8865E', dawn: '#6E5A50', dusk: '#62504A', night: '#2E2824' }), rut = tod(c, { day: '#8A6A44', night: '#221C1A', dusk: '#4E4038' }), grass = tod(c, { day: '#6A9A3A', night: '#1A261C', dusk: '#3A4A34' });
    px.rect(0, 72, CW, 8, road); px.rect(0, 72, CW, 1, grass);
    for (let x = 0; x < CW; x++) { if (noise(ci * CW + x, 1, 203) < 0.5) px.set(x, 75, rut); if (noise(ci * CW + x, 2, 203) < 0.5) px.set(x, 78, rut); }
  },
  front(px, ci, r, c) {
    for (let x = 2; x < CW; x += 5) { const wx = ci * CW + x; if (noise(wx, 9, 204) < 0.45) { const g = c.night ? '#1A261C' : '#5A8A3A'; px.set(x, 79, g); px.set(x - 1, 78, g); px.set(x + 1, 78, g); px.set(x, 77, g); if (noise(wx, 10, 204) < 0.4) px.set(x, 76, c.night ? '#4A2A3A' : pick(r, ['#E2302A', '#F4F4F4', '#F2D23E', '#8A6AC8'])); } }
  },
  props: {
    mill(px, sx, p, J, c, e, t) {   // a Dutch windmill with lattice sails
      const body = c.night ? '#2A2430' : '#5A4A44', sail = c.night ? '#4A4A5A' : '#E8E0D0';
      for (let j = 0; j < 18; j++) px.rect(sx - 3 - Math.floor(j / 6), p.y - 18 + j, 7 + Math.floor(j / 6) * 2, 1, body);
      px.rect(sx - 2, p.y - 21, 5, 3, body); px.set(sx, p.y - 4, c.night ? '#F2C25E' : '#2A2A2A'); if (p.boost > 0) { p.boost20 = p.boost; p.boost = 0; } if (p.boost20 > 0) { p.boost20 = p.boost20 - F20 > 1e-6 ? p.boost20 - F20 : 0; p.spin = (p.spin || 0) + 0.3 * F20; }
      if (p.boost > 0) { p.boost--; p.spin = (p.spin || 0) + 0.3; }
      const a = turned(p, t, 0.4 + e.level * 0.75) + (p.spin || 0);
      for (let k = 0; k < 4; k++) { const ang = a + k * Math.PI / 2, ex = sx + Math.round(Math.cos(ang) * 12), ey = p.y - 19 + Math.round(Math.sin(ang) * 12); const EX = sx + Math.cos(ang) * 12, EY = p.y - 19 + Math.sin(ang) * 12; dalgaLine(px, sx, p.y - 19, ex, ey, sail, sx, p.y - 19, EX, EY); dalgaLine(px, sx + Math.round(Math.cos(ang + 0.25) * 4), p.y - 19 + Math.round(Math.sin(ang + 0.25) * 4), ex + Math.round(Math.cos(ang + 1.6) * 2), ey + Math.round(Math.sin(ang + 1.6) * 2), sail, sx + Math.cos(ang + 0.25) * 4, p.y - 19 + Math.sin(ang + 0.25) * 4, EX + Math.cos(ang + 1.6) * 2, EY + Math.sin(ang + 1.6) * 2); }
    },
  },
};
RIDES.tractor = (px, J, { mx, G, e, t, f, hopY, blitHero }) => {   // a little red tractor; the exhaust puffs on the beat
  const bounce = e.beatAge < 2 ? -1 : 0, y = G + bounce, a = J.speed > 1 ? J.cam * 0.35 : 0;
  const top = y - 18 + Math.round(hopY * 0.4);
  blitHero(mx, top, { pose: 'sit' });
  const red = '#C8302A', hi = '#E2553A', dark = '#1A1A1A', hub = '#E2B23E';
  px.rect(mx + 9, y - 11, 11, 6, red); px.rect(mx + 9, y - 11, 11, 1, hi); px.rect(mx + 19, y - 10, 1, 4, '#3A3A3A');
  px.rect(mx - 2, y - 10, 12, 2, red); px.rect(mx - 2, y - 10, 12, 1, hi);
  px.rect(mx + 15, y - 16, 1, 5, '#3A3A3A'); px.line(mx + 9, y - 12, mx + 11, y - 15, '#2A2A2A');
  px.disc(mx + 3.5, y - 5, 5, dark); px.disc(mx + 3.5, y - 5, 1.6, hub);
  for (let k = 0; k < 4; k++) px.set(mx + 3 + Math.round(Math.cos(a + k * Math.PI / 2) * 3.5), y - 5 + Math.round(Math.sin(a + k * Math.PI / 2) * 3.5), '#5A5A60');
  px.disc(mx + 17.5, y - 3, 3, dark); px.set(mx + 17, y - 3, hub);
  if ((e.beat || (J.speed < 1 && TICK20 && f % 20 === 0)) && J.parts.length < 200) J.parts.push({ x: mx + 15, y: y - 17, vx: -0.3 - J.speed * 0.02, vy: -0.4, g: -0.004, life: 0, max: 36, c: J.ctx.night ? '#5A5A6A' : '#D8D8DC', puff: true });
  return { top };
};

