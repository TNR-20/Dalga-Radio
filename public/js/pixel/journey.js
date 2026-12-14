// The pixel page's scene: a little radio on a journey that follows what you're listening to.
//
//   which land:   every new song (or programme) is a new chapter. Words in the title pick a matching land
//                 ("yağmur" → rain, "deniz" → the sea, "İstanbul" → the Bosphorus, "maç" → the stadium);
//                 otherwise the station's genre has a few lands it moves through in turn.
//   how it moves: switching stations sends a big pixel wave over the screen; a new song closes and opens an iris.
//                 The louder the music the faster the radio goes; it hops on beats and cheers on drops.
//   your controls show: volume sends rings out of the radio (at full volume the scene shakes on the beat),
//                 mute drains the colour, the sleep timer brings out a nightcap, a new favourite floats a heart.
//   the world:    the real time of day, moon phase and season; weather comes and goes; events happen on the way.
//   play:         notes to collect (some need a jump: tap!), unlockable outfits, and almost everything can be tapped.

import { FPS, H, PAR, col, rng, bayer, noise, clamp, pick, rand, hash, Px, Px3, drawText, textWidth, canRender, Ears, phaseOf, SKY, drawSky, moonPhase, celestial, drawCelestial, NOTE, HEART, HEART3, CAT, CAT_SIT, PAPER_PLANE, FISH, heroSprite, heroFace, MOX, MOY, drawPerson, personLook, drawBike, drawFlag, ITEMS, outfitFor, drawPet, drawTrail, drawAura, HEAD_HEIGHT } from './pixkit.js';
import { LANDS } from './lands.js';
import './lands2.js';
import { RIDES, EXTRAS } from './lands3.js';
import { heroReact, actPose, tapPlace, SHARED, POKES, gift } from './taps.js';
import { ZONES, belongs, placeTraits } from './geo.js';
import { chooseScene, songText } from './picker.js';
import { sceneHour } from './phase.js';
import { STORIES } from './stories.js';
import './stories2.js';
import { makeReveal, drawReveal, skipReveal, outlineItem } from './reveal.js';

// When the radio unlocks something, the place holds still while the reveal plays (nothing new starts: no notes, events,
// stories or weather, and a new song waits to take it somewhere), then comes back a little at a time, so the new thing
// has a quiet moment of its own: seconds after the reveal ends that notes, then words, then the rest come back.
const CALM = { notes: 2, words: 3.5, world: 6 };
import { EVENTS, EVENT_OK } from './events.js';
import { recordGrid } from './sprites.js';
import { logoSrc, logoArt, wantLogo } from './logos.js';

const TRANS = 28;
const OFF_REACT = 1.2;   // off air: seconds the scene reacts before the off-air card comes up
export { ITEMS, belongs };

// choosing where to go (title words, the station's country, its genre, detours): picker.js

const SEEN_KEY = 'dalga:px:seen';
function loadSeen() { try { const v = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); return Array.isArray(v) ? v.filter(l => LANDS[l]).slice(-40) : []; } catch { return []; } }
function saveSeen(list) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(list.slice(-40))); } catch {} }
function contextFor(info, W, words, mood = {}) {
  const d = new Date(), hour = sceneHour(mood, d);
  const phase = phaseOf(hour), m = d.getMonth(), st = info.station;
  return {
    W, hour, phase, night: phase === 'night', moon: moonPhase(d),
    season: m >= 8 && m <= 10 ? 'autumn' : m === 11 || m <= 1 ? 'winter' : m <= 4 ? 'spring' : 'summer',
    seed: st?.id || 'dalga', name: st?.name || 'Dalga', genre: info.genre, label: info.label,
    title: songText(info), show: info.program?.title || '',
    place: st ? (st.city || words.country(st.country) || '') : '', flag: st?.country || '', zone: ZONES[st?.country] || null, traits: st ? placeTraits(st) : null, mood,
  };
}

// ---------------------------------------------------------------- the journey

class Journey {
  constructor(W, store, hooks) {
    this.W = W; this.store = store; this.hooks = hooks; this.words = hooks.words;
    this.cam = 0; this.speed = 0; this.f = 0;
    this.land = null; this.ctx = null; this.chapter = 0;
    this.layers = { far: new Map(), mid: new Map(), near: new Map(), ground: new Map(), front: new Map() };
    this.parts = []; this.events = []; this.coins = []; this.notes = []; this.planes = []; this.cars = []; this.stages = []; this.signs = []; this.rings = []; this.fish = []; this.hits = [];
    this.trans = 0; this.transKind = 'wave'; this.pending = null;
    this.hop = 0; this.hopMax = 1; this.hopH = 0; this.cheer = 0; this.bubble = null; this.mouth = 0; this.shh = 0;
    this.idle = 0; this.blink = 0; this.look = 0;
    this.nextEvent = 5; this.lastCoin = -99; this.flash = 0; this.rainbow = 0; this.crowdWave = 0; this.cat = null; this.goal = 0;
    this.ball = { dx: 13, y: 0, vx: 0, vy: 0, flying: false };
    this.weather = { kind: 'clear', next: 40, clouds: [] };
    this.count = store.get();
    this.wear = outfitFor(this.count, store.outfit());
    this.stationId = undefined; this.chapterKey = null; this.heroBox = null; this.cel = null; this.night = false;
    this.vol = undefined; this.volFlash = 0; this.muted = false; this.mono = 0; this.shake = 0;
    this.fav = null; this.favStation = null; this.sleepUntil = null;
    this.walkers = []; this.story = null; this.nextStory = 18; this.lastStory = null; this.t = 0;
    this.reveals = []; this.reveal = null; this.spot = null; this.calmFrom = -1e9; this.hushed = false;
    this.pops = [];   // the +n over a caught note (drawPops)
    this.seen = loadSeen();
  }
  get mx() { return Math.round(this.W * 0.28); }
  get L() { return LANDS[this.land]; }
  get mode() { return this.story?.mode || this.L.mode; }
  get extra() { return this.story?.extra || this.carry || this.L.extra; }
  face(px, x, y) { heroFace(px, x, y, this.lastO || {}); }
  /** A line of the story that's happening, in the caption card. */
  line(key, vars = {}) { const c = this.ctx; this.hooks.caption('story', this.words.story(key, { place: c.place || c.name, title: c.title || c.show || c.name, name: c.name, ...vars })); }
  refreshWear() { this.wear = outfitFor(this.count, this.store.outfit()); this.hooks.count?.(this.count); }
  clock() { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }

  // ---- chapters
  // where the next chapter goes: picker.js, unless the host picks (the app's scene page hands in the place its
  // brain already chose while the screen was off, so the picture matches the Lock Screen's)
  choose(info, chapter) { return (this.hooks.choose || chooseScene)(info, chapter, this.land, this.seen); }
  go(sc, info, how) {
    const a = { land: sc.land, ctx: contextFor(info, this.W, this.words, sc.mood), why: sc.why, sid: info.station?.id || null };
    if (how === 'now' || !this.land) this.arrive(a);
    else { this.pending = a; this.trans = TRANS; this.transKind = how; }
  }
  arrive(a) {
    const newStation = a.sid !== this.arrivedAt;
    this.arrivedAt = a.sid;
    this.land = a.land; this.ctx = a.ctx;
    if (a.sid && !this.fixedTime && this.seen[this.seen.length - 1] !== a.land) { this.seen.push(a.land); saveSeen(this.seen); }
    if (a.sid) this.hooks.place?.(a.land, a.ctx, a.why);   // (the app's scene page tells the app where it is now)
    this.purge();
    this.story = null; this.nextStory = this.t + 16 + rand(8);
    if (!a.sid) return;
    const sign = newStation && !this.L.still && !this.L.noSign && canRender(a.ctx.place);
    if (sign) this.signs.push({ wx: this.cam + this.W * 0.85 });
    if (newStation && a.ctx.place) this.hooks.caption('place', a.ctx.place, null, a.ctx.flag, { sign });   // (with a sign, the app only says it)
    if (a.ctx.title) this.hooks.caption('song', a.ctx.title, a.why);
    else if (a.ctx.show) this.hooks.caption('show', a.ctx.show, a.why);
    this.cheer = 14; this.say('note', 40);
  }
  purge() {
    for (const m of Object.values(this.layers)) m.clear();
    this.cars = []; this.walkers = []; this.carry = null; this.coins = []; this.cat = null; this.crowdWave = 0; this.rainbow = 0; this.signs = []; this.fish = []; this.goal = 0;
    this.events = this.events.filter(ev => !ev.land);
    this.ball = { dx: 13, y: 0, vx: 0, vy: 0, flying: false };
    this.gifts = 0;   // notes given for tapping scenery, this song
  }

  // ---- the layered, endless world
  chunk(slot, ci) {
    const m = this.layers[slot];
    let ch = m.get(ci);
    if (!ch) {
      const px = new Px(64, H), props = [];
      const draw = this.L[slot];
      if (draw) draw(px, ci, rng(hash(`${this.land}|${slot}|${ci}|${this.ctx.seed}`)), this.ctx, props);
      ch = { px, props, land: this.land };
      m.set(ci, ch);
    }
    return ch;
  }
  drawSlot(px, slot, e, t) { if (!px.hi) return this.drawSlot1(px, slot, e, t); px.sync(); this.drawSlot1(px, slot, e, t); px.sx = px.sy = null; px.cf = 0; } drawSlot1(px, slot, e, t) {
    if (!this.L[slot]) return;
    const off = this.cam * PAR[slot], first = Math.floor(off / 64), last = Math.floor((off + this.W) / 64);
    const m = this.layers[slot];
    for (const k of m.keys()) if (k < first - 1) m.delete(k);
    for (let ci = first; ci <= last; ci++) {
      const ch = this.chunk(slot, ci), sx = Math.round(ci * 64 - off); if (px.hi) { px.sx = Math.round((ci * 64 - off) * 3) - sx * 3; px.cf = ci * 64 - off - sx; }
      px.blit(ch.px, sx);
      const props = LANDS[ch.land].props || {};
      for (const p of ch.props) {
        (props[p.type] || SHARED[p.type])?.(px, sx + p.x, p, this, this.ctx, e, t, this.f);
        const poke = POKES[`${ch.land}.${p.type}`];   // the props that react to a tap (taps.js)
        if (poke) { const [x, y, w, h] = poke[0](p, sx + p.x), cx = x + w / 2, cy = y + h / 2; this.hits.push({ x, y, w, h, scenery: true, tap: () => { poke[1](p, this, cx, cy); gift(this, cx, cy, p); } }); }
      }
    }
  }

