// What happens when you touch the scene, so it doesn't feel the same after a while.
//
//   the radio:    a different reaction each time (a spin, a little dance, a song, a wave, a giggle, a glow, a surprised
//                 hop), or a trick that fits what it's riding: a horn, a whistle, the balloon's burner, a loop in the
//                 paper plane, the camel calling out, the conductor's flourish, a scratch on the decks...
//   empty space:  the jump stays (high notes are caught in the air), and where you tap answers back: the night sky
//                 makes a shooting star or a constellation, the day sky a little cloud or a few birds, water a splash or a
//                 fish, grass sprouts flowers, snow a snowball, sand a puff of dust, a street pigeons or confetti.
//   scenery:      shared props the places can drop in (a tree to shake, a light to switch on, an animal or a person who
//                 notices you); the places' own props react too. The first tap on something sometimes gives a note,
//                 a few per song at most.

import { H, rand, pick, bayer, noise, NOTE, BIRD, FISH, drawText } from './pixkit.js';

const PAL = ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0', '#C04AA0', '#F3E6CC'];
const hit = (J, x, y, w, h, tap) => J.hits.push({ x, y, w, h, tap, scenery: true });   // (scenery taps still make the radio jump)
const fx = (J, z, step, draw) => J.events.push({ z, land: true, step, draw });
const note = (J, x, y, c) => J.parts.push({ x, y, vx: rand(-0.3, 0.3), vy: rand(-0.6, -0.35), g: 0, life: 0, max: 34, c: c || pick(Math.random, PAL), note: true });

/** The first tap on something now and then gives a note (at most a few per song, so it can't be farmed). */
export function gift(J, x, y, p) {
  if (p) { if (p.gave) return; p.gave = true; }
  if ((J.gifts ?? 0) >= 5 || Math.random() < 0.45) return;
  J.gifts = (J.gifts ?? 0) + 1;
  J.giveNotes(1, x, y);
}

// ---------------------------------------------------------------- the radio

const REACTIONS = ['spin', 'dance', 'wave', 'surprise', 'sing', 'giggle', 'glow', 'trick', 'trick'];
const LENGTH = { spin: 16, dance: 40, wave: 36, surprise: 24, sing: 44, giggle: 18, glow: 20, trick: 24 };

/** Tap the radio: it reacts, never the same way twice in a row. */
export function heroReact(J) {
  const hb = J.heroBox;
  if (!hb) return;
  let kind = pick(Math.random, REACTIONS);
  if (kind === J.lastAct) kind = REACTIONS[(REACTIONS.indexOf(kind) + 1 + Math.floor(rand(REACTIONS.length - 2))) % REACTIONS.length];
  J.lastAct = kind;
  J.act = { kind, f0: J.f };
  const cx = hb.x + hb.w / 2, cy = hb.y;
  if (kind === 'spin') { J.hop = J.hopMax = 14; J.hopH = 13; J.say('star', 30); }
  else if (kind === 'dance') { J.cheer = 30; J.say('notes', 40); }
  else if (kind === 'wave') { J.say('heart', 40); J.burst(cx, cy - 4, 'heart', 5); }
  else if (kind === 'surprise') { J.hop = J.hopMax = 6; J.hopH = 4; J.say('!', 30); }
  else if (kind === 'sing') J.say('notes', 44);
  else if (kind === 'giggle') { J.say('heart', 30); J.burst(cx, cy - 2, 'heart', 3); }
  else if (kind === 'glow') { for (let k = 0; k < 3; k++) J.rings.push({ r: 2 + k * 5, max: 30 + k * 6 }); J.burst(cx + 3, cy - 6, 'sparkle', 12); J.say('star', 30); }
  else rideTrick(J, hb, cx, cy);
}

