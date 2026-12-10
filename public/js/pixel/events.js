// Things that happen on the way. Each event moves in step() (false = it's over) and draws itself;
// most can be tapped, by adding a hit area to J.hits while drawing.

import { H, bayer, clamp, pick, rand, drawText, PLANE, HELI, BALLOON, BIRD, STORK, FERRY, DEER } from './pixkit.js';

const hit = (J, x, y, w, h, tap) => J.hits.push({ x, y, w, h, tap });

export const EVENTS = {
  plane(J, c) {   // a little plane; for a love song it writes a heart in the sky
    const heart = c.mood?.love;
    let x = J.W + 12, life = 0;
    const y = rand(8, 16), trail = [];
    return {
      z: 'sky', step() {
        const l0 = life; life += F20;
        if (heart && life > 40 && life < 140) { const a = (life - 40) / 100 * Math.PI * 2; x = J.W * 0.55 + 16 * Math.sin(a) ** 3; this.y = y + 8 - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.9; }
        else x -= 0.9 * F20;
        if (Math.floor(life / 2) > Math.floor(l0 / 2)) trail.push([x + 10, (this.y ?? y) + 2, life]);
        return x > -20 || trail.some(p => life - p[2] < 80);
      },
      draw(px, t) {
        for (const [tx, ty, born] of trail) { const age = life - born; if (age < 80 && bayer(Math.round(tx), Math.round(ty)) < 1 - age / 80) px.set(tx, ty, heart ? '#FFB8C8' : '#E8E4F0'); }
        if (x > -14) px.sprite(PLANE, x, this.y ?? y, { W: '#EDE6D8', R: '#C83A2A', T: '#C83A2A', P: Math.floor(t * 12) % 2 ? '#2A2420' : '#8A8A9A', d: '#2A2420' });
      },
    };
  },
  balloon(J) {
    const many = J.land === 'steppe' || J.land === 'halay' || J.land === 'cappadocia';
    const pals = [['#E2553A', '#F2B23E'], ['#3AA197', '#F3E6CC'], ['#5A8AE0', '#F2B23E'], ['#C04AA0', '#F3E6CC'], ['#F2B23E', '#E2553A']];
    const list = Array.from({ length: many ? 3 + Math.floor(rand(3)) : 1 }, (_, i) => ({ x: J.W + 6 + i * rand(14, 34), y: rand(6, 30), v: rand(0.12, 0.3), pal: pals[(i + Math.floor(rand(5))) % 5], ph: rand(6) }));
    return {
      z: 'sky', step() { for (const b of list) b.x -= (b.v + J.speed * 0.012) * F20; return list.some(b => b.x > -12 && !b.popped); },
      draw(px, t) {
        for (const b of list) {
          if (b.popped) continue;
          const y = b.y + Math.sin(t * 0.6 + b.ph) * 1.5;
          px.sprite(BALLOON, b.x, y, { A: b.pal[0], B: b.pal[1], l: '#5A4A3A', k: '#8A5A2A' });
          if (Math.floor(t * 3 + b.ph) % 5 === 0) px.set(b.x + 4, y + 8, '#FFD27A');
          hit(J, b.x - 2, y - 2, 13, 16, () => { b.popped = true; J.burst(b.x + 4, y + 3, 'confetti', 20); J.say('!', 24); });
        }
      },
    };
  },
  shooting(J) {
    let x = rand(J.W * 0.4, J.W), y = rand(2, 14), life = 0;
    return {
      z: 'sky', step() { x -= 2.2 * F20; y += 0.9 * F20; return (life += F20) < 24; },
      draw(px) { for (let k = 0; k < 7; k++) if (bayer(Math.round(x + k * 2.2), Math.round(y - k * 0.9)) < 1 - k / 7) px.set(x + k * 2.2, y - k * 0.9, k ? '#C9C2E8' : '#FFFFFF'); },
    };
  },
  comet(J) {
    let x = J.W + 10, y = rand(6, 30);
    return {
      z: 'sky', step() { x -= 0.8 * F20; y += 0.15 * F20; return x > -30; },
      draw(px) { px.disc(x, y, 1.6, '#E8F8FF'); for (let k = 1; k < 22; k++) if (bayer(Math.round(x + k), Math.round(y - k * 0.2)) < 0.9 - k / 24) px.set(x + k, y - k * 0.2 + (k % 3 ? 0 : 1), k < 6 ? '#B8E8FF' : '#6A9AC8'); },
    };
  },
  birds(J, c, sprite = BIRD, color = null) {
    const dir = Math.random() < 0.5 ? 1 : -1, n = 4 + Math.floor(rand(4));
    let x = dir > 0 ? -14 : J.W + 14, y = rand(6, 24), scatter = 0;
    return {
      z: 'sky', step() { x += dir * (0.7 + scatter) * F20; y -= scatter * 0.6 * F20; return x > -60 && x < J.W + 60 && y > -20; },
      draw(px, t) {
        for (let i = 0; i < n; i++) {
          const side = i % 2 ? 1 : -1, rank = Math.ceil(i / 2), spread = 1 + scatter * 2;
          px.sprite(sprite[(Math.floor(t * (5 + scatter * 6)) + i) % 2], x - dir * rank * 5 * spread, y + side * rank * 2 * spread, { X: color || (J.night ? '#8A86B0' : '#2A2830') });
        }
        hit(J, Math.min(x, x - dir * 25) - 4, y - 8, 34, 18, () => { scatter = 1.5; J.say('!', 20); });
      },
    };
  },
  storks(J, c) { return EVENTS.birds(J, c, STORK, '#F3EEE4'); },
  fireworks(J) {
    let n = 3 + Math.floor(rand(3)), wait = 0;
    return { z: 'sky', step() { if ((wait -= F20) <= 0 && n > 0) { J.rocket(rand(J.W * 0.15, J.W * 0.9)); n--; wait = Math.floor(rand(8, 22)); } return n > 0 || wait > -30; }, draw() {} };
  },
  confetti(J) { J.burst(rand(J.W * 0.2, J.W * 0.8), 2, 'confetti', 34); return { z: 'sky', step() { return false; }, draw() {} }; },
  flares(J) {   // red flares in the stands
    let life = 0;
    const xs = [rand(J.W * 0.1, J.W * 0.4), rand(J.W * 0.5, J.W * 0.9)];
    return {
      z: 'mid', step() {
        if (Math.ceil(life / 2) * 2 < life + F20) for (const x of xs) { J.parts.push({ x: x + rand(-1, 1), y: 30 + rand(10), vx: rand(-0.1, 0.1), vy: rand(-0.6, -0.2), g: 0, life: 0, max: 24, c: pick(Math.random, ['#FF6A3A', '#E2302A', '#FFB86A']) }); J.parts.push({ x: x + rand(-2, 2), y: 26, vx: rand(-0.2, 0.2), vy: -0.3, g: 0, life: 0, max: 40, c: '#8A6A6A' }); }
        return (life += F20) < 80;
      },
      draw() {},
    };
  },
  helicopter(J) {
    let x = J.W + 10;
    const y = rand(8, 18);
    return { z: 'sky', step() { x -= 0.6 * F20; return x > -12; }, draw(px, t) { px.sprite(HELI, x, y, { R: Math.floor(t * 14) % 2 ? '#3A3A44' : '#8A8A9A', X: J.night ? '#4A4A58' : '#2E3A4A', b: '#9AD0F0' }); if (Math.floor(t * 2) % 2) px.set(x + 8, y + 3, '#FF3B2F'); } };
  },
  blimp(J) {
    let x = J.W + 4;
    const y = rand(8, 16);
    return {
      z: 'sky', step() { x -= 0.3 * F20; return x > -30; },
      draw(px, t) {
        for (let j = 0; j < 9; j++) { const half = Math.round(Math.sqrt(1 - ((j - 4) / 4.6) ** 2) * 12); px.rect(x + 12 - half, y + j, half * 2, 1, j < 3 ? '#D8D4E4' : '#B8B4C8'); }
        px.rect(x + 22, y + 1, 3, 2, '#8A86A0'); px.rect(x + 22, y + 6, 3, 2, '#8A86A0'); px.rect(x + 9, y + 9, 6, 2, '#5A566E');
        drawText(px, 'DALGA', x + 3, y + 2, '#E2553A');
        if (J.night && Math.floor(t * 2) % 2) px.set(x, y + 4, '#FF3B2F');
      },
    };
  },
  paperPlanes(J) { for (let i = 0; i < 3; i++) J.throwPlane(i * 6); return { z: 'sky', step() { return false; }, draw() {} }; },
  dolphin(J) {
    const x0 = rand(J.W * 0.45, J.W * 0.85), base = 57;
    let p = 0;
    return {
      z: 'mid', step() { const q = p; p += 0.05 * F20; if (q === 0 || (q < 0.974 && p >= 0.974)) J.burst(x0 + p * 14, base, 'splash', 6); return p < 1.05; },
      draw(px) {
        const at = q => ({ x: x0 + q * 14, y: base - Math.sin(q * Math.PI) * 9 });
        const a = at(clamp(p)), b = at(clamp(p - 0.18));
        px.line(b.x, b.y, a.x, a.y, '#6A8AB0'); px.line(b.x, b.y + 1, a.x, a.y + 1, '#A8C0E0'); px.set((a.x + b.x) / 2, Math.min(a.y, b.y) - 1, '#5A7AA0');
      },
    };
  },
  ferry(J) {
    let x = -16;
    return {
      z: 'mid', step() { x += (0.28 - J.speed * 0.004) * F20; if (TICK20 && J.f % 3 === 0) J.parts.push({ x: x + 7, y: 44, vx: -0.15, vy: -0.2, g: 0, life: 0, max: 26, c: '#6A6A78' }); return x < J.W + 16; },
      draw(px) { px.sprite(FERRY, x, 45, { k: '#1A1A22', r: '#B5302A', w: J.night ? '#8A8AA0' : '#F4F0E6', b: J.night ? '#F2C25E' : '#2A3550', h: '#2A2A3A' }); },
    };
  },
  lightning(J) {
    J.flash = 3;
    const pts = [[rand(10, J.W - 10), 0]];
    for (let y = 4; y < 42; y += 4) pts.push([pts[pts.length - 1][0] + rand(-4, 4), y]);
    let life = 0;
    return { z: 'sky', step() { return (life += F20) < 5; }, draw(px) { for (let i = 1; i < pts.length; i++) px.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#F6F0FF'); } };
  },
  rainbow(J) {
    J.rainbow = 260;
    const cx = rand(J.W * 0.4, J.W * 0.8);
    return {
      z: 'sky', step() { return J.rainbow > 0; },
      draw(px) { const k = Math.min(1, J.rainbow / 40, (260 - J.rainbow) / 40); ['#E2553A', '#F28A3E', '#F2D23E', '#5AB46A', '#4A8AE0', '#8A5AC8'].forEach((cc, i) => px.arc(cx, 74, 46 - i, Math.PI * 1.05, Math.PI * 1.95, cc, 1 - k * 0.7)); },
    };
  },
  aurora(J) {   // northern lights over the snow
    let life = 0;
    return {
      z: 'sky', step() { return (life += F20) < 300; },
      draw(px, t) {
        const k = Math.min(1, life / 40, (300 - life) / 40);
        for (let x = 0; x < px.w; x++) {
          const y0 = 10 + Math.sin(x * 0.05 + t * 0.5) * 5 + Math.sin(x * 0.13 - t) * 2;
          for (let j = 0; j < 12; j++) if (bayer(x, Math.round(y0 + j)) < (0.45 - j / 30) * k) px.set(x, y0 + j, j < 4 ? '#7AFFB8' : j < 8 ? '#3AC8A0' : '#5A6AC8');
        }
      },
    };
  },
  cat(J) { J.cat = { t: 0, max: 340 }; return { z: 'sky', step() { return false; }, draw() {} }; },
  pyro(J) {
    let life = 0;
    return {
      z: 'mid', step() {
        if (Math.ceil(life / 2) * 2 < life + F20) for (const sx of J.stages) for (const dx of [-24, 24]) J.parts.push({ x: sx + dx + rand(-1, 1), y: 52, vx: rand(-0.15, 0.15), vy: rand(-1.6, -1), g: 0.03, life: 0, max: 18, c: pick(Math.random, ['#FF9A3A', '#FFD27A', '#E2553A']) });
        return (life += F20) < 34;
      },
      draw() {},
    };
  },
  crowdWave(J) { J.crowdWave = 60; return { z: 'sky', step() { return false; }, draw() {} }; },
  pigeons(J) {
    const list = Array.from({ length: 8 }, () => ({ x: rand(J.W * 0.4, J.W), y: rand(66, 72), vx: rand(0.4, 0.9), vy: rand(-0.9, -0.5), ph: rand(6) }));
    return {
      z: 'mid', step() { for (const b of list) { b.x += b.vx * F20; b.y += b.vy * F20; b.vy *= mul20(0.985); } return list.some(b => b.x < J.W + 6 && b.y > -4); },
      draw(px, t) { for (const b of list) px.sprite(BIRD[Math.floor(t * 8 + b.ph) % 2], b.x, b.y, { X: '#7A7480' }); },
    };
  },
  ufo(J) {   // tap it and it beams up a note for you
    let x = J.W + 10, beam = 0;
    const y = rand(10, 20);
    return {
      z: 'sky', step() { x -= beam > 0 ? 0 : 0.5 * F20; if (beam > 0 && (beam = beam - F20 > 1e-6 ? beam - F20 : 0) === 0) x = -40; return x > -30; },
      draw(px, t) {
        px.rect(x - 6, y, 13, 2, '#9A9AB0'); px.rect(x - 3, y - 2, 7, 2, '#7ACFE8'); px.rect(x - 7, y + 1, 15, 1, '#6A6A80');
        for (let i = -6; i <= 6; i += 3) px.set(x + i, y + 1, Math.floor(t * 6 + i) % 2 ? '#F2B23E' : '#E2553A');
        if (beam > 0) for (let j = 3; j < 40; j++) px.dither(x - 2 - j * 0.15, y + j, 5 + j * 0.3, 1, '#C8FFD8', 0.3);
        hit(J, x - 8, y - 4, 17, 8, () => { if (!beam) { beam = 40; J.giveNotes(2, x, y + 20); } });
      },
    };
  },
  satellite(J) {
    let x = J.W + 6;
    const y = rand(6, 30);
    return { z: 'sky', step() { x -= 0.4 * F20; return x > -14; }, draw(px, t) { px.rect(x, y, 3, 3, '#C8C8D4'); px.rect(x - 5, y + 1, 4, 1, '#3A6AC8'); px.rect(x + 4, y + 1, 4, 1, '#3A6AC8'); if (Math.floor(t * 2) % 2) px.set(x + 1, y - 1, '#FF3B2F'); } };
  },
  whale(J) {
    let x = J.W + 30;
    const y = rand(18, 30);
    return {
      z: 'mid', step() { x -= 0.35 * F20; return x > -40; },
      draw(px, t) {
        for (let j = 0; j < 9; j++) { const half = Math.round(Math.sqrt(1 - ((j - 4) / 4.6) ** 2) * 16); px.rect(x + 16 - half, y + j, half * 2, 1, j < 6 ? '#1E4A6A' : '#4A7A9A'); }
        px.rect(x + 30, y + 2, 5, 2, '#1E4A6A'); px.rect(x + 33, y, 2, 6, '#1E4A6A'); px.set(x + 5, y + 3, '#0A1A2A');
        hit(J, x, y - 2, 34, 12, () => { for (let i = 0; i < 14; i++) J.parts.push({ x: x + 8, y: y - 1, vx: rand(-0.4, 0.4), vy: rand(-1.4, -0.6), g: 0.05, life: 0, max: 24, c: '#BFE8FF' }); J.say('heart', 30); });
      },
    };
  },
  turtle(J) {
    let x = -10;
    const y = rand(20, 50);
    return { z: 'mid', step() { x += (0.3 + J.speed * 0.01) * F20; return x < J.W + 12; }, draw(px, t) { px.disc(x, y, 3, '#5A8A3A'); px.disc(x, y, 1.5, '#7AAA4A'); px.rect(x + 3, y - 1, 2, 2, '#8AB06A'); const f = Math.floor(t * 4) % 2; px.set(x - 2, y + 3 - f, '#8AB06A'); px.set(x + 2, y + 3 + f - 1, '#8AB06A'); } };
  },
  treasure(J) {   // tap the chest on the sea floor: it opens and gives you notes
    let x = J.W + 6, open = false;
    return {
      z: 'mid', step() { x -= J.speed * 1 / 20 * F20; return x > -12; },
      draw(px, t) {
        const y = 69;
        px.rect(x, y, 9, 5, '#8A5A2A'); px.rect(x, y + 2, 9, 1, '#C9A04A'); px.set(x + 4, y + 2, '#F2D23E');
        if (open) { px.rect(x, y - 3, 9, 2, '#6A4020'); if (Math.floor(t * 6) % 2) px.set(x + 2 + Math.floor(t * 3) % 5, y - 1, '#FFF1B0'); }
        else px.rect(x, y - 1, 9, 2, '#6A4020');
        hit(J, x - 2, y - 4, 13, 10, () => { if (!open) { open = true; J.giveNotes(3, x + 4, y - 2); } });
      },
    };
  },
  phone(J) {   // in the studio: a listener calls in; tap to pick up
    let life = 0, answered = false;
    return {
      z: 'front', step() { return (life += F20) < (answered ? 60 : 160); },
      draw(px, t) {
        const x = Math.round(px.w * 0.42), y = 54, ring = !answered && Math.floor(t * 10) % 2;
        px.rect(x + (ring ? 1 : 0), y, 7, 3, '#2A2A33'); px.rect(x + 1 + (ring ? 1 : 0), y - 1, 5, 1, '#3A3A44'); px.set(x + 3, y + 1, answered ? '#3AA197' : Math.floor(t * 4) % 2 ? '#E2553A' : '#5A1A14');
        if (ring) { px.set(x - 2, y - 2, '#F2B23E'); px.set(x + 9, y - 2, '#F2B23E'); }
        hit(J, x - 3, y - 4, 13, 9, () => { if (!answered) { answered = true; J.say('heart', 40); J.mouth = 30; } });
      },
    };
  },
  coffee(J) { J.say('note', 30); return { z: 'front', step() { return false; }, draw() {} }; },
  tunnel(J) {   // the train goes into a mountain: dark inside, only its windows lit, then out into a new valley
    let enter = J.W + 10;
    const len = 200 + rand(120);
    return {
      z: 'top', step() { enter -= J.speed / 20 * F20; return enter + len > -10; },
      draw(px) {
        const a = Math.max(0, Math.round(enter)), b = Math.min(J.W, Math.round(enter + len));
        if (a < b) px.rect(a, 0, b - a, H, '#0A0A12');
        for (const ex of [enter, enter + len]) if (ex > -6 && ex < J.W + 6) { for (let y = 26; y < (J.L.G || 70) + 2; y++) px.rect(ex - 2, y, 4, 1, y % 4 < 2 ? '#6A5A4A' : '#5A4A3A'); px.rect(ex - 4, 24, 8, 3, '#7A6A5A'); }
        if (J.land === 'train' && a < b) {
          const G = J.L.G;
          for (let k = 1; k <= 2; k++) { const cx = J.mx - 6 - k * 30; for (let i = 0; i < 4; i++) { const wx = cx + 3 + i * 6; if (wx >= a && wx + 4 <= b) px.rect(wx, G - 15, 4, 4, '#F2C25E'); } }
          if (J.mx - 3 >= a && J.mx + 7 <= b) { px.rect(J.mx - 3, G - 18, 10, 6, '#3A2A12'); J.face(px, J.mx - 2, G - 17); }
          if (J.mx + 25 >= a && J.mx + 27 <= b) for (let k = 1; k < 30; k++) px.dither(J.mx + 27 + k, G - 17 + k * 0.12, 1, 1 + k * 0.25, '#F2E2A0', 0.45 - k / 66);
        }
      },
    };
  },
  ducks(J) {
    let x = J.W + 6;
    const y = (J.L.G || 66) + 4, n = 3 + Math.floor(rand(3));
    let quack = 0;
    return {
      z: 'front', step() { x -= (0.15 + J.speed * 0.04) * F20; if (quack > 0) quack = quack - F20 > 1e-6 ? quack - F20 : 0; return x > -40; },
      draw(px, t) {
        for (let k = 0; k < n; k++) {
          const dx = x + k * 7, bob = Math.round(Math.sin(t * 2 + k));
          dalgaNudge(px, dx - Math.round(dx), Math.sin(t * 2 + k) - bob); px.rect(dx, y + bob, 4, 2, k === 0 ? '#8A6A4A' : '#C8A880'); px.set(dx, y - 1 + bob, k === 0 ? '#2A6A3A' : '#C8A880'); px.set(dx - 1, y - 1 + bob, '#F28A3E'); dalgaNudge(px);
        }
        if (quack) drawText(px, '!', x, y - 8, '#F4F4F4', '#1F1A16');
        J.hits.push({ x: x - 2, y: y - 4, w: n * 7 + 2, h: 8, tap: () => { quack = 30; J.say('heart', 24); } });
      },
    };
  },
  deer(J) {
    let x = J.W + 8, run = 0;
    const y = 58;
    return {
      z: 'mid', step(J2, c, e) { if (e?.drop || (x < J.W * 0.5 && Math.random() < chance20(0.01))) run = 1; x -= (run ? 1.6 : 0.25 + J.speed * 0.02) * F20; return x > -14; },
      draw(px, t) { px.sprite(DEER[Math.floor(t * (run ? 10 : 3)) % 2], x, y, { A: '#6A4A2A', H: '#A8703A', E: '#1A1A1A', T: '#F4F4F4' }); J.hits.push({ x: x - 1, y: y - 1, w: 12, h: 10, tap: () => { run = 1; } }); },
    };
  },
  owl(J) {
    let x = J.W + 6;
    const y = rand(8, 24);
    return { z: 'sky', step() { x -= 0.7 * F20; return x > -10; }, draw(px, t) { const up = Math.floor(t * 6) % 2; px.rect(x, y, 3, 3, '#5A4A3A'); px.set(x, y, '#F2D23E'); px.line(x + 1, y + 1, x + 5, y + (up ? -2 : 3), '#5A4A3A'); px.line(x + 1, y + 1, x - 3, y + (up ? -2 : 3), '#5A4A3A'); } };
  },
  petals(J) {   // a gust of wind blows a cloud of blossom past
    const list = Array.from({ length: 36 }, () => ({ x: J.W + rand(60), y: rand(6, 76), vx: -rand(1.1, 2), ph: rand(6), c: pick(Math.random, ['#F8C8D8', '#F4A8C0', '#FFE6EE']) }));
    return {
      z: 'front', step() { for (const p of list) { p.x += (p.vx - J.speed * 0.02) * F20; p.y += (Math.sin(J.t * 4 + p.ph) * 0.35 + 0.1) * F20; } return list.some(p => p.x > -4); },
      draw(px, t) { for (const p of list) { px.set(p.x, p.y, p.c); if (Math.floor(t * 5 + p.ph) % 2) px.set(p.x + 1, p.y, p.c); } },
    };
  },
  parrots(J) {   // a squawking flock of parrots in every colour; tap them and they loop the loop
    const cols = [['#E2302A', '#F2C83A'], ['#3A8AE0', '#F2C83A'], ['#3AB04A', '#E2302A'], ['#F2C83A', '#3A8AE0']];
    const n = 4 + Math.floor(rand(3)), y = rand(8, 26);
    const list = Array.from({ length: n }, (_, i) => ({ dx: i * 7 + rand(3), dy: (i % 2) * 4 + rand(2), c: cols[i % 4], ph: rand(6) }));
    let x = J.W + 10, loop = 0;
    return {
      z: 'sky', step() { x -= 0.9 * F20; if (loop > 0) loop = loop - F20 > 1e-6 ? loop - F20 : 0; return x + n * 8 > -10; },
      draw(px, t) {
        const a = loop > 0 ? (40 - loop) / 40 * Math.PI * 2 : 0;
        for (const b of list) {
          const bx = Math.round(x + b.dx - Math.sin(a) * 10), by = Math.round(y + b.dy - (1 - Math.cos(a)) * 8 + Math.sin(t * 3 + b.ph)), up = Math.floor(t * 8 + b.ph) % 2;
          dalgaNudge(px, x + b.dx - Math.sin(a) * 10 - bx, y + b.dy - (1 - Math.cos(a)) * 8 + Math.sin(t * 3 + b.ph) - by); px.rect(bx, by, 3, 2, b.c[0]); px.set(bx - 1, by + 1, b.c[0]); px.set(bx - 2, by + 2, b.c[1]); px.set(bx - 3, by + 2, b.c[1]);
          px.set(bx - 1, by, '#F2E8C8'); px.set(bx + 1, by + (up ? -1 : 2), b.c[1]); px.set(bx + 2, by + (up ? -1 : 2), b.c[1]); dalgaNudge(px);
        }
        hit(J, x - 4, y - 4, n * 8 + 8, 16, () => { if (!loop) { loop = 40; J.say('!', 20); } });
      },
    };
  },
  kites(J) {   // kites dancing high over the rooftops and fields, their strings running down out of sight
    const pals = [['#E2302A', '#F2C83A'], ['#3AA197', '#F3E6CC'], ['#C04AA0', '#F2B23E'], ['#3A6AE0', '#F4F4F4'], ['#F28A2A', '#3AA197']];
    const list = Array.from({ length: 3 + Math.floor(rand(3)) }, () => ({ x: rand(J.W * 0.1, J.W * 0.95), y: rand(6, 24), c: pick(Math.random, pals), ph: rand(6), dive: 0 }));
    let life = 0;
    return {
      z: 'sky', step() { life += F20; for (const k of list) { k.x -= (0.06 + J.speed * 0.008) * F20; if (k.dive > 0) k.dive = k.dive - F20 > 1e-6 ? k.dive - F20 : 0; } return life < 420; },
      draw(px, t) {
        const fade = Math.min(1, life / 30, (420 - life) / 30);
        for (const k of list) {
          const x = Math.round(k.x + Math.sin(t * 0.7 + k.ph) * 3), y = Math.round(k.y + Math.cos(t * 0.9 + k.ph) * 2 + Math.sin(k.dive / 30 * Math.PI) * 10);
          dalgaNudge(px, k.x + Math.sin(t * 0.7 + k.ph) * 3 - x, k.y + Math.cos(t * 0.9 + k.ph) * 2 + Math.sin(k.dive / 30 * Math.PI) * 10 - y); for (let j = 0; j < 7; j++) if (bayer(x, y + j) < fade + 0.1) { const half = j < 3 ? j : 6 - j; for (let i = -half; i <= half; i++) px.set(x + i, y + j, (i < 0) === (j < 3) ? k.c[0] : k.c[1]); }
          for (let s = 1; s < 40; s += 2) px.set(x - Math.round(s * 0.35), y + 6 + s, '#E8DCC0');
          for (let s = 1; s < 6; s++) px.set(x + Math.round(Math.sin(t * 4 + s) * 1.2), y + 6 + s, s % 2 ? k.c[0] : k.c[1]); dalgaNudge(px);
          hit(J, x - 4, y - 2, 9, 11, () => { if (!k.dive) { k.dive = 30; J.burst(x, y + 3, 'sparkle', 6); } });
        }
      },
    };
  },
  tumbleweed(J) {
    let x = J.W + 6, y = 0, vy = 0;
    const G = (J.L.G || 76) - 4;
    return {
      z: 'front', step() { x -= (1 + J.speed * 0.06) * F20; vy += 0.15 * F20; y += vy * F20; if (y > 0) { y = 0; vy = -1.2 - Math.random(); } return x > -10; },
      draw(px, t) { const cx = x, cy = G + y; for (let k = 0; k < 8; k++) { const a = t * 6 + k; px.line(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, cx - Math.cos(a + 1) * 3, cy - Math.sin(a + 1) * 3, '#8A6A3A'); } },
    };
  },
};

/** Where the northern (or southern) lights are actually seen. */
export const auroraSky = c => ['nordic', 'ru'].includes(c.zone) || ['CA', 'GL', 'NZ', 'GB', 'IE', 'EE', 'LV', 'LT'].includes(c.flag);

export const EVENT_OK = {
  balloon: c => c.phase !== 'night', birds: c => c.phase !== 'night', storks: c => c.phase !== 'night',
  shooting: c => c.night, helicopter: c => c.phase === 'day', fireworks: c => c.phase !== 'day', aurora: c => c.night && auroraSky(c),
  parrots: c => c.phase !== 'night', kites: c => c.phase !== 'night',
};