  // ---- little helpers the lands and events use
  burst(x, y, kind, n) {
    const fw = [['#FF6A5C', '#FFD27A'], ['#5AD8FF', '#E6F8FF'], ['#B88AFF', '#FFE6FF'], ['#7AFF9A', '#F0FFF0'], ['#F2B23E', '#FFF6D8']];
    if (kind === 'fw') { const [a, b] = fw[Math.floor(rand(fw.length))]; for (let i = 0; i < (n || 26); i++) { const ang = i / 26 * Math.PI * 2 + rand(0.2), sp = rand(0.5, 1.4); this.parts.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 0.02, life: 0, max: rand(28, 40), c: Math.random() < 0.5 ? a : b }); } }
    else if (kind === 'confetti') for (let i = 0; i < (n || 24); i++) this.parts.push({ x: x + rand(-6, 6), y, vx: rand(-1, 1), vy: rand(-1.6, -0.6), g: 0.05, flutter: true, life: 0, max: 50, c: pick(Math.random, ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0', '#F3E6CC', '#C04AA0']) });
    else if (kind === 'heart') for (let i = 0; i < (n || 5); i++) this.parts.push({ x: x + rand(-3, 3), y, vx: rand(-0.4, 0.4), vy: rand(-0.7, -0.3), g: 0, life: 0, max: 26, c: '#FF6A8E', heart: true });
    else if (kind === 'splash') for (let i = 0; i < (n || 10); i++) this.parts.push({ x, y, vx: rand(-0.8, 0.8), vy: rand(-1.4, -0.5), g: 0.09, life: 0, max: 18, c: '#CFE8FF' });
    else if (kind === 'bubbles') for (let i = 0; i < (n || 8); i++) this.parts.push({ x: x + rand(-3, 3), y: y + rand(-2, 2), vx: rand(-0.2, 0.2), vy: rand(-0.9, -0.4), g: 0, life: 0, max: 30, c: '#BFE8FF', ring: true });
    else if (kind === 'sparkle') for (let i = 0; i < (n || 7); i++) this.parts.push({ x: x + rand(-3, 3), y: y + rand(-3, 3), vx: rand(-0.5, 0.5), vy: rand(-0.5, 0.5), g: 0, life: 0, max: 12, c: Math.random() < 0.5 ? '#FFF6D8' : '#F2B23E', plus: true });
  }
  rocket(x) { this.parts.push({ x, y: H - 10, vx: rand(-0.2, 0.2), vy: -2.2, g: 0.035, life: 0, max: 24, c: '#FFE8B0', rocket: true }); }
  throwPlane(delay = 0) { const hb = this.heroBox; if (hb) this.planes.push({ x: hb.x + 10, y: hb.y + 4, vx: 1.1, vy: -0.5, life: -delay }); }
  say(icon, frames = 40) { this.bubble = { icon, life: frames }; }
  // Every note that comes floats up as +n where it was caught, in gold: +1, a gold one +5; notes that come together add
  // up (a story's gift of three is +3). Caught at the radio, high or low, the +n goes above its head, clear of the
  // sparkle, and only one fits there: a later catch takes its place (notes come on the beat, and a column of +1s on
  // the radio's head would read as nothing).
  pop(note) {
    const hb = this.heroBox, n = note.gold ? 5 : 1, last = this.pops[this.pops.length - 1];
    const radio = !!hb && note.x > hb.x - 10 && note.x < hb.x + hb.w + 10 && note.y > hb.y - 20 && note.y < hb.y + hb.h + 4;
    const near = q => (radio && q.radio) || (Math.abs(note.x - q.x) < 24 && Math.abs(note.y - q.y) < 16);
    if (last && last.life < 4 && near(last)) { last.n += n; return; }
    this.pops = this.pops.filter(q => !near(q));
    this.pops.push({ x: note.x, y: note.y, n, life: 0, radio });
  }
  drawPops(px) {
    for (const p of this.pops) {
      if ((p.life += F20) < 4 || this.reveal || this.trans) continue;   // just after the notes burst out; not over a reveal
      if (p.y0 == null) p.y0 = p.radio && this.heroBox ? this.heroBox.y - 13 : p.y - 8;
      const s = `+${p.n}`, w = textWidth(s), yf = Math.max(8, p.y0) - Math.min(8, (p.life - 4) / 3), y = Math.round(yf);
      if (px.hi) { px.fine(6); px.sx = 0; px.softY(yf, y); }   // (with the glide it rises a fraction of a pixel a frame)
      drawText(px, s, Math.round(clamp(p.x - w / 2 + 3, 2, this.W - w - 2)), y, '#F2B23E', '#1F1A16');
      if (px.hi) { px.softEnd(); px.fine(3); px.sx = px.sy = null; }
    }
    this.pops = this.pops.filter(p => p.life < 30);
  }
  giveNotes(n, x, y) { for (let i = 0; i < n; i++) this.collect({ x: x + i * 3, y, gold: false }); }

  collect(note) {
    const before = this.count;
    this.count += note.gold ? 5 : 1;
    this.store.set(this.count);
    this.burst(note.x, note.y, 'sparkle', note.gold ? 14 : 7);
    this.pop(note);
    const got = ITEMS.filter(it => before < it.at && this.count >= it.at);
    if (got.length) {
      // something new to wear: put it on straight away, and give it a moment of its own (reveal.js),
      // where it flies onto a big copy of the radio; the caption with its picture comes when it lands
      const chosen = { ...this.store.outfit() };
      let prev = { ...this.wear };
      for (const it of got) { chosen[it.slot] = it.id; const next = { ...prev, [it.slot]: it.id }; this.reveals.push({ item: it, before: prev, after: next }); prev = next; }
      this.store.setOutfit(chosen);
      this.cheer = 30; this.say('heart', 60);
      const big = got[got.length - 1].at >= 10000;
      for (let k = 0; k < (big ? 3 : 1); k++) this.burst(this.W * (0.3 + k * 0.2), 24 + k * 4, this.night ? 'fw' : 'confetti', 30);
    }
    this.refreshWear();
  }

  traffic(px, e, lanes, mul = 1) {
    if (this.cars.length < 3 && Math.random() < chance20(0.02 * mul)) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      this.cars.push({ x: dir > 0 ? -10 : this.W + 10, dir, v: (18 + rand(16)) * mul, c: pick(Math.random, ['#D2442A', '#E0A630', '#3A7BD5', '#EDE6D8', '#1E6A65']) });
    }
    this.cars = this.cars.filter(k => k.x > -20 && k.x < this.W + 20);
    for (const k of this.cars) {
      k.x += (k.dir * k.v * (0.6 + e.level * 0.8) - this.speed) / FPS;
      const y = k.dir > 0 ? lanes[0] : lanes[1];
      px.rect(k.x, y - 1, 7, 2, k.c); px.rect(k.x + 2, y - 2, 3, 1, k.c);
      px.set(k.x + 1, y + 1, '#111111'); px.set(k.x + 5, y + 1, '#111111');
      px.set(k.dir > 0 ? k.x + 7 : k.x - 1, y, '#FFF2B0'); px.set(k.dir > 0 ? k.x - 1 : k.x + 7, y, '#E04A3A');
      this.hits.push({ x: k.x - 2, y: y - 4, w: 11, h: 7, tap: () => { k.v *= 1.8; this.parts.push({ x: k.x + 3, y: y - 6, vx: 0, vy: -0.3, g: 0, life: 0, max: 20, c: '#F3E6CC', bang: true }); } });
    }
  }
  rain(px, e, t, f, drops, color = '#5E6A98') {
    const hb = this.heroBox, umbrella = this.extra === 'umbrella';
    for (let i = 0; i < drops; i++) {
      const v = 55 + noise(i, 2, 4) * 30, y = ((t * v + noise(i, 3, 4) * H * 3) % (H + 8)) - 4;
      const x = ((((noise(i, 1, 4) * px.w * 1.3 - y * 0.3 - this.cam * 0.8) % px.w) + px.w) % px.w);
      if (umbrella && hb && x > hb.x - 5 && x < hb.x + hb.w + 5 && y > hb.y - 11) { if (y < hb.y - 9 && noise(i, f, 6) < 0.3) px.set(x, hb.y - 12, '#C8D4F0'); continue; }
      px.set(x, y, color); px.set(x + 0.3, y - 1, color);
    }
  }
  snowfall(px, e, t, density) {
    const n = Math.round(px.w / 4 * density);
    for (let i = 0; i < n; i++) {
      const v = 6 + noise(i, 2, 7) * 8, y = ((t * v + noise(i, 3, 7) * H * 3) % (H + 4)) - 2;
      const x = ((noise(i, 1, 7) * px.w * 1.2 + Math.sin(t * 0.8 + i) * 3 - this.cam * 0.3) % px.w + px.w) % px.w;
      px.set(x, y, noise(i, 5, 7) < 0.3 ? '#FFFFFF' : '#DCE6F8');
    }
  }
  underwaterLife(px, e, t) {
    for (let i = 0; i < px.w / 8; i++) { const y = H - ((t * (8 + noise(i, 1, 9) * 10) + noise(i, 2, 9) * H * 3) % (H + 10)); px.set(((noise(i, 3, 9) * px.w + Math.sin(t + i) * 2 - this.cam * 0.2) % px.w + px.w) % px.w, y, '#9AD8F0'); }
    if (this.fish.length < 3 && Math.random() < chance20(0.01)) this.fish.push({ x: this.W + 8, y: rand(10, 60), n: 4 + Math.floor(rand(5)), c: pick(Math.random, ['#F2B23E', '#E2553A', '#7AD8FF', '#F3E6CC']), dart: 0 });
    this.fish = this.fish.filter(s => s.x > -40 && s.y > -10 && s.y < H + 10);
    for (const s of this.fish) {
      if (e.beat) s.dart = 6;
      s.x -= (0.4 + this.speed * 0.02 + (s.dart > 0 ? 1.2 : 0) + (s.flee || 0)) * F20;
      if (s.flee) s.y += s.flee * (s.y < 40 ? -0.6 : 0.6) * F20;
      if (s.dart > 0) s.dart = s.dart - F20 > 1e-6 ? s.dart - F20 : 0;
      for (let k = 0; k < s.n; k++) px.sprite(FISH[Math.floor(t * 6 + k) % 2], s.x + (k % 3) * 6, s.y + Math.floor(k / 3) * 4 + Math.round(Math.sin(t * 3 + k)), { X: s.c });
      this.hits.push({ x: s.x - 2, y: s.y - 2, w: 22, h: 14, tap: () => { s.flee = 2.5; this.burst(s.x + 6, s.y + 3, 'bubbles', 10); } });
    }
  }

  /** A tap: something tappable reacts, a note is caught, the radio reacts (taps.js), or it jumps and the spot answers back. */
  tap(x, y) {
    if (this.reveal) { skipReveal(this.reveal, this.t); return; }
    const note = this.coins.find(n => Math.abs(n.x + 2 - x) < 6 && Math.abs((n.yy ?? n.y) + 2 - y) < 6);   // a note under the finger comes first
    if (note) { note.got = true; this.collect({ ...note, y: note.yy ?? note.y }); return; }
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i];
      if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) { h.tap(); if (h.scenery) { this.hop = this.hopMax = 12; this.hopH = 12; } return; }
    }
    const hb = this.heroBox;
    if (hb && x > hb.x - 6 && x < hb.x + hb.w + 6 && y > hb.y - 10 && y < hb.y + hb.h + 4) { this.cheer = 12; heroReact(this); return; }
    this.hop = this.hopMax = 12; this.hopH = 12;   // jump: high notes can only be caught in the air
    if (this.L.tap?.(this, x, y)) return;
    if (this.land === 'rock') this.burst(x, y, 'fw', 22);
    else tapPlace(this, x, y);
  }
  kick() { if (!this.ball.flying) { this.ball = { ...this.ball, flying: true, vx: 2.4, vy: -2.6 }; this.say('!', 20); } }

  // ---- each frame
  /** While a reveal plays, and for CALM[what] seconds after it, `what` waits (notes, words or the world). */
  quiet(t, what) { return !!this.reveal || this.reveals.length > 0 || t < this.calmFrom + CALM[what]; }

  update(info, e, t, reduced, player) {
    { const f0 = this.f; this.f20 = (this.f20 ?? this.f) + F20; this.f = Math.floor(this.f20 + 1e-6); globalThis.TICK20 = this.f !== f0; } this.t = t;
    const hush = this.quiet(t, 'words');   // the captions wait too, all but the unlock's own (overlays.js)
    if (hush !== this.hushed) { this.hushed = hush; this.hooks.quiet?.(hush); }
    const f = this.f, playing = info.state === 'playing';
    this.state = info.state;
    // Off air: the whole scene reacts first (a jolt, the world stops and its colours drain away, startScene below;
    // the radio jumps and hunts for a signal), then the off-air card comes up (main.js).
    const off = info.state === 'error' && !!info.station;
    if (off && !this.offAir) { this.offAir = { t0: t, said: false }; this.hop = this.hopMax = 10; this.hopH = 6; this.mouth = 10; if (!this.calm) this.shake = 6; }
    else if (!off && this.offAir) { this.offAir = null; this.hooks.offAir?.(null); }
    if (this.offAir && !this.offAir.said && t - this.offAir.t0 > OFF_REACT) { this.offAir.said = true; this.hooks.offAir?.(info.station); }
    const sid = info.station?.id || null;
    const song = songText(info), show = info.program?.title || '';
    const key = sid ? `${sid}|${song || show || Math.floor(t / 240)}` : 'idle';
    if (sid !== this.stationId) {
      const first = this.stationId === undefined;
      this.stationId = sid; this.chapter = 0; this.chapterKey = key;
      this.go(this.choose(info, 0), info, first || reduced ? 'now' : 'wave');
    } else if (key !== this.chapterKey && !this.quiet(t, 'world')) {
      this.chapterKey = key; this.chapter++;
      this.go(this.choose(info, this.chapter), info, reduced ? 'now' : 'iris');
    }
    if (this.trans > 0) {
      this.trans = this.trans - F20 > 1e-6 ? this.trans - F20 : 0;
      if (this.trans <= Math.floor(TRANS / 2) + 1e-6 && this.pending) { this.arrive(this.pending); this.pending = null; }
    } else if (TICK20 && f % 20 === 0 && this.ctx && !this.fixedTime) {
      const fresh = contextFor(info, this.W, this.words, this.ctx.mood);
      Object.assign(this.ctx, { hour: fresh.hour, phase: fresh.phase, night: fresh.night, title: fresh.title, show: fresh.show, traits: fresh.traits });
    }
    const L = this.L;
    this.night = this.ctx.night || L.sky === 'night' || L.sky === 'space' || L.sky === 'synth';

    // your controls, showing up in the scene
    const v = player ? player.volume : 0.8;
    if (this.vol !== undefined && Math.abs(v - this.vol) > 0.015 * F20) { this.volFlash = 50; if (v > this.vol) { if (v > 0.8) { this.cheer = 12; this.hop = this.hopMax = 8; this.hopH = 5; } } else this.shh = 36; }
    this.vol = v;
    this.muted = !!player?.muted;
    this.mono += ((this.muted ? 1 : 0) - this.mono) * ease20(0.08);
    this.dark = (this.dark || 0) + ((this.offAir ? 1 : 0) - (this.dark || 0)) * ease20(0.1);   // off air: about a second to go dark, and to come back
    this.sleepUntil = info.sleep || null;
    if (sid && sid === this.favStation && this.fav === false && info.fav) { this.events.push(this.heartBalloon()); this.cheer = 24; this.burst(this.mx + 5, (this.heroBox?.y ?? 50) - 4, 'heart', 10); }
    this.fav = !!info.fav; this.favStation = sid;

    // pace: louder plays faster; it stops and naps when the music stops
    const target = playing && !reduced && !L.still ? (9 + e.level * 24) * (this.trans ? 3 : 1) * (v < 0.15 ? 0.6 : 1) * (this.trans ? 1 : this.story?.speed ?? 1) * (this.calm ? 0.65 : 1) : 0;
    this.speed += (target - this.speed) * ease20(0.08);
    this.cam += this.speed / FPS;
    this.idle = playing ? 0 : this.idle + F20;

    if (playing && !reduced) {
      if (e.beat && this.hop <= 0) { this.hop = this.hopMax = 8; this.hopH = (2 + e.bass * 4) * (0.4 + v * 0.8); }
      if (e.beat && !this.muted && e.beats % 2 === 0) this.rings.push({ r: 4, max: 4 + v * 18 });
      if (e.beat && v > 0.92 && !this.calm) this.shake = 1;   // (a single dip down, not a jump up and down)
      if (e.drop) {
        this.hop = this.hopMax = 14; this.hopH = 10; this.cheer = 18; this.say('!', 30);
        if (L.drop) L.drop(this, e);
        else if (this.land === 'stadium') { this.kick(); this.goal = 50; this.crowdWave = 60; this.burst(this.W / 2, 10, 'confetti', 40); }
        else if (this.night || this.land === 'rock') { this.rocket(rand(this.W * 0.2, this.W * 0.8)); this.rocket(rand(this.W * 0.2, this.W * 0.8)); }
        else this.burst(rand(this.W * 0.3, this.W * 0.9), 6, 'confetti', 30);
      }
      if (e.onset) this.mouth = 4;
      if (this.land === 'tower' && e.onset && Math.random() < 0.08) this.throwPlane();
      if (e.beat && f - this.lastCoin > 9 && this.coins.length < 5 && !this.trans && !this.quiet(t, 'notes') && this.heroBox && !this.muted) {
        const high = Math.random() < 0.3;
        this.coins.push({ wx: this.cam + this.W + 6, y: this.heroBox.y + (high ? -12 : 2) + rand(-2, 3), gold: Math.random() < (high ? 0.2 : 0.05), ph: rand(6) });
        this.lastCoin = f;
      }
      if (t > this.nextEvent && !this.trans && !this.quiet(t, 'world')) {
        const pool = L.events.filter(k => !EVENT_OK[k] || EVENT_OK[k](this.ctx));
        if (pool.length) { const ev = EVENTS[pick(Math.random, pool)](this, this.ctx); ev.land = true; this.events.push(ev); }
        this.nextEvent = t + rand(10, 22) * (v < 0.25 ? 1.6 : 1);
      }
      if (L.outdoor && t > this.weather.next && !this.story?.weather && !this.quiet(t, 'world')) this.changeWeather(e);
      if (this.story) { if (!this.story.step(this, this.ctx, e, t)) { this.story.end?.(this, this.ctx); this.story = null; this.nextStory = t + rand(24, 42); } }
      else if (t > this.nextStory && !this.trans && this.arrivedAt && !this.quiet(t, 'world')) this.startStory(t);
      if (this.ctx.mood?.love && TICK20 && f % 30 === 0) this.parts.push({ x: rand(this.W), y: H, vx: rand(-0.2, 0.2), vy: -0.4, g: 0, life: 0, max: 120, c: '#FF8AA8', heart: true });
    } else if (t > this.nextEvent - 4) this.nextEvent = t + 4;

    const hop0 = this.hop; for (const k of ['hop', 'cheer', 'mouth', 'shh', 'volFlash', 'rainbow', 'crowdWave', 'goal', 'shake', 'flare', 'boom', 'applause']) if (this[k] > 0) this[k] = this[k] - F20 > 1e-6 ? this[k] - F20 : 0; if (hop0 > 0 && this.hop <= 0) { this.landAge = 0; this.landH = this.hopH; } else this.landAge = (this.landAge ?? 99) + F20;
    if (this.bubble && (this.bubble.life -= F20) <= 1e-6) this.bubble = null;
    this.blink = this.blink > 0 ? (this.blink - F20 > 1e-6 ? this.blink - F20 : 0) : (Math.random() < chance20(0.012) ? 3 : 0);
    if (TICK20 && f % 40 === 0) this.look = Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) : 0;
    if (this.idle > 50 && !this.offAir && TICK20 && f % 26 === 0) this.parts.push({ x: (this.heroBox?.x ?? this.mx) + 9, y: (this.heroBox?.y ?? 60) - 4, vx: 0.15, vy: -0.25, g: 0, life: 0, max: 40, c: '#F3E6CC', z: true });
    if (this.sleepUntil && TICK20 && f % 200 === 0 && playing) this.say('z', 30);
    this.rings = this.rings.filter(r => (r.r += 1.4 * F20) < r.max);
    this.events = this.events.filter(ev => ev.step(this, this.ctx, e, t));
    if (!this.reveal && this.reveals.length && !this.trans) {
      const r = this.reveals.shift(); this.reveal = makeReveal(r.item, r.before, r.after, t); this.hooks.revealing?.(true);
      this.story?.end?.(this, this.ctx); this.story = null;   // nothing goes on under the reveal
      this.events = this.events.filter(ev => !ev.land); this.coins = [];
    }
  }

  /** Something happens on the way: a story fitting this place (and the time of day) starts, with a caption. */
  startStory(t) {
    const all = Object.entries(STORIES).filter(([k, st]) => k !== this.lastStory && (!st.lands || st.lands.includes(this.land)) && (!st.ok || st.ok(this.ctx, this)));
    if (!all.length) { this.nextStory = t + 40; return; }
    const weight = ([, st]) => (st.lands ? 3 : 1);
    let r = Math.random() * all.reduce((a, s2) => a + weight(s2), 0), [k, st] = all[0];
    for (const s2 of all) { r -= weight(s2); if (r <= 0) { [k, st] = s2; break; } }
    this.lastStory = k;
    this.story = st.make(this, this.ctx);
    this.story.key = k;
  }

  changeWeather(e) {
    const w = this.weather, calm = e.energy < 0.42;
    let next = { clear: Math.random() < 0.55 ? 'clouds' : 'clear', clouds: calm && Math.random() < 0.6 ? 'shower' : Math.random() < 0.5 ? 'clear' : 'clouds', shower: 'clear' }[w.kind];
    if (next === 'shower' && this.L.dry) next = 'clear';
    if (w.kind === 'shower' && next === 'clear' && this.ctx.phase === 'day') { const ev = EVENTS.rainbow(this, this.ctx); ev.land = true; this.events.push(ev); }
    w.kind = next;
    w.next += rand(40, 75);
    if (next !== 'clear' && !w.clouds.length) w.clouds = Array.from({ length: 4 }, () => ({ x: rand(this.W), y: rand(4, 22), w: rand(14, 30), v: rand(0.05, 0.15) }));
  }
  heartBalloon() {
    const y = (this.heroBox?.y ?? 50) - 6, x = this.mx + 4;
    let life = 0;
    return { z: 'front', step: () => (life += F20) < 120, draw: (px, t) => { const yy = y - life * 0.4; px.line(x + 3, yy + 6, x + 3 + Math.round(Math.sin(t * 2) * 2), yy + 14, '#C8C0B0'); px.sprite(HEART, x, yy, { X: '#E2553A' }); px.set(x + 1, yy + 1, '#FF9AA8'); } };
  }

  // ---- drawing
  draw(px, e, t) {
    const c = this.ctx, L = this.L, W = this.W, f = this.f;
    this.hits = [];
    const skyKind = L.sky || 'time'; globalThis.PX3 = px.hi ? px : null; if (px.hi) { px.mir.fill(0); px.sx = px.sy = null; px.clear6(); px.no6 = !!(px.thirds || this.reveal || this.trans); px.cf = 0; }
    drawSky(px, 0, 0, W, H, SKY[skyKind === 'time' ? c.phase : skyKind]); if (px.hi) px.sync();
    if (this.night && !L.indoor && skyKind !== 'rain' && skyKind !== 'water' && skyKind !== 'bazaar') {
      const tick = Math.floor(t * 3);
      for (let i = 0; i < W / 4; i++) px.set(Math.floor(noise(i, 1, 33) * W), Math.floor(noise(i, 2, 33) * 46), noise(i, tick, 7) < 0.12 + e.treble * 0.35 ? '#FFF6D8' : '#6E6898');
    }
    this.cel = skyKind === 'time' ? celestial(W, 50, c.hour) : skyKind === 'night' ? { kind: 'moon', x: Math.round(W * 0.82), y: 12 } : null;
    if (this.cel) drawCelestial(px, this.cel, c.moon);
    L.afterSky?.(px, this, c, e, t, f);
    if (L.outdoor && this.weather.kind !== 'clear') this.drawClouds(px);
    for (const ev of this.events) if (ev.z === 'sky') ev.draw(px, t, f);
    this.story?.sky?.(px, t, f, e); if (px.hi) px.sx = px.sy = null;

    this.stages = [];
    this.drawSlot(px, 'far', e, t);
    L.afterFar?.(px, this, c, e, t, f);
    for (const ev of this.events) if (ev.z === 'mid') ev.draw(px, t, f);
    this.drawSlot(px, 'mid', e, t);
    this.story?.mid?.(px, t, f, e); if (px.hi) px.sx = px.sy = null;
    this.drawSlot(px, 'near', e, t);
    this.drawSlot(px, 'ground', e, t);
    this.drawSigns(px, t); if (px.hi) px.sx = px.sy = null;
    L.afterGround?.(px, this, c, e, t, f);
    this.drawWalkers(px, t); if (px.hi) px.sx = px.sy = null;
    this.story?.ground?.(px, t, f, e); if (px.hi) px.sx = px.sy = null;

    if (px.hi) px.sx = px.sy = null; this.drawCat(px);
    this.drawHero(px, e, t); if (px.hi) px.sx = px.sy = null;
    this.drawCoins(px, t);
    this.drawSlot(px, 'front', e, t);
    L.overlay?.(px, this, c, e, t, f);
    for (const ev of this.events) if (ev.z === 'front') ev.draw(px, t, f);
    this.story?.front?.(px, t, f, e); if (px.hi) px.sx = px.sy = null;
    if (L.outdoor && !L.dry && !L.noSeason) this.drawSeason(px, t);
    if (L.outdoor && !L.dry && this.weather.kind === 'shower') { if (c.season === 'winter') this.snowfall(px, e, t, 1.2); else this.rain(px, e, t, f, px.w / 2, '#8A9AC8'); }
    for (const ev of this.events) if (ev.z === 'top') ev.draw(px, t, f);
    this.story?.top?.(px, t, f, e); if (px.hi) px.sx = px.sy = null;
    if (this.flash > 0) { if (!this.calm) px.dither(0, 0, W, H, '#C8C8E8', 0.22); this.flash = this.flash - F20 > 1e-6 ? this.flash - F20 : 0; }
    if (px.hi && !this.reveal && !this.trans) px.fine(6); this.drawParticles(px); if (px.hi) { px.fine(3); px.sx = px.sy = null; }
    this.drawGoal(px);
    this.drawPops(px);
    if (this.reveal && !drawReveal(px, this, this.reveal, t)) {
      const it = this.reveal.item;
      this.spot = { slot: it.slot, id: it.id, until: t + 3.5 };
      this.reveal = null;
      this.hooks.caption?.('unlock', this.words.unlocked(it.id), null, it.id);   // as the scene comes back, so it's read whole
      if (!this.reveals.length) {
        this.hooks.revealing?.(false);
        this.calmFrom = t;
        this.nextEvent = Math.max(this.nextEvent, t + CALM.world + rand(2, 6));
        this.nextStory = Math.max(this.nextStory, t + CALM.world + rand(6, 12));
      }
    }
    if (this.trans > 0) (this.transKind === 'iris' ? this.drawIris : this.drawWave).call(this, px, t);
    if (px.hi) { px.sx = px.sy = 0; px.sync(); } this.post(px); if (px.hi) { px.post3(this); px.mir.set(px.buf); }
  }

  drawClouds(px) {
    const dark = this.weather.kind === 'shower';
    for (const cl of this.weather.clouds) {
      cl.x -= (cl.v + this.speed * 0.004) * F20;
      if (cl.x < -cl.w) cl.x = this.W + rand(10);
      for (let j = 0; j < 7; j++) for (let i = 0; i < cl.w; i++) {
        const d = ((i - cl.w / 2) / (cl.w / 2)) ** 2 + ((j - 3.5) / 3.5) ** 2;
        if (d < 1 && bayer(Math.round(cl.x + i), Math.round(cl.y + j)) < (1 - d) * 1.6) px.set(cl.x + i, cl.y + j, dark ? (j < 3 ? '#8A8A9A' : '#6A6A7A') : this.ctx.night ? '#4A4868' : (j < 3 ? '#FFFFFF' : '#DCE4F0'));
      }
    }
  }
  drawWalkers(px, t) {   // people out walking, on the lands that have them; tap one and they wave back
    if (!this.L.people || this.trans) return;
    const G = this.L.G, wet = this.land === 'neon' || this.weather.kind === 'shower';
    if (this.walkers.length < 3 && Math.random() < chance20(0.014)) {
      const dir = Math.random() < 0.5 ? 1 : -1;
      this.walkers.push({ x: dir > 0 ? -8 : this.W + 8, dir, v: rand(5, 11), look: personLook(Math.floor(rand(1e6))), off: rand(3), wave: 0, brolly: pick(Math.random, ['#E2553A', '#3A7BD5', '#F2B23E', '#2A2420', '#3AA197']), dog: Math.random() < 0.2 });
    }
    this.walkers = this.walkers.filter(w => w.x > -14 && w.x < this.W + 14);
    for (const w of this.walkers) {
      if (w.wave > 0) w.wave = w.wave - F20 > 1e-6 ? w.wave - F20 : 0;
      w.x += ((w.wave > 0 ? 0 : w.dir * w.v) - this.speed) / FPS;
      const x = Math.round(w.x), y = G - 10, step = w.wave > 0 ? 0 : Math.floor((t + w.off) * 5) % 3; if (px.hi) { px.sx = Math.round(w.x * 3) - x * 3; px.sy = globalThis.MOTION && !(w.wave > 0) ? -Math.round(Math.sin(Math.PI * ((t + w.off) * 5 % 1)) * 2) : null; }
      dalgaPerson(px, x, y, { ...w.look, step, flip: w.dir < 0, arm: w.wave > 0 ? 'up' : null }, w.wave > 0 ? null : (t + w.off) * 5 % 1);
      if (wet) { px.rect(x - 2, y - 3, 9, 1, w.brolly); px.rect(x - 1, y - 4, 7, 1, w.brolly); px.set(x + 2, y - 5, w.brolly); px.rect(x + 2, y - 2, 1, 2, '#2A2420'); }
      if (w.dog) { const dx = x + (w.dir > 0 ? 7 : -7), fr = Math.floor((t + w.off) * 6) % 2; px.rect(dx, G - 4, 5, 2, '#8A5A2A'); px.rect(dx + (w.dir > 0 ? 4 : -1), G - 6, 2, 2, '#8A5A2A'); px.set(dx + fr, G - 2, '#8A5A2A'); px.set(dx + 3 + fr, G - 2, '#8A5A2A'); px.line(x + (w.dir > 0 ? 5 : 0), y + 5, dx + (w.dir > 0 ? 4 : 1), G - 6, '#3A3A3A'); }
      this.hits.push({ x: x - 2, y: y - 3, w: 9, h: 14, tap: () => { w.wave = 40; this.burst(x + 2, y - 3, 'heart', 3); this.say('heart', 24); } });
    }
  }
  drawSeason(px, t) {   // the real season: autumn leaves, winter flakes, spring petals, summer fireflies
    const s = this.ctx.season, n = Math.round(px.w / 22);
    if (s === 'summer' && !this.ctx.night) return;
    for (let i = 0; i < n; i++) {
      if (s === 'summer') {
        const x = (noise(i, 1, 13) * px.w + Math.sin(t * 0.7 + i) * 6) % px.w, y = 50 + noise(i, 2, 13) * 25 + Math.sin(t + i * 2) * 3;
        if (Math.sin(t * 3 + i * 1.7) > 0.3) px.set(x, y, '#E8FF8A');
        continue;
      }
      const v = s === 'winter' ? 7 : 9, y = ((t * v + noise(i, 3, 13) * H * 3) % (H + 6)) - 3;
      const x = ((noise(i, 1, 13) * px.w * 1.3 + Math.sin(t * 1.3 + i) * 5 - this.cam * 0.5 - t * (s === 'autumn' ? 6 : 2)) % px.w + px.w) % px.w;
      const c = s === 'autumn' ? ['#D2602A', '#E0A630', '#B23A22', '#8A5A2A'][i % 4] : s === 'winter' ? '#F4F8FF' : ['#FFC8D8', '#FFE0E8'][i % 2];
      px.set(x, y, c);
      if (s !== 'winter' && Math.floor(t * 4 + i) % 2) px.set(x + 1, y, c);
    }
  }
  drawSigns(px, t) {   // a big sign with the station's city and flag, when you arrive somewhere new
    const G = this.L.G;
    this.signs = this.signs.filter(s => s.wx - this.cam > -80);
    for (const s of this.signs) {
      const x = Math.round(s.wx - this.cam), text = this.ctx.place, w = textWidth(text) + 18, top = Math.max(4, G - 30); if (px.hi) px.sx = Math.round((s.wx - this.cam) * 3) - x * 3;
      px.rect(x + 3, top + 10, 1, G - top - 10, '#5A5A62'); px.rect(x + w - 4, top + 10, 1, G - top - 10, '#5A5A62');
      px.rect(x - 1, top - 1, w + 2, 12, '#EDE8DC'); px.rect(x, top, w, 10, '#1E6A3A');
      drawText(px, text, x + 3, top + 3, '#F4F4F4');
      if (!drawFlag(px, this.ctx.flag, x + w - 11, top + 2, t)) drawText(px, '→', x + w - 6, top + 3, '#F4F4F4');
    }
  }

  heroOpts(e) {
    const L = this.L, pose = this.idle > 40 ? 'sit' : this.speed > 1.5 ? 'walk' : 'stand';
    let hat = typeof L.hat === 'function' ? L.hat(this.ctx) : L.hat;
    if (this.sleepUntil && !hat) hat = 'nightcap';
    const off = this.offAir ? this.t - this.offAir.t0 : null;
    if (off != null) {
      // off air, the radio reacts: a start ("o!"), then it keeps hunting for a signal (antenna twitching, looking
      // left and right, now and then), worried, while the world around it has gone grey
      const searching = off < OFF_REACT || (off % 3) < 1, hopping = false;
      return {
        frame: 0, pose: 'stand', sleep: false, blink: this.blink > 0 && !searching,
        look: searching ? (off < 0.6 ? 0 : Math.floor(off * 4) % 2 ? 1 : -1) : 0,
        mouth: 'o', glow: false, pulse: false,
        bob: searching && Math.floor(off * 8) % 2 === 0, cheer: false, wave: hopping,
        wear: this.wear, tick: this.f, hat, phones: this.land === 'studio' || !!L.phones, thrust: this.hop > 0,
      };
    }
    return {
      frame: Math.floor(this.cam / 3), pose, sleep: pose === 'sit' && this.idle > 60, blink: this.blink > 0, look: this.look,
      mouth: this.shh > 0 ? 'shh' : this.mouth > 0 ? 'o' : 'smile', glow: e.beatAge < 2, pulse: e.bass > 0.6 && !this.muted, bob: e.beatAge < 3,
      cheer: this.cheer > 0, wear: this.wear, tick: this.f, hat, phones: this.land === 'studio' || !!L.phones, thrust: this.hop > 0 || this.speed > 14,
    };
  }

  heroFine(mode, t, hopY, hopF, o, e) { const s = (k, w = 0) => w - Math.round(w) + hopF * k - Math.round(hopY * k), r = w => w - Math.round(w), c = (k, b) => { const v = b + hopF * k - Math.round(b + hopY * k); return [v, v]; }, lift = this.story?.lift, M = globalThis.MOTION | 0, walk = (M || globalThis.TWEEN) && o.pose === 'walk' ? (o.frame & 1) - (1 - Math.cos(Math.PI * (o.frame + this.cam / 3 % 1 - 0.5))) / 2 : 0, jolt = M ? (e.beatAge < 2 ? 1 : 0) - (e.beatAge < 3 ? Math.sin(Math.PI * e.beatAge / 3) : 0) : 0; switch (mode) { case 'boat': return [s(0.8, Math.sin(t * 2)), r(Math.sin(t * 2))]; case 'kayak': return [s(0.6, Math.sin(t * 2)), r(Math.sin(t * 2))]; case 'vapur': return [s(1, Math.sin(t * 1.4) * 0.6), r(Math.sin(t * 1.4) * 0.6)]; case 'canalboat': return [s(0.8, Math.sin(t * 1.6) * 0.8), r(Math.sin(t * 1.6) * 0.8)]; case 'canoe': return [s(0.6, Math.sin(t * 1.8)), r(Math.sin(t * 1.8))]; case 'skate': return [s(1), s(0.6)]; case 'car': case 'scooter': case 'jeep': case 'bike': return [s(0.5) + jolt, jolt]; case 'buffalo': case 'llama': case 'donkey': return [s(0.5), 0]; case 'camel': return [s(0.6) + jolt, 0]; case 'dogsled': return [s(0.6), 0]; case 'rickshaw': case 'conduct': case 'dj': case 'tractor': return [s(0.4), 0]; case 'surf': case 'sled': return [s(0.8), 0]; case 'ball': return [s(1) + walk, 0]; case 'dance': return [s(1), 0]; case 'carpet': return c(0.5, -1 - 33 * (lift ?? 1) + Math.sin(t * 1.5) * 3 * (lift ?? 1)); case 'rocket': return c(0.6, Math.sin(t * 1.2) * 6); case 'sub': return c(0.5, Math.sin(t * 0.9) * 4); case 'glider': return c(0.4, Math.sin(t * 1.1) * 3); case 'balloon': return c(0.3, Math.sin(t * 0.8) * 2.5 - (lift ?? 0) * 22); case 'studio': case 'train': case 'tram': return [0, 0]; default: return RIDES[mode] ? [s(1), 0] : [s(1) + walk, s(1) + walk]; } } squash(ax, ay) { const land = this.landAge ?? 99, k = h => Math.min(1, (h || 0) / 6); let d = 0; if (land < 3) d = -0.16 * (1 - land / 3) * k(this.landH); else if (this.hop > 0) d = 0.12 * Math.abs(Math.cos(Math.PI * (1 - this.hop / this.hopMax))) * k(this.hopH); return d ? { ax, ay, ky: 1 + d, kx: 1 - d * 0.7 } : null; } drawHero(px, e, t) {
    const L = this.L, G = L.G, mx = this.mx, f = this.f;
    const pose = actPose(this, this.heroOpts(e)), o = pose.o;   // a reaction to a tap can change it for a moment
    this.lastO = o;
    const mode = this.mode;
    const hopY = this.hop > 0 ? -Math.round(Math.sin(Math.PI * (1 - this.hop / this.hopMax)) * this.hopH) : 0; const hopF = this.hop > 0 ? -Math.sin(Math.PI * (1 - this.hop / this.hopMax)) * this.hopH : 0, [hf, rf] = px.hi ? this.heroFine(mode, t, hopY, hopF, o, e) : [0, 0], hs = Math.round(hf * 3), rs = Math.round(rf * 3);
    // just after a reveal, the new thing blinks an outline on the real radio so you can find it
    const spot = this.spot && t < this.spot.until && this.wear[this.spot.slot] === this.spot.id && !this.reveal ? this.spot : null;
    const blitHero = (x, top, extra = {}) => {
      const opts = { ...o, ...extra };
      if (px.hi) { px.sy = hs; if (globalThis.MOTION === 2) px.sq = this.squash(x + pose.dx + 5.5, top + 11); } if (px.hi && globalThis.TWEEN && !px.sq && opts.pose === 'walk' && opts.frame === Math.floor(this.cam / 3) && !('frame' in extra) && !RIDES[mode] && this.speed > 0) px.tween(heroSprite(opts), heroSprite({ ...opts, frame: opts.frame + 1 }), this.cam / 3 % 1, x - MOX + pose.dx, top - MOY, globalThis.TWEEN, pose.mirror ? 1 : 0); else px.blit(heroSprite(opts), x - MOX + pose.dx, top - MOY, pose.mirror ? 1 : 0); if (px.hi) px.sq = null;
      if (spot) outlineItem(px, opts, spot.slot, x - MOX + pose.dx, top - MOY, t); if (px.hi) px.sy = rs;
    };
    let top = G - 11, box = null;
    if (this.trans > 0 && this.transKind === 'wave') { this.heroBox = { x: mx, y: 40, w: 11, h: 11 }; return; }
    if (this.wear.trail && this.heroBox && (this.speed > 1.5 || mode === 'rocket' || mode === 'sub' || mode === 'carpet' || mode === 'glider' || mode === 'balloon')) this.parts.push(...drawTrail(px, this.wear.trail, this.heroBox, t, f));
    if (px.hi) px.sy = rs; switch (mode) {
      case 'boat': {
        const bob = Math.round(Math.sin(t * 2));
        top = G - 10 + bob + Math.round(hopY * 0.8);
        blitHero(mx, top, { pose: 'sit' });
        drawBoat(px, mx, G + bob, t);
        break;
      }
      case 'vapur': {
        const bob = Math.round(Math.sin(t * 1.4) * 0.6);
        top = G - 17 + bob + hopY;
        drawVapur(px, mx, G + bob, this.ctx, f);
        blitHero(mx, top, o.pose === 'walk' ? { pose: 'stand' } : {});
        px.rect(mx - 3, G - 8 + bob, 18, 1, '#EDE8DC');
        for (let i = -2; i < 15; i += 3) px.set(mx + i, G - 7 + bob, '#EDE8DC');
        this.drawGulls(px, t);
        break;
      }
      case 'skate': {
        const lift = Math.round(hopY * 0.6);
        top = G - 13 + hopY + (o.pose === 'sit' ? 2 : 0);
        blitHero(mx, top, o.pose === 'walk' ? { pose: 'stand' } : {});
        px.rect(mx - 1, G - 2 + lift, 13, 1, '#C9542E'); px.set(mx - 2, G - 3 + lift, '#C9542E'); px.set(mx + 12, G - 3 + lift, '#C9542E');
        px.set(mx + 1, G - 1 + lift, '#2A2420'); px.set(mx + 9, G - 1 + lift, '#2A2420');
        break;
      }
      case 'car': {
        const bounce = e.beatAge < 2 ? -1 : 0;
        top = G - 15 + bounce + Math.round(hopY * 0.5);
        blitHero(mx, top, { pose: 'sit' });
        if (this.story?.rider) drawPerson(px, mx - 7, G - 15 + bounce, { ...this.story.rider, sit: true, arm: e.beatAge < 3 ? 'up' : null });
        drawCar(px, mx, G + bounce, t, this.ctx, this.speed, L.neon);
        break;
      }
      case 'scooter': {   // a little scooter through the neon rain
        const bounce = e.beatAge < 2 ? -1 : 0;
        top = G - 17 + bounce + Math.round(hopY * 0.5);
        blitHero(mx, top, { pose: 'sit' });
        drawScooter(px, mx, G + bounce, t, this.ctx, this.speed);
        break;
      }
      case 'jeep': {   // safari: a jeep with a roll bar and a spare wheel, kicking up dust
        const bounce = (e.beatAge < 2 ? -1 : 0) + (Math.floor(this.cam / 7) % 5 === 0 ? -1 : 0);
        top = G - 16 + bounce + Math.round(hopY * 0.5);
        blitHero(mx, top, { pose: 'sit' });
        drawJeep(px, mx, G + bounce, t, this.ctx, this.speed);
        if (this.speed > 5 && TICK20 && f % 3 === 0) this.parts.push({ x: mx - 8, y: G - 2, vx: rand(-0.9, -0.4), vy: rand(-0.5, -0.1), g: -0.01, life: 0, max: 26, c: this.ctx.night ? '#4A4038' : '#D8B888', puff: true });
        break;
      }
      case 'camel': {   // riding a camel across the dunes; its legs swing as it walks
        const moving = this.speed > 1.5, fr = moving ? Math.floor(this.cam / 5) % 2 : 0, sway = moving && fr ? -1 : 0;
        const cy = G - 16 + sway;
        top = cy - 4 + Math.round(hopY * 0.6) + (e.beatAge < 2 ? -1 : 0);
        px.sprite(CAMEL_BIG[fr], mx - 4, cy, { B: '#9A6234', H: '#9A6234', E: '#1A1A1A', M: '#5A3418', T: '#5A3418', L: '#7A4A24' });
        blitHero(mx, top, { pose: 'sit' });
        px.rect(mx - 1, cy + 4, 13, 2, '#B5302A'); for (let i = 0; i < 13; i += 2) px.set(mx - 1 + i, cy + 6, '#F2B23E');
        break;
      }
      case 'kayak': {   // paddling a kayak down the fjord: left, right, left, right
        const bob = Math.round(Math.sin(t * 2));
        top = G - 9 + bob + Math.round(hopY * 0.6);
        blitHero(mx, top, { pose: 'sit' });
        const a = (this.speed > 1 ? this.cam * 0.35 : t * 0.6), cx = mx + 5, cy = top + 7;
        const dx = Math.round(Math.cos(a) * 11), dy = Math.round(Math.sin(a) * 4);
        px.line(cx - dx, cy - dy, cx + dx, cy + dy, '#8A5A2A');
        px.rect(cx - dx - 1, cy - dy - 1, 2, 3, '#E2553A'); px.rect(cx + dx - 1, cy + dy - 1, 2, 3, '#E2553A');
        if (this.speed > 2 && Math.abs(Math.sin(a)) > 0.95 && TICK20 && f % 2 === 0) this.burst(cx + (Math.sin(a) > 0 ? dx : -dx), G + 1, 'splash', 4);
        for (let i = -9; i <= 20; i++) { const d = Math.abs(i - 5.5) / 15; px.rect(mx + i, G - 2 + bob + (d > 0.8 ? 1 : 0), 1, d > 0.8 ? 1 : 2, '#F2B23E'); }
        px.rect(mx - 7, G + bob, 26, 1, '#C98A2E');
        break;
      }
      case 'canalboat': {   // a little painted boat, chugging along the canal
        const bob = Math.round(Math.sin(t * 1.6) * 0.8);
        top = G - 10 + bob + Math.round(hopY * 0.8);
        blitHero(mx, top, { pose: 'sit' });
        drawCanalBoat(px, mx, G + bob, t, this.ctx, this.speed);
        break;
      }
      case 'bike': {   // pedalling a bicycle with a basket of flowers
        const bounce = e.beatAge < 2 ? -1 : 0;
        top = G - 20 + bounce + Math.round(hopY * 0.5);
        blitHero(mx, top, { pose: 'sit' });
        drawBike(px, mx + 2, G, this.speed > 1 ? this.cam * 0.3 : 0, '#2A6A9A', true);
        const a = this.cam * 0.5, kx = mx + 8, ky = G - 5;
        px.line(kx - Math.round(Math.cos(a) * 2), ky - Math.round(Math.sin(a) * 2), kx + Math.round(Math.cos(a) * 2), ky + Math.round(Math.sin(a) * 2), '#3A3A3A');
        break;
      }
      case 'train': {   // a steam train: the radio drives, its face in the cab window; smoke puffs on the beat
        drawTrain(px, mx, G, t, this.ctx, o, this.speed, this.cam);
        if (playingSmoke(this, e, f)) this.parts.push({ x: mx + 20, y: G - 24, vx: -0.4 - this.speed * 0.025, vy: -0.4, g: -0.004, life: 0, max: 50, c: this.ctx.night ? '#6A6A7A' : '#ECECF2', puff: true });
        box = { x: mx - 3, y: G - 18, w: 10, h: 7 };
        break;
      }
      case 'carpet': {   // a flying carpet, rippling, high over the market
        const lift = this.story?.lift ?? 1, fy = Math.round(G - 1 - 33 * lift + Math.sin(t * 1.5) * 3 * lift + hopY * 0.5);
        top = fy - 9;
        blitHero(mx, top, { pose: 'sit' });
        for (let i = -5; i < 17; i++) { const wy = fy + Math.round(Math.sin(t * 6 - i * 0.5)); px.rect(mx + i, wy, 1, 2, i % 4 < 2 ? '#B5302A' : '#2A4A8A'); px.set(mx + i, wy + 2, '#F2D23E'); if (i === -5 || i === 16) px.set(mx + i, wy + 3, '#F2D23E'); }
        break;
      }
      case 'rocket': {
        const cy = Math.round(G + Math.sin(t * 1.2) * 6 + hopY * 0.6);
        drawRocket(px, mx, cy, t, e, o);
        box = { x: mx - 4, y: cy - 5, w: 22, h: 11 };
        break;
      }
      case 'sub': {
        const cy = Math.round(G + Math.sin(t * 0.9) * 4 + hopY * 0.5);
        drawSub(px, mx, cy, t, o, f, this);
        box = { x: mx - 6, y: cy - 6, w: 24, h: 13 };
        break;
      }
      case 'surf': {
        top = G - 11 + Math.round(hopY * 0.8) + (e.beatAge < 3 ? -1 : 0);
        blitHero(mx, top, { pose: o.pose === 'sit' ? 'sit' : 'stand', cheer: o.cheer || e.beatAge < 4 });
        break;
      }
      case 'tram': {
        drawTram(px, mx - 18, G + 4, this.ctx, o, this.speed, f);
        box = { x: mx, y: G - 18, w: 11, h: 11 };
        break;
      }
      case 'dance': {   // leading the halay: the line steps on the beat, the radio waves a red mendil
        const step = e.beats % 4, dip = e.beatAge < 3 ? 1 : 0;
        for (let k = 1; k <= 5; k++) {
          const dx = mx - 8 * k, y = G - 10 + (k % 2 ? dip : 0);
          drawPerson(px, dx, y, { vest: ['#B5302A', '#2A4A8A', '#3A6A3A', '#8A2A6A', '#C98A2E'][k % 5], step: step === 3 ? 2 : (e.beats + k) % 2, hair: k % 2 ? '#2A1A12' : '#5A3A22' });
          px.rect(dx + 5, y + 4, 3, 1, '#E2B48A');
        }
        top = G - 11 + hopY + dip;
        blitHero(mx, top, { pose: this.idle > 40 ? 'sit' : 'walk', frame: e.beats, wave: !o.cheer });
        if (this.idle <= 40) { const fl = Math.floor(t * 8) % 2; px.rect(mx + 14, top - 5, 3 + fl, 2, '#E2302A'); px.set(mx + 15, top - 3 + fl, '#E2302A'); }
        break;
      }
      case 'studio': {
        top = G - 9;
        blitHero(mx, top, { pose: 'sit' });
        break;
      }
      case 'ball': {
        top = G - 11 + hopY + (o.pose === 'walk' && (o.frame & 1) ? -1 : 0);
        blitHero(mx, top);
        this.drawBall(px, mx, G);
        break;
      }
      case 'sled': {
        top = G - 11 + Math.round(hopY * 0.8);
        blitHero(mx, top, { pose: 'sit' });
        px.rect(mx - 2, G - 2, 15, 1, '#B5302A'); px.rect(mx - 3, G - 1, 17, 1, '#5A3A22'); px.set(mx + 14, G - 2, '#5A3A22'); px.set(mx + 15, G - 3, '#5A3A22');
        if (this.speed > 6 && TICK20 && f % 2 === 0) this.parts.push({ x: mx - 3, y: G - 1, vx: rand(-0.8, -0.3), vy: rand(-0.6, -0.2), g: 0.04, life: 0, max: 14, c: '#FFFFFF' });
        break;
      }
      default: {
        if (RIDES[mode]) { const r = RIDES[mode](px, this, { mx, G, o, e, t, f, hopY, blitHero }); top = r.top; box = r.box || null; break; }
        // on foot
        const walkBob = o.pose === 'walk' && (o.frame & 1) ? -1 : 0;
        top = (o.pose === 'sit' ? G - 9 : G - 11) + hopY + walkBob;
        const extra = this.extra;
        if (extra === 'kite' && o.pose !== 'sit') drawKite(px, mx, top, t, e);
        if (extra === 'balloon') { const bx = mx + 15 + Math.round(Math.sin(t * 1.3) * 2), by = top - 17 + Math.round(Math.sin(t * 0.9) * 1.5); px.line(mx + 10, top + 6, bx, by + 6, '#E8DCC0'); px.disc(bx, by + 2, 3.4, '#E2553A'); px.set(bx - 1, by + 1, '#FF9A8A'); px.set(bx, by + 6, '#B23A22'); }
        blitHero(mx, top);
        if (extra === 'umbrella') drawUmbrella(px, mx, top, o.pose === 'sit');
        if (extra === 'lantern') { const sw = Math.round(Math.sin(t * 2.4)), lx = mx + 13 + sw, ly = top + 3; px.line(mx + 10, top + 4, lx + 1, ly - 1, '#5A4A3A'); px.rect(lx, ly, 3, 4, '#3A2A1A'); px.set(lx + 1, ly + 1, e.beatAge < 2 ? '#FFFFFF' : '#FFE08A'); px.set(lx + 1, ly + 2, '#F2B23E'); if (this.ctx.phase !== 'day') px.dither(lx - 4, ly - 3, 11, 10, '#FFE08A', 0.18); }
        if (extra === 'basket') { px.rect(mx + 9, top + 6, 6, 3, '#A8743A'); px.line(mx + 9, top + 6, mx + 12, top + 3, '#8A5A2A'); px.line(mx + 12, top + 3, mx + 14, top + 6, '#8A5A2A'); px.set(mx + 10, top + 5, '#E2302A'); px.set(mx + 12, top + 5, '#F2B23E'); px.set(mx + 13, top + 5, '#3A8A3A'); }
        EXTRAS[extra]?.(px, this, mx, top, t, e, o);
        if (extra === 'teddy') { px.rect(mx + 11, top + 4, 4, 4, '#A8743A'); px.rect(mx + 11, top + 2, 4, 2, '#A8743A'); px.set(mx + 11, top + 1, '#A8743A'); px.set(mx + 14, top + 1, '#A8743A'); px.set(mx + 12, top + 3, '#1A1A1A'); px.set(mx + 13, top + 3, '#1A1A1A'); px.set(mx + 12, top + 5, '#E2553A'); }
      }
    }
    if (px.hi) px.sy = box ? rs : hs; this.heroBox = box || { x: mx, y: top, w: 11, h: 11 };
    const hb = this.heroBox;
    // a pet keeps it company (cats and puppies need ground to walk on); an aura floats around it
    const onFoot = ['walk', 'skate', 'ball', 'sled', 'surf', undefined].includes(mode) && !L.still;
    if (this.wear.pet && mode !== 'sub' && mode !== 'rocket' && mode !== 'train') drawPet(px, this.wear.pet, hb, onFoot && this.wear.pet !== 'bird' ? G : null, Math.floor(this.cam / 3), t);
    if (this.wear.aura) drawAura(px, this.wear.aura, hb, t, box ? 0 : HEAD_HEIGHT[o.hat || this.wear.head] || 0);
    if (spot && ['pet', 'trail', 'aura'].includes(spot.slot) && TICK20 && f % 5 === 0) this.burst(hb.x + 5 + rand(-12, 12), hb.y + rand(-8, 10), 'sparkle', 3);
    for (const r of this.rings) px.arc(hb.x + hb.w / 2, hb.y + hb.h / 2, r.r + 4, 0, Math.PI * 2, '#F3E6CC', clamp(0.5 + r.r / r.max * 0.5));
    if (this.volFlash > 0) this.drawVolume(px, Math.round(hb.x + hb.w / 2 - 6), hb.y - 14);
    else this.drawBubble(px, hb.x + 8, hb.y - 12);
  }

  drawVolume(px, x, y) {   // a little volume meter over the radio's head while you change it
    px.rect(x - 1, y - 1, 15, 9, '#1F1A16');
    const lit = this.muted ? 0 : Math.round(this.vol * 6);
    for (let i = 0; i < 6; i++) px.rect(x + 1 + i * 2, y + 6 - (i + 1), 1, i + 1, i < lit ? (i > 4 ? '#E2553A' : '#F2B23E') : '#4A4038');
    if (this.muted) px.line(x, y, x + 12, y + 6, '#E2553A');
  }
  drawBubble(px, x, y) {
    const b = this.bubble || (this.state === 'loading' ? { icon: 'dots' } : this.state === 'error' ? { icon: '?' } : this.shh > 0 ? { icon: 'shh' } : null);
    if (!b) return;
    px.rect(x, y, 9, 7, '#F6ECD8'); px.rect(x + 1, y - 1, 7, 1, '#F6ECD8'); px.rect(x + 1, y + 7, 7, 1, '#F6ECD8'); px.set(x + 1, y + 8, '#F6ECD8');
    const icon = b.icon;
    if (icon === 'note') px.sprite(['.XX', '.X.', 'XX.'], x + 3, y + 2, { X: '#B23A22' });
    else if (icon === 'heart') px.sprite(HEART3, x + 3, y + 2, { X: '#E2553A' });
    else if (icon === '!' || icon === '?') drawText(px, icon, x + 3, y + 1, '#B23A22');
    else if (icon === 'z') drawText(px, 'Z', x + 3, y + 1, '#3A5AA8');
    else if (icon === 'star') { px.set(x + 4, y + 1, '#F2B23E'); px.rect(x + 2, y + 3, 5, 1, '#F2B23E'); px.rect(x + 3, y + 2, 3, 3, '#F2B23E'); px.set(x + 3, y + 5, '#F2B23E'); px.set(x + 5, y + 5, '#F2B23E'); px.set(x + 4, y + 3, '#FFF6D8'); }
    else if (icon === 'notes') { px.sprite(['.X', 'X.'], x + 2, y + 3, { X: '#B23A22' }); px.sprite(['.XX', '.X.', 'XX.'], x + 5, y + 1, { X: '#3A5AA8' }); }
    else if (icon === 'shh') { px.rect(x + 4, y + 1, 1, 5, '#5A5047'); px.rect(x + 2, y + 3, 5, 1, '#5A5047'); }
    else { px.set(x + 2, y + 3, '#5A5047'); px.set(x + 4, y + 3, '#5A5047'); px.set(x + 6, y + 3, '#5A5047'); }
  }

  drawGulls(px, t) {   // gulls follow the ferry; tap one and it catches a simit
    this.gulls ??= [{ dx: -20, dy: -24, ph: 0 }, { dx: 6, dy: -32, ph: 2 }, { dx: 26, dy: -20, ph: 4 }];
    for (const g of this.gulls) {
      const x = this.mx + g.dx + Math.sin(t * 0.7 + g.ph) * 5, y = this.L.G + g.dy + Math.sin(t * 1.3 + g.ph) * 3;
      px.sprite([['X...X', '.XXX.'], ['.XXX.', 'X...X']][Math.floor(t * 4 + g.ph) % 2], x, y, { X: this.ctx.night ? '#C8C8D8' : '#F4F4F4' });
      if (g.simit > 0) { g.simit = g.simit - F20 > 1e-6 ? g.simit - F20 : 0; px.disc(x + 2.5, y + 3, 1.6, '#C98A4A'); px.set(x + 2, y + 3, '#7A4A2A'); }
      this.hits.push({ x: x - 2, y: y - 2, w: 9, h: 7, tap: () => { g.simit = 60; this.say('heart', 30); this.burst(x + 2, y, 'sparkle', 6); } });
    }
  }
  drawBall(px, mx, G) {
    const b = this.ball;
    if (b.flying) { b.dx += b.vx * F20; b.y += (b.vy + 0.15 * (F20 - 1) / 2) * F20; b.vy += 0.15 * F20; if (b.y >= 0) { b.y = 0; b.vy *= -0.4; b.vx *= 0.7; if (Math.abs(b.vy) < 0.5) b.flying = false; } }
    else { b.dx += (13 - b.dx) * ease20(0.1); b.y = -Math.abs(Math.sin(this.cam * 0.25)) * 3; }
    const x = Math.round(mx + b.dx), y = Math.round(G - 3 + b.y);
    px.disc(x + 1.5, y + 1.5, 1.8, '#FFFFFF'); px.set(x + 1 + (Math.floor(this.cam) % 2), y + 1, '#1A1A1A');
    this.hits.push({ x: x - 3, y: y - 3, w: 9, h: 9, tap: () => this.kick() });
  }
  drawGoal(px) {
    if (this.goal <= 0) return;
    const text = this.words.goal, tw = textWidth(text), y = 22 - (this.goal > 40 ? this.goal - 40 : 0);
    drawText(px, text, Math.round(this.W / 2 - tw / 2), y, '#F2B23E', '#1F1A16');
  }
  drawCat(px) {
    const cat = this.cat;
    if (!cat || this.trans) return;
    cat.t += F20;
    const G = this.L.G, leaving = cat.t > cat.max;
    cat.x = leaving ? (cat.x ?? this.mx - 16) + 1.4 * F20 : this.mx - 16 - (cat.t < 30 ? (30 - cat.t) * 2 : 0);
    if (cat.x > this.W + 12) { this.cat = null; return; }
    const hop = this.hop > 0 ? -Math.round(Math.sin(Math.PI * (1 - this.hop / this.hopMax)) * 3) : 0;
    const map = { X: '#151218', T: '#151218', E: '#F2D23E' };
    if (this.idle > 40) px.sprite(CAT_SIT, cat.x, G - 6, map); else px.sprite(CAT[Math.floor(this.cam / 3) % 2], cat.x, G - 6 + hop, map);
    this.hits.push({ x: cat.x - 1, y: G - 8, w: 12, h: 9, tap: () => { this.burst(cat.x + 7, G - 8, 'heart', 4); cat.max += 120; } });
  }
  drawCoins(px, t) {
    const hb = this.heroBox, still = this.L.still;
    this.coins = this.coins.filter(n => !n.got && n.wx - this.cam > -8); if (px.hi && !this.reveal && !this.trans) px.fine(6);
    for (const n of this.coins) {
      if (still) n.wx -= F20;
      n.x = n.wx - this.cam; if (px.hi) px.sx = Math.round(n.x * px.k) - Math.round(n.x) * px.k;
      const y = Math.round(n.y + Math.sin(t * 4 + n.ph) * 1.2); if (px.hi) px.sy = Math.round((n.y + Math.sin(t * 4 + n.ph) * 1.2) * px.k) - y * px.k;
      n.yy = y;
      if (hb && n.x + 3 > hb.x && n.x < hb.x + hb.w && y + 5 > hb.y - 2 && y < hb.y + hb.h + 2) { n.got = true; this.collect({ ...n, y }); continue; }
      if (px.hi) px.softY(n.y + Math.sin(t * 4 + n.ph) * 1.2, y); if (n.gold) { px.disc(n.x + 2, y + 2, 3, '#F2B23E'); px.disc(n.x + 2, y + 2, 1.2, '#1F1A16'); if (Math.floor(t * 6) % 2) px.set(n.x, y, '#FFFFFF'); }
      else { px.sprite(NOTE, n.x + 1, y + 1, { X: '#1F1A16' }); px.sprite(NOTE, n.x, y, { X: '#F2B23E' }); } if (px.hi) px.softEnd();
    }
    if (px.hi) px.sx = px.sy = null; this.notes = this.notes.filter(n => (n.life += F20) < 44);
    if (px.hi && !this.reveal && !this.trans) px.fine(6); for (const n of this.notes) { n.x += (n.vx + Math.sin(n.life * 0.2) * 0.3) * F20 - this.speed * PAR.mid / FPS; n.y += n.vy * F20; px.sprite(NOTE, n.x, n.y, { X: n.c }); } if (px.hi) px.fine(3);
    this.planes = this.planes.filter(p => (p.life += F20) < 90 && p.x < this.W + 8);
    for (const p of this.planes) { if (p.life < 0) continue; p.x += p.vx * F20; p.y += (p.vy + Math.sin(p.life * 0.15) * 0.25) * F20; p.vy *= mul20(0.97); px.sprite(PAPER_PLANE, p.x, p.y, { X: '#F3EEE4' }); }
  }
  drawParticles(px) {
    this.parts = this.parts.filter(p => p.life < p.max);
    for (const p of this.parts) {
      p.life += F20;
      if (p.flutter) p.vx += Math.sin(p.life * 0.4) * 0.08 * F20;
      p.x += p.vx * F20; p.y += p.vy * F20; p.vy += p.g * F20;
      if (px.hi) px.sx = px.sy = null; if (p.rocket) { if (p.vy > -0.3) { p.life = p.max; this.burst(p.x, p.y, 'fw'); continue; } px.set(p.x, p.y, p.c); px.set(p.x, p.y + 1, '#F2B23E'); continue; }
      const fade = p.life / p.max, x = Math.round(p.x), y = Math.round(p.y); if (px.hi) { px.sx = Math.round(p.x * px.k) - x * px.k; px.sy = Math.round(p.y * px.k) - y * px.k; }
      if (fade > 0.6 && bayer(x, y) < (fade - 0.6) / 0.4) continue;
      if (p.heart) px.sprite(HEART3, x - 1, y - 1, { X: p.c });
      else if (p.plus) { px.set(x, y, p.c); px.set(x - 1, y, p.c); px.set(x + 1, y, p.c); px.set(x, y - 1, p.c); px.set(x, y + 1, p.c); }
      else if (p.ring) { px.set(x - 1, y, p.c); px.set(x + 1, y, p.c); px.set(x, y - 1, p.c); px.set(x, y + 1, p.c); }
      else if (p.z) drawText(px, 'Z', x, y, p.c);
      else if (p.note) px.sprite(NOTE, x, y, { X: p.c });
      else if (p.bang) drawText(px, '!', x, y, p.c, '#1F1A16');
      else if (p.puff) { const r = 1 + p.life / p.max * 3.5; if (px.hi) px.discFine(x, y, p.x, p.y, r, p.c, 1 - fade * 0.6); else px.disc(x, y, r, p.c, 1 - fade * 0.6); }
      else px.set(x, y, p.c);
    }
  }

  // ---- transitions
  drawWave(px, t) {   // the dalga: a wall of water washes over, the land changes under it, and it rolls on
    const p = 1 - this.trans / TRANS, W = this.W;
    const edge = p < 0.5 ? W * (1 - p * 2) : W * (1 - (p - 0.5) * 2);
    for (let y = 0; y < H; y++) {
      const front = Math.round(edge + Math.sin(y * 0.35 + t * 8) * 3 + (y < 20 ? (20 - y) * 0.4 : 0));
      const from = p < 0.5 ? Math.max(0, front) : 0, to = p < 0.5 ? W : Math.min(W, front);
      for (let x = from; x < to; x++) {
        const d = Math.abs(x - front);
        let c = y < 30 ? '#3AA197' : y < 55 ? '#2E8C84' : '#1E6A65';
        if (d < 2) c = '#F3EEE4'; else if (d < 5 && bayer(x, y) < 0.5) c = '#BFE8E0'; else if (noise(x, y + Math.floor(t * 10), 3) < 0.02) c = '#9AD8D0';
        px.buf[y * W + x] = col(c);
      }
    }
    const mx = Math.round(Math.max(this.mx, p < 0.5 ? W * (1 - p * 2) - 4 : 0)), top = 40 + Math.round(Math.sin(t * 3) * 2);
    px.blit(heroSprite({ pose: 'stand', cheer: true, frame: 0, wear: this.wear, tick: this.f, mouth: 'o' }), mx - MOX, top - MOY);
    px.rect(mx - 3, top + 11, 17, 1, '#F2B23E'); px.rect(mx - 2, top + 12, 15, 1, '#C98A2E');
  }
  drawIris(px) {   // a new song: the picture closes to a circle on the radio, and opens on the next place
    const p = 1 - this.trans / TRANS, W = this.W, hb = this.heroBox || { x: this.mx, y: 50, w: 11, h: 11 };
    const cx = hb.x + hb.w / 2, cy = hb.y + hb.h / 2, R = Math.hypot(W, H);
    const r = p < 0.5 ? R * (1 - p * 2) : R * (p * 2 - 1), dark = col('#0E0B12');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) px.buf[y * W + x] = dark;
    if (r < 8) px.sprite(['.XX', '.X.', 'XX.'], cx - 1, cy - 1, { X: '#F2B23E' });
  }

  post(px) {
    const b = px.buf;
    if (this.L.post === 'sepia') for (let i = 0; i < b.length; i++) {
      const v = b[i], r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255, L = r * 0.3 + g * 0.59 + bl * 0.11;
      b[i] = (0xFF000000 | (Math.min(255, bl * 0.6 + L * 0.29) << 16) | (Math.min(255, g * 0.6 + L * 0.38 + 3) << 8) | Math.min(255, r * 0.6 + L * 0.43 + 8)) >>> 0;
    }
    if (this.mono > 0.02) {   // muted: the colour drains out of the world
      const m = this.mono;
      for (let i = 0; i < b.length; i++) {
        const v = b[i], r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255, L = r * 0.3 + g * 0.59 + bl * 0.11;
        b[i] = (0xFF000000 | ((bl + (L - bl) * m) << 16) | ((g + (L - g) * m) << 8) | (r + (L - r) * m)) >>> 0;
      }
    }
    if (this.dark > 0.02) {   // off air: the lights go out, grey and dim; only the radio keeps its colours
      const d = this.dark, W = this.W, hb = this.heroBox;
      const x0 = hb ? hb.x - 3 : -1, x1 = hb ? hb.x + hb.w + 3 : -1, y0 = hb ? hb.y - 14 : -1, y1 = hb ? hb.y + hb.h + 3 : -1;
      for (let i = 0; i < b.length; i++) {
        const x = i % W, y = (i / W) | 0;
        if (x >= x0 && x < x1 && y >= y0 && y < y1) continue;
        const v = b[i], r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255, L = (r * 0.3 + g * 0.59 + bl * 0.11) * (1 - 0.5 * d);
        b[i] = (0xFF000000 | (Math.min(255, bl + (L + 6 - bl) * d) << 16) | ((g + (L - g) * d) << 8) | (r + (L - r) * d)) >>> 0;
      }
    }
    if (this.sleepUntil) {   // the sleep timer: the last five minutes slowly get darker
      const left = (this.sleepUntil - Date.now()) / 1000;
      if (left < 300) { const k = clamp(1 - left / 300) * 0.55, dark = col('#0B0A14'); for (let y = 0; y < H; y++) for (let x = 0; x < this.W; x++) if (bayer(x, y) < k) b[y * this.W + x] = dark; }
    }
    if (this.shake > 0 && !this.calm) {   // full volume: the picture jumps on the beat
      const W = this.W;
      if (Math.ceil(this.shake - 1e-6) % 2) b.copyWithin(W, 0, b.length - W); else b.copyWithin(0, W);
    }
  }

}