/** How the reaction going on changes the radio this frame: its look, a little sideways step, a mirror flip mid-spin. */
export function actPose(J, o) {
  const a = J.act;
  if (!a) return { o, dx: 0, mirror: false };
  const k = J.f - a.f0, hb = J.heroBox || { x: J.mx, y: 50, w: 11 };
  if (k > LENGTH[a.kind]) { J.act = null; return { o, dx: 0, mirror: false }; }
  let dx = 0, mirror = false;
  o = { ...o };
  if (a.kind === 'spin') { mirror = k > 3 && k < 12 && Math.floor(k / 2) % 2 === 0; if (TICK20 && k === 15) J.burst(hb.x + 5, hb.y + 10, 'sparkle', 8); }
  else if (a.kind === 'dance') { const s = Math.floor(k / 5) % 2; dx = s ? 1 : -1; o.cheer = !s; o.wave = !!s; if (TICK20 && k % 8 === 0) note(J, hb.x + 5 + dx, hb.y - 2); }
  else if (a.kind === 'wave') { o.wave = true; o.cheer = false; }
  else if (a.kind === 'surprise') { o.mouth = 'o'; o.look = k < 12 ? -1 : 1; }
  else if (a.kind === 'sing') { o.mouth = Math.floor(k / 4) % 2 ? 'o' : 'smile'; if (TICK20 && k % 6 === 0) note(J, hb.x + 8, hb.y); }
  else if (a.kind === 'giggle') { dx = k % 2 ? 1 : -1; o.blink = true; }
  else if (a.kind === 'glow') o.glow = true;
  return { o, dx, mirror };
}

function rideTrick(J, hb, cx, cy) {
  const m = J.mode, G = J.L.G;
  const puff = (x, y, n = 3) => { for (let k = 0; k < n; k++) J.parts.push({ x: x + rand(-2, 2), y: y + rand(-2, 2), vx: rand(-0.6, -0.1), vy: rand(-0.5, -0.2), g: -0.004, life: 0, max: 46, c: J.night ? '#6A6A7A' : '#ECECF2', puff: true }); };
  const bang = (x, y) => J.parts.push({ x, y, vx: 0, vy: -0.3, g: 0, life: 0, max: 24, c: '#F3E6CC', bang: true });
  if (['car', 'jeep', 'rickshaw', 'scooter', 'tractor', 'tram'].includes(m)) {   // the horn
    bang(hb.x + 20, hb.y - 2); J.burst(hb.x + 22, hb.y + 6, 'sparkle', 6);
    if (m === 'tractor') puff(hb.x + 15, hb.y - 2, 4);
  } else if (['boat', 'vapur', 'kayak', 'canoe', 'canalboat'].includes(m)) { bang(hb.x + 6, hb.y - 4); J.burst(hb.x + 4, G + 1, 'splash', 16); }   // a horn and a big splash
  else if (m === 'train') { puff(J.mx + 20, G - 24, 5); bang(J.mx + 20, G - 30); }   // the whistle
  else if (m === 'bike') { J.burst(hb.x + 14, hb.y + 8, 'sparkle', 6); note(J, hb.x + 14, hb.y + 4, '#F2D23E'); }   // the bell
  else if (m === 'balloon') { J.flare = 30; bang(hb.x + 5, hb.y - 30); }   // the burner roars
  else if (m === 'glider') { J.hop = J.hopMax = 22; J.hopH = 16; J.burst(cx, cy, 'sparkle', 10); }   // a loop
  else if (m === 'rocket') { J.speed += 40; J.burst(hb.x, hb.y + 5, 'sparkle', 14); }   // full thrust
  else if (m === 'sub') J.burst(hb.x, hb.y + 5, 'bubbles', 16);
  else if (['camel', 'llama', 'donkey', 'buffalo'].includes(m)) { J.hop = J.hopMax = 10; J.hopH = 6; bang(hb.x + 17, hb.y - 4); }   // the animal calls out
  else if (m === 'sled' || m === 'dogsled') for (let k = 0; k < 16; k++) J.parts.push({ x: hb.x + rand(-4, 14), y: G - 1, vx: rand(-1.2, 0.6), vy: rand(-1.4, -0.4), g: 0.06, life: 0, max: 20, c: '#FFFFFF' });
  else if (m === 'conduct') { J.flash = 2; for (let k = 0; k < 6; k++) note(J, rand(J.mx + 20, J.W - 6), rand(34, 50)); }   // the flourish: the whole orchestra hits it
  else if (m === 'dj') { J.boom = 16; J.burst(J.W * 0.3, 6, 'confetti', 20); }   // a scratch, and the lasers go white
  else if (m === 'studio') for (let k = 0; k < 4; k++) note(J, hb.x + 14, hb.y);
  else if (m === 'dance') J.burst(hb.x + 16, hb.y - 4, 'confetti', 14);
  else if (m === 'surf') J.crowdWave = 60;
  else if (m === 'ball') J.kick();
  else { J.act.kind = 'spin'; J.hop = J.hopMax = 14; J.hopH = 13; J.say('star', 30); }   // on foot: a cartwheel
}

