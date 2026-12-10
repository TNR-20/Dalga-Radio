// Stories: little scenarios that happen on the way, fitting the place, the time of day and the music.
// Each one has a beginning, a middle and an end, says what's going on in the caption card ("Meanwhile…"),
// and most of them want a tap: make a wish on a falling star, tip the street musician, reel in the fish.
//
// A story is { step(J, c, e, t) → still going?, sky / mid / ground / front / top(px, t, f, e) to draw at that depth,
//   speed (multiplies the radio's pace: 0 stops it), mode / extra / rider / lift (how the radio travels, what it carries),
//   weather (true: the story owns the weather), poke(J) (its main tap, also used by tests), end(J, c) }.
// `lands` limits where a story can happen (those come up more often there); `ok` checks the moment.

import { FPS, H, PAR, bayer, noise, clamp, pick, rand, drawText, textWidth, canRender, drawPerson, personLook, drawFlag, drawBike, heroSprite, MOX, MOY, BALLOON, CAMEL, DEER, FOX, RABBIT, OWL, BOTTLE, FISH } from './pixkit.js';
import { EVENTS, auroraSky } from './events.js';
import { GIRAFFE, ELEPHANT } from './lands2.js';

const hit = (J, x, y, w, h, tap) => J.hits.push({ x, y, w, h, tap });
const ahead = (J, d = 12, par = 1) => J.cam * par + J.W + d;   // just off the right edge, in a layer's own coordinates
const at = (J, wx, par = 1) => { const v = wx - J.cam * par, x = Math.round(v); if (globalThis.PX3) PX3.sx = Math.round(v * 3) - x * 3; return x; };    // where that spot is on screen now
const approach = (x, stop, soft = 36) => clamp((x - stop) / soft);   // ease to a halt as something reaches `stop`
const sec = s => Math.round(s * 20), up20 = n => Math.round((n + F20) * FPS) / FPS;
const PAL = ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0', '#C04AA0', '#F3E6CC'];
const WATER = { sea: 2, bosphorus: 4, canal: 1, fjord: 1 };   // how far below the boat the water line is
const seed = () => Math.floor(rand(1e6));
const HORSE = [
  ['.......HH', '......HHE', 'MHHHHHHH.', 'MHHHHHHH.', '.HHHHHH..', '.H.H..H.H', 'H...H.H..'],
  ['.......HH', '......HHE', 'MHHHHHHH.', 'MHHHHHHH.', '.HHHHHH..', '..HH.HH..', '..H..H...'],
];
const SHEEP = [['.WWWW.', 'WWWWWK', 'WWWWWK', '.L..L.'], ['.WWWW.', 'WWWWWK', 'WWWWWK', 'L....L']];