// ---------------------------------------------------------------- vehicles

function drawBoat(px, x, y, t) {
  px.rect(x - 5, y - 3, 21, 1, '#8C5230'); px.rect(x - 4, y - 2, 19, 1, '#6E3B22'); px.rect(x - 3, y - 1, 17, 1, '#5A2E1A');
  for (let i = -3; i < 14; i += 3) px.set(x + i, y - 2, '#F3E6CC');
  px.rect(x + 13, y - 24, 1, 21, '#5A3A22');
  for (let k = 0; k < 19; k++) px.rect(x + 14, y - 23 + k, Math.round(k * 0.5), 1, k === 10 || k === 11 ? '#E2553A' : '#F3E6CC');
  const flap = Math.floor(t * 6) % 2;
  px.rect(x + 14, y - 25, 3, 1, '#E2553A'); px.rect(x + 14, y - 24 + flap, 2 + flap, 1, '#E2553A');
}
function drawVapur(px, x, y, c, f) {   // an Istanbul city ferry: white hull, cabin windows, a funnel
  const night = c.phase === 'night';
  px.rect(x - 34, y - 7, 52, 7, '#EDE8DC'); px.rect(x - 32, y, 48, 3, '#22304A'); px.rect(x - 32, y - 1, 48, 1, '#B5302A');
  for (let i = -30; i < 14; i += 4) px.set(x + i, y - 4, night ? '#F2C25E' : '#3A4A5A');
  px.rect(x - 30, y - 15, 24, 8, '#F4F0E6'); px.rect(x - 30, y - 16, 24, 1, '#B8B0A0');
  for (let i = 0; i < 5; i++) px.rect(x - 28 + i * 5, y - 13, 3, 3, night ? '#F2C25E' : '#5A7A8A');
  px.rect(x - 21, y - 23, 4, 7, '#1F1A16'); px.rect(x - 21, y - 20, 4, 1, '#E8DCC0');
  if (f % 6 === 0) px.set(x - 19, y - 25 - (f / 6) % 4, '#8A8A9A');
  px.set(x + 18, y - 7, '#EDE8DC'); px.set(x + 19, y - 6, '#EDE8DC');
}
function drawCar(px, x, y, t, c, speed, neon = false) {   // a red convertible, headlights on after dark
  const night = c.phase !== 'day' || neon;
  if (neon) { px.dither(x - 8, y - 1, 28, 2, '#FF3AC8', 0.6); px.rect(x - 6, y - 2, 24, 1, '#FF8AE8'); }
  px.rect(x - 6, y - 7, 24, 5, '#C83A2A'); px.rect(x - 5, y - 8, 21, 1, '#E2553A'); px.rect(x - 6, y - 3, 24, 1, '#7A1E18');
  px.rect(x + 11, y - 12, 1, 4, '#9AD0F0'); px.rect(x + 12, y - 11, 1, 3, '#9AD0F0');
  px.rect(x + 17, y - 6, 1, 2, '#FFF2B0'); px.set(x - 6, y - 6, '#FF4A3A');
  const spin = Math.floor(speed > 1 ? t * 12 : 0) % 2;
  for (const wx of [x - 3, x + 12]) { px.disc(wx + 1.5, y - 1.5, 2.2, '#1A1A1A'); px.set(wx + 1 + spin, y - 2, '#8A8A90'); }
  if (night) for (let k = 1; k < 26; k++) px.dither(x + 18 + k, y - 6 - k * 0.12, 1, 1 + k * 0.25, '#8A7A4A', 0.35 - k / 80);
}
function drawRocket(px, x, cy, t, e, o) {
  const len = 3 + Math.round(e.bass * 8 + Math.sin(t * 30) * 1.5);
  for (let k = 0; k < len; k++) for (let j = -2; j <= 2; j++) if (bayer(x - 6 - k, cy + j) < 1 - k / len - Math.abs(j) * 0.2) px.set(x - 6 - k, cy + j, k < len * 0.4 ? '#FFF1B0' : k < len * 0.7 ? '#F2B23E' : '#E2553A');
  px.rect(x - 4, cy - 4, 16, 9, '#EDE8DC'); px.rect(x - 4, cy - 4, 16, 1, '#FFFFFF');
  for (let k = 0; k < 5; k++) px.rect(x + 12 + k, cy - 4 + k, 1, 9 - k * 2, k < 2 ? '#E2553A' : '#C83A2A');
  px.rect(x - 6, cy - 7, 4, 3, '#E2553A'); px.rect(x - 6, cy + 5, 4, 3, '#E2553A'); px.rect(x - 4, cy, 16, 1, '#C8C0B0');
  px.disc(x + 5, cy, 3.4, '#5A7AA0');
  heroFace(px, x + 1, cy - 2, o);
}
function drawSub(px, x, cy, t, o, f, J) {
  for (let j = -4; j <= 4; j++) { const half = Math.round(Math.sqrt(1 - (j / 4.6) ** 2) * 11); px.rect(x + 5 - half, cy + j, half * 2, 1, j < -1 ? '#FFD84A' : '#F2B23E'); }
  px.rect(x + 1, cy - 8, 6, 4, '#E0A630'); px.rect(x + 5, cy - 11, 1, 3, '#5A5A62'); px.rect(x + 5, cy - 11, 3, 1, '#5A5A62');
  px.disc(x + 9, cy, 3.4, '#2A4A6A');
  heroFace(px, x + 5, cy - 2, o);
  const p = Math.floor(t * 12) % 2;
  px.rect(x - 7, cy - (p ? 2 : 1), 1, p ? 5 : 3, '#8A8A90');
  if (TICK20 && f % 5 === 0) J.parts.push({ x: x - 8, y: cy + rand(-2, 2), vx: rand(-0.6, -0.2), vy: rand(-0.5, -0.2), g: 0, life: 0, max: 26, c: '#BFE8FF', ring: true });
}
function drawUmbrella(px, x, top, sitting) {
  const cx = x + 5, y0 = top - 10;
  const row = (y, half) => { for (let i = -half; i <= half; i++) px.set(cx + i, y, Math.floor((i + half) / 3) % 2 ? '#F6ECD8' : '#E2553A'); };
  row(y0, 3); row(y0 + 1, 6); row(y0 + 2, 8); row(y0 + 3, 9);
  for (let i = -9; i <= 9; i += 3) { px.set(cx + i, y0 + 4, '#E2553A'); px.set(cx + i + 1, y0 + 4, '#E2553A'); }
  px.set(cx, y0 - 1, '#C9A27A'); px.set(cx, y0 - 2, '#C9A27A');
  px.rect(cx + 7, y0 + 4, 1, sitting ? 9 : 11, '#C9A27A'); px.set(cx + 6, y0 + (sitting ? 13 : 15), '#C9A27A');
}
function drawKite(px, x, top, t, e) {
  const kx = Math.round(x + 30 + Math.sin(t * 0.7) * 6), ky = Math.round(top - 26 + Math.sin(t * 1.3) * 4 - e.level * 6);
  px.line(x + 12, top + 6, kx, ky + 3, '#E8DCC0', 2);
  for (let j = 0; j < 7; j++) { const half = j < 3 ? j : 6 - j; for (let i = -half; i <= half; i++) px.set(kx + i, ky + j, i < 0 === j < 3 ? '#3AA197' : '#F2B23E'); }
  for (let k = 1; k < 9; k++) px.set(kx - Math.round(Math.sin(t * 4 + k) * 1.5) - Math.floor(k / 3), ky + 6 + k, k % 3 === 0 ? '#E2553A' : '#E8DCC0');
}
function drawTram(px, x, y, c, o, speed, f) {
  const night = c.phase === 'night';
  px.rect(x + 2, y - 19, 30, 2, '#4A2A22'); px.rect(x, y - 17, 34, 13, '#B5302A'); px.rect(x, y - 15, 34, 6, '#EFE0C2');
  for (let i = 0; i < 5; i++) px.rect(x + 2 + i * 6, y - 14, 4, 4, night ? '#F2C25E' : '#5A7A8A');
  px.rect(x + 30, y - 14, 3, 4, night ? '#F2C25E' : '#5A7A8A'); px.rect(x, y - 4, 34, 1, '#7A2018');
  drawText(px, '1', x + 15, y - 8, '#F2B23E');
  const spin = Math.floor((speed > 1 ? f : 0) / 2) % 2;
  for (const wx of [x + 5, x + 26]) { px.rect(wx, y - 3, 4, 3, '#2A2420'); px.set(wx + 1 + spin, y - 2, '#8A8A90'); }
  px.line(x + 20, y - 19, x + 30, 31, '#2A2420');
  if (speed > 6 && f % 7 === 0) px.set(x + 30, 30, '#FFF1B0');
  heroFace(px, x + 21, y - 15, o);
}