// ---------------------------------------------------------------- empty space

// where the water is, in the places that have some
const WATER = { sea: [50, H], bosphorus: [50, H], fjord: [56, H], jungle: [56, H], canal: [62, H], beach: [44, 56], island: [42, 52], arctic: [54, 58] };
const GRASS = new Set(['steppe', 'halay', 'forest', 'fields', 'blossom', 'terraces', 'train', 'andes', 'tower', 'cappadocia']);
const SAND = new Set(['desert', 'savanna', 'canyon']);

/** An empty tap: something happens right there, fitting the place. */
export function tapPlace(J, x, y) {
  const land = J.land, L = J.L, G = L.G;
  if (land === 'space') return (Math.random() < 0.5 ? starburst : comet)(J, x, y);
  if (land === 'underwater') { J.burst(x, y, 'bubbles', 14); return fishJump(J, x, y, true); }
  if (land === 'studio') { for (let k = 0; k < 3; k++) note(J, x, y); return; }
  if (land === 'concert') { J.applause = 40; return; }
  if (land === 'club') { J.boom = 12; J.burst(x, y, 'confetti', 16); return; }
  if (land === 'stadium') { if (y < 58) J.crowdWave = 60; else J.kick(); return; }
  if (land === 'clouds') return y > 58 ? poof(J, x, y) : (J.night ? pick(Math.random, [shootingStar, constellation]) : pick(Math.random, [cloudPuff, birdsUp]))(J, x, y);
  const w = WATER[land];
  if (w && y >= w[0] && y < w[1]) return (Math.random() < 0.5 ? ripples : fishJump)(J, x, y);
  if (y < Math.min(G - 16, 46) && !L.indoor) {
    if (J.night) return pick(Math.random, [shootingStar, constellation, shootingStar, firework])(J, x, y);
    return pick(Math.random, [cloudPuff, birdsUp, cloudPuff, rainbowArc])(J, x, y);
  }
  if (land === 'snow' || land === 'arctic') return snowball(J, x, y);
  if (SAND.has(land)) return dust(J, x, y, '#D8B888');
  if (land === 'beach') return dust(J, x, y, '#F4E8D0', true);
  if (GRASS.has(land)) return sprouts(J, x, y);
  if (land === 'rain' || land === 'neon') return J.burst(x, y, 'splash', 12);
  return (Math.random() < 0.5 ? pigeons : confetti)(J, x, y);
}

