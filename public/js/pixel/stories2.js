// Stories for the newer places (lands3.js): feed the koi, scare up the egrets, get your note back from a monkey,
// greet a condor, throw colours at Holi or light the lamps at Diwali, fire the balloon's burner, lead a flock,
// say hello to the seals, take a bow, make the crowd jump, stroke the island cats, and ask the bees for honey.
// Same shape as stories.js; captions are `story_*` in i18n.js and every language file.

import { FPS, H, clamp, pick, rand, noise, NOTE, STORK, CAT, CAT_SIT, HEART3 } from './pixkit.js';
import { STORIES } from './stories.js';

const hit = (J, x, y, w, h, tap) => J.hits.push({ x, y, w, h, tap });
const ahead = (J, d = 12, par = 1) => J.cam * par + J.W + d;
const at = (J, wx, par = 1) => { const v = wx - J.cam * par, x = Math.round(v); if (globalThis.PX3) PX3.sx = Math.round(v * 3) - x * 3; return x; };
const approach = (x, stop, soft = 36) => clamp((x - stop) / soft);
const sec = s => Math.round(s * 20);

Object.assign(STORIES, {
  koi: {   // a pond in the temple garden; tap the water and the koi come for the crumbs
    lands: ['blossom'],
    make(J, c) {
      const wx = ahead(J, 10), stopX = J.mx + 6;
      const fish = Array.from({ length: 5 }, (_, i) => ({ a: rand(6), r: rand(0.55, 1), v: rand(0.02, 0.035) * (i % 2 ? 1 : -1), c: pick(Math.random, ['#F28A3A', '#F4F4F4', '#E2553A', '#F2C83A']), spot: Math.random() < 0.6, x: 0, y: 0 }));
      let stopped = 0, fed = 0, crumbs = [];
      J.line('koi_start');
      const feed = () => {
        if (fed >= 4) return;
        const cx = at(J, wx) + 22 + rand(-12, 12);
        fed++;
        for (let k = 0; k < 5; k++) crumbs.push({ x: cx + rand(-3, 3), y: rand(74, 78), life: sec(2.5) });
        J.burst(cx, 75, 'splash', 6); J.giveNotes(fed === 1 ? 2 : 1, cx, 66);
        if (fed === 3) { J.line('koi_fed'); J.say('heart', 40); }
      };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (stopped < sec(14)) { st.speed = approach(x, stopX, 30); if (x - stopX < 4) stopped += F20; } else st.speed = 1;
          crumbs = crumbs.filter(k => (k.life -= F20) > 0);
          return x > -60;
        },
        ground(px, t) {
          const x = at(J, wx), cx = x + 22, cy = 76, night = c.phase === 'night';
          for (let j = -4; j <= 4; j++) { const half = Math.round(Math.sqrt(1 - (j / 4.6) ** 2) * 22); px.rect(cx - half, cy + j, half * 2, 1, j === -4 ? '#9A9488' : night ? '#14243A' : '#2E5A78'); }
          px.disc(cx + 14, cy - 1, 2.2, '#3A8A3A'); px.set(cx + 14, cy - 2, '#F4A8C0');
          for (const k of crumbs) px.set(k.x, k.y, '#E8D8B0');
          for (const f of fish) {   // round and round, or straight for the nearest crumb
            const target = crumbs[0];
            f.a += f.v * (target ? 2.5 : 1) * F20;
            let fx = cx + Math.cos(f.a) * 17 * f.r, fy = cy + Math.sin(f.a) * 2.6 * f.r;
            if (target) { f.x += (target.x - f.x) * ease20(0.08); f.y += (target.y - f.y) * ease20(0.08); fx = f.x; fy = f.y; } else { f.x = fx; f.y = fy; }
            const dir = Math.cos(f.a + Math.PI / 2) * Math.sign(f.v) > 0 ? 1 : -1;
            px.rect(fx - 1, fy, 3, 1, f.c); px.set(fx - 1 - dir, fy, f.c);
            if (f.spot) px.set(fx, fy, '#E2302A');
          }
          hit(J, cx - 24, cy - 6, 48, 12, feed);
        },
        poke: feed,
      };
      return st;
    },
  },

  egrets: {   // white egrets follow the buffalo, picking at the paddy; tap and they all take off
    lands: ['terraces'],
    ok: c => c.phase !== 'night',
    make(J) {
      const birds = Array.from({ length: 5 }, (_, i) => ({ dx: -12 - i * 8 - rand(3), x: 0, y: 0, vx: 0, vy: 0, fly: false, ph: rand(6) }));
      let life = 0, flown = false;
      J.line('egrets_start');
      const scare = () => {
        if (flown) return;
        flown = true;
        for (const b of birds) { b.fly = true; b.vx = rand(0.5, 1.1); b.vy = -rand(0.5, 0.9); }
        J.line('egrets_fly'); J.giveNotes(3, J.mx - 24, J.L.G - 18); J.cheer = 16;
      };
      return {
        step(J) {
          life++;
          life += F20 - 1; if (!flown && life > sec(20)) scare();
          for (const b of birds) if (b.fly) { b.x += b.vx * F20; b.y += b.vy * F20; b.vy *= mul20(0.99); }
          return !flown || birds.some(b => b.y > -10 && b.x < J.W + 10);
        },
        ground(px, t) {
          const G = J.L.G;
          for (const b of birds) {
            if (!b.fly) {
              b.x = J.mx + b.dx; b.y = G;
              const x = Math.round(b.x), peck = Math.floor(t * 1.5 + b.ph) % 4 === 0;
              px.rect(x, G - 4, 4, 2, '#F4F4F4'); px.set(x + 1, G - 2, '#2A2420'); px.set(x + 1, G - 1, '#2A2420');
              if (peck) { px.set(x + 4, G - 3, '#F4F4F4'); px.set(x + 5, G - 2, '#F2C83A'); }
              else { px.set(x + 3, G - 5, '#F4F4F4'); px.set(x + 3, G - 6, '#F4F4F4'); px.set(x + 4, G - 7, '#F4F4F4'); px.set(x + 5, G - 7, '#F2C83A'); }
            } else px.sprite(STORK[Math.floor(t * 7 + b.ph) % 2], b.x, b.y - 6, { X: '#F4F4F4' });
          }
          if (!flown) hit(J, J.mx - 56, G - 10, 50, 12, scare);
        },
        poke: scare,
      };
    },
  },

  monkey: {   // a monkey swings down on a vine and takes a note; tap it to get it back (with a banana)
    lands: ['jungle'],
    make(J) {
      const pivot = { x: Math.round(J.W * 0.66), y: -4 }, len = 30;
      const sitY = pivot.y + len;
      let life = 0, stage = 'swing', ang = -1.3, banana = null, climb = 0;
      J.line('monkey_start');
      const give = () => {
        if (stage !== 'sit') return;
        stage = 'give';
        banana = { x: pivot.x, y: sitY + 2, p: 0 };
        J.line('monkey_back'); J.say('heart', 40);
      };
      return {
        step(J) {
          life++;
          life += F20 - 1; if (stage === 'swing') { ang = -1.3 * Math.cos(life * 0.09); if (life > sec(3.4) && Math.abs(ang) < 0.15) stage = 'sit'; }
          else if (stage === 'sit' && life > sec(20)) give();
          else if (stage === 'give') {
            banana.p += 0.04 * F20;
            if (banana.p >= 1 && !banana.done) { banana.done = true; const hb = J.heroBox; J.giveNotes(3, hb ? hb.x + 4 : J.mx, hb ? hb.y - 4 : 40); J.cheer = 20; }
            if (banana.p > 1.2) stage = 'leave';
          } else if (stage === 'leave') climb += 0.8 * F20;
          return stage !== 'leave' || climb < 40;
        },
        front(px, t) {
          const vine = '#3A6A2A';
          let mx, my;
          if (stage === 'swing') { mx = pivot.x + Math.round(Math.sin(ang) * len); my = pivot.y + Math.round(Math.cos(ang) * len); }
          else { mx = pivot.x; my = sitY - climb; }
          px.line(pivot.x, pivot.y, mx, my, vine);
          const fur = '#6A4428', face = '#D8A878', bob = Math.floor(t * 4) % 2;
          px.rect(mx - 2, my, 5, 5, fur); px.rect(mx - 1, my + 1, 3, 2, face); px.set(mx - 1, my + 1, '#1A1A1A'); px.set(mx + 1, my + 1, '#1A1A1A');
          px.set(mx - 3, my + 1, fur); px.set(mx + 3, my + 1, fur);
          px.rect(mx - 2, my + 5, 2, 3, fur); px.rect(mx + 1, my + 5, 2, 3, fur);
          px.line(mx + 2, my + 6, mx + 5, my + 4 + bob, fur); px.set(mx + 5, my + 3 + bob, fur);
          if (stage === 'sit' || stage === 'swing') { px.sprite(NOTE, mx - 7, my + 2 + bob, { X: '#F2B23E' }); if (stage === 'sit' && Math.floor(t * 3) % 2) px.set(mx + 4, my - 2, '#F4F4F4'); }
          if (banana && !banana.done) {
            const hb = J.heroBox || { x: J.mx, y: 50 }, p = Math.min(1, banana.p);
            const bx = Math.round(banana.x + (hb.x + 5 - banana.x) * p), by = Math.round(banana.y + (hb.y - 4 - banana.y) * p - Math.sin(p * Math.PI) * 14);
            px.set(bx, by, '#F2D23E'); px.set(bx + 1, by + 1, '#F2D23E'); px.set(bx + 2, by + 1, '#F2D23E'); px.set(bx + 3, by, '#5A4A1A');
            px.sprite(NOTE, bx + 4, by - 3, { X: '#F2B23E' });
          }
          hit(J, mx - 8, my - 3, 16, 14, give);
        },
        poke: give,
      };
    },
  },

  condor: {   // a condor circles the valley; tap it and a golden feather drifts down
    lands: ['andes'],
    ok: c => c.phase !== 'night',
    make(J) {
      let life = 0, feather = null, done = false;
      const len = sec(26);
      J.line('condor_start');
      const greet = () => {
        if (feather || done) return;
        const p = pos();
        feather = { x: p.x, y: p.y + 4, life: 0 };
        J.line('condor_feather'); J.say('!', 30);
      };
      const pos = () => { const a = life * 0.012; return { x: Math.round(J.W * 0.55 + Math.cos(a) * J.W * 0.3 + (life > len ? (life - len) * 1.2 : 0)), y: Math.round(16 + Math.sin(a) * 6 - (life > len ? (life - len) * 0.4 : 0)) }; };
      return {
        step(J) {
          life++;
          if (feather && !done) {
            feather.life += F20;
            const hb = J.heroBox, tx = hb ? hb.x + 5 : J.mx, ty = hb ? hb.y - 2 : 50;
            feather.x += (tx - feather.x) * ease20(0.02) + Math.sin(feather.life * 0.15) * 0.6 * F20; feather.y += 0.35 * F20;
            if (feather.y >= ty) { done = true; J.collect({ x: feather.x, y: feather.y, gold: true }); J.giveNotes(1, feather.x, feather.y); J.cheer = 20; }
          }
          life += F20 - 1; return pos().x < J.W + 30 || (feather && !done);
        },
        sky(px, t) {
          const { x, y } = pos(), flap = Math.floor(t * 0.8) % 7 === 0 ? 1 : 0, K = '#1A1A1E';
          for (let i = 0; i < 9; i++) { const dy = Math.round(Math.abs(i - 4.5) * 0.25) - flap; px.set(x - 1 - i, y + dy, K); px.set(x + 1 + i, y + dy, K); if (i > 2 && i < 7) { px.set(x - 1 - i, y + dy + 1, '#F4F4F4'); px.set(x + 1 + i, y + dy + 1, '#F4F4F4'); } }
          for (const i of [9, 10]) { px.set(x - i - 1, y + 1 - flap, K); px.set(x + i + 1, y + 1 - flap, K); }
          px.rect(x - 1, y - 1, 3, 3, K); px.set(x, y - 2, '#C89A8A'); px.set(x - 1, y + 1, '#F4F4F4'); px.set(x + 1, y + 1, '#F4F4F4');
          if (feather && !done) { const fx = Math.round(feather.x), fy = Math.round(feather.y); px.line(fx, fy, fx + 2, fy - 3, '#F2D27A'); px.set(fx + 1, fy - 1, '#C9A04A'); }
          hit(J, x - 12, y - 5, 24, 10, greet);
        },
        poke: greet,
      };
    },
  },

  festival: {   // Holi by day (tap to throw colours), Diwali after dark (tap to light the lamps), where they're celebrated
    lands: ['tuktuk'],
    ok: c => c.flag === 'IN' || c.flag === 'NP',
    make(J, c) { return c.phase === 'day' || c.phase === 'dawn' ? holi(J) : diwali(J); },
  },

  burner: {   // in Cappadocia: fire the burner and the balloon climbs, way up where golden notes float
    lands: ['cappadocia'],
    make(J) {
      let life = 0, top = false;
      J.line('burner_start');
      const st = {
        lift: 0, fire: 0, speed: 0.7,
        step(J) {
          life++;
          life += F20 - 1; if (st.fire > 0) { st.fire = st.fire - F20 > 1e-6 ? st.fire - F20 : 0; st.lift = Math.min(1, st.lift + 0.014 * F20); } else st.lift = Math.max(0, st.lift - (top ? 0.004 : 0.0015) * F20);
          if (!top && st.lift >= 1) { top = true; J.line('burner_top'); const hb = J.heroBox; J.giveNotes(5, hb ? hb.x : J.mx, hb ? hb.y - 8 : 20); J.cheer = 30; }
          return life < sec(30) || st.lift > 0.02;
        },
        sky() { hit(J, 0, 0, J.W, H, () => st.poke(J)); },
        top(px) { if (st.lift > 0.5) { const k = (st.lift - 0.5) * 2; for (let x = 0; x < px.w; x++) { const y = Math.round(H - k * 16 + Math.sin(x * 0.2 + J.t) * 2); px.dither(x, y, 1, H - y, '#F4F4F8', 0.7); } } },
        poke(J) { if (st.fire < 4) { st.fire = 16; J.say('!', 16); } },
      };
      return st;
    },
  },

  geese: {   // a flock flies alongside the paper plane; tap and they fall in behind it, in a V
    lands: ['clouds'],
    make(J) {
      const birds = Array.from({ length: 6 }, (_, i) => ({ x: J.W + 10 + i * 9, y: rand(8, 28), ph: rand(6) }));
      let life = 0, led = false, gone = false;
      J.line('geese_start');
      const lead = () => { if (led) return; led = true; J.giveNotes(3, J.mx + 20, (J.heroBox?.y ?? 40) - 8); J.cheer = 20; };
      return {
        step(J, c, e, t) {
          life++;
          life += F20 - 1; if (!gone && life > sec(24)) { gone = true; J.line('geese_end'); }
          const hb = J.heroBox || { x: J.mx, y: 40 };
          birds.forEach((b, i) => {
            const rank = Math.ceil((i + 1) / 2), side = i % 2 ? 1 : -1;
            const tx = gone ? J.W + 40 + i * 6 : led ? hb.x - 6 - rank * 8 : J.W * 0.6 + (i % 3) * 9 + Math.sin(t + i) * 4;
            const ty = gone ? -20 : led ? hb.y + 2 + side * rank * 3 : 10 + (i >> 1) * 5;
            b.x += (tx - b.x) * ease20(gone ? 0.02 : 0.04); b.y += (ty - b.y) * ease20(0.04);
          });
          return !gone || birds.some(b => b.x < J.W + 8 && b.y > -8);
        },
        ground(px, t) {
          for (const b of birds) px.sprite(STORK[Math.floor(t * 5 + b.ph) % 2], b.x, b.y, { X: J.night ? '#B8B8D0' : '#F4F4F4' });
          if (!led) { const xs = birds.map(b => b.x), ys = birds.map(b => b.y); hit(J, Math.min(...xs) - 4, Math.min(...ys) - 4, Math.max(...xs) - Math.min(...xs) + 14, Math.max(...ys) - Math.min(...ys) + 10, lead); }
        },
        poke: lead,
      };
    },
  },

  seals: {   // seals pop up through holes in the ice; tap one to say hello
    lands: ['arctic'],
    make(J) {
      const wx = ahead(J, 10), stopX = J.mx + 34;
      const holes = [0, 1, 2, 3].map(i => ({ dx: 4 + i * 13, up: 0, next: sec(rand(0.5, 3)), hi: 0 }));
      let stopped = 0, greeted = 0, done = false;
      J.line('seals_start');
      const boop = h => { if (h.up <= 0 || h.hi) return; h.hi = 20; J.say('heart', 24); if (greeted++ < 6) J.giveNotes(1, at(J, wx) + h.dx + 2, J.L.G - 6); };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (!done) { st.speed = approach(x, stopX, 36); if (x - stopX < 4 && (stopped += F20) > sec(15)) { done = true; J.line('seals_end'); J.burst(x + 24, J.L.G + 3, 'splash', 12); } }
          else st.speed = 1;
          for (const h of holes) {
            if (h.hi > 0) h.hi = h.hi - F20 > 1e-6 ? h.hi - F20 : 0;
            if (h.up > 0) h.up = h.up - F20 > 1e-6 ? h.up - F20 : 0;
            else if (!done && (h.next -= F20) <= 0) { h.up = sec(1.8); h.next = sec(rand(1, 3.5)); }
          }
          return x > -60;
        },
        ground(px, t) {
          const G = J.L.G, x = at(J, wx);
          for (const h of holes) {
            const hx = x + h.dx, hy = G + 3;
            px.rect(hx - 1, hy, 7, 2, '#A8C8E8'); px.rect(hx, hy, 5, 2, '#14243A');
            if (h.up > 0 && !done) {
              const rise = Math.min(4, h.up, sec(1.8) - h.up + 1), y = hy - rise + 1, grey = '#6A707E';
              px.rect(hx, y, 5, rise, grey); px.rect(hx + 1, y - 1, 3, 1, grey);
              px.set(hx + 1, y, '#1A1A1A'); px.set(hx + 3, y, '#1A1A1A'); px.set(hx + 2, y + 1, '#1A1A1A');
              if (h.hi > 0) px.sprite(HEART3, hx + 1, y - 5, { X: '#E2553A' });
              hit(J, hx - 2, y - 3, 9, 8, () => boop(h));
            }
          }
        },
        poke() { const h = holes.find(h => h.up > 0); if (h) boop(h); },
      };
      return st;
    },
  },

  bravo: {   // the concert hall stands up; tap to bow, and flowers land on the stage
    lands: ['concert'],
    make(J) {
      let life = 0, bows = 0, flowers = [];
      J.line('bravo_start');
      const bow = () => {
        if (bows >= 3) return;
        bows++;
        J.hop = J.hopMax = 10; J.hopH = 4; J.cheer = 20;
        for (let k = 0; k < 5; k++) flowers.push({ x: rand(J.W * 0.1, J.W * 0.9), y: H - 6, vx: rand(-0.4, 0.4), vy: -rand(1.6, 2.3), c: pick(Math.random, ['#E2302A', '#F4F4F4', '#F28AB8', '#F2D23E']), rest: false });
        J.giveNotes(2, J.mx + 5, (J.heroBox?.y ?? 50) - 6);
        if (bows === 1) J.line('bravo_bow');
      };
      return {
        step(J) {
          life++;
          life += F20 - 1; for (const f of flowers) if (!f.rest) { f.x += f.vx * F20; f.y += f.vy * F20; f.vy += 0.06 * F20; if (f.vy > 0 && f.y > 56) { f.rest = true; f.y = 56 + Math.floor(rand(5)); } }
          return life < sec(16);
        },
        front(px) {
          for (const f of flowers) { px.set(f.x, f.y, f.c); px.set(f.x + 1, f.y, f.c); px.set(f.x - 1, f.y + 1, '#3A8A3A'); px.set(f.x - 2, f.y + 2, '#3A8A3A'); }
          hit(J, 0, 0, J.W, H, bow);
        },
        poke: bow,
      };
    },
  },

  drop: {   // the club waits for the drop: tap and the whole floor jumps
    lands: ['club'],
    make(J) {
      let life = 0, jumps = 0;
      J.line('drop_start');
      const st = {
        boom: 0,
        step(J, c, e) { life += F20; if (st.boom > 0) st.boom = st.boom - F20 > 1e-6 ? st.boom - F20 : 0; if (e.drop) st.poke(J); return life < sec(18) || st.boom > 0; },
        sky() { hit(J, 0, 0, J.W, H, () => st.poke(J)); },
        poke(J) {
          if (st.boom > 6 || jumps >= 5) return;
          jumps++; st.boom = 16; J.flash = 2; J.cheer = 16;
          J.burst(J.W * 0.2, 6, 'confetti', 26); J.burst(J.W * 0.8, 6, 'confetti', 26);
          J.giveNotes(1, J.mx + 5, (J.heroBox?.y ?? 50) - 6);
          if (jumps === 1) J.line('drop_jump');
        },
      };
      return st;
    },
  },

  cats: {   // island cats asleep on the whitewashed steps; tap one for a purr
    lands: ['island'],
    make(J) {
      const wx = ahead(J, 8), stopX = J.mx + 20;
      const cats = [0, 1, 2, 3].map(i => ({ dx: 4 + i * 11, step: [0, 3, 6, 3][i], c: pick(Math.random, ['#E8A050', '#3A3A3A', '#F4F0E8', '#8A8A90', '#C87A3A']), purr: 0, done: false }));
      let stopped = 0, going = false;
      J.line('cats_start');
      const pet = k => { if (k.done) return; k.done = true; k.purr = sec(2); J.burst(at(J, wx) + k.dx + 5, J.L.G - 8 - k.step, 'heart', 4); J.giveNotes(1, at(J, wx) + k.dx + 5, J.L.G - 12 - k.step); if (cats.every(c2 => c2.done)) { J.line('cats_end'); going = true; } };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (!going) { st.speed = approach(x, stopX, 36); if (x - stopX < 4 && (stopped += F20) > sec(14)) going = true; } else st.speed = 1;
          for (const k of cats) if (k.purr > 0) k.purr = k.purr - F20 > 1e-6 ? k.purr - F20 : 0;
          return x > -60;
        },
        ground(px, t) {   // white steps going up to the right, a cat on each
          const G = J.L.G, x = at(J, wx), white = J.ctx.night ? '#6A6A8A' : '#FAF8F2', edge = J.ctx.night ? '#4A4A6A' : '#C8C4BA';
          for (let s2 = 0; s2 < 3; s2++) { px.rect(x + s2 * 14, G - 3 - s2 * 3, 50 - s2 * 14, 3, white); px.rect(x + s2 * 14, G - 3 - s2 * 3, 50 - s2 * 14, 1, edge); }
          for (const k of cats) {
            const cx = x + k.dx, cy = G - 3 - k.step - 6, map = { X: k.c, T: k.c, E: k.purr > 0 ? '#F2D23E' : k.c === '#3A3A3A' ? '#5A5A5A' : '#2A2420' };
            if (k.purr > 0) px.sprite(CAT[Math.floor(t * 4) % 2], cx, cy, map); else px.sprite(CAT_SIT, cx, cy, map);
            if (!k.done && Math.floor(t * 0.7 + k.dx) % 3 === 0) px.set(cx + 9, cy - 3 - Math.floor(t * 2) % 3, '#F4F4F4');
            hit(J, cx - 1, cy - 2, 12, 9, () => pet(k));
          }
        },
        poke() { const k = cats.find(k2 => !k2.done); if (k) pet(k); },
      };
      return st;
    },
  },

  bees: {   // a beehive at the edge of the field; tap it and the bees share their honey
    lands: ['fields'],
    ok: c => c.phase !== 'night',
    make(J) {
      const wx = ahead(J, 8), stopX = J.mx + 30;
      let stopped = 0, honey = 0;
      J.line('bees_start');
      const ask = () => { if (honey) return; honey = 1; J.line('bees_honey'); J.say('heart', 40); J.giveNotes(3, at(J, wx) + 4, J.L.G - 18); J.cheer = 20; };
      const st = {
        speed: 1,
        step(J) {
          const x = at(J, wx);
          if (!honey) { st.speed = approach(x, stopX, 36); if (x - stopX < 4 && (stopped += F20) > sec(14)) ask(); }
          else st.speed = (honey += F20) > sec(3) ? 1 : 0;
          return x > -30;
        },
        ground(px, t) {
          const G = J.L.G, x = at(J, wx);
          px.rect(x + 1, G - 2, 1, 2, '#5A4A3A'); px.rect(x + 8, G - 2, 1, 2, '#5A4A3A');
          px.rect(x, G - 7, 10, 5, '#F4F0E4'); px.rect(x, G - 12, 10, 5, '#E8DCC4'); px.rect(x, G - 7, 10, 1, '#C8BCA4');
          px.rect(x - 1, G - 13, 12, 1, '#8A6A4A'); px.rect(x + 3, G - 4, 4, 1, '#2A2420');
          if (honey) { px.rect(x + 12, G - 6, 4, 4, '#E8A830'); px.rect(x + 12, G - 7, 4, 1, '#F4F0E4'); px.set(x + 13, G - 5, '#FFE08A'); }
          for (let k = 0; k < 9; k++) {   // bees, zipping about, toward the radio once they're sharing
            const a = t * (2 + noise(k, 1, 221)) + k, r = 5 + noise(k, 2, 221) * 9;
            let bx = x + 5 + Math.cos(a) * r, by = G - 12 + Math.sin(a * 1.3) * r * 0.5;
            if (honey && J.heroBox) { const p = Math.min(1, honey / sec(1.5)); bx += (J.heroBox.x + 5 - bx) * p * 0.6; by += (J.heroBox.y - by) * p * 0.6; }
            px.set(bx, by, '#F2C83A'); if (Math.floor(t * 12 + k) % 2) px.set(bx, by - 1, '#F4F4F4');
          }
          hit(J, x - 4, G - 20, 20, 20, ask);
        },
        poke: ask,
      };
      return st;
    },
  },
});