// a camel, 24×17, facing right, with a hump for the radio to sit on; two walking frames
const CAMEL_BIG = (() => {
  const body = [
    '....................HH..', '...................HHHH.', '...................HEHHM', '..................HH....', '.................HH.....',
    '......BBBB.......HH.....', '.....BBBBBB.....HH......', '....BBBBBBBB...HH.......', '..BBBBBBBBBBBBBBB.......', '.BBBBBBBBBBBBBBBB.......',
    'TBBBBBBBBBBBBBBB........', 'T.BBBBBBBBBBBBB.........'];
  return [
    [...body, '..BB.BB.....BB.BB.......', '..L..L......L..L........', '..L..L......L..L........', '..L..L......L..L........', '..L..L......L..L........'],
    [...body, '...BBB.......BBB........', '...L.L.......L.L........', '..L...L.....L...L.......', '..L...L.....L...L.......', '.L.....L...L.....L......'],
  ];
})();
function drawScooter(px, x, y, t, c, speed) {   // a mint scooter with a round headlight
  const night = c.phase !== 'day', body = '#7AC8B0', dark = '#4A9A84';
  const spin = Math.floor(speed > 1 ? t * 12 : 0) % 2;
  for (const wx of [x - 1, x + 12]) { px.disc(wx + 1.5, y - 2, 2.4, '#1A1A1A'); px.set(wx + 1 + spin, y - 2, '#8A8A90'); }
  px.rect(x - 3, y - 7, 11, 4, body); px.rect(x - 2, y - 8, 9, 1, body); px.rect(x - 2, y - 9, 9, 1, '#5A3A2A');
  px.rect(x + 7, y - 4, 5, 1, dark); px.rect(x + 11, y - 12, 2, 9, body); px.rect(x + 12, y - 4, 3, 2, body);
  px.rect(x + 9, y - 13, 6, 1, '#3A3A40'); px.set(x + 14, y - 11, night ? '#FFF2B0' : '#E8E8E0');
  px.set(x - 3, y - 6, '#FF4A3A');
  if (night) for (let k = 1; k < 20; k++) px.dither(x + 15 + k, y - 11 + k * 0.3, 1, 1 + k * 0.25, '#8A7A4A', 0.32 - k / 70);
}
function drawJeep(px, x, y, t, c, speed) {   // a khaki safari jeep
  const night = c.phase !== 'day', spin = Math.floor(speed > 1 ? t * 12 : 0) % 2;
  px.rect(x - 5, y - 15, 1, 7, '#3A3A3A'); px.rect(x - 2, y - 15, 1, 7, '#3A3A3A'); px.rect(x - 5, y - 15, 4, 1, '#3A3A3A');
  px.rect(x - 6, y - 9, 25, 1, '#A89050'); px.rect(x - 6, y - 8, 25, 5, '#C8B070'); px.rect(x - 6, y - 3, 25, 1, '#6A5A30');
  for (let i = -4; i < 18; i += 5) px.set(x + i, y - 6, '#A89050');
  px.rect(x + 12, y - 13, 1, 4, '#9AD0F0'); px.rect(x + 13, y - 12, 1, 3, '#9AD0F0');
  px.disc(x - 7.5, y - 6, 2.6, '#1A1A1A'); px.set(x - 8, y - 6, '#5A5A60');
  px.rect(x + 18, y - 7, 1, 2, night ? '#FFF2B0' : '#E8E8E0'); px.rect(x + 18, y - 4, 2, 1, '#3A3A3A');
  for (const wx of [x - 3, x + 12]) { px.disc(wx + 1.5, y - 1.5, 2.8, '#1A1A1A'); px.set(wx + 1 + spin, y - 2, '#8A8A90'); }
  if (night) for (let k = 1; k < 24; k++) px.dither(x + 19 + k, y - 7 - k * 0.1, 1, 1 + k * 0.25, '#8A7A4A', 0.33 - k / 76);
}
function drawCanalBoat(px, x, y, t, c, speed) {   // a green boat with a red cabin and flower pots on top
  const night = c.phase === 'night';
  px.rect(x - 8, y - 4, 27, 1, '#C9A04A'); px.rect(x - 8, y - 3, 27, 2, '#2E5A3A'); px.rect(x - 7, y - 1, 25, 1, '#1E3A26');
  px.set(x + 19, y - 4, '#2E5A3A'); px.set(x + 19, y - 5, '#C9A04A');
  px.rect(x - 8, y - 9, 6, 5, '#B5302A'); px.rect(x - 7, y - 8, 2, 2, night ? '#F2C25E' : '#2A3A4A'); px.rect(x - 9, y - 10, 8, 1, '#3A2A2A');
  px.set(x - 8, y - 11, '#E2553A'); px.set(x - 6, y - 11, '#F2D23E'); px.set(x - 4, y - 11, '#C04AA0');
  if (speed > 1) for (let i = 0; i < 5; i++) px.set(x - 10 - i * 2, y - 1 + (Math.floor(t * 6) + i) % 2, '#BFE0F0');
}
function drawTrain(px, mx, G, t, c, o, speed, cam) {   // a green steam locomotive pulling two carriages
  const night = c.phase === 'night', glass = night ? '#F2C25E' : '#9AC0D8', a = speed > 1 ? cam * 0.45 : 0;
  const wheel = (x, r) => { px.disc(x + 0.5, G - 2 - r, r + 0.4, '#1A1A1A'); px.set(x + Math.round(Math.cos(a) * (r - 1)), G - 2 - r + Math.round(Math.sin(a) * (r - 1)), '#8A8A90'); };
  for (let k = 1; k <= 2; k++) {
    const cx = mx - 6 - k * 30;
    if (cx + 30 < 0) continue;
    const body = k === 1 ? '#8A2A2A' : '#2A4A6A';
    px.rect(cx, G - 18, 28, 11, body); px.rect(cx - 1, G - 19, 30, 1, '#2A2420'); px.rect(cx, G - 8, 28, 1, '#1A1A1A');
    for (let i = 0; i < 4; i++) {
      const wx = cx + 3 + i * 6;
      px.rect(wx, G - 15, 4, 4, glass);
      if (noise(k, i, 17) < 0.65) { const lk = personLook(k * 10 + i); px.rect(wx + 1, G - 13, 2, 2, lk.skin); px.rect(wx + 1, G - 14, 2, 1, lk.hair); px.rect(wx, G - 12, 4, 1, lk.shirt); }
    }
    wheel(cx + 5, 2); wheel(cx + 22, 2);
    px.rect(cx + 28, G - 9, 3, 1, '#3A3A3A');
  }
  px.rect(mx - 4, G - 20, 12, 13, '#2A5A3A'); px.rect(mx - 5, G - 21, 14, 1, '#1A1A1A');
  px.rect(mx - 3, G - 18, 10, 6, glass);
  heroFace(px, mx - 2, G - 17, o);
  px.rect(mx + 8, G - 15, 16, 8, '#1F2A24'); px.rect(mx + 8, G - 15, 16, 1, '#3A4A40');
  for (const bx of [mx + 12, mx + 18]) px.rect(bx, G - 15, 1, 8, '#C9A04A');
  px.rect(mx + 24, G - 16, 3, 9, '#141414'); px.rect(mx + 25, G - 18, 2, 2, night ? '#FFF2B0' : '#C8C8C8');
  px.rect(mx + 19, G - 22, 3, 7, '#141414'); px.rect(mx + 18, G - 23, 5, 1, '#141414'); px.rect(mx + 13, G - 17, 3, 2, '#C9A04A');
  px.rect(mx - 5, G - 7, 33, 2, '#B5302A');
  px.line(mx + 27, G - 7, mx + 30, G - 3, '#B5302A'); px.line(mx + 27, G - 5, mx + 29, G - 3, '#B5302A');
  wheel(mx, 2); wheel(mx + 10, 3); wheel(mx + 17, 3); wheel(mx + 24, 2);
  const rx = Math.round(Math.cos(a) * 2), ry = Math.round(Math.sin(a) * 2);
  px.line(mx + 10 + rx, G - 5 + ry, mx + 17 + rx, G - 5 + ry, '#C8C8C8');
  if (night) for (let k = 1; k < 26; k++) px.dither(mx + 27 + k, G - 17 + k * 0.12, 1, 1 + k * 0.25, '#8A7A4A', 0.35 - k / 80);
}
function playingSmoke(J, e, f) { return J.speed > 1 ? e.beat || (TICK20 && f % 9 === 0) : TICK20 && f % 24 === 0; }