function shootingStar(J, x, y) {
  let life = 0;
  fx(J, 'sky', () => (life += F20) < 22, px => { for (let k = 0; k < 8; k++) { const sx = x - life * 2.2 + k * 2, sy = y + life * 1.1 - k; if (bayer(Math.round(sx), Math.round(sy)) < 1 - k / 8) px.set(sx, sy, k ? '#C9C2E8' : '#FFFFFF'); } });
}
function constellation(J, x, y) {   // a few stars light up around the tap, joined by faint lines, then fade
  const stars = Array.from({ length: 5 }, (_, i) => ({ x: x + Math.cos(i * 1.3 + rand(0.5)) * rand(5, 12), y: y + Math.sin(i * 1.3 + rand(0.5)) * rand(3, 7) }));
  let life = 0;
  fx(J, 'sky', () => (life += F20) < 90, px => {
    const k = Math.min(1, life / 10, (90 - life) / 20);
    for (let i = 1; i < stars.length; i++) if (k > 0.5) px.line(stars[i - 1].x, stars[i - 1].y, stars[i].x, stars[i].y, '#3A3A6A', 2);
    for (const s of stars) { px.set(s.x, s.y, k > 0.6 ? '#FFF6D8' : '#8A86B0'); if (k > 0.9 && Math.floor(life / 6 + s.x) % 3 === 0) { px.set(s.x - 1, s.y, '#8A86B0'); px.set(s.x + 1, s.y, '#8A86B0'); } }
  });
}
function firework(J, x) { J.rocket(x); }
function cloudPuff(J, x, y) {   // a little cloud puffs into the sky and drifts away
  let life = 0, cx = x;
  fx(J, 'sky', () => { cx -= (0.08 + J.speed * 0.006) * F20; return (life += F20) < 200; }, px => {
    const k = Math.min(1, life / 12, (200 - life) / 30), c = J.night ? '#4A4868' : '#FFFFFF';
    for (const [dx, dy, r] of [[-4, 1, 2.6], [0, -1, 3.4], [4, 1, 2.6]]) px.disc(cx + dx, y + dy, r * Math.min(1, life / 8), c, k);
  });
}
function birdsUp(J, x, y) {
  const list = Array.from({ length: 3 + Math.floor(rand(3)) }, () => ({ x, y, vx: rand(0.4, 1.2) * (Math.random() < 0.5 ? -1 : 1), vy: rand(-0.9, -0.4), ph: rand(6) }));
  fx(J, 'sky', () => { for (const b of list) { b.x += b.vx * F20; b.y += b.vy * F20; } return list.some(b => b.y > -6); }, (px, t) => { for (const b of list) px.sprite(BIRD[Math.floor(t * 8 + b.ph) % 2], b.x, b.y, { X: '#2A2830' }); });
}
function rainbowArc(J, x, y) {
  let life = 0;
  fx(J, 'sky', () => (life += F20) < 70, px => { const k = Math.min(1, life / 10, (70 - life) / 15); ['#E2553A', '#F28A3E', '#F2D23E', '#5AB46A', '#4A8AE0'].forEach((c, i) => px.arc(x, y + 8, 9 - i, Math.PI * 1.05, Math.PI * 1.95, c, 1 - k * 0.8)); });
}
function ripples(J, x, y) {
  J.burst(x, y, 'splash', 10);
  let life = 0;
  fx(J, 'front', () => (life += F20) < 40, px => { for (let k = 0; k < 3; k++) { const r = life * 0.25 - k * 2.5; if (r > 0) px.arc(x, y, r, 0, Math.PI, '#E8F4FF', 0.35 + r / 14); } });
}
function fishJump(J, x, y, under) {   // a fish leaps out of the water (or darts past, under the sea)
  let p = 0;
  const c = pick(Math.random, ['#F2B23E', '#7AD8FF', '#E2553A', '#C8C8D0']), x0 = x - 6;
  fx(J, 'front', () => { const q = p; p += 0.04 * F20; if (!under && (q < 0.06 && p >= 0.06 || q < 0.97 && p >= 0.97)) J.burst(x0 + p * 14, y, 'splash', 6); return p < 1.05; },
    (px, t) => { const fxx = x0 + p * 14, fy = y - Math.sin(Math.min(1, p) * Math.PI) * (under ? 4 : 12); px.sprite(FISH[Math.floor(t * 8) % 2], fxx, fy, { X: c }); });
}
function snowball(J, x, y) {   // the radio throws a snowball where you tapped
  const hb = J.heroBox || { x: J.mx, y: 50, w: 11 }, x0 = hb.x + 8, y0 = hb.y + 2;
  let p = 0;
  fx(J, 'front', () => { p += 0.07 * F20; if (p >= 1) { for (let k = 0; k < 10; k++) J.parts.push({ x, y, vx: rand(-0.8, 0.8), vy: rand(-1.2, -0.3), g: 0.07, life: 0, max: 18, c: '#FFFFFF' }); return false; } return true; },
    px => px.disc(x0 + (x - x0) * p, y0 + (y - y0) * p - Math.sin(p * Math.PI) * 12, 1.6, '#FFFFFF'));
}
function dust(J, x, y, c, shell) {
  for (let k = 0; k < 10; k++) J.parts.push({ x: x + rand(-2, 2), y, vx: rand(-0.7, 0.7), vy: rand(-0.6, -0.1), g: 0.01, life: 0, max: 30, c, puff: k < 3 });
  if (shell) { let life = 0; const wx = x + J.cam; fx(J, 'front', () => (life += F20) < 160, px => { const sx = Math.round(wx - J.cam); px.set(sx, y, '#F28AA8'); px.set(sx + 1, y, '#F4D0D8'); px.set(sx, y - 1, '#F4D0D8'); }); }
}
function sprouts(J, x, y) {   // flowers pop up out of the ground where you tapped, and stay a while
  const G = J.L.G, gy = Math.max(G + 2, Math.min(H - 2, y)), wx = x + J.cam;
  const fl = Array.from({ length: 3 }, (_, i) => ({ dx: (i - 1) * 4 + rand(-1, 1), h: 2 + Math.floor(rand(3)), c: pick(Math.random, ['#E2302A', '#F2D23E', '#F4F4F4', '#C04AA0', '#5A8AE0']) }));
  let life = 0;
  fx(J, 'front', () => (life += F20) < 360 && wx - J.cam > -10, px => {
    const sx = Math.round(wx - J.cam), grow = Math.min(1, life / 20);
    for (const f of fl) { const h = Math.round(f.h * grow); px.rect(sx + f.dx, gy - h, 1, h, '#3A8A3A'); if (grow >= 1) { px.set(sx + f.dx, gy - h - 1, f.c); px.set(sx + f.dx - 1, gy - h, f.c); px.set(sx + f.dx + 1, gy - h, f.c); } }
  });
}
function pigeons(J, x, y) {
  const list = Array.from({ length: 5 }, () => ({ x: x + rand(-4, 4), y, vx: rand(-0.9, 0.9), vy: rand(-1, -0.5), ph: rand(6) }));
  fx(J, 'front', () => { for (const b of list) { b.x += b.vx * F20; b.y += b.vy * F20; b.vy *= mul20(0.985); } return list.some(b => b.y > -6); }, (px, t) => { for (const b of list) px.sprite(BIRD[Math.floor(t * 8 + b.ph) % 2], b.x, b.y, { X: '#7A7480' }); });
}
function confetti(J, x, y) { J.burst(x, y, J.night ? 'fw' : 'confetti', 20); }
function starburst(J, x, y) { J.speed += 20; J.burst(x, y, 'sparkle', 14); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; J.parts.push({ x, y, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2, g: 0, life: 0, max: 16, c: '#FFF6D8' }); } }
function comet(J, x, y) {
  let cx = x, cy = y;
  fx(J, 'sky', () => { cx -= 1.4 * F20; cy += 0.3 * F20; return cx > -30; }, px => { px.disc(cx, cy, 1.4, '#E8F8FF'); for (let k = 1; k < 16; k++) if (bayer(Math.round(cx + k), Math.round(cy - k * 0.2)) < 0.9 - k / 18) px.set(cx + k, cy - k * 0.2, k < 5 ? '#B8E8FF' : '#6A9AC8'); });
}
function poof(J, x, y) { for (let k = 0; k < 12; k++) J.parts.push({ x: x + rand(-3, 3), y: y + rand(-2, 2), vx: rand(-0.6, 0.6), vy: rand(-0.6, 0.1), g: 0, life: 0, max: 30, c: J.night ? '#6A6A90' : '#FFFFFF', puff: true }); }