export const STORIES = {
  // ---------------------------------------------------------------- anywhere under the open sky

  storm: {
    ok: (c, J) => J.L.outdoor && !J.L.dry && J.weather.kind !== 'shower',
    make(J) {
      let life = 0, bolt = null;
      const len = sec(24);
      J.weather.kind = 'shower';
      J.weather.clouds = Array.from({ length: 6 }, () => ({ x: rand(J.W), y: rand(2, 18), w: rand(20, 36), v: rand(0.05, 0.15) }));
      J.line('storm_start');
      return {
        weather: true, speed: 0.75, extra: J.mode === 'walk' ? 'umbrella' : undefined,
        step(J, c, e) {
          life++;
          life = up20(life - 1); if (!bolt && life < len - sec(3) && (e.drop || (e.beat && Math.random() < 0.15))) { bolt = { x: rand(J.W * 0.1, J.W * 0.9), life: 6, s: seed() }; J.flash = 3; J.shake = 2; }
          if (bolt && (bolt.life -= F20) <= 1e-6) bolt = null;
          return life < len;
        },
        sky(px) {
          const k = Math.min(1, life / sec(3), (len - life) / sec(3));   // the sky darkens as the storm comes in
          px.dither(0, 0, px.w, 60, '#2A2A3A', 0.45 * k);
          if (!bolt) return;
          let x = bolt.x;
          for (let y = 6; y < 46; y += 3) { const nx = x + (noise(bolt.s, y, 3) - 0.5) * 8; px.line(x, y, nx, y + 3, '#FFFFE8'); px.set(nx + 1, y + 3, '#C8C8FF'); x = nx; }
        },
        poke(J) { J.flash = 3; },
        end(J, c) {
          J.weather.kind = 'clear'; J.weather.next = J.t + 40;
          if (c.phase === 'day') { const ev = EVENTS.rainbow(J, c); ev.land = true; J.events.push(ev); J.line('storm_end_day'); }
          else J.line('storm_end_night');
        },
      };
    },
  },

  meteors: {
    ok: (c, J) => J.night && !['water', 'rain', 'bazaar'].includes(J.L.sky) && !J.L.still,
    make(J) {
      let life = 0, stars = [], wishes = 0;
      const len = sec(22);
      J.line('meteors_start');
      const wish = s => {
        if (!s || s.dead) return;
        s.dead = true; J.burst(s.x, s.y, 'sparkle', 12); J.giveNotes(2, s.x, s.y); J.cheer = 20;
        if (!wishes++) J.line('meteors_wish');
      };
      return {
        step(J, c, e) {
          life++;
          life = up20(life - 1); if (life < len && (Math.random() < chance20(0.1) || (e.beat && Math.random() < 0.35))) stars.push({ x: rand(J.W * 0.2, J.W * 1.2), y: rand(-6, 16), v: rand(1.6, 2.8), n: Math.floor(rand(5, 10)) });
          for (const s of stars) { s.x -= s.v * F20; s.y += s.v * 0.55 * F20; }
          stars = stars.filter(s => !s.dead && s.x > -12 && s.y < 52);
          return life < len || stars.length > 0;
        },
        sky(px) {
          for (const s of stars) {
            for (let k = 0; k < s.n; k++) px.set(s.x + k, s.y - k * 0.55, k < 2 ? '#FFFFFF' : k < 5 ? '#FFF1B0' : '#8A88C8');
            hit(J, s.x - 4, s.y - 7, 16, 12, () => wish(s));
          }
        },
        poke() { wish(stars.find(s => !s.dead)); },
      };
    },
  },

  lanterns: {
    ok: (c, J) => (c.phase !== 'day' || J.night) && (J.L.outdoor || J.L.sky === 'night') && !['rock', 'space', 'underwater', 'synthwave'].includes(J.land),
    make(J) {
      let life = 0, ls = [], wished = 0;
      const len = sec(26);
      J.line('lanterns_start');
      const draw = (px, t, e, near) => {
        for (const l of ls) {
          if (l.near !== near) continue;
          const x = Math.round(l.x), y = Math.round(l.y), w = near ? 3 : 2, h = near ? 4 : 3, bright = l.glow > 0 || e.beatAge < 2;
          px.dither(x - 3, y - 3, w + 6, h + 6, '#F2A23E', bright ? 0.35 : 0.16);
          px.rect(x, y, w, h, bright ? '#FFE8A0' : '#F2B23E'); px.rect(x, y + h - 1, w, 1, '#E2753A');
          if (Math.floor(t * 5 + l.ph) % 2) px.set(x + (w >> 1), y + h, '#FFF1B0');
          hit(J, x - 4, y - 4, w + 8, h + 8, () => { if (!l.glow) { l.glow = 30; J.burst(x + 1, y, 'sparkle', 8); J.giveNotes(1, x, y); } });
        }
      };
      return {
        step(J) {
          life++;
          life = up20(life - 1); if (life < len - sec(6) && ls.length < 16 && Math.random() < chance20(0.07)) { const near = Math.random() < 0.35; ls.push({ x: rand(J.W), y: H + 4, v: rand(0.12, 0.25) * (near ? 1.5 : 1), near, ph: rand(6), glow: 0 }); }
          for (const l of ls) { l.y -= (l.v + (l.glow > 0 ? 0.4 : 0)) * F20; l.x += (Math.sin(J.t * 0.6 + l.ph) * 0.08 - J.speed * (l.near ? 0.012 : 0.004)) * F20; if (l.glow > 0) l.glow = l.glow - F20 > 1e-6 ? l.glow - F20 : 0; }
          ls = ls.filter(l => l.y > -8);
          if (life >= sec(12) && !wished++) J.line('lanterns_wish');
          return life < len || ls.length > 0;
        },
        sky(px, t, f, e) { draw(px, t, e, false); },
        front(px, t, f, e) { draw(px, t, e, true); },
        poke() { const l = ls.find(x => !x.glow); if (l) l.glow = 30; },
      };
    },
  },

  balloons: {
    ok: (c, J) => c.phase !== 'night' && J.L.outdoor && J.land !== 'canal',
    make(J) {
      let life = 0;
      const len = sec(28);
      const bs = Array.from({ length: 7 }, (_, i) => ({ x: J.W * (0.08 + i * 0.15) + rand(-6, 6), y: H + 2 + i * 4 + rand(6), top: rand(4, 24), d: rand(0.3, 1), a: pick(Math.random, PAL), b: pick(Math.random, PAL), burn: 0 }));
      J.line('balloons_start');
      return {
        step(J, c, e) {
          life++;
          life = up20(life - 1); const leaving = life > len - sec(5);
          for (const b of bs) {
            b.y -= ((b.y > b.top ? 0.55 : 0) + (b.burn > 0 ? 0.35 : 0) + (leaving ? 0.5 : 0)) * F20;
            b.x -= (0.04 + J.speed * 0.012 * b.d) * F20;
            if (b.x < -12) b.x = J.W + 8;
            if (b.burn > 0) b.burn = b.burn - F20 > 1e-6 ? b.burn - F20 : 0;
            if (e.drop) b.burn = 14;
          }
          return !leaving || bs.some(b => b.y > -14);
        },
        sky(px, t) {
          for (const b of bs) {
            const x = Math.round(b.x), y = Math.round(b.y + Math.sin(t + b.d * 9) * 1.5);
            px.sprite(BALLOON, x, y, { A: b.a, B: b.b, l: '#5A4A3A', k: '#8A5A2A' });
            if (b.burn > 0 || Math.floor(t * 2 + b.d * 7) % 5 === 0) { px.set(x + 4, y + 8, '#FFD27A'); px.set(x + 4, y + 7, '#F2B23E'); }
            hit(J, x - 2, y - 2, 13, 16, () => { b.burn = 20; J.burst(x + 4, y + 7, 'sparkle', 6); });
          }
        },
        poke() { for (const b of bs) b.burn = 20; },
      };
    },
  },

  friend: {   // another little radio walks along for a while
    ok: (c, J) => ['walk', 'skate'].includes(J.mode) && !J.L.still,
    make(J) {
      let life = 0, x = -16, wave = 0, bye = 0;
      const len = sec(26);
      const wear = { body: pick(Math.random, ['mint', 'navy', 'pink', 'gold']), head: pick(Math.random, ['cap', 'fez', 'tophat', 'crown', 'wizard']), eyes: Math.random() < 0.4 ? 'shades' : undefined };
      J.line('friend_start');
      return {
        step(J) {
          life++;
          life = up20(life - 1); if (life < len) x += (J.mx - 26 - x) * ease20(0.05);
          else { if (!bye++) { J.line('friend_end'); wave = 40; } if (wave > 0) wave = wave - F20 > 1e-6 ? wave - F20 : 0; else x -= 1.2 * F20; }
          return x > -26;
        },
        ground(px, t, f, e) {
          const G = J.L.G, moving = J.speed > 1.5 && !wave, hop = e.beatAge < 3 && life < len ? -1 : 0, xx = Math.round(x);
          px.blit(heroSprite({ pose: moving ? 'walk' : 'stand', frame: Math.floor(J.cam / 3) + 1, wear, tick: J.f, cheer: wave > 0 || J.cheer > 0, mouth: 'smile', blink: Math.floor(t * 0.8) % 6 === 0 }), xx - MOX, G - 11 + hop - MOY);
          if (J.mode === 'skate') { px.rect(xx - 1, G - 2, 13, 1, '#3A7BD5'); px.set(xx + 1, G - 1, '#2A2420'); px.set(xx + 9, G - 1, '#2A2420'); }
          hit(J, xx - 2, G - 14, 15, 14, () => { J.burst(xx + 5, G - 14, 'heart', 6); J.cheer = 14; J.hop = J.hopMax = 10; J.hopH = 6; });
        },
        poke(J) { J.cheer = 14; },
      };
    },
  },

  // ---------------------------------------------------------------- streets, squares and markets

  parade: {
    lands: ['city', 'boulevard', 'fair', 'market', 'neon', 'beach', 'oldies', 'tower', 'jazz'],
    make(J, c) {
      // a dragon dance where Chinese New Year is celebrated in the streets, samba in Brazil, a marching band elsewhere
      const style = J.land === 'neon' && ['CN', 'TW', 'HK', 'MO', 'SG', 'MY', 'VN', 'ID', 'TH', 'PH'].includes(c.flag) ? 'dragon' : J.land === 'beach' && c.flag === 'BR' ? 'samba' : 'band';
      const n = style === 'dragon' ? 10 : 9, gap = style === 'dragon' ? 6 : 9;
      const looks = Array.from({ length: n }, () => personLook(seed()));
      let x = J.W + 6;
      J.line('parade_' + style);
      return {
        speed: 0.35,
        step(J, c, e) { x -= 0.45 * F20 + J.speed / FPS; if (e.drop) J.burst(rand(J.W), 8, 'confetti', 30); return x + n * gap > -14; },
        ground(px, t, f, e) {
          const G = J.L.G;
          for (let i = 0; i < n; i++) {
            const px0 = Math.round(x + i * gap), step = Math.floor(t * 5 + i) % 3;
            if (px0 < -12 || px0 > J.W + 12) continue;
            if (style === 'dragon') {
              const sy = G - 18 + Math.round(Math.sin(t * 4 - i * 0.7) * 3);
              dalgaPerson(px, px0, G - 10, { ...looks[i], shirt: '#E2302A', vest: '#F2C83A', flip: true, step }, t * 5 % 1);
              px.rect(px0 + 2, sy + 4, 1, G - 8 - sy - 4, '#8A6A4A');
              if (i === 0) {   // the head: big eyes, golden horns, a mouth that snaps on the beat
                px.rect(px0 - 5, sy - 2, 9, 7, '#D2302A'); px.rect(px0 - 5, sy + 4, 9, 1, '#F2C83A');
                px.set(px0 - 3, sy, '#FFFFFF'); px.set(px0 - 2, sy, '#1A1A1A'); px.set(px0 + 2, sy - 3, '#F2C83A'); px.set(px0 + 3, sy - 4, '#F2C83A'); px.set(px0 - 1, sy - 3, '#F2C83A');
                if (e.beatAge < 3) px.rect(px0 - 6, sy + 2, 3, 2, '#1A0A0A');
                for (let k = 0; k < 3; k++) px.set(px0 - 6 - k, sy + 5 + (k % 2), '#F4F4F4');
              } else {
                px.rect(px0 - 1, sy, 7, 4, i === n - 1 ? '#F2C83A' : '#D2302A'); px.rect(px0 - 1, sy + 3, 7, 1, '#F2C83A');
                px.set(px0 + 1, sy + 1, '#F2C83A'); px.set(px0 + 4, sy + 1, '#F2C83A');
              }
            } else if (style === 'samba') {
              const look = { ...looks[i], dress: i % 3 === 2 ? null : PAL[i % 5], flip: true, step, arm: (e.beats + i) % 2 ? 'up' : null };
              dalgaPerson(px, px0, G - 10, look, t * 5 % 1);
              for (let k = -3; k <= 3; k++) px.line(px0 + 2, G - 10, px0 + 2 + k, G - 14 - (Math.abs(k) < 2 ? 2 : 0), PAL[(i + k + 3) % 5]);
              if (i === n - 1) { px.disc(px0 + 2.5, G - 4, 2.6, '#F4F4F4'); px.rect(px0, G - 6, 6, 1, '#3AA197'); }
            } else {
              dalgaPerson(px, px0, G - 10, { ...looks[i], shirt: '#F3EEE4', vest: '#B5302A', pants: '#1A1A22', flip: true, step }, t * 5 % 1);
              px.rect(px0 + 1, G - 12, 3, 2, '#1A1A22'); px.set(px0 + 2, G - 13, '#F2C83A');
              if (i === 0) {   // the flag of where the station is
                px.rect(px0 + 4, G - 24, 1, 14, '#8A6A4A');
                if (!drawFlag(px, c.flag, px0 - 5, G - 24, t)) { px.rect(px0 - 4, G - 24, 8, 5, '#E2553A'); px.rect(px0 - 4, G - 22, 8, 1, '#F2C83A'); }
              } else if (i < 3) { px.disc(px0 + 2.5, G - 4, 2.2, '#F3EEE4'); px.rect(px0, G - 5, 5, 1, '#B5302A'); if (e.beatAge < 2) px.set(px0 - 1, G - 7, '#C9A04A'); }
              else if (i < 5) px.line(px0, G - 8, px0 - 3, G - 9, '#F2C83A');
            }
          }
          hit(J, x - 6, G - 26, n * gap + 10, 26, () => { J.burst(x + n * gap / 2, G - 22, 'confetti', 24); J.cheer = 16; });
        },
        poke(J) { J.burst(J.W / 2, 20, 'confetti', 24); },
      };
    },
  },

  busker: {
    lands: ['city', 'boulevard', 'neon', 'market', 'jazz', 'tower', 'fair', 'oldies'],
    make(J) {
      let wx = ahead(J, 6), tipped = 0, coins = 2, wait = 0;
      const look = personLook(seed()), inst = pick(Math.random, ['guitar', 'violin', 'accordion']), stopX = J.mx + 34;
      J.line('busker_start');
      const tip = () => {
        if (tipped) return;
        tipped = 1; coins += 3;
        J.giveNotes(3, at(J, wx) - 6, J.L.G - 8); J.line('busker_tip'); J.say('heart', 40);
      };
      const st = {
        speed: 1,
        step(J, c, e) {
          const x = at(J, wx);
          if (!tipped && wait < sec(14)) { st.speed = approach(x, stopX); if (x - stopX < 4) wait = up20(wait); } else st.speed = 1;
          if (e.onset && Math.random() < 0.3 && x > -5 && x < J.W && J.notes.length < 10) J.notes.push({ x: x - 2, y: J.L.G - 12, vx: 0.15, vy: -0.4, life: 0, c: pick(Math.random, PAL) });
          return x > -24;
        },
        ground(px, t, f, e) {
          const G = J.L.G, x = at(J, wx), y = G - 10, beat = e.beatAge < 3;
          drawPerson(px, x, y, { ...look, flip: true, arm: beat && inst !== 'accordion' ? 'up' : null });
          if (inst === 'guitar') { px.rect(x - 2, y + 4, 4, 3, '#A8603A'); px.set(x - 1, y + 5, '#3A2A1A'); px.line(x - 2, y + 4, x - 7, y + 2, '#5A3A22'); }
          else if (inst === 'violin') { px.rect(x - 1, y + 3, 3, 2, '#8A3A1A'); const b = beat ? 1 : -1; px.line(x - 4, y + 3 + b, x + 1, y + 5 - b, '#E8DCC0'); }
          else { const s = 2 + Math.round((Math.sin(t * 4) + 1) * 1.5); px.rect(x - 1 - s, y + 4, s, 3, '#F3EEE4'); for (let i = 0; i < s; i += 2) px.set(x - 1 - s + i, y + 5, '#8A8A90'); px.rect(x - 3 - s, y + 3, 2, 5, '#B5302A'); px.rect(x, y + 3, 2, 5, '#B5302A'); }
          const hx = x - 10;   // the hat on the ground, a few coins in it
          px.rect(hx, G - 2, 6, 2, '#2A2420'); px.rect(hx + 1, G - 3, 4, 1, '#3A3030');
          for (let k = 0; k < coins; k++) px.set(hx + 1 + (k % 4), G - 3 - Math.floor(k / 4), '#F2C83A');
          hit(J, hx - 3, G - 8, 12, 10, tip);
          hit(J, x - 3, y - 2, 10, 12, tip);
        },
        poke: tip,
      };
      return st;
    },
  },

  snack: {
    lands: ['neon', 'market', 'city', 'boulevard', 'fair', 'beach'],
    make(J) {
      const kind = { neon: 'noodles', market: 'tea', tuktuk: 'tea', beach: 'icecream', fair: 'candy', city: 'icecream', boulevard: 'crepe' }[J.land] || 'tea';
      const aw = { noodles: ['#E2302A', '#F4F4F4'], tea: ['#2A4A8A', '#F2C83A'], icecream: ['#F28AB8', '#F4F4F4'], candy: ['#C04AA0', '#F4F4F4'], crepe: ['#2E6A4A', '#F4F4F4'] }[kind];
      const vendor = personLook(seed()), stopX = J.mx + 32;
      let wx = ahead(J, 8), ate = 0, wait = 0;
      J.line('snack_' + kind);
      const eat = () => {
        if (ate) return;
        ate = 1; J.say('heart', 50); J.cheer = 20; J.line('snack_yum');
        if (J.heroBox) J.burst(J.heroBox.x + 5, J.heroBox.y - 4, 'heart', 6);
        J.giveNotes(2, at(J, wx), J.L.G - 14);
      };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (!ate) { st.speed = approach(x, stopX); if (x - stopX < 4 && (wait = up20(wait)) > sec(6)) eat(); }
          else st.speed = (ate = up20(ate)) > sec(2.5) ? 1 : 0;
          return x > -30;
        },
        ground(px, t) {
          const G = J.L.G, x = at(J, wx);
          drawPerson(px, x + 7, G - 15, { ...vendor, flip: true });
          px.rect(x, G - 9, 18, 7, '#8A5A3A'); px.rect(x, G - 9, 18, 1, '#C9A04A'); px.rect(x + 2, G - 7, 14, 1, '#6A4020');
          px.rect(x, G - 20, 1, 11, '#5A4A3A'); px.rect(x + 17, G - 20, 1, 11, '#5A4A3A');
          for (let i = 0; i < 20; i++) { px.set(x - 1 + i, G - 21, aw[Math.floor(i / 3) % 2]); px.set(x - 1 + i, G - 20, aw[Math.floor(i / 3) % 2]); if (i % 3 === 1) px.set(x - 1 + i, G - 19, aw[Math.floor(i / 3) % 2]); }
          px.disc(x + 3.5, G - 1.5, 1.8, '#2A2420'); px.disc(x + 14.5, G - 1.5, 1.8, '#2A2420');
          const steam = kind === 'noodles' || kind === 'tea' || kind === 'crepe';
          for (let k = 0; k < 3; k++) {
            const ix = x + 3 + k * 5;
            if (kind === 'noodles') { px.rect(ix, G - 11, 3, 2, '#F4F4F4'); px.set(ix + 1, G - 12, '#F2C83A'); }
            else if (kind === 'tea') { px.rect(ix + 1, G - 12, 1, 3, '#B5402A'); px.set(ix + 1, G - 12, '#F4E8D8'); px.set(ix, G - 10, '#C8C8D0'); px.set(ix + 2, G - 10, '#C8C8D0'); }
            else if (kind === 'icecream') { px.set(ix + 1, G - 10, '#D8A868'); px.set(ix + 1, G - 11, '#D8A868'); px.rect(ix, G - 13, 3, 2, PAL[k + 1]); }
            else if (kind === 'candy') { px.rect(ix + 1, G - 12, 1, 3, '#F4F4F4'); px.disc(ix + 1.5, G - 14, 2, '#F8A8D0'); }
            else { px.rect(ix, G - 10, 4, 1, '#3A3A3A'); px.set(ix + 1, G - 11, '#E8C070'); px.set(ix + 2, G - 11, '#E8C070'); }
            if (steam) px.set(ix + 1 + Math.round(Math.sin(t * 2 + k)), G - 13 - ((t * 6 + k * 3) % 7), '#E8E8F0');
          }
          hit(J, x - 2, G - 22, 22, 22, eat);
        },
        poke: eat,
      };
      return st;
    },
  },

  photo: {
    lands: ['city', 'boulevard', 'neon', 'market', 'beach', 'fair', 'tower', 'oldies', 'jazz', 'canyon', 'desert', 'savanna'],
    make(J) {
      const look = personLook(seed()), stopX = J.mx + 36;
      let wx = ahead(J, 8), stage = 'in', timer = 0;
      J.line('photo_start');
      const snap = () => { if (stage !== 'pose' && stage !== 'in') return; stage = 'snap'; timer = 0; J.flash = 4; J.cheer = 30; J.line('photo_done'); };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (stage === 'in') { st.speed = approach(x, stopX); if (x - stopX < 4) { stage = 'pose'; timer = 0; J.say('heart', 40); } }
          else if (stage === 'pose') { J.cheer = 4; if ((timer = up20(timer)) > sec(3)) snap(); }
          else if (stage === 'snap') { st.speed = 0; if ((timer = up20(timer)) > sec(2.2)) { stage = 'done'; st.speed = 1; } }
          return x > -20;
        },
        ground(px) {
          const G = J.L.G, x = at(J, wx);
          drawPerson(px, x, G - 10, { ...look, flip: true });
          px.rect(x - 3, G - 8, 3, 2, '#2A2A30'); px.set(x - 3, G - 8, '#8AB0D8');
          if (stage === 'snap' && timer < 3) px.dither(x - 9, G - 13, 9, 9, '#FFFFFF', 0.8);
          hit(J, x - 4, G - 12, 10, 12, snap);
        },
        top(px) {   // the photo itself, for a moment: a white frame, wider at the bottom, with the time
          if (stage !== 'snap' || timer < 3 || timer > sec(1.9)) return;
          const W = px.w, paper = '#F6F2EA';
          px.rect(0, 0, W, 3, paper); px.rect(0, H - 9, W, 9, paper); px.rect(0, 0, 3, H, paper); px.rect(W - 3, 0, 3, H, paper);
          drawText(px, J.clock(), W - 26, H - 7, '#8A8070');
        },
        poke: snap,
      };
      return st;
    },
  },

  puddle: {
    lands: ['rain', 'jazz', 'tower'],
    ok: (c, J) => J.mode === 'walk',
    make(J) {
      const stopX = J.mx + 13;
      let wx = ahead(J, 6), stage = 'in', timer = 0, splashed = 0;
      J.line('puddle_start');
      const jump = () => { if (stage !== 'in' && stage !== 'wait') return; stage = 'jump'; timer = 0; J.hop = J.hopMax = 14; J.hopH = 10; };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (stage === 'in') { st.speed = approach(x, stopX, 30); if (x - stopX < 3) { stage = 'wait'; timer = 0; } }
          else if (stage === 'wait') { if ((timer = up20(timer)) > sec(3)) jump(); }
          else if (stage === 'jump') {
            timer++;
            timer = up20(timer - 1); st.speed = timer < 14 ? 2.6 : timer < sec(1.6) ? 0 : 1;
            if (timer >= 14 && !splashed++) { const hb = J.heroBox; J.burst(hb.x + 5, J.L.G - 1, 'splash', 34); J.burst(hb.x + 5, J.L.G - 1, 'splash', 20); J.line('puddle_splash'); J.cheer = 20; J.say('!', 30); }
            if (timer > sec(1.6)) stage = 'done';
          }
          return x > -30;
        },
        ground(px, t) {
          const G = J.L.G, x = at(J, wx);
          for (let i = 0; i < 22; i++) { const d = Math.abs(i - 11) / 11, hgt = d < 0.7 ? 2 : 1; px.rect(x + i, G - 1, 1, hgt, '#2E3A5A'); }
          for (let k = 0; k < 3; k++) { const rx = x + 4 + ((k * 7 + Math.floor(t * 3)) % 15); px.set(rx, G - 1, '#8A9AC8'); px.set(rx + 1, G - 1, '#8A9AC8'); }
          px.rect(x + 3, G - 1, 6, 1, '#4A5A8A');
          hit(J, x - 2, G - 6, 26, 8, jump);
        },
        poke: jump,
      };
      return st;
    },
  },

  // ---------------------------------------------------------------- on the water

  fishing: {
    lands: ['sea', 'bosphorus', 'canal', 'fjord'],
    make(J) {
      let stage = 'cast', timer = sec(1.5), fly = 0, caught = null, splashed = 0;
      J.line('fishing_start');
      const reel = () => {
        if (stage !== 'bite') return;
        stage = 'catch'; fly = 0; caught = Math.random() < 0.7 ? 'fish' : 'boot';
        J.line(caught === 'fish' ? 'fishing_fish' : 'fishing_boot');
        if (caught === 'fish') { J.giveNotes(4, J.mx + 30, J.L.G - 4); J.cheer = 24; } else J.say('?', 30);
      };
      const st = {
        speed: 0,
        step(J) {
          if (stage === 'cast' && (timer -= F20) <= 1e-6) { stage = 'wait'; timer = sec(rand(3, 6)); }
          else if (stage === 'wait' && (timer -= F20) <= 1e-6) { stage = 'bite'; timer = sec(6); J.line('fishing_bite'); J.say('!', 40); }
          else if (stage === 'bite' && (timer -= F20) <= 1e-6) reel();
          else if (stage === 'catch' && (fly = up20(fly)) > sec(2.8)) { stage = 'done'; st.speed = 1; }
          return stage !== 'done';
        },
        front(px, t) {
          const hb = J.heroBox;
          if (!hb) return;
          const wy = J.L.G + (WATER[J.land] ?? 2), tx = hb.x + 19, ty = hb.y - 7, bx = tx + 12;
          px.line(hb.x + 9, hb.y + 4, tx, ty, '#8A5A2A');
          if (stage === 'cast') {   // the line flies out
            const p = 1 - timer / sec(1.5), lx = tx + (bx - tx) * p, ly = ty + (wy - ty) * p * p - Math.sin(p * Math.PI) * 6;
            px.line(tx, ty, lx, ly, '#E8E8E8');
            return;
          }
          if (stage === 'wait' || stage === 'bite') {
            const dip = stage === 'bite' ? (Math.floor(t * 8) % 2) + 1 : 0, by = wy + Math.round(Math.sin(t * 2)) + dip;
            px.line(tx, ty, bx, by - 1, '#E8E8E8');
            px.set(bx, by - 1, '#E2553A'); px.set(bx, by, '#F4F4F4');
            if (stage === 'bite') { px.set(bx - 2, by + 1, '#CFE8FF'); px.set(bx + 2, by + 1, '#CFE8FF'); hit(J, 0, 0, J.W, H, reel); }
            return;
          }
          if (stage !== 'catch') return;
          // up it comes, a moment over the radio's head, then back into the water
          const up = sec(1), hold = sec(1.8), down = sec(2.6);
          let x, y;
          if (fly < up) { const p = fly / up; x = bx + (hb.x + 8 - bx) * p; y = wy + (hb.y - 10 - wy) * p - Math.sin(p * Math.PI) * 10; }
          else if (fly < hold) { x = hb.x + 8 + Math.round(Math.sin(t * 14)); y = hb.y - 10; }
          else if (fly < down) { const p = (fly - hold) / (down - hold); x = hb.x + 8 + (bx + 10 - hb.x - 8) * p; y = hb.y - 10 + (wy - hb.y + 10) * p - Math.sin(p * Math.PI) * 10; }
          else { if (!splashed++) J.burst(bx + 10, wy, 'splash', 12); return; }
          if (fly < hold) px.line(tx, ty, x + 2, y, '#E8E8E8');
          if (caught === 'fish') px.sprite(FISH[Math.floor(t * 8) % 2], x, y, { X: '#7AD8FF' });
          else { px.rect(x, y, 3, 4, '#5A3A22'); px.rect(x, y + 3, 5, 2, '#5A3A22'); px.set(x + 4, y + 4, '#3A2A1A'); }
        },
        poke: reel,
      };
      return st;
    },
  },

  bottle: {
    lands: ['sea', 'bosphorus', 'canal', 'fjord', 'beach'],
    make(J) {
      const beach = J.land === 'beach';
      let x = J.W + 6, opened = 0;
      const wy = () => (beach ? 52 : J.L.G + (WATER[J.land] ?? 2));
      J.line('bottle_start');
      const open = () => { if (opened) return; opened = 1; J.line('bottle_open'); J.giveNotes(3, x, wy() - 4); J.say('heart', 40); J.burst(x + 1, wy() - 3, 'sparkle', 10); };
      return {
        step(J) {
          if (!opened) { x -= 0.2 * F20 + J.speed * (beach ? 0.25 : 0.6) / FPS; if (!beach && x < J.mx + 8) open(); }
          else opened = up20(opened);
          return opened ? opened < sec(5) : x > -10;
        },
        front(px, t) {
          if (opened) {   // the rolled-up letter, read over the radio's head
            const hb = J.heroBox;
            if (!hb || opened > sec(4)) return;
            const sx = hb.x - 3, sy = hb.y - 20 - Math.max(0, 8 - opened);
            px.rect(sx, sy, 17, 9, '#F3E6CC'); px.rect(sx - 1, sy, 1, 9, '#C9A87A'); px.rect(sx + 17, sy, 1, 9, '#C9A87A');
            for (let j = 0; j < 3; j++) for (let i = 2; i < 15; i++) if ((i + j * 3) % 5 !== 0) px.set(sx + i, sy + 2 + j * 2, '#8A7050');
            return;
          }
          const y = wy() + Math.round(Math.sin(t * 2.2));
          px.sprite(BOTTLE, x, y - 5, { c: '#C9A04A', g: '#5AA87A', p: '#F3E6CC' });
          if (Math.floor(t * 3) % 3 === 0) px.set(x - 1, y + 1, '#CFE8FF');
          hit(J, x - 6, y - 10, 15, 14, open);
        },
        poke: open,
      };
    },
  },

  gondola: {
    lands: ['canal'],
    make(J, c) {
      const venice = c.flag === 'IT' && !!c.traits?.has('venice'), man = personLook(seed());
      let x = J.W + 10;
      J.line(venice ? 'gondola_start' : 'flowers_start');
      return {
        step(J, c, e) {
          x -= 0.25 * F20 + J.speed * 0.7 / FPS;
          if (venice && e.onset && Math.random() < 0.3 && J.notes.length < 10) J.notes.push({ x: x + 22, y: 60, vx: 0.1, vy: -0.4, life: 0, c: pick(Math.random, PAL) });
          return x > -40;
        },
        front(px, t) {
          const y = 75 + Math.round(Math.sin(t * 1.5)), xx = Math.round(x);
          if (venice) {
            for (let i = 0; i < 32; i++) { const lift = i < 4 ? 4 - i : i > 27 ? i - 27 : 0; px.rect(xx + i, y - 2 - lift, 1, 2 + (lift ? 0 : 1), '#1A1A22'); }
            px.rect(xx + 30, y - 9, 2, 3, '#C9A04A'); px.rect(xx + 8, y - 4, 6, 2, '#8A2A2A');
            drawPerson(px, xx + 21, y - 13, { ...man, shirt: '#F4F4F4', vest: '#1A1A22', flip: true, step: 0 });
            px.rect(xx + 20, y - 14, 7, 1, '#E8C878'); px.rect(xx + 22, y - 15, 3, 1, '#E8C878');
            const a = Math.sin(t * 1.5) * 3; px.line(xx + 24, y - 9, xx + 18 + a, y + 2, '#8A5A2A');
          } else {
            px.rect(xx, y - 2, 30, 3, '#5A3A22'); px.rect(xx, y - 3, 30, 1, '#8A5A3A');
            for (let i = 1; i < 24; i++) { px.set(xx + i, y - 4 - (i % 2), PAL[Math.floor(i / 3) % 5]); px.set(xx + i, y - 5 - (i % 3 === 0 ? 1 : 0), i % 4 ? PAL[(Math.floor(i / 3) + 2) % 5] : '#3A8A3A'); }
            drawPerson(px, xx + 25, y - 13, { ...man, flip: true, step: 0 });
          }
          hit(J, xx - 2, y - 16, 36, 20, () => { J.burst(xx + 16, y - 10, 'heart', 6); J.say('heart', 30); });
        },
      };
    },
  },

  // ---------------------------------------------------------------- deserts, savannas and plains

  caravan: {
    lands: ['desert'],
    make(J, c) {
      let x = J.W + 4;
      const n = 5;
      J.line('caravan_start');
      return {
        step(J) { x -= 0.18 * F20 + J.speed * PAR.mid / FPS; return x + n * 16 > -14; },
        mid(px, t) {
          const night = c.phase === 'night', body = night ? '#3A3040' : '#8A5A3A', man = night ? '#2A2230' : '#3A2A22';
          for (let i = 0; i < n; i++) {
            const cx = Math.round(x + i * 16), fr = Math.floor(t * 3 + i) % 2;
            px.sprite(CAMEL[fr], cx, 56, { H: body, B: body, E: night ? body : '#1A1A1A' }, true);
            if (i % 2 === 0) { px.rect(cx + 8, 52, 2, 4, man); px.set(cx + 8, 51, man); px.set(cx + 9, 51, i === 0 ? '#E8DCC0' : man); }
            else px.rect(cx + 7, 54, 4, 2, night ? '#4A3A44' : '#B5302A');
            if (i > 0) px.line(cx - 3, 59, cx + 1, 58, '#5A4A3A');
          }
        },
      };
    },
  },

  sandstorm: {
    lands: ['desert', 'canyon', 'savanna'],
    make(J) {
      let life = 0;
      const len = sec(16);
      J.line('sandstorm_start');
      const st = {
        speed: 0.4, weather: true,
        step() { life = up20(life); st.speed = life > len * 0.8 ? 1 : 0.4; return life < len; },
        top(px, t) {
          const k = Math.sin(Math.PI * Math.min(1, life / len)) ** 0.7 * 0.5, sh = Math.floor(t * 40);
          for (let y = 0; y < H; y++) for (let x = 0; x < px.w; x++) if (bayer(x + sh, y) < k) px.set(x, y, y % 3 ? '#D8A868' : '#C89858');
          for (let i = 0; i < px.w / 2 * k; i++) { const y = Math.floor(noise(i, 1, 21) * H), xx = ((noise(i, 2, 21) * px.w * 3 - t * 110) % px.w + px.w) % px.w; px.line(xx, y, xx + 4, y, '#F0D0A0'); }
        },
        end(J) { J.line('sandstorm_end'); },
      };
      return st;
    },
  },

  waterhole: {
    lands: ['savanna'],
    make(J, c) {
      let wx = ahead(J, 20, PAR.mid), stopped = 0, spray = 0, bye = 0;
      J.line('waterhole_start');
      const squirt = () => { spray = 24; J.burst(at(J, wx, PAR.mid) + 40, 52, 'splash', 16); };
      const st = {
        speed: 1,
        step(J, c, e) {
          const x = at(J, wx, PAR.mid);
          if (stopped < sec(12)) { st.speed = approach(x + 22, J.mx + 26, 40); if (x + 22 - (J.mx + 26) < 5) stopped = up20(stopped); }
          else { st.speed = 1; if (!bye++) J.line('waterhole_end'); stopped = up20(stopped); }
          if (spray > 0) spray = spray - F20 > 1e-6 ? spray - F20 : 0;
          if (e.drop) squirt();
          return x > -64;
        },
        mid(px, t) {
          const x = at(J, wx, PAR.mid), night = c.phase === 'night';
          for (let j = 0; j < 4; j++) px.rect(x + 6 - j * 3, 64 + j, 40 + j * 6, 1, j === 0 ? (night ? '#3A4A6A' : '#8AC8E8') : night ? '#1A2A44' : '#3A8AB8');
          for (let k = 0; k < 3; k++) px.set(x + 12 + ((k * 11 + Math.floor(t * 2)) % 30), 65 + (k % 2), night ? '#5A6A8A' : '#CFE8FF');
          px.sprite(GIRAFFE, x + 2, 50 + Math.round(Math.sin(t * 1.1)), { H: '#E0A040', E: '#1A1A1A', N: '#E0A040', S: '#8A4A1A', T: '#5A3A1A' });
          for (let k = 0; k < 2; k++) {   // two zebras, heads down to drink
            const zx = x + 16 + k * 9, zy = 59;
            for (let i = 0; i < 6; i++) px.rect(zx + i, zy, 1, 3, i % 2 ? '#F4F4F4' : '#1A1A1A');
            px.rect(zx - 2, zy + 2, 2, 2, '#F4F4F4'); px.set(zx - 2, zy + 3, '#1A1A1A');
            for (const lx of [0, 2, 4]) px.rect(zx + lx, zy + 3, 1, 2, '#1A1A1A');
          }
          px.sprite(ELEPHANT, x + 34, 55, { G: '#8A8A90', D: '#6A6A70', E: '#1A1A1A', T: '#6A6A70' }, true);
          if (spray > 0) for (let k = 0; k < 4; k++) px.set(x + 34 - 2 + k, 52 - Math.round(Math.sin((24 - spray + k) / 6) * 6), '#9AD0F0');
          hit(J, x + 32, 52, 16, 12, squirt);
        },
        poke: squirt,
      };
      return st;
    },
  },

  migration: {
    lands: ['savanna', 'steppe'],
    make(J) {
      const horses = J.land === 'steppe';
      J.line(horses ? 'migration_horses' : 'migration_herd');
      const herd = Array.from({ length: 14 }, (_, i) => ({ x: -10 - i * 9 - rand(8), y: 57 + (i % 4) * 3 + Math.round(rand(2)), v: rand(1.0, 1.4), ph: rand(4), c: horses ? pick(Math.random, ['#8A5A2A', '#5A3A22', '#C8A070', '#2A2018', '#E8E0D0']) : i % 3 === 0 ? 'zebra' : '#4A4440' }));
      herd.sort((a, b) => a.y - b.y);
      return {
        step(J) { for (const a of herd) a.x += a.v * F20; return herd.some(a => a.x < J.W + 12); },
        mid(px, t) {
          for (const a of herd) {
            const x = Math.round(a.x), fr = Math.floor(t * 9 + a.ph) % 2, zebra = a.c === 'zebra';
            px.dither(x - 7, a.y + 5, 7, 2, '#C8A070', 0.3);
            px.sprite(HORSE[fr], x, a.y, { H: zebra ? '#F4F4F4' : a.c, E: '#1A1A1A', M: zebra ? '#1A1A1A' : '#2A1A12' });
            if (zebra) for (let i = 1; i < 8; i += 2) px.rect(x + i, a.y + 2, 1, 3, '#1A1A1A');
            if (!horses && !zebra) { px.set(x + 7, a.y - 1, '#C8C0B0'); px.set(x + 9, a.y - 1, '#C8C0B0'); }
          }
        },
      };
    },
  },

  sheep: {
    lands: ['steppe', 'train'],
    make(J) {
      const stopX = J.mx + (J.land === 'train' ? 44 : 22), shepherd = personLook(seed());
      const flock = Array.from({ length: 9 }, (_, i) => ({ dx: (i % 3) * 7 + rand(2), start: i * 0.35 + rand(0.3), baa: 0 }));
      let wx = ahead(J, 10), stage = 'in', timer = 0;
      J.line('sheep_start');
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (stage === 'in') { st.speed = approach(x, stopX, 40); if (x - stopX < 4) { stage = 'cross'; timer = 0; } }
          else if (stage === 'cross') { st.speed = 0; if ((timer = up20(timer)) > sec(6.5)) { stage = 'go'; st.speed = 1; J.line('sheep_end'); } }
          for (const s of flock) if (s.baa > 0) s.baa = s.baa - F20 > 1e-6 ? s.baa - F20 : 0;
          return stage !== 'go' || x > -40;
        },
        front(px, t) {
          if (stage === 'go') return;
          const G = J.L.G, x = at(J, wx), p = stage === 'cross' ? timer / 20 : 0;
          for (const s of flock) {   // walking across the road, toward you
            const k = clamp((p - s.start) / 2.6);   // before they cross they wait in a bunch at the roadside
            if (k >= 1) continue;
            const y = Math.round(G - 14 + k * (H - G + 18)), fr = Math.floor(t * 6 + s.dx) % 2;
            px.sprite(SHEEP[fr], x + s.dx, y, { W: '#F4F0E6', K: '#2A2420', L: '#2A2420' });
            if (s.baa > 0) drawText(px, '!', x + s.dx + 2, y - 7, '#F4F4F4', '#1F1A16');
            hit(J, x + s.dx - 2, y - 2, 10, 8, () => { s.baa = 20; J.say('heart', 20); });
          }
          const k = clamp((p - 3.6) / 2.6);
          if (k < 1) { const y = Math.round(G - 16 + k * (H - G + 18)); dalgaPerson(px, x + 10, y, { ...shepherd, step: Math.floor(t * 5) % 3 }, t * 5 % 1); px.rect(x + 15, y - 2, 1, 12, '#8A6A4A'); px.set(x + 14, y - 3, '#8A6A4A'); }
        },
        poke() { for (const s of flock) s.baa = 20; },
      };
      return st;
    },
  },

  // ---------------------------------------------------------------- the far north, forests and snow

  northern: {
    lands: ['fjord', 'snow', 'forest'],
    ok: (c, J) => (J.night || c.phase !== 'day') && auroraSky(c),
    make(J) {
      let life = 0;
      const len = sec(26);
      J.line('aurora_start'); return { step() { return (life = up20(life)) < len; }, sky(px, t, f, e) { /* the website's, with `++life`:
      return {
        step() { return ++life < len; },
        sky(px, t, f, e) {
          */ const k = Math.sin(Math.PI * life / len);
          for (let x = 0; x < px.w; x++) {
            const top = 6 + Math.sin(x * 0.045 + t * 0.7) * 5 + Math.sin(x * 0.13 - t * 1.2) * 2, h = (12 + e.level * 10 + Math.sin(x * 0.08 + t) * 3) * k;
            for (let j = 0; j < h; j++) { const d = j / h, y = Math.round(top + j); if (bayer(x, y) < (1 - d) * (0.6 + (e.beatAge < 2 ? 0.3 : 0)) * k) px.set(x, y, d < 0.3 ? '#9AFFC8' : d < 0.7 ? '#3AD8A0' : '#8A5AE0'); }
          }
        },
      };
    },
  },

  campfire: {
    lands: ['forest'],
    make(J, c) {
      const stopX = J.mx + 34;
      const animals = [{ k: 'fox', dx: 9, at: 1.5 }, { k: 'rabbit', dx: -10, at: 3 }, { k: 'deer', dx: 17, at: 5.5 }, { k: 'rabbit', dx: -5, at: 7 }, { k: 'owl', dx: 26, at: 4 }];
      let wx = ahead(J, 10), stop = 0, bye = 0;
      J.line('campfire_start');
      const st = {
        speed: 1,
        step(J, c, e) {
          const x = at(J, wx);
          if (stop < sec(16)) { st.speed = approach(x, stopX, 40); if (x - stopX < 5) stop = up20(stop); }
          else { st.speed = 1; if (!bye++) J.line('campfire_end'); stop = up20(stop); }
          if (x > -6 && x < J.W && Math.random() < chance20(0.2 + e.level * 0.3)) J.parts.push({ x: x + rand(-1, 1), y: J.L.G - 7, vx: rand(-0.3, 0.3), vy: rand(-0.9, -0.5), g: 0, life: 0, max: 18, c: '#FFB86A' });
          for (const a of animals) if (a.love > 0) a.love = a.love - F20 > 1e-6 ? a.love - F20 : 0;
          return x > -40;
        },
        ground(px, t, f, e) {
          const G = J.L.G, x = at(J, wx), seen = stop / 20;
          if (c.phase !== 'day') for (let j = -12; j <= 3; j++) px.dither(x - 20, G + j - 2, 40, 1, '#6A4A1A', 0.14 * (1 - Math.abs(j + 4) / 14));
          px.rect(x - 4, G - 2, 9, 1, '#5A3A22'); px.line(x - 4, G - 1, x + 4, G - 3, '#6A4A2A'); px.line(x - 4, G - 3, x + 4, G - 1, '#6A4A2A');
          const h = 4 + Math.round(e.level * 4 + Math.sin(t * 9) * 1.5);
          for (let j = 0; j < h; j++) { const w = Math.max(0, 2 - Math.floor(j / 2)); px.rect(x - w + Math.round(Math.sin(t * 7 + j)), G - 3 - j, w * 2 + 1, 1, j < 2 ? '#FFE08A' : j < 4 ? '#F2B23E' : '#E2553A'); }
          for (const a of animals) {
            if (seen < a.at) continue;
            const ax = x + a.dx, hop = e.beatAge < 2 && a.k === 'rabbit' ? -1 : 0;
            if (a.k === 'fox') px.sprite(FOX, ax, G - 6, { X: '#D8702A', E: '#1A1A1A', T: '#D8702A', W: '#F4F4F4' });
            else if (a.k === 'rabbit') px.sprite(RABBIT, ax, G - 6 + hop, { X: '#C8B8A8', E: '#1A1A1A' }, true);
            else if (a.k === 'deer') px.sprite(DEER[0], ax, G - 8, { A: '#6A4A2A', H: '#A8703A', E: '#1A1A1A', T: '#F4F4F4' });
            else { px.rect(ax - 3, G - 22, 11, 1, '#3A2A1E'); px.sprite(OWL, ax, G - 27, { O: '#8A6A4A', Y: Math.floor(t * 0.7) % 6 === 0 ? '#8A6A4A' : '#F2D23E', B: '#C8A880' }); }
            if (a.love > 0) px.sprite(['X.X', 'XXX', '.X.'], ax + 1, (a.k === 'owl' ? G - 31 : G - 11) - Math.floor((20 - a.love) / 5), { X: '#FF6A8E' });
            hit(J, ax - 2, a.k === 'owl' ? G - 29 : G - 10, 12, 10, () => { a.love = 20; J.say('heart', 24); });
          }
        },
        poke() { for (const a of animals) a.love = 20; },
      };
      return st;
    },
  },

  snowman: {
    lands: ['snow'],
    make(J) {
      let wx = J.cam + J.mx + 36, stage = 0, timer = 0;
      J.line('snowman_start');
      const roll = () => {
        if (stage >= 5) return;
        stage++; timer = 0;
        J.burst(at(J, wx) + 5, J.L.G - 2 - stage * 4, 'sparkle', 6);
        if (stage === 5) { J.line('snowman_done'); J.cheer = 24; J.giveNotes(3, at(J, wx), J.L.G - 22); }
      };
      const st = {
        speed: 0,
        step() { if (stage < 5 && (timer = up20(timer)) > sec(3.2)) roll(); if (stage === 5 && (timer = up20(timer)) > sec(3)) st.speed = 1; return at(J, wx) > -16; },
        ground(px, t) {
          const G = J.L.G, x = at(J, wx) + 5;
          if (stage === 0) { px.disc(x, G - 1, 2, '#F4F8FF'); }
          if (stage >= 1) { px.disc(x, G - 4, 4.4, '#F4F8FF'); px.dither(x - 4, G - 5, 9, 5, '#C8D4F0', 0.3); }
          if (stage >= 2) px.disc(x, G - 11, 3.4, '#F4F8FF');
          if (stage >= 3) px.disc(x, G - 17, 2.6, '#F4F8FF');
          if (stage >= 4) { px.set(x - 1, G - 18, '#1A1A1A'); px.set(x + 1, G - 18, '#1A1A1A'); px.rect(x + 1, G - 17, 3, 1, '#F28A3E'); px.set(x, G - 12, '#1A1A1A'); px.set(x, G - 10, '#1A1A1A'); }
          if (stage >= 5) {
            px.rect(x - 3, G - 20, 7, 1, '#1A1A22'); px.rect(x - 2, G - 23, 5, 3, '#1A1A22'); px.rect(x - 2, G - 21, 5, 1, '#B5302A');
            px.rect(x - 3, G - 15, 7, 1, '#E2553A'); px.rect(x + 2, G - 14, 2, 3, '#E2553A');
            px.line(x - 3, G - 11, x - 7, G - 14 - (Math.floor(t * 2) % 2), '#6A4A2A'); px.line(x + 3, G - 11, x + 7, G - 13, '#6A4A2A');
          }
          hit(J, x - 7, G - 24, 15, 24, roll);
        },
        poke: roll,
      };
      return st;
    },
  },

  // ---------------------------------------------------------------- roads, rails and tracks

  roadtrip: {
    lands: ['highway', 'canyon', 'synthwave'],
    make(J) {
      const look = personLook(seed()), stopX = J.mx + 26;
      let wx = ahead(J, 10), stage = 'wait', timer = 0;
      J.line('roadtrip_start');
      let st;
      const pickUp = () => { if (stage !== 'wait') return; stage = 'ride'; timer = 0; st.rider = look; J.line('roadtrip_in'); J.cheer = 16; J.burst(J.mx - 4, J.L.G - 18, 'heart', 5); };
      st = {
        speed: 1, rider: null,
        step(J) {
          if (stage === 'wait') { const x = at(J, wx); st.speed = approach(x, stopX, 40); if (x - stopX < 4 && (timer = up20(timer)) > sec(3)) pickUp(); return x > -10; }
          if (stage === 'ride') { st.speed = 1; if ((timer = up20(timer)) > sec(22)) { stage = 'drop'; st.rider = null; wx = J.cam + J.mx - 12; J.line('roadtrip_out'); } return true; }
          return at(J, wx) > -12;
        },
        ground(px, t) {
          const G = J.L.G, x = at(J, wx);
          if (stage === 'wait') {
            drawPerson(px, x, G - 10, { ...look, flip: true, arm: 'up' });
            px.rect(x - 7, G - 9, 6, 4, '#C8A070'); px.rect(x - 6, G - 8, 4, 1, '#2A2420'); px.rect(x - 6, G - 6, 3, 1, '#2A2420');
            hit(J, x - 8, G - 13, 15, 14, pickUp);
          } else if (stage === 'drop') drawPerson(px, x, G - 10, { ...look, flip: true, arm: Math.floor(t * 4) % 2 ? 'up' : null });
        },
        poke: () => pickUp(),
      };
      return st;
    },
  },

  race: {
    lands: ['boulevard'],
    make(J) {
      let fin = false;
      const riders = Array.from({ length: 5 }, (_, i) => ({ x: -20 - i * 22, v: rand(0.5, 0.85), jersey: ['#F2D23E', '#E2553A', '#3A7BD5', '#3AA197', '#F4F4F4'][i], bike: pick(Math.random, ['#1A1A1A', '#B5302A', '#C8C8C8']), look: personLook(seed()) }));
      J.line('race_start');
      return {
        speed: 1.6,
        step(J, c, e) {
          for (const r of riders) r.x += (r.v + (e.beatAge < 2 ? 0.2 : 0)) * F20;
          if (riders.every(r => r.x > J.W + 4)) { fin = true; J.line('race_end'); J.cheer = 20; J.burst(J.W * 0.6, 10, 'confetti', 30); }
          return !fin;
        },
        ground(px, t) {
          const G = J.L.G;
          for (const r of riders) {
            const x = Math.round(r.x);
            drawBike(px, x, G - 1, t * 1.3, r.bike, false);
            px.line(x + 4, G - 13, x + 9, G - 16, r.jersey); px.line(x + 4, G - 14, x + 9, G - 17, r.jersey); px.line(x + 4, G - 12, x + 8, G - 15, r.jersey);
            px.rect(x + 3, G - 12, 3, 2, '#1A1A22'); px.line(x + 5, G - 11, x + 7, G - 6, r.look.skin);
            px.disc(x + 10.5, G - 18.5, 1.6, r.look.skin); px.rect(x + 9, G - 21, 4, 1, r.jersey);
            px.line(x + 9, G - 15, x + 12, G - 13, r.look.skin);
            hit(J, x - 2, G - 22, 20, 22, () => { J.burst(x + 8, G - 22, 'confetti', 12); J.cheer = 10; });
          }
        },
      };
    },
  },

  station: {
    lands: ['train'],
    make(J, c) {
      const name = canRender(c.place) ? c.place : canRender(c.name) ? c.name : '';
      const people = Array.from({ length: 4 }, (_, i) => ({ dx: 4 + i * 9 + rand(3), look: personLook(seed()), walk: 0, start: 1 + i * 0.9 }));
      let wx = ahead(J, 40), stage = 'in', timer = 0;
      J.line('station_arrive');
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (stage === 'in') { st.speed = approach(x, J.mx - 30, 80); if (x - (J.mx - 30) < 4) { stage = 'stop'; timer = 0; } }
          else if (stage === 'stop') {
            st.speed = 0; timer = up20(timer);
            for (const p of people) if (timer > sec(p.start)) p.walk = up20(p.walk);
            if (timer > sec(7)) { stage = 'out'; J.line('station_leave'); J.say('!', 30); st.speed = 0.2; }
          } else st.speed = Math.min(1, st.speed + 0.01 * F20);
          return x > -110;
        },
        mid(px) {   // the station: a canopy on posts and a sign with the city's name, behind the train
          const x = at(J, wx), G = J.L.G;
          px.rect(x - 14, 30, 96, 3, '#5A3A2A'); px.rect(x - 14, 33, 96, 1, '#3A2A1E');
          for (let i = 0; i < 96; i += 4) px.set(x - 14 + i, 34, '#C9A04A');
          for (const pxp of [x - 10, x + 26, x + 62, x + 78]) px.rect(pxp, 34, 2, G - 36, '#3A3A44');
          const w = Math.max(30, textWidth(name) + 10), sx = x + 34 - Math.round(w / 2);
          px.rect(sx + 4, 22, 1, 8, '#3A3A44'); px.rect(sx + w - 5, 22, 1, 8, '#3A3A44');
          px.rect(sx - 1, 12, w + 2, 11, '#EDE8DC'); px.rect(sx, 13, w, 9, '#1E3A6A');
          if (name) drawText(px, name, sx + 5, 15, '#F4F4F4');
        },
        front(px, t) {   // the platform in front of the train, and the people waiting on it
          const x = at(J, wx), G = J.L.G;
          px.rect(x - 14, G + 2, 96, 3, '#8A8478'); px.rect(x - 14, G + 2, 96, 1, '#F2C83A'); px.rect(x - 14, G + 5, 96, 1, '#5A5448');
          for (const p of people) {
            const walk = Math.min(p.walk, sec(1.2)), px0 = Math.round(x + p.dx - walk * 0.35);
            if (p.walk >= sec(1.2)) continue;   // on board
            dalgaPerson(px, px0, G - 8, { ...p.look, flip: true, step: p.walk ? Math.floor(t * 5) % 3 : 0, arm: !p.walk && stage === 'in' && Math.floor(t * 2 + p.dx) % 3 === 0 ? 'up' : null }, p.walk ? t * 5 % 1 : null);
            if (p.dx < 10) { px.rect(px0 - 3, G - 3, 3, 3, '#6A4A2A'); px.set(px0 - 2, G - 4, '#6A4A2A'); }
          }
        },
      };
      return st;
    },
  },

  // ---------------------------------------------------------------- special places

  wedding: {
    lands: ['halay'],
    make(J) {
      let x = J.W + 4, life = 0, gold = 0;
      J.line('wedding_start');
      const pin = () => {
        J.burst(x + 5, J.L.G - 14, 'confetti', 20);
        for (let k = 0; k < 2; k++) J.collect({ x: x + 3 + k * 4, y: J.L.G - 14, gold: true });
        if (!gold++) J.line('wedding_gold');
      };
      return {
        step(J, c, e) { life = up20(life); if (x > J.mx + 22) x -= 0.4 * F20; if (e.beat && Math.random() < 0.2) J.burst(x + 6, J.L.G - 16, 'confetti', 8); return life < sec(26); },
        ground(px, t, f, e) {
          const G = J.L.G, arrived = x <= J.mx + 22.5, step = arrived ? e.beats % 2 : Math.floor(t * 5) % 3, xx = Math.round(x);
          dalgaPerson(px, xx, G - 10, { skin: '#E2B48A', hair: '#2A1A12', dress: '#F8F4F0', veil: '#FFFFFF', flip: true, step }, arrived ? null : t * 5 % 1);
          px.set(xx - 1, G - 6, '#E2553A'); px.set(xx - 1, G - 5, '#F2B23E'); px.set(xx - 2, G - 6, '#F4A8C8');
          dalgaPerson(px, xx + 7, G - 10, { skin: '#C8946A', hair: '#1A1A1A', shirt: '#F4F4F4', vest: '#1A1A22', pants: '#1A1A22', flip: true, step, arm: e.beatAge < 3 ? 'up' : null }, arrived ? null : t * 5 % 1);
          hit(J, xx - 3, G - 13, 18, 14, pin);
        },
        poke: pin,
        end(J) { J.line('wedding_end'); },
      };
    },
  },

  lighters: {
    lands: ['rock'],
    make(J) {
      let life = 0;
      const len = sec(22);
      J.line('lighters_start'); return { step() { return (life = up20(life)) < len; }, front(px, t) { /* the website's, with `++life`:
      return {
        step() { return ++life < len; },
        front(px, t) {
          */ const k = Math.min(1, life / sec(3), (len - life) / sec(3)), n = Math.round(px.w / 6 * k);
          for (let i = 0; i < n; i++) {
            const bx = noise(i, 1, 41) * px.w, x = Math.round(bx + Math.sin(t * 1.6 + bx * 0.05) * 2), y = Math.round(66 + noise(i, 2, 41) * 10);
            if (noise(i, 3, 41) < 0.5) { px.rect(x, y, 2, 3, '#1A1A22'); px.rect(x, y, 2, 1, '#E8F4FF'); px.dither(x - 2, y - 2, 6, 5, '#8AB0FF', 0.2); }
            else { px.rect(x, y, 1, 3, '#8A8A90'); px.set(x, y - 1, '#F2B23E'); px.set(x, y - 2 - (Math.floor(t * 8 + i) % 2), '#FFE08A'); }
          }
        },
      };
    },
  },

  swing: {
    lands: ['jazz', 'oldies'],
    make(J) {
      const a = personLook(seed()), b = personLook(seed());
      let wx = ahead(J, -36);
      J.line('swing_start');
      return {
        speed: 0.6,
        step(J) { return at(J, wx) > -20; },
        ground(px, t, f, e) {
          const G = J.L.G, x = at(J, wx), turn = e.beats % 4, dx = turn === 2 ? 6 : 0;
          drawPerson(px, x + dx, G - 10 - (e.beatAge < 2 ? 1 : 0), { ...a, flip: turn >= 2, step: e.beats % 3, arm: 'up' });
          drawPerson(px, x + 6 - dx, G - 10, { ...b, dress: b.vest, flip: turn < 2, step: (e.beats + 1) % 3, arm: turn % 2 ? 'up' : null });
          hit(J, x - 2, G - 12, 16, 13, () => { J.burst(x + 5, G - 14, 'heart', 5); J.cheer = 12; });
        },
      };
    },
  },

  caller: {
    lands: ['studio'],
    make(J) {
      let life = 0, answered = 0;
      J.line('caller_ring');
      const answer = () => { if (answered) return; answered = 1; J.line('caller_hi'); J.say('heart', 50); J.mouth = 30; J.giveNotes(2, Math.round(J.W * 0.42), 50); };
      return {
        step() { life = up20(life); if (!answered && life > sec(8)) answer(); if (answered) answered = up20(answered); return !answered || answered < sec(6); },
        front(px, t) {
          const x = Math.round(px.w * 0.42), y = 54, ring = !answered && Math.floor(t * 10) % 2;
          px.rect(x + (ring ? 1 : 0), y, 7, 3, '#2A2A33'); px.rect(x + 1 + (ring ? 1 : 0), y - 1, 5, 1, '#3A3A44');
          px.set(x + 3, y + 1, answered ? '#3AA197' : Math.floor(t * 4) % 2 ? '#E2553A' : '#5A1A14');
          if (ring) { px.set(x - 2, y - 2, '#F2B23E'); px.set(x + 9, y - 2, '#F2B23E'); px.set(x - 3, y - 4, '#F2B23E'); px.set(x + 10, y - 4, '#F2B23E'); }
          hit(J, x - 4, y - 5, 15, 10, answer);
        },
        poke: answer,
      };
    },
  },

  guest: {   // a musician drops by the studio and plays along
    lands: ['studio'],
    make(J) {
      const look = personLook(seed()), seat = Math.round(J.W * 0.62);
      let x = J.W + 6, life = 0, solo = 0, bye = 0;
      J.line('guest_start');
      const play = () => { solo = sec(2); for (let k = 0; k < 6; k++) J.notes.push({ x: x + 2, y: J.L.G - 10, vx: rand(-0.4, 0.4), vy: rand(-0.7, -0.3), life: 0, c: pick(Math.random, PAL) }); J.cheer = 12; };
      return {
        step(J, c, e) {
          life++;
          life = up20(life - 1); if (life < sec(20)) { if (x > seat) x -= 0.6 * F20; } else { if (!bye++) J.line('guest_end'); x += 0.8 * F20; }
          if (solo > 0) solo = solo - F20 > 1e-6 ? solo - F20 : 0;
          if (x <= seat && e.onset && Math.random() < (solo ? 0.8 : 0.25) && J.notes.length < 10) J.notes.push({ x: x - 3, y: J.L.G - 10, vx: -0.15, vy: -0.4, life: 0, c: pick(Math.random, PAL) });
          return x < J.W + 10;
        },
        ground(px, t, f, e) {
          const G = J.L.G, seated = x <= seat + 0.5 && life < sec(20), xx = Math.round(x);
          if (seated) { px.rect(xx - 1, G - 3, 7, 1, '#5A4A3A'); px.rect(xx + 2, G - 2, 1, 2, '#5A4A3A'); }
          dalgaPerson(px, xx, seated ? G - 13 : G - 10, { ...look, flip: true, sit: seated, step: seated ? 0 : Math.floor(t * 5) % 3, arm: seated && e.beatAge < 3 ? 'up' : null }, seated ? null : t * 5 % 1);
          px.rect(xx - 3, (seated ? G - 9 : G - 6), 4, 3, '#A8603A'); px.line(xx - 3, seated ? G - 9 : G - 6, xx - 8, seated ? G - 11 : G - 8, '#5A3A22');
          hit(J, xx - 8, G - 16, 16, 16, play);
        },
        poke: play,
      };
    },
  },

  penalty: {
    lands: ['stadium'],
    make(J) {
      let wx = ahead(J, 30), stage = 'walk', timer = 0, shot = null;
      J.line('penalty_start');
      const kick = () => { if (stage !== 'aim') return; stage = 'shot'; shot = { t: 0, hit: 0, score: Math.random() < 0.7, side: Math.random() < 0.5 ? -1 : 1 }; };
      const st = {
        speed: 1, mode: 'walk',
        step(J) {
          const x = at(J, wx);
          if (stage === 'walk') { st.speed = approach(x, J.mx + 54, 40); if (x - (J.mx + 54) < 4) { stage = 'aim'; timer = 0; J.line('penalty_aim'); } }
          else if (stage === 'aim') { if ((timer = up20(timer)) > sec(7)) kick(); }
          else if (stage === 'shot' && (shot.t = up20(shot.t)) >= 14 && !shot.hit++) {
            if (shot.score) { J.goal = 50; J.crowdWave = 60; J.cheer = 30; J.burst(J.W / 2, 10, 'confetti', 40); J.line('penalty_goal'); J.giveNotes(5, x + 10, J.L.G - 16); }
            else { J.line('penalty_save'); J.say('?', 30); }
          } else if (stage === 'shot' && shot.t > sec(3)) { stage = 'done'; st.speed = 1; st.mode = undefined; }
          return stage !== 'done' || x > -30;
        },
        ground(px, t) {
          const G = J.L.G, x = at(J, wx);
          for (let i = 1; i < 24; i += 2) for (let j = 1; j < 20; j += 2) px.set(x + i, G - 20 + j, '#C8C8D0');
          px.rect(x, G - 20, 1, 20, '#F4F4F4'); px.rect(x + 24, G - 20, 1, 20, '#F4F4F4'); px.rect(x, G - 20, 25, 1, '#F4F4F4');
          const dive = shot && shot.t > 6 ? (shot.score ? -shot.side : shot.side) * 6 : 0;
          const kx = x + 10 + (stage === 'aim' || stage === 'walk' ? Math.round(Math.sin(t * 3) * 5) : dive);
          drawPerson(px, kx, G - 10 - (shot && shot.t > 6 && shot.t < 18 ? 3 : 0), { skin: '#C8946A', shirt: '#F2D23E', vest: '#2A2A2A', pants: '#2A2A2A', hair: '#1A1A1A', arm: 'up', flip: true });
        },
        front(px) {
          if (stage === 'walk' || stage === 'done') return;
          const G = J.L.G, x = at(J, wx), bx0 = J.mx + 13, by0 = G - 3;
          let bx = bx0, by = by0;
          if (shot) {
            const p = Math.min(1, shot.t / 14), tx = shot.score ? x + 12 + shot.side * 8 : x + 12 + shot.side * 6, ty = G - 12;
            if (shot.t <= 14) { bx = bx0 + (tx - bx0) * p; by = by0 + (ty - by0) * p - Math.sin(p * Math.PI) * 6; }
            else if (shot.score) { bx = tx; by = Math.min(G - 3, ty + (shot.t - 14) * 0.6); }
            else { const q = shot.t - 14; bx = tx - q * 1.2; by = ty - q * 0.8 + q * q * 0.06; }
          }
          px.disc(bx + 1.5, by + 1.5, 1.8, '#FFFFFF'); px.set(Math.round(bx) + 1, Math.round(by) + 1, '#1A1A1A');
          if (stage === 'aim') hit(J, 0, 0, J.W, H, kick);
        },
        poke: kick,
      };
      return st;
    },
  },

  planet: {
    lands: ['space'],
    make(J, c) {
      const [base, dark] = pick(Math.random, [['#C86A4A', '#8A3A2A'], ['#6A8AC8', '#3A5A8A'], ['#8AC86A', '#4A8A3A'], ['#C8A04A', '#8A6A2A'], ['#A86AC8', '#6A3A8A']]);
      let x = J.W + 26, planted = 0;
      J.line('planet_start');
      const plant = () => { if (planted) return; planted = 1; J.line('planet_flag'); J.cheer = 24; J.burst(x, H - 18, 'sparkle', 14); J.giveNotes(3, x, H - 24); };
      return {
        step(J) { x -= (0.35 + J.speed * 0.01) * F20; if (!planted && x < J.mx + 30) plant(); if (planted) planted = up20(planted); return x > -30; },
        front(px, t) {
          const cy = H + 10, R = 24, xx = Math.round(x);
          px.disc(xx, cy, R, base); px.disc(xx + 6, cy + 4, R - 3, dark, 0.35);
          px.disc(xx - 9, cy - 14, 2.5, dark); px.disc(xx + 7, cy - 18, 1.6, dark); px.disc(xx + 13, cy - 9, 2, dark);
          px.arc(xx, cy, R, Math.PI * 1.15, Math.PI * 1.5, '#F4F4F4');
          if (planted) {
            const h = Math.min(12, Math.floor(planted / 2)), top = cy - R - h;
            px.rect(xx, top, 1, h, '#C8C8C8');
            if (h >= 12 && !drawFlag(px, c.flag, xx + 1, top, t)) { px.rect(xx + 1, top, 7, 4, '#E2553A'); px.set(xx + 3, top + 1, '#F2C83A'); px.set(xx + 4, top + 2, '#F2C83A'); }
          }
          hit(J, xx - R, cy - R - 14, R * 2, 22, plant);
        },
        poke: plant,
      };
    },
  },

  wreck: {
    lands: ['underwater'],
    make(J) {
      let wx = ahead(J, 10), opened = 0, wait = 0;
      J.line('wreck_start');
      const open = () => { if (opened) return; opened = 1; J.line('wreck_open'); for (let k = 0; k < 2; k++) J.collect({ x: at(J, wx) + 52 + k * 3, y: 64, gold: true }); J.cheer = 24; };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (!opened) { st.speed = approach(x + 50, J.mx + 14, 50); if (x + 50 - (J.mx + 14) < 5 && (wait = up20(wait)) > sec(6)) open(); } else st.speed = 1;
          if (opened) opened = up20(opened);
          if (TICK20 && J.f % 9 === 0 && x > -50 && x < J.W) J.burst(x + 18, 60, 'bubbles', 2);
          return x > -70;
        },
        ground(px, t) {
          const x = at(J, wx), y = 74;
          for (let i = 0; i < 46; i++) { const d = Math.abs(i - 23) / 23, h = Math.round((1 - d * d) * 9); px.rect(x + i, y - h, 1, h + 2, i % 5 === 0 ? '#3A2A1E' : '#4A3A2A'); }
          for (let i = 6; i < 40; i += 8) px.disc(x + i, y - 5, 1.2, '#1A3A4A');
          px.line(x + 22, y - 9, x + 34, y - 30, '#3A2A1E'); px.rect(x + 30, y - 26, 5, 3, '#6A3A3A');
          for (let k = 0; k < 4; k++) { const sx = x - 4 + k * 15; for (let j = 0; j < 8; j++) px.set(sx + Math.round(Math.sin(t * 1.5 + j * 0.6 + k) * 1.5), y - j, '#2A8A5A'); }
          const cx = x + 50, cyy = 69;   // the chest
          px.rect(cx, cyy, 9, 5, '#8A5A2A'); px.rect(cx, cyy + 2, 9, 1, '#C9A04A'); px.set(cx + 4, cyy + 2, '#F2D23E');
          if (opened) { px.rect(cx, cyy - 3, 9, 2, '#6A4020'); px.dither(cx - 2, cyy - 7, 13, 7, '#FFE08A', 0.35); if (Math.floor(t * 6) % 2) px.set(cx + 2 + Math.floor(t * 3) % 5, cyy - 1, '#FFF1B0'); }
          else px.rect(cx, cyy - 1, 9, 2, '#6A4020');
          hit(J, cx - 3, cyy - 5, 15, 12, open);
        },
        poke: open,
      };
      return st;
    },
  },

  carpet: {
    lands: ['market'],
    make(J) {
      let life = 0;
      const len = sec(16);
      J.line('carpet_start');
      const st = {
        mode: 'carpet', speed: 1.3, lift: 0,
        step() {
          life++;
          life = up20(life - 1); st.lift = clamp(Math.min(life / sec(1.5), (len - life) / sec(1.5)));
          if (life >= len) { J.line('carpet_end'); J.hop = J.hopMax = 8; J.hopH = 3; }
          return life < len;
        },
      };
      return st;
    },
  },

  prize: {
    lands: ['fair'],
    make(J) {
      const stopX = J.mx + 30;
      let wx = ahead(J, 8), stage = 'in', timer = 0, ball = 0;
      J.line('prize_start');
      const toss = () => { if (stage === 'aim' && !ball) ball = 1; };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (stage === 'in') { st.speed = approach(x, stopX); if (x - stopX < 4) { stage = 'aim'; timer = 0; } }
          else if (stage === 'aim') {
            timer++;
            timer = up20(timer - 1); if (!ball && timer > sec(4)) toss();
            if (ball && (ball = up20(ball)) > 16) { stage = 'won'; timer = 0; J.carry = 'teddy'; J.line('prize_win'); J.cheer = 30; J.burst(x + 8, J.L.G - 22, 'confetti', 30); }
          } else if (stage === 'won' && (timer = up20(timer)) > sec(2)) { stage = 'done'; st.speed = 1; }
          return x > -30;
        },
        ground(px) {
          const G = J.L.G, x = at(J, wx);
          px.rect(x, G - 24, 1, 24, '#5A4A3A'); px.rect(x + 21, G - 24, 1, 24, '#5A4A3A');
          for (let i = 0; i < 24; i++) { px.set(x - 1 + i, G - 25, Math.floor(i / 3) % 2 ? '#F4F4F4' : '#E2302A'); px.set(x - 1 + i, G - 24, Math.floor(i / 3) % 2 ? '#F4F4F4' : '#E2302A'); }
          px.rect(x + 1, G - 8, 20, 8, '#8A2A5A'); px.rect(x + 1, G - 8, 20, 1, '#F2C83A');
          for (let k = 0; k < 3; k++) { const tx = x + 3 + k * 6; px.rect(tx, G - 21, 4, 4, '#A8743A'); px.rect(tx, G - 23, 4, 2, '#A8743A'); px.set(tx + 1, G - 20, '#1A1A1A'); px.set(tx + 2, G - 20, '#1A1A1A'); }
          const fallen = stage !== 'in' && stage !== 'aim';
          for (const [cx, cy] of [[8, 12], [11, 12], [14, 12], [9.5, 15], [12.5, 15], [11, 18]]) {
            if (fallen) px.rect(x + cx + (cx - 11) * 2, G - 10, 3, 2, '#C8C8D0');
            else { px.rect(x + cx, G - cy, 2, 3, '#C8C8D0'); px.set(x + cx, G - cy + 1, '#E2553A'); }
          }
          hit(J, x - 2, G - 26, 26, 26, toss);
        },
        front(px) {
          if (!ball || stage !== 'aim') return;
          const G = J.L.G, x = at(J, wx), p = ball / 16, bx = J.mx + 10 + (x + 11 - J.mx - 10) * p, by = G - 8 - Math.sin(p * Math.PI) * 12 - p * 6;
          px.disc(bx, by, 1.4, '#F4F4F4');
        },
        poke: toss,
      };
      return st;
    },
  },
};