// ---------------------------------------------------------------- the spinning record in the player

function makeSpinner(canvas) {
  const g = canvas.getContext('2d');
  let key = '', N = 0, src = null, img = null, out = null, LR = 0, holeR = 0, labelBg = 0, drawn = null;
  const draw = function (st, label, playing, t) {
    const size = canvas.clientWidth;
    if (!size) return;
    const n = Math.round(size / (size >= 150 ? 3 : 2) / 2) * 2;
    const logo = logoSrc(st), art = logoArt(logo, n);
    if (art === undefined) wantLogo(logo);
    const k = `${st?.id || '-'}|${n}|${document.documentElement.dataset.theme}|${art ? 'logo' : art === null ? '' : 'wait'}`;
    if (k !== key) {
      key = k; N = n;
      canvas.width = N; canvas.height = N;
      const s = getComputedStyle(document.documentElement), v = name => s.getPropertyValue(name).trim() || '#000000';
      const tok = { 'k:pv': v('--pv'), 'k:pg': v('--pg'), 'k:ps': v('--ps'), 'k:pS': v('--pS'), 'k:pe': v('--pe'), 'k:ph': v('--card') };
      const grid = recordGrid(N, label, { seed: st?.id || '', iconScale: N >= 48 ? 2 : 1, art });
      src = new Uint32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = grid[y][x]; src[y * N + x] = c == null ? 0 : col(tok[c] || c); }
      img = g.createImageData(N, N); out = new Uint32Array(img.data.buffer);
      LR = grid.labelR; holeR = N >= 48 ? 1.6 : 1.25; labelBg = col(grid.labelBg); drawn = null;
    }
    const ang = playing ? Math.round(t * 2.2 * 8) / 8 : 0, ca = Math.cos(ang), sa = Math.sin(ang), c = N / 2;
    if (ang === drawn) return;   // the record as it is already (stopped, or between its eighth-radian steps)
    drawn = ang;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy);
      if (d >= LR || d < holeR) { out[y * N + x] = src[y * N + x]; continue; }
      const sx = Math.floor(c + dx * ca + dy * sa), sy = Math.floor(c - dx * sa + dy * ca), sd = Math.hypot(sx + 0.5 - c, sy + 0.5 - c);
      out[y * N + x] = sd < LR && sd >= holeR ? src[sy * N + sx] : labelBg;
    }
    g.putImageData(img, 0, 0);
  };
  draw.reset = () => { key = ''; drawn = null; };   // set the canvas up again on the next frame (fresh memory)
  return draw;
}