function holi(J) {   // clouds of coloured powder; every tap throws another one
  const COLOURS = ['#FF4A9A', '#3AD86A', '#FFD23A', '#3A8AFF', '#FF8A3A', '#A84AE8'];
  let life = 0, throws = 0, clouds = [], specks = [];
  J.line('holi_start');
  const toss = (x, y) => {
    const c = pick(Math.random, COLOURS);
    clouds.push({ x, y, r: 2, max: rand(9, 14), c, life: 0 });
    for (let k = 0; k < 14; k++) J.parts.push({ x, y, vx: rand(-1.2, 1.2), vy: rand(-1.4, 0.2), g: 0.03, life: 0, max: rand(20, 34), c });
    if (J.heroBox && specks.length < 24) for (let k = 0; k < 4; k++) specks.push({ dx: Math.floor(rand(1, 10)), dy: Math.floor(rand(1, 9)), c });
  };
  const st = {
    speed: 0.35,
    step(J) {
      life++;
      life += F20 - 1; if (life < sec(20) && Math.random() < chance20(0.03)) toss(rand(J.W * 0.45, J.W * 0.95), rand(J.L.G - 24, J.L.G - 8));
      for (const cl of clouds) { cl.life += F20; cl.r = Math.min(cl.max, cl.r + 0.6 * F20); cl.y -= 0.12 * F20; }
      clouds = clouds.filter(cl => cl.life < 70);
      return life < sec(22) || clouds.length > 0;
    },
    front(px) { for (const cl of clouds) { px.disc(cl.x, cl.y, cl.r, cl.c, Math.max(0, 0.9 - cl.life / 80)); px.disc(cl.x - cl.r * 0.3, cl.y - cl.r * 0.3, cl.r * 0.5, '#FFFFFF', Math.max(0, 0.4 - cl.life / 80)); } },
    top(px) { const hb = J.heroBox; if (hb) for (const s of specks) px.set(hb.x + s.dx, hb.y + s.dy, s.c); },
    sky() { hit(J, 0, 0, J.W, H, () => st.poke(J)); },
    poke(J) {
      const hb = J.heroBox || { x: J.mx, y: 50 };
      toss(hb.x + 14 + rand(-4, 20), hb.y + rand(-6, 6));
      if (throws++ < 5) J.giveNotes(1, hb.x + 16, hb.y - 6);
      J.cheer = 12;
    },
  };
  return st;
}

