// The lock-screen picture on the pixel page: the little radio in what it wears, under the sky of the hour,
// beside the flag of the station's country, with notes in the station's colour while a song is known.
import { Px, SKY, drawSky, phaseOf, drawCelestial, moonPhase, heroSprite, MOX, MOY, drawFlag, drawPet, drawAura, HEAD_HEIGHT, NOTE } from './pixkit.js';

export const COVER_PX = 32;
const GROUND = {   // [top line, soil, texture]
  day: ['#7CC05A', '#5A9A3E', '#4E8A36'],
  dawn: ['#6A8A5A', '#4A6A42', '#3E5C38'],
  dusk: ['#5E6E4A', '#3E4E36', '#34432E'],
  night: ['#2E4636', '#1E3026', '#18281F'],
};
const STARS = [[2, 2], [9, 1], [14, 5], [19, 2], [7, 7], [21, 7]];

/** Draw the cover as a 32×32 pixel buffer. */
export function drawCover({ wear = {}, flag = '', notes = null, date = new Date() } = {}) {
  const N = COVER_PX, px = new Px(N, N), ground = 27;
  const hour = date.getHours() + date.getMinutes() / 60, phase = phaseOf(hour);
  drawSky(px, 0, 0, N, ground, SKY[phase]);
  if (phase === 'night') for (const [x, y] of STARS) px.set(x, y, '#F1EBD0');
  drawCelestial(px, { kind: hour >= 6 && hour < 19 ? 'sun' : 'moon', x: 27, y: 4 }, moonPhase(date));
  const [top, soil, grit] = GROUND[phase];
  px.rect(0, ground, N, 1, top);
  px.rect(0, ground + 1, N, N - ground - 1, soil);
  px.dither(0, ground + 2, N, N - ground - 2, grit, 0.3);

  // the flag on its pole, on the right; without one the radio stands in the middle
  const hasFlag = !!flag && drawFlag(px, flag, 23, 12);
  if (hasFlag) for (let y = 11; y < ground; y++) px.set(22, y, '#5A4A3A');
  const bx = hasFlag ? 7 : 10, by = ground - 11;
  const hb = { x: bx, y: by, w: 11, h: 11 };
  if (wear.pet === 'bird') drawPet(px, 'bird', { ...hb, x: bx - 1 }, null, 0, -0.924);   // the bird sits just above its shoulder
  else if (!hasFlag && wear.pet) drawPet(px, wear.pet, hb, ground, 0, 0);
  px.blit(heroSprite({ pose: 'stand', wear, frame: 0, tick: 0, cheer: !!notes }), bx - MOX, by - MOY);
  if (wear.aura) drawAura(px, wear.aura, hb, 0.4, HEAD_HEIGHT[wear.head] || 0);
  if (notes) {
    px.sprite(NOTE, bx - 7, by - 2, { X: notes });
    px.sprite(NOTE, bx - 4, by - 9, { X: '#F6ECD8' });
  }
  return px;
}

/** The cover as a PNG data URL, `scale` screen pixels per pixel. */
export function coverDataURL(o, scale = 16) {
  const px = drawCover(o);
  const small = document.createElement('canvas');
  small.width = px.w; small.height = px.h;
  const sg = small.getContext('2d'), im = sg.createImageData(px.w, px.h);
  new Uint32Array(im.data.buffer).set(px.buf);
  sg.putImageData(im, 0, 0);
  const big = document.createElement('canvas');
  big.width = px.w * scale; big.height = px.h * scale;
  const g = big.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(small, 0, 0, big.width, big.height);
  return big.toDataURL('image/png');
}