// ---------------------------------------------------------------- the loop

// getNow() → { station, state, track, program, category, genre, fav, sleep }; player: volume, muted, spectrum(), sampleRate;
// store: notes and outfit; hooks: caption, words, count, revealing, quiet, motion, offAir, resting (main.js), and for the app's
// scene page (app/scene.js) choose (it picks the place instead of picker.js), place (each arrival), scale (the pixel
// size for a width) and paused (out of sight: no frames). discCanvas (the record that spins in the player) may be null.
export function startScene({ canvas, wrap, discCanvas, getNow, player, labelOf, describe, store, hooks }) {
  const g = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ears = new Ears();
  const spin = discCanvas ? makeSpinner(discCanvas) : null;   // (the app's scene page has no record to spin)
  let W = 0, img = null, out = null, px = null, J = null, described = '', last = 0;
  // The scene's own clock. It moves with the frames, at most a second per frame, so after the page has been
  // hidden (a phone's screen off) the journey carries on where it was instead of leaping ahead.
  let clock = 0, prevNow = null;
  const afterFrame = new Set();

  // The glide (Px3, pixkit.js): a scene pixel is `scale` CSS pixels, and more of the screen's own. Where it is 5 or
  // more, the canvas holds 6 for each (S): what moves lands to a third of a scene pixel and what flies to a sixth.
  // Where it is 3 or 4, S is 3: everything to a third. Fewer, S is 1: whole pixels. The canvas shows at the same size,
  // and canvas.dataset.s says S (the phone's mini player reads it).
  let S = 1;
  const fineness = scale => { const d = scale * (devicePixelRatio || 1); return !globalThis.GLIDE ? 1 : d >= 4.9 ? 6 : d >= 2.9 ? 3 : 1; };
  function resize() {
    const cssW = wrap.clientWidth;
    if (!cssW) return;
    const scale = hooks.scale?.(cssW) || (cssW >= 420 ? 3 : 2), w = Math.max(96, Math.floor(cssW / scale)), s = fineness(scale);
    canvas.style.width = w * scale + 'px'; canvas.style.height = H * scale + 'px';
    if (w === W && s === S) return;
    const wider = w !== W;
    W = w; S = s; canvas.width = W * S; canvas.height = H * S; canvas.dataset.s = S;
    img = g.createImageData(W * S, H * S); out = new Uint32Array(img.data.buffer);
    px = S > 1 ? new Px3(W, H) : new Px(W, H);
    if (S === 3) px.thirds = true;   // (no sixths: what flies stays in thirds)
    if (J && wider) { J.W = W; J.purge(); }
  }
  new ResizeObserver(resize).observe(wrap);
  // moved to a screen with another pixel ratio (or zoomed): the fineness again
  const ratio = () => matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => { resize(); ratio(); }, { once: true });
  ratio();
  globalThis.dalgaSetGlide = on => { globalThis.GLIDE = on ? 1 : 0; resize(); };
  resize();

  canvas.addEventListener('pointerdown', ev => {
    if (!J) return;
    const r = canvas.getBoundingClientRect();
    J.tap((ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H);
  });

  // Full: everything moves. Calm: slower, no shaking or flashes. Still: a still picture that changes with each song.
  const motion = () => hooks.motion?.() || (reduced.matches ? 'still' : 'full');

  // Scrolled out of view with nothing to draw it for, the scene rests: no frames until it is back (a phone's
  // battery). hooks.resting() says when nothing needs it (main.js: no station playing or starting, and the phone's
  // mini player, which shows a window onto it, isn't up). Like a hidden page, the journey goes on where it was.
  const inView = new Set([wrap, discCanvas].filter(Boolean));   // (in view until the first report says otherwise)
  const watch = new IntersectionObserver(entries => {
    for (const e of entries) e.isIntersecting ? inView.add(e.target) : inView.delete(e.target);
  });
  for (const el of inView) watch.observe(el);
  // hooks.paused() is the app's word for it: its scene page is out of sight (scrolled away, or another tab), so no frames.
  const resting = () => !!hooks.paused?.() || (!inView.size && !!hooks.resting?.());
  function frame(now) {
    const info = getNow();
    info.label = info.station ? labelOf(info.station) : null;
    clock += prevNow == null ? 0 : Math.min(1, Math.max(0, (now - prevNow) / 1000));
    prevNow = now;
    const t = clock;
    if (!J) { J = new Journey(W, store, hooks); J.refreshWear(); }
    ears.update(player.spectrum(), player.sampleRate, info.state === 'playing', t);
    try {
      const m = motion();
      J.calm = m !== 'full';
      J.update(info, ears, t, m === 'still', player);
      J.draw(px, ears, t);
    } catch (err) {
      console.warn('[scene]', err);
      J = new Journey(W, store, hooks);
      return;
    }
    if (px.hi) { px.sync(); px.compose(out, S); } else out.set(px.buf);
    g.putImageData(img, 0, 0);
    if (J.land !== described) { described = J.land; canvas.setAttribute('aria-label', describe(J.land)); }
    spin?.(info.station, info.label || { bg: '#D2442A', fg: '#F6ECD8', icon: 'antenna' }, info.state === 'playing', t);
    for (const fn of afterFrame) fn(now);
  }

  // The frame loop. Phones pause a hidden page's animation frames, and coming back from the lock screen
  // they don't always hand them back (the radio kept playing while the scene stood still). So the loop can
  // be started again: each start makes the chain before it stop at its next frame, so only one ever runs.
  let generation = 0, lastTick = performance.now(), work = 0;   // work: the ms a frame takes, on average
  // While the page loads, the scene draws 20 frames a second, as it did before it went to the screen's own pace: the
  // steps are sized to the rate (F20), so it moves the same, and the page gets the time to show itself first (a phone's
  // first seconds, 2026-12-11). Once it has loaded and the browser has had a quiet moment, or after 6 s at most, the
  // screen's pace again.
  let settled = !!hooks.paused;   // (the app's own scene page has no page loading around it)
  if (!settled) {
    globalThis.dalgaSetFPS(20);
    const quiet = () => (globalThis.requestIdleCallback || (fn => setTimeout(fn, 300)))(() => { settled = true; }, { timeout: 1500 });
    if (document.readyState === 'complete') quiet(); else addEventListener('load', quiet, { once: true });
    setTimeout(() => { settled = true; }, 6000);
  }
  function run() {
    const mine = ++generation;
    const loop = now => {
      if (mine !== generation) return;
      // (the screen's pace, pixkit.js: 20 while the scene is out of sight, at most 30 when the listener picked 30 fps)
      dalgaPace(now, work, !settled || !inView.has(wrap) ? 20 : hooks.fps?.() === 30 ? 30 : 79);
      lastTick = performance.now();
      requestAnimationFrame(loop);
      if (now < last) last = 0;   // a clock that went back never holds the frames up
      if (now - last < 1000 / (motion() === 'still' ? 2 : FPS) - (FPS === 20 ? 2 : 4)) return;
      last = now;
      if (resting()) { prevNow = null; return; }   // (no leap in the scene's clock when it wakes)
      const t0 = performance.now();
      frame(now);
      const took = performance.now() - t0;
      work = work ? work * 0.9 + took * 0.1 : took;
    };
    requestAnimationFrame(loop);
  }
  run();

  // Hidden pages may also lose their canvases' memory, and on some phones a canvas then never shows another
  // frame. Coming back, the canvases get fresh memory and the loop starts again.
  function fresh() {
    if (W) { canvas.width = W * S; canvas.height = H * S; img = g.createImageData(W * S, H * S); out = new Uint32Array(img.data.buffer); }
    spin?.reset();
  }
  function wake() {
    if (document.hidden) return;
    fresh();
    prevNow = null;   // no leap in the scene's clock
    run();
  }
  document.addEventListener('visibilitychange', wake);
  addEventListener('pageshow', e => { if (e.persisted) wake(); });
  canvas.addEventListener('contextrestored', fresh);
  // and if frames still stop coming while the page is in view, start them again
  setInterval(() => { if (!document.hidden && performance.now() - lastTick > 1500) { prevNow = null; run(); } }, 1000);

  return {
    /** fn(now) after every frame drawn (the phone's mini player copies the scene from here). */
    afterFrame(fn) { afterFrame.add(fn); },
    refresh() { J?.refreshWear(); },
    /** The notes count changed outside the scene (the app's own store, another device): the radio counts on from it. */
    setNotes(n) { if (J) { J.count = n; J.refreshWear(); } },
    /** Where the little radio is, in canvas pixels, and the canvas size: the speech bubble goes next to it. */
    hero() { return J?.heroBox && (!J.trans || J.transKind === 'iris') ? { ...J.heroBox, W, H } : null; },   // (on the wave it rides elsewhere)
    /** The place sign while it's in view, in canvas pixels (top is its board's top), and the canvas size; else null. */
    sign() {
      const s = J?.signs[0];
      if (!s || !J.ctx?.place) return null;
      const x = Math.round(s.wx - J.cam), w = textWidth(J.ctx.place) + 18;
      return x < W && x + w > 0 ? { x, w, top: Math.max(4, J.L.G - 30) - 1, W, H } : null;
    },
  };
}