// ---------------------------------------------------------------- scenery anyone can drop in (lands push these as props)

export const SHARED = {
  /** a tree or a bush ({ x, y, w, h, c: [colours] }): tap and it shakes, leaves or petals or snow drifting down */
  shake(px, sx, p, J) {
    if (p.shook > 0) {
      const s0 = p.shook; p.shook = s0 - F20 > 1e-6 ? s0 - F20 : 0;
      if (Math.ceil(p.shook / 2) * 2 < s0) J.parts.push({ x: sx + rand(p.w), y: p.y + rand(p.h * 0.6), vx: rand(-0.4, 0.2), vy: rand(0.15, 0.45), g: 0.008, flutter: true, life: 0, max: 46, c: pick(Math.random, p.c) });
      if (p.shook > 16) for (let k = 0; k < 3; k++) px.set(sx + rand(p.w), p.y + rand(3), p.c[0]);
    }
    hit(J, sx, p.y, p.w, p.h, () => { if (p.shook > 10) return; p.shook = 26; gift(J, sx + p.w / 2, p.y, p); });
  },
  /** a window or a lamp ({ x, y, w, h, c? }): tap to switch it on (or off) */
  lit(px, sx, p, J) {
    if (p.on) { px.rect(sx, p.y, p.w, p.h, p.c || '#F2C25E'); px.dither(sx - 3, p.y - 3, p.w + 6, p.h + 6, '#8A6A3A', 0.14); }
    hit(J, sx - 2, p.y - 2, p.w + 4, p.h + 4, () => { p.on = !p.on; if (p.on) J.burst(sx + p.w / 2, p.y, 'sparkle', 4); gift(J, sx, p.y, p); });
  },
  /** an animal or a person drawn into the scenery ({ x, y, w, h, say? }): tap and they notice you */
  critter(px, sx, p, J) {
    if (p.hey > 0) {
      const h0 = p.hey; p.hey = h0 - F20 > 1e-6 ? h0 - F20 : 0;
      drawText(px, p.say || '!', Math.round(sx + p.w / 2 - 1), p.y - 7 - (p.hey % 10 < 5 ? 1 : 0), '#F4F4F4', '#1F1A16');
      if (h0 > 30 && p.hey <= 30) J.burst(sx + p.w / 2, p.y - 2, 'heart', 3);
    }
    hit(J, sx - 1, p.y - 2, p.w + 2, p.h + 3, () => { if (p.hey) return; p.hey = 36; gift(J, sx + p.w / 2, p.y, p); });
  },
};
// ---------------------------------------------------------------- the places' own props