function diwali(J) {   // a row of little clay lamps along the road; light them one by one
  const wx = ahead(J, 6), stopX = J.mx + 20, n = 7;
  const lamps = Array.from({ length: n }, () => ({ lit: 0 }));
  let stopped = 0, all = false, going = false;
  J.line('diwali_start');
  const light = () => {
    const l = lamps.find(l2 => !l2.lit);
    if (!l) return;
    l.lit = 1; J.burst(at(J, wx) + lamps.indexOf(l) * 7 + 2, J.L.G + 2, 'sparkle', 5);
    if (lamps.every(l2 => l2.lit) && !all) {
      all = true; J.line('diwali_lit'); J.giveNotes(4, at(J, wx) + 20, J.L.G - 14); J.cheer = 30;
      for (let k = 0; k < 3; k++) J.rocket(rand(J.W * 0.2, J.W * 0.85));
    }
  };
  const st = {
    speed: 1,
    step(J) {
      const x = at(J, wx);
      if (!going) { st.speed = approach(x, stopX, 36); if (x - stopX < 4 && (stopped += F20) > (all ? sec(17) : sec(15))) { going = true; while (!all) light(); } }
      else st.speed = 1;
      for (const l of lamps) if (l.lit) l.lit += F20;
      return x > -60;
    },
    ground(px, t, f, e) {
      const G = J.L.G, x = at(J, wx);
      lamps.forEach((l, i) => {
        const lx = x + i * 7, ly = G + 3;
        px.rect(lx, ly, 5, 2, '#B8603A'); px.rect(lx + 1, ly + 2, 3, 1, '#8A4A2A');
        if (l.lit) {
          const fl = Math.floor(t * 10 + i) % 2;
          px.set(lx + 2, ly - 1, '#FFE08A'); px.set(lx + 2, ly - 2 - fl, '#F2A23E');
          if (e.beatAge < 2) px.set(lx + 2, ly - 1, '#FFFFFF');
          px.dither(lx - 3, ly - 6, 11, 8, '#F2C25E', 0.16);
        }
      });
      hit(J, x - 4, G - 6, n * 7 + 8, 14, light);
    },
    poke: light,
  };
  return st;
}

// the older stories that also fit some of the new places
const also = { photo: ['blossom', 'island', 'andes', 'tuktuk', 'fields'], snack: ['tuktuk'], parade: ['tuktuk', 'island'], busker: ['island'], sheep: ['andes', 'fields'], northern: ['arctic'], fishing: ['jungle'] };
for (const [k, lands] of Object.entries(also)) STORIES[k]?.lands?.push(...lands);