// ---------------------------------------------------------------- stills, for tests and previews

/** Run a land for a few seconds with a pretend signal and draw the result into a canvas. */
export function renderStill(canvas, land, o = {}) {
  const { W = 220, frames = 60, hour = 12, flag = null, level = 0.7, title = 'Song', name = 'Dalga FM', city = 'İstanbul', country = 'TR', genre = null, playing = true, count = 0, volume = 0.8, muted = false, season = null, weather = null, mood = {}, show = '', transition = null, sleep = null } = o;
  const store = { v: count, get() { return this.v; }, set(v) { this.v = v; }, outfit: () => o.chosen || {}, setOutfit() {} };
  const words = { onAir: 'ON AIR', live: 'LIVE', goal: 'GOAL!', newTag: 'NEW!', unlocked: k => `New: ${k}`, country: c => c, story: k => k };
  const lines = [];
  const J = new Journey(W, store, { words, caption(kind, text) { lines.push(text); } });
  J.fixedTime = true; J.lines = lines;
  if (!o.story) J.nextStory = 1e9;
  if (o.wear) { J.wear = o.wear; J.refreshWear = () => {}; }
  const e = new Ears();
  const px = new Px(W, H);
  const phase = phaseOf(hour);
  const player = { volume, muted };
  const info = { station: { id: 's-' + land, name, city, country: flag || country }, state: playing ? 'playing' : 'paused', track: { title }, program: show ? { title: show } : null, category: 'other', genre, label: { bg: '#E0A630', fg: '#1F1A16' }, sleep };
  for (let fr = 0; fr < frames; fr++) {
    const t = fr / FPS;
    e.level = level; e.bass = level; e.mid = level * 0.9; e.treble = level * 0.8; e.energy = level; e.beat = fr % 9 === 0; e.onset = fr % 5 === 0; e.drop = false;
    if (e.beat) e.beats++;
    e.beatAge = e.beat ? 0 : e.beatAge + 1;
    for (let i = 0; i < 16; i++) e.bins[i] = clamp(level * (1.1 - i / 18) + Math.sin(i * 1.7 + fr * 0.3) * 0.12);
    J.update(info, e, t, false, player);
    if (fr === 0) {
      J.land = land;
      J.ctx = { ...contextFor(info, W, words, mood), hour, phase, night: phase === 'night', show };
      if (season) J.ctx.season = season;
      J.purge();
      if (weather) { J.weather = { kind: weather, next: 9999, clouds: Array.from({ length: 4 }, () => ({ x: rand(W), y: rand(4, 22), w: rand(14, 30), v: 0.1 })) }; }
      if (o.story) { J.story = STORIES[o.story].make(J, J.ctx); J.story.key = o.story; }
      if (o.reveal) { const it = ITEMS.find(i => i.id === o.reveal); const before = { ...J.wear }; delete before[it.slot]; J.reveals = [{ item: it, before, after: { ...before, [it.slot]: it.id } }]; }
    }
    if (o.story && o.taps?.includes(fr)) J.story?.poke?.(J);
    for (const [at, tx, ty] of o.tapAt || []) if (at === fr) J.tap(tx === 'hero' ? J.heroBox.x + 5 : tx, ty === 'hero' ? J.heroBox.y + 5 : ty);   // (tests: taps at given frames)
    if (transition && fr === frames - 9) { J.trans = TRANS; J.transKind = transition; J.pending = null; }
    J.draw(px, e, t);
  }
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d'), im = g.createImageData(W, H);
  new Uint32Array(im.data.buffer).set(px.buf);
  g.putImageData(im, 0, 0);
  return J;
}

