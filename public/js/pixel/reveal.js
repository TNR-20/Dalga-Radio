// When the radio unlocks something new, it gets a moment of its own:
//   the scene dims, the new thing appears big on a card ("NEW!"), next to a magnified copy of the radio;
//   it flies over and lands exactly where it goes, the radio cheers, and the scene comes back, saying what it got
//   (journey.js holds the place still meanwhile, and brings it back slowly).
// Afterwards the real radio blinks an outline around the new thing for a few seconds, so you can find it.
// Tap during the reveal to skip ahead.

import { H, Px, col, bayer, rand, drawText, textWidth, canRender, heroSprite, MOX, MOY, NOTE, drawPet, drawTrail, drawAura, HEAD_HEIGHT } from './pixkit.js';

export const STAGE_W = 44, STAGE_H = 30;
const HB = { x: 20, y: 16, w: 11, h: 11 };   // where the radio stands on the stage
// seconds from the start: dim in, card pops, hold, fly, land, cheer, fade out
const T = { dim: 0.35, pop: 0.25, card: 0.6, fly: 1.7, land: 2.5, out: 3.8, end: 4.25 };
const DARK = col('#0E0B12');

/** The radio and everything around it on a small stage, like the wardrobe preview but with any outfit. */
export function stage(wear, t, o = {}) {
  const px = new Px(STAGE_W, STAGE_H), hb = HB;
  if (wear.trail) {
    drawTrail(px, wear.trail, hb, t, 0);
    if (wear.trail === 'sparkle' || wear.trail === 'notes') for (let k = 0; k < 4; k++) {   // these two are particles in the scene: draw a few
      const x = hb.x - 4 - k * 3, y = hb.y + 2 + (k % 2) * 4;
      if (wear.trail === 'notes') px.sprite(NOTE, x - 2, y - 2, { X: ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0'][k] });
      else { px.set(x, y, '#F2B23E'); px.set(x - 1, y, '#FFF6D8'); px.set(x + 1, y, '#FFF6D8'); px.set(x, y - 1, '#FFF6D8'); px.set(x, y + 1, '#FFF6D8'); }
    }
  }
  px.blit(heroSprite({ pose: 'stand', wear, tick: o.tick ?? 6, frame: o.frame ?? 1, cheer: !!o.cheer, mouth: o.cheer ? 'o' : 'smile', thrust: wear.back === 'jetpack', bob: !!o.bob, noAntenna: o.noAntenna }), hb.x - MOX, hb.y - MOY);
  if (wear.pet) drawPet(px, wear.pet, hb, hb.y + 11, o.frame ?? 0, t);
  if (wear.aura) drawAura(px, wear.aura, hb, t + 0.4, HEAD_HEIGHT[wear.head] || 0);
  return px;
}

/** Just the new thing: the pixels that change when it's put on (cropped to where they are). */
function itemOnly(after, slot, t, tick) {
  const without = { ...after };
  delete without[slot];
  const coat = slot === 'body';
  const a = stage(coat ? { body: after.body } : after, t, { tick, noAntenna: true }), m = new Px(STAGE_W, STAGE_H);   // the antenna would cut through hats
  const b = coat ? new Px(STAGE_W, STAGE_H) : stage(without, t, { tick, noAntenna: true });
  let x0 = STAGE_W, y0 = STAGE_H, x1 = -1, y1 = -1;
  for (let y = 0; y < STAGE_H; y++) for (let x = 0; x < STAGE_W; x++) {
    const i = y * STAGE_W + x;
    if (a.buf[i] && a.buf[i] !== b.buf[i]) { m.buf[i] = a.buf[i]; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  }
  return { m, box: x1 < 0 ? { x: HB.x, y: HB.y, w: 1, h: 1 } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } };
}

/** Copy part of a small buffer, each pixel an s×s block; `density` < 1 dithers it in or out. */
function blitScaled(px, src, box, dx, dy, s, density = 1) {
  for (let y = 0; y < box.h; y++) for (let x = 0; x < box.w; x++) {
    const v = src.buf[(box.y + y) * src.w + box.x + x];
    if (!v) continue;
    const bx = Math.round(dx + x * s), by = Math.round(dy + y * s);
    if (density < 1 && bayer(bx, by) >= density) continue;
    px.rect(bx, by, s, s, v);
  }
}

function layout(W, box) {
  const S = W >= 150 ? 2 : 1;
  const big = Math.max(box.w, box.h);
  let cs = big <= 7 ? 4 : big <= 12 ? 3 : 2;
  if (S === 1) cs = Math.min(cs, 2);
  const gap = 12, stageW = STAGE_W * S, stageH = STAGE_H * S;
  const size = k => ({ w: box.w * k + 12, h: box.h * k + 12 });
  while (cs > 1 && size(cs).w + gap + stageW > W - 4) cs--;
  const card = size(cs), x0 = Math.max(2, Math.round((W - card.w - gap - stageW) / 2));
  return {
    S, cs,
    card: { x: x0, y: Math.round(44 - card.h / 2), ...card },
    stage: { x: x0 + card.w + gap, y: Math.round((H - stageH) / 2) + 4, w: stageW, h: stageH },
  };
}

const LIGHT_CARD = ['#1F1A16', '#F6ECD8', '#E2D2B2'], DARK_CARD = ['#F6ECD8', '#2E2838', '#241E2C'];
function lightness(m) {   // how light the new thing is, 0..1, to pick a card it shows up on
  let sum = 0, n = 0;
  for (const v of m.buf) if (v) { sum += (v & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + ((v >> 16) & 255) * 0.11; n++; }
  return n ? sum / n / 255 : 0;
}
function frame(px, c, density, pal = LIGHT_CARD) {   // the card: a notched border and a soft shadow
  const { x, y, w, h } = c;
  for (let j = 0; j < h + 2; j++) for (let i = 0; i < w + 2; i++) {
    const corner = (i === 0 || i === w + 1) && (j === 0 || j === h + 1);
    if (corner || (density < 1 && bayer(x + i, y + j) >= density)) continue;
    const edge = i === 0 || j === 0 || i === w + 1 || j === h + 1;
    px.rect(x - 1 + i, y - 1 + j, 1, 1, edge ? pal[0] : j > h - 2 ? pal[2] : pal[1]);
  }
  for (let i = 1; i < w + 1; i++) if (density >= 1) px.set(x + i, y + h + 1, '#000000');
}

function rays(px, cx, cy, t, density) {   // a slow sunburst behind the radio
  const R = 44, n = 10, c = col('#8A6A2E');
  for (let k = 0; k < n; k++) {
    const a0 = t * 0.6 + k * Math.PI * 2 / n;
    for (let r = 6; r < R; r++) for (let w = -1; w <= 1; w++) {
      const a = a0 + w * 0.05 * (1 + r / 20), x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.8);
      if (x < 0 || y < 0 || x >= px.w || y >= px.h || bayer(x, y) >= density * 0.55 * (1 - r / R)) continue;
      px.buf[y * px.w + x] = c;
    }
  }
}

/** Start a reveal: `before` and `after` are what the radio wears before and after it gets `item`. */
export function makeReveal(item, before, after, t) {
  return { item, before, after, start: t, sparks: [], landed: false, L: null };
}

/** Skip ahead when the scene is tapped during a reveal. */
export function skipReveal(r, t) {
  const p = t - r.start;
  if (p < T.land) r.start = t - T.land;
  else if (p < T.out) r.start = t - T.out;
}

/** Draw a reveal; returns false once it has finished. */
export function drawReveal(px, J, r, t) {
  const p = t - r.start, W = px.w, tick = J.f;
  if (p >= T.end) return false;
  const { m, box } = itemOnly(r.after, r.item.slot, t, tick);
  r.L ??= layout(W, box);
  r.pal ??= lightness(m) > 0.62 ? DARK_CARD : LIGHT_CARD;
  const { S, cs, card, stage: st } = r.L;
  const fade = p < T.dim ? p / T.dim : p > T.out ? Math.max(0, 1 - (p - T.out) / (T.end - T.out)) : 1;

  // the scene dims, and a slow sunburst turns behind the radio
  const dim = 0.9 * fade;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x, y) < dim) px.buf[y * W + x] = DARK;
  const cx = st.x + (HB.x + 5) * S, cy = st.y + (HB.y + 5) * S;
  rays(px, cx, cy, t, fade * 0.8);

  // the radio, big: before the new thing lands it wears what it had; after, it cheers in the new thing
  const landed = p >= T.land;
  if (landed && !r.landed) {
    r.landed = true;
    const tx = st.x + (box.x + box.w / 2) * S, ty = st.y + (box.y + box.h / 2) * S;
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; r.sparks.push({ x: tx, y: ty, vx: Math.cos(a) * rand(0.8, 1.8), vy: Math.sin(a) * rand(0.8, 1.8), life: 0, max: rand(12, 20) }); }
  }
  const hop = landed && p < T.land + 0.3 ? -2 * S : 0;
  const wear = landed ? r.after : r.before;
  const big = stage(wear, t, { tick, cheer: landed && p < T.out, frame: landed ? Math.floor(t * 4) : 1, bob: Math.floor(t * 3) % 2 === 0 });
  blitScaled(px, big, { x: 0, y: 0, w: STAGE_W, h: STAGE_H }, st.x, st.y + hop, S, fade < 1 ? fade : 1);

  // the card with the new thing on it, popping up; when the thing flies off, the card goes in a puff
  const popP = Math.min(1, Math.max(0, (p - T.dim * 0.6) / T.pop));
  const flying = p >= T.fly && !landed;
  if (popP > 0 && p < T.fly) {
    if (popP >= 0.5) frame(px, card, 1, r.pal);
    const tag = J.words.newTag || 'NEW!';
    if (popP >= 1 && canRender(tag)) drawText(px, tag, card.x + Math.round((card.w - textWidth(tag)) / 2), card.y - 8, Math.floor(t * 4) % 2 ? '#FFE08A' : '#F2B23E', '#1F1A16');
    const k = Math.max(1, Math.ceil(cs * popP)), bob = p > T.card && Math.floor(t * 3) % 2 ? -1 : 0;
    blitScaled(px, m, box, card.x + 6 + (box.w * (cs - k)) / 2, card.y + 6 + (box.h * (cs - k)) / 2 + bob, k);
    if (p > T.card && Math.random() < chance20(0.3)) r.sparks.push({ x: card.x + rand(card.w), y: card.y + rand(card.h), vx: 0, vy: -0.2, life: 0, max: 10 });
  }
  if (p >= T.fly && !r.puffed) {
    r.puffed = true;
    for (let i = 0; i < 14; i++) r.sparks.push({ x: card.x + rand(card.w), y: card.y + rand(card.h), vx: rand(-0.6, 0.6), vy: rand(-0.6, 0.6), life: 0, max: rand(8, 14) });
  }

  // the flight: an arc from the card to exactly where it goes on the radio, shrinking to the radio's size
  if (flying) {
    const q = (p - T.fly) / (T.land - T.fly), e = q * q * (3 - 2 * q);
    const sx = card.x + 6, sy = card.y + 6, ex = st.x + box.x * S, ey = st.y + box.y * S;
    const k = Math.max(S, Math.round(cs + (S - cs) * e));
    const x = sx + (ex - sx) * e, y = sy + (ey - sy) * e - Math.sin(q * Math.PI) * 16;
    blitScaled(px, m, box, x, y, k);
    if (Math.random() < chance20(0.8)) r.sparks.push({ x: x + box.w * k / 2 + rand(-3, 3), y: y + box.h * k / 2 + rand(-3, 3), vx: rand(-0.3, 0.3), vy: rand(-0.3, 0.3), life: 0, max: 12 });
  }

  // sparkles
  r.sparks = r.sparks.filter(s => (s.life += F20) < s.max);
  for (const s of r.sparks) {
    s.x += s.vx * F20; s.y += s.vy * F20; s.vx *= mul20(0.92); s.vy *= mul20(0.92);
    const x = Math.round(s.x), y = Math.round(s.y), c = s.life < s.max / 2 ? '#FFF6D8' : '#F2B23E';
    if (fade < 1 && bayer(x, y) >= fade) continue;
    px.set(x, y, c); px.set(x - 1, y, '#F2B23E'); px.set(x + 1, y, '#F2B23E'); px.set(x, y - 1, '#F2B23E'); px.set(x, y + 1, '#F2B23E');
  }
  return true;
}

/** After a reveal: blink an outline around the new thing on the real radio (sprite items only). */
export function outlineItem(px, opts, slot, dx, dy, t) {
  const a = heroSprite(opts), b = heroSprite({ ...opts, wear: { ...opts.wear, [slot]: undefined } });
  const w = a.w, h = a.h, mark = new Uint8Array(w * h);
  let any = false;
  for (let i = 0; i < a.buf.length; i++) if (a.buf[i] && a.buf[i] !== b.buf[i]) { mark[i] = 1; any = true; }
  if (!any) return false;
  const c = col(Math.floor(t * 5) % 2 ? '#FFFFFF' : '#F2B23E');
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const inside = x >= 0 && y >= 0 && x < w && y < h && mark[y * w + x];
    if (inside) continue;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => { const nx = x + ox, ny = y + oy; return nx >= 0 && ny >= 0 && nx < w && ny < h && mark[ny * w + nx]; });
    if (!near) continue;
    const X = dx + x, Y = dy + y;
    if (X >= 0 && Y >= 0 && X < px.w && Y < px.h) px.buf[Y * px.w + X] = c;
  }
  return true;
}