const notes = (J, x, y, n = 4) => { for (let k = 0; k < n; k++) note(J, x + rand(-2, 2), y + rand(-2, 2)); };
const coconut = (J, x, y, ground) => {   // a coconut drops from the palm and bounces
  let cy = y, vy = 0, bounces = 0;
  fx(J, 'front', () => { vy += 0.15 * F20; cy += vy * F20; if (cy > ground) { cy = ground; vy *= -0.4; if (++bounces > 2) return false; } return true; }, px => { px.disc(x, cy, 1.4, '#6A4A2A'); px.set(x - 0.5, cy - 0.5, '#8A6A3A'); });
};
const petals = (J, x, y, w, colors, n = 14) => { for (let k = 0; k < n; k++) J.parts.push({ x: x + rand(w), y: y + rand(3), vx: rand(-0.3, 0.3), vy: rand(0.15, 0.4), g: 0.006, flutter: true, life: 0, max: 50, c: pick(Math.random, colors) }); };
/**
 * Props of the places that react to a tap: 'land.prop' → [area(p, sx) → [x, y, w, h], tap(p, J, x, y)].
 * Some leave state on the prop (boost, flash, gone...) that its drawing reads back: a windmill spins faster, a toucan flies.
 */
export const POKES = {
  'sea.beam': [(p, sx) => [sx - 3, p.y - 2, 7, 16], p => { p.flash = 160; }],   // the lighthouse switches on
  'sea.buoy': [(p, sx) => [sx - 2, 55, 6, 8], (p, J, x, y) => notes(J, x, y - 4, 2)],   // its bell rings
  'bosphorus.boat': [(p, sx) => [sx - 1, 47, 10, 9], (p, J, x, y) => { J.parts.push({ x, y: y - 6, vx: 0, vy: -0.3, g: 0, life: 0, max: 24, c: '#F3E6CC', bang: true }); J.burst(x, y + 4, 'splash', 8); }],
  'city.board': [(p, sx) => [sx, p.y, p.w, p.h], (p, J, x, y) => J.burst(x, y, 'sparkle', 10)],
  'city.neon': [(p, sx) => [sx - 2, p.y - 2, p.text.length * 4 + 3, 9], p => { p.rainbow = 48; }],
  'tower.tower': [(p, sx) => [sx - 7, p.y, 15, 48], p => { for (let k = 0; k < 4; k++) p.rings.push(3 + k * 6); }],   // a burst of radio waves
  'steppe.poplar': [(p, sx) => [sx - 2, p.base - p.h, 5, p.h], (p, J, x, y) => petals(J, x - 2, y - 6, 5, ['#3E6A42', '#6A9A4A', '#C8B04A'], 8)],
  'steppe.smoke': [(p, sx) => [sx - 3, p.y - 2, 9, 7], (p, J, x, y) => { for (let k = 0; k < 4; k++) J.parts.push({ x: x + rand(-1, 1), y: y - k * 2, vx: rand(-0.2, 0.3), vy: -0.4, g: -0.002, life: 0, max: 50, c: '#D8D4CC', puff: true }); }],
  'halay.smoke': [(p, sx) => [sx - 3, p.y - 2, 9, 7], (p, J, x, y) => POKES['steppe.smoke'][1](p, J, x, y)],
  'snow.smoke': [(p, sx) => [sx - 3, p.y - 2, 9, 7], (p, J, x, y) => POKES['steppe.smoke'][1](p, J, x, y)],
  'halay.bulbs': [(p, sx) => [sx, 38, 64, 10], (p, J, x, y) => J.burst(x, y, 'confetti', 12)],
  'halay.band': [(p, sx) => [sx - 1, 58, 22, 12], (p, J, x, y) => notes(J, x, y - 6, 6)],   // a drum roll
  'rain.heart': [(p, sx) => [sx - 1, p.y - 1, 9, 8], (p, J, x, y) => J.burst(x, y, 'heart', 6)],
  'rain.cone': [(p, sx) => [sx - 3, p.y - 4, 7, 22], p => { p.off = 30; }],   // the lamp flickers out
  'jazz.musician': [(p, sx) => [sx - 1, p.y, 5, 6], (p, J, x, y) => notes(J, x, y, 5)],   // a solo
  'jazz.sign': [(p, sx) => [sx - 1, p.y - 1, 18, 7], (p, J, x, y) => J.burst(x, y, 'sparkle', 8)],
  'rock.screen': [(p, sx) => [sx, p.y, p.w, p.h], (p, J) => { J.flash = 2; J.crowdWave = 60; }],
  'underwater.jelly': [(p, sx) => [sx - 4, p.y - 6, 9, 14], (p, J, x, y) => { p.zip = 30; J.burst(x, y + 4, 'bubbles', 8); }],
  'underwater.weed': [(p, sx) => [sx - 2, 74 - p.h, 5, p.h], (p, J, x, y) => J.burst(x, y, 'bubbles', 10)],
  'neon.vsign': [(p, sx) => [sx, p.y, 5, p.h], p => { p.rainbow = 48; }],
  'neon.vend': [(p, sx) => [sx - 2, p.y - 2, 9, 13], (p, J, x, y) => { J.burst(x, y + 6, 'sparkle', 8); J.parts.push({ x, y: y - 8, vx: 0, vy: -0.3, g: 0, life: 0, max: 24, c: '#F3E6CC', bang: true }); }],   // clunk: a can drops
  'savanna.giraffe': [(p, sx) => [sx, 46, 10, 16], (p, J, x, y) => J.burst(x - 2, y - 6, 'heart', 4)],
  'savanna.elephant': [(p, sx) => [sx, 52, 14, 10], (p, J, x, y) => { for (let k = 0; k < 10; k++) J.parts.push({ x: x - 6, y: y - 2, vx: -0.4 - Math.random() * 0.6, vy: -0.8 - Math.random() * 0.6, g: 0.06, life: 0, max: 20, c: '#9AD0F0' }); }],   // a trunkful of water
  'canyon.roo': [(p, sx) => [sx, 52, 7, 9], p => { p.away = p.away || 1; }],
  'fjord.fall': [(p, sx) => [sx - 3, p.top, 8, 58 - p.top], (p, J, x) => J.burst(x, 55, 'splash', 14)],
  'beach.palm': [(p, sx) => [sx - 3, 54 - p.h, 14, p.h + 4], (p, J, x, y) => coconut(J, x + 3, 58 - p.h, 70)],
  'beach.bulbs': [(p, sx) => [sx - 1, 44, 28, 6], (p, J, x, y) => J.burst(x, y, 'sparkle', 8)],
  'forest.fire': [(p, sx) => [sx - 4, p.y - 8, 9, 10], (p, J, x, y) => { for (let k = 0; k < 14; k++) J.parts.push({ x, y, vx: rand(-0.6, 0.6), vy: rand(-1.4, -0.5), g: 0.01, life: 0, max: 24, c: pick(Math.random, ['#FFB86A', '#FFE08A', '#E2553A']) }); }],
  'forest.owl': [(p, sx) => [sx - 1, p.y - 2, 6, 8], p => { p.hoot = 36; }],
  'train.mill': [(p, sx) => [sx - 8, p.y - 8, 17, 23], p => { p.boost = 120; }],
  'fair.wheel': [(p, sx) => [sx - 21, p.y - 21, 42, 42], (p, J, x, y) => { p.boost = 120; J.burst(x, y - 20, 'confetti', 14); }],
  'fair.carousel': [(p, sx) => [sx - 2, 52, 44, 16], (p, J, x, y) => notes(J, x, y - 6, 5)],
  'fair.coaster': [(p, sx) => [sx, 30, 64, 26], (p, J, x, y) => J.parts.push({ x, y, vx: 0, vy: -0.3, g: 0, life: 0, max: 24, c: '#F3E6CC', bang: true })],
  'market.lamp': [(p, sx) => [sx - 3, p.y - 1, 7, 7], (p, J, x, y) => { p.glow = 60; J.burst(x, y, 'sparkle', 6); }],
  'blossom.toro': [(p, sx) => [sx - 3, p.y - 4, 7, 14], p => { p.lit = !p.lit; }],
  'terraces.farmer': [(p, sx) => [sx - 1, p.y - 9, 7, 10], (p, J, x, y) => { J.parts.push({ x, y: y - 6, vx: 0, vy: -0.3, g: 0, life: 0, max: 24, c: '#F3E6CC', bang: true }); J.burst(x, y - 6, 'heart', 3); }],
  'jungle.liana': [(p, sx) => [sx - 2, p.y, 5, p.len], p => { p.swing = 70; }],
  'jungle.toucan': [(p, sx) => [sx, p.y - 1, 8, 7], p => { p.gone = p.gone || 1; }],
  'cappadocia.hab': [(p, sx) => [sx - 1, p.y - 2, 11, 16], p => { p.fire = 30; }],
  'clouds.puff': [(p, sx) => [sx, p.y - 3, p.w, 10], (p, J, x, y) => { p.poof = p.poof || 1; birdsUp(J, x, y); }],
  'clouds.isle': [(p, sx) => [sx, p.y - 6, p.w, 18], (p, J, x, y) => birdsUp(J, x, y - 4)],
  'arctic.bear': [(p, sx) => [sx - 16, 57, 46, 9], (p, J, x, y) => J.parts.push({ x, y: y - 6, vx: 0, vy: -0.3, g: 0, life: 0, max: 24, c: '#F3E6CC', bang: true })],
  'arctic.reindeer': [(p, sx) => [sx, 58, 24, 10], p => { p.run = p.run || 1; }],
  'tuktuk.garland': [(p, sx) => [sx, p.y - 5, 64, 7], (p, J, x, y) => petals(J, x - 8, y, 16, ['#F28A1A', '#F2C83A'])],   // marigolds shower down
  'island.mill': [(p, sx) => [sx - 6, p.y - 22, 20, 24], p => { p.boost = 120; }],
  'fields.mill': [(p, sx) => [sx - 12, p.y - 31, 24, 32], p => { p.boost = 120; }],
};
export { note as floatNote };