/** A wardrobe preview: the radio wearing one item (with its trail, pet or aura), or a dark silhouette while locked. */
export function previewItem(canvas, item, locked = false, t = 1) {
  const px = new Px(34, 26);
  const wear = { [item.slot]: item.id };
  const hb = { x: 13, y: 11, w: 11, h: 11 };
  if (item.slot === 'trail') drawTrail(px, item.id, hb, t, 0);
  if (item.id === 'sparkle' || item.id === 'notes') {
    for (let k = 0; k < 4; k++) {
      const x = hb.x - 4 - k * 3, y = hb.y + 2 + (k % 2) * 4;
      if (item.id === 'notes') px.sprite(NOTE, x - 2, y - 2, { X: ['#E2553A', '#F2B23E', '#3AA197', '#5A8AE0'][k] });
      else { px.set(x, y, '#F2B23E'); px.set(x - 1, y, '#FFF6D8'); px.set(x + 1, y, '#FFF6D8'); px.set(x, y - 1, '#FFF6D8'); px.set(x, y + 1, '#FFF6D8'); }
    }
  }
  px.blit(heroSprite({ pose: 'stand', wear, tick: 6, frame: 1, cheer: item.id === 'wings', thrust: item.id === 'jetpack' }), hb.x - MOX, hb.y - MOY);
  if (item.slot === 'pet') drawPet(px, item.id, item.id === 'bird' ? { ...hb, x: hb.x - 7 } : { ...hb, x: hb.x + 6 }, item.id === 'bird' ? null : hb.y + 11, 0, t);
  if (item.slot === 'aura') drawAura(px, item.id, hb, t + 0.4, 0);
  if (locked) { const dark = col('#3A322C'); for (let i = 0; i < px.buf.length; i++) if (px.buf[i]) px.buf[i] = dark; }
  canvas.width = px.w; canvas.height = px.h;
  const g = canvas.getContext('2d'), im = g.createImageData(px.w, px.h);
  new Uint32Array(im.data.buffer).set(px.buf);
  g.putImageData(im, 0, 0);
}
