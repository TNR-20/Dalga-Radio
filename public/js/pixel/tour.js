// The first-visit tour (the user chose this design on 2026-11-30, after trying several in a mock):
//   a hello card in the middle of the scene ("Let's go" or Skip), then five short steps. Each dims the page around
//   one lit thing, with a card beside it. Getting started goes country → category → station (the user's order,
//   2026-11-30, "so that it will be more easy to get started"):
//   1. A country: the one shown is yours (tap it, or Next, to keep it); Change country opens the list.
//   2. A category: tap one, or Next keeps All.
//   3. A station: the shelves are lit, the card is docked at the bottom; any record starts it.
//   Starting a station any other way at any of these (Play, the keyboard) also counts and jumps ahead.
//   4. The scene ("Your playful radio") and 5. the favorite star are only shown, never required: Next / Done, tapping the thing
//      itself or tapping anywhere outside moves on.
//   Later, not straight away (the user's wish): after DICE_AFTER of listening, once the die is on screen, a card
//   lights it: "Feeling lucky?". A roll, Done or a tap outside ends it; someone who rolls it before then never sees it.
//   It gives nothing (no notes: the user didn't want the outfits unlocking any faster).
//   Someone who comes in on a station's own link is there to listen to it (the user, 2026-12-03), so there's no hello
//   and no getting started. When the browser wants a tap before any sound, step 1 lights Play ("Tap play"; it takes
//   the place of the toast); once the station plays, 4 and 5 follow, counted 2 / 3 and 3 / 3. If it plays by itself,
//   only 4 and 5 (1 / 2 and 2 / 2). The die card comes later as usual. Since 2026-12-17 the other pages made for
//   search (countries, genres, the lists) get this short tour too (main.js): no hello, nothing dimmed on arrival.
//   It shows once, only to new visitors (nothing played, saved or collected yet). It can't be skipped (the user's
//   choice, 2026-11-30): no Skip, and Escape doesn't end it. The one required step is picking a station, so if the
//   shelves never come (no connection), the tour ends by itself rather than hold the page.
//   dalga:tour: 'dice' once a station plays (the die card is still to come), then 'done'.

import { t, getLang } from '../i18n.js';
import { icon } from './sprites.js';
import { stage } from './reveal.js';

const KEY = 'dalga:tour';
const STEPS = 5;
const TRYING = new URLSearchParams(location.search).has('tour');   // ?tour: the whole tour again, to try it out
// listening before the die card comes (20 s when trying it out with ?tour)
const DICE_AFTER = TRYING ? 20000 : 90000;

/** 'tour' for a new visitor (nothing played, saved or collected yet), 'dice' while only the die card is to come,
 *  otherwise null. */
function tourMode() {
  if (TRYING) return 'tour';
  try {
    const k = localStorage.getItem(KEY);
    if (k) return k === 'dice' ? 'dice' : null;
    return ['last', 'recent', 'favs', 'notes'].some(k => localStorage.getItem('dalga:' + k) != null) ? null : 'tour';
  } catch { return null; }
}

// the little radio for the hello card: the scene's own sprite, cropped to it, drawn in big pixels by CSS
function heroCanvas() {
  const px = stage({}, 0.4, { cheer: true, frame: 1 });
  let x0 = px.w, y0 = px.h, x1 = 0, y1 = 0;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.buf[y * px.w + x]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const side = Math.max(x1 - x0, y1 - y0) + 3;
  const cx = Math.round((x0 + x1 + 1) / 2 - side / 2), cy = y1 + 1 - side;
  const c = document.createElement('canvas');
  c.width = c.height = side;
  c.setAttribute('aria-hidden', 'true');
  const g = c.getContext('2d'), img = g.createImageData(side, side), out = new Uint32Array(img.data.buffer);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const sx = cx + x, sy = cy + y;
    out[y * side + x] = sx >= 0 && sy >= 0 && sx < px.w && sy < px.h ? px.buf[sy * px.w + sx] : 0;
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** player: the app's player (its 'state' events); now(): what's selected; linked: the page is a station's own link;
 *  askForPlay(fn): lets the tour show "tap play" instead of the app's toast (fn() → true when it did). */
export function startTour({ player, now, linked = false, askForPlay = null }) {
  const mode = tourMode();
  if (!mode) return;
  let phase = mode;
  let skip = linked ? 3 : 0;   // the steps not shown before the scene: a station link leaves out getting started
  const $ = id => document.getElementById(id);
  const wrap = $('sceneWrap');
  const make = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
  const fmt = n => new Intl.NumberFormat(getLang()).format(n);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // the dimmed page with one lit thing: four dim blocks around it (they also keep a stray tap from starting
  // something else), a thin frame around the lit thing, and the card that says what this is. The dimming used to be
  // the frame's own box-shadow, spread 300vmax and pulsing: on phones that was an enormous surface repainted every
  // frame, and the scene's canvas could stop drawing after the tour (2026-11-30). Now nothing is bigger than the screen.
  const hole = make('tour-hole tour-off'), blocks = [0, 1, 2, 3].map(() => make('tour-block tour-off')), card = make('tour-card');
  const dim = on => { for (const e of [hole, ...blocks]) e.classList.toggle('tour-off', !on); };
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', t('tourLabel'));
  let cur = null, raf = 0, stop = null, over = false, keys = false;
  let again = null;   // the step on screen, to show it again (in another language)

  // The frame and the card glide to each new place instead of jumping (the user asked for smoother, 2026-11-30).
  // They move in page coordinates, so scrolling carries them exactly and they only travel between targets;
  // each frame closes ~1 - e^(-dt/85ms) of the gap (about a quarter second). Still motion: they jump.
  let lastT = 0, boxAt = null, cardAt = null;
  const mix = (a, b, k) => { const o = {}; for (const q in b) o[q] = Math.abs(b[q] - a[q]) < 0.5 ? b[q] : a[q] + (b[q] - a[q]) * k; return o; };
  // Once the frame and the card have arrived, a frame where nothing they follow has moved (the lit thing, the
  // scroll, the screen, the card's size) changes nothing: it's skipped, so the browser isn't made to restyle and
  // lay out the page 60 times a second for the same picture (a new visitor's first seconds, 2026-12-11).
  let still = '';
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = lastT ? Math.min(64, now - lastT) : 16;
    lastT = now;
    const k = document.documentElement.dataset.motion === 'still' ? 1 : 1 - Math.exp(-dt / 85);
    const target = cur?.el();
    if (!target || !target.isConnected) return;
    const r = cur.rect ? cur.rect() : cur.kids ? kidsRect(target) : target.getBoundingClientRect(), p = 8, W = innerWidth, H = innerHeight;
    const sx = scrollX, sy = scrollY;
    const seen = [r.left, r.top, r.width, r.height, sx, sy, W, H, card.offsetWidth, card.offsetHeight, k === 1].join();
    if (seen === still) return;
    const goal = { x: r.left - p + sx, y: r.top - p + sy, w: r.width + p * 2, h: r.height + p * 2 };
    boxAt = boxAt ? mix(boxAt, goal, k) : goal;
    // whole pixels, so the four blocks meet without seams. They sit at the screen's corner and are moved there with
    // a transform: moving them with left/top on every frame (as the page scrolls, or the frame glides) counted as the
    // page jumping in the browser's layout-shift score; a transform moves the same pixels and doesn't.
    const x = Math.round(boxAt.x - sx), y = Math.round(boxAt.y - sy), w = Math.round(boxAt.w), h = Math.round(boxAt.h);
    const at = (X, Y) => `translate(${X}px, ${Y}px)`;
    Object.assign(hole.style, { left: '0', top: '0', width: `${w}px`, height: `${h}px`, transform: at(x, y) });
    const [top, bottom, left, right] = blocks;
    Object.assign(top.style, { left: '0', top: '0', width: '100%', height: `${Math.max(0, y)}px` });
    Object.assign(bottom.style, { left: '0', top: '0', width: '100%', height: `${Math.max(0, H - y - h)}px`, transform: at(0, y + h) });
    Object.assign(left.style, { left: '0', top: '0', width: `${Math.max(0, x)}px`, height: `${h}px`, transform: at(0, y) });
    Object.assign(right.style, { left: '0', top: '0', width: `${Math.max(0, W - x - w)}px`, height: `${h}px`, transform: at(x + w, y) });
    const arrived = (a, b) => a.x === b.x && a.y === b.y && (a.w === undefined || (a.w === b.w && a.h === b.h));
    still = '';
    card.classList.remove('up', 'down');
    if (cur.dock) { card.style.left = card.style.top = ''; cardAt = null; if (arrived(boxAt, goal)) still = seen; return; }
    const cw = card.offsetWidth, ch = card.offsetHeight;
    // where the card goes, from where the thing really is (the frame may still be on its way)
    const rx = r.left - p, ry = r.top - p, rh = r.height + p * 2;
    let cl, ct;
    if (cur.center) {
      cl = r.left + (r.width - cw) / 2;
      ct = r.top + (r.height - ch) / 2;
    } else {
      // beside it, with the tail pointing at it: above a small thing when there's room, else below (or above after all
      // when only that keeps it off the lit thing)
      const pt = cur.point?.()?.getBoundingClientRect();
      const cx = pt && pt.width ? pt.left + pt.width / 2 : r.left + r.width / 2;
      cl = clamp(cx - cw / 2, 12, W - cw - 12);
      const fitsAbove = ry - 24 - ch > 8, fitsBelow = ry + rh + 24 + ch <= H - 8;
      const above = fitsAbove && (r.height < 140 || !fitsBelow);
      card.classList.add(above ? 'down' : 'up');
      ct = above ? ry - 24 - ch : Math.min(ry + rh + 24, H - ch - 8);
      card.style.setProperty('--tail', `${clamp(cx - cl - 10, 16, cw - 34)}px`);
    }
    const cgoal = { x: cl + sx, y: ct + sy };
    cardAt = cardAt ? mix(cardAt, cgoal, k) : cgoal;
    card.style.left = `${cardAt.x - sx}px`;
    card.style.top = `${cardAt.y - sy}px`;
    if (arrived(boxAt, goal) && arrived(cardAt, cgoal)) still = seen;
  }

  // the box around several things (the station and its play buttons)
  function around(...els) {
    let l = Infinity, tp = Infinity, rt = -Infinity, b = -Infinity;
    for (const e of els) {
      const q = e?.getBoundingClientRect();
      if (!q?.width) continue;
      l = Math.min(l, q.left); tp = Math.min(tp, q.top); rt = Math.max(rt, q.right); b = Math.max(b, q.bottom);
    }
    return l === Infinity ? els[0].getBoundingClientRect() : { left: l, top: tp, right: rt, bottom: b, width: rt - l, height: b - tp };
  }

  // the buttons in a row, not the whole row: their union, kept inside the row (on a phone it scrolls sideways)
  function kidsRect(row) {
    const box = row.getBoundingClientRect();
    let l = Infinity, tp = Infinity, rt = -Infinity, b = -Infinity;
    for (const k of row.children) {
      const q = k.getBoundingClientRect();
      if (!q.width) continue;
      l = Math.min(l, q.left); tp = Math.min(tp, q.top); rt = Math.max(rt, q.right); b = Math.max(b, q.bottom);
    }
    if (l === Infinity) return box;
    l = Math.max(l, box.left); rt = Math.min(rt, box.right);
    return { left: l, top: tp, right: rt, bottom: b, width: rt - l, height: b - tp };
  }

  function show(step) {
    stop?.(); stop = null;
    if (!keys) { addEventListener('keydown', onKey, true); keys = true; }
    cur = step;
    still = '';
    card.className = 'tour-card' + (step.cls ? ' ' + step.cls : '');
    card.innerHTML = step.html;
    void card.offsetWidth;
    card.classList.add('tour-in');   // each new card fades in and rises a little
    wrap.classList.toggle('touring', !step.dock);   // the radio's own captions wait while a card sits on the scene
    document.documentElement.classList.add('tour-on');   // the header's Aa and language buttons stay usable (pixel.css)
    if (!card.isConnected) {
      card.setAttribute('data-nosnippet', '');   // the tour's words aren't the page's (index.html)
      document.body.append(hole, ...blocks, card);
      requestAnimationFrame(() => requestAnimationFrame(() => dim(!cur?.free)));   // the first dimming fades in
    } else dim(!step.free);
    if (!raf) raf = requestAnimationFrame(frame);
    if (step.focus) card.querySelector(step.focus)?.focus({ preventScroll: true });
  }
  const count = n => `<div class="tour-top"><span>${fmt(n - skip)} / ${fmt(STEPS - skip)}</span></div>`;

  function end(how) {
    if (over) return;
    over = true;
    const next = phase === 'tour' && how === 'done' ? 'dice' : phase === 'dice' ? 'done' : how;
    try { localStorage.setItem(KEY, next); } catch {}
    stop?.(); stop = null;
    dim(false);   // (taps go through the fading blocks at once)
    card.classList.add('tour-out');
    setTimeout(() => { cancelAnimationFrame(raf); raf = 0; for (const e of [hole, ...blocks, card]) e.remove(); }, 300);
    wrap.classList.remove('touring');
    document.documentElement.classList.remove('tour-on');
    removeEventListener('keydown', onKey, true);
    keys = false;
    if (next === 'dice') diceLater();
  }
  // Escape doesn't end the tour (it can't be skipped); on the die card it's the same as Done
  const onKey = e => { if (e.key === 'Escape' && cur && !over && phase === 'dice') { e.preventDefault(); end('done'); } };

  // a state change from the player, until stop() is called
  const onState = fn => {
    const h = e => fn(e.detail.state);
    player.addEventListener('state', h);
    return () => player.removeEventListener('state', h);
  };

  // ---- hello: a card in the middle of the scene. Starting a station right away counts as step 1.
  function hello() {
    again = hello;
    show({ el: () => wrap, center: true, cls: 'tour-hello', focus: '.tour-go', html: `
      <div class="tour-hi"><span class="tour-hero"></span><div><h3>${t('tourHi')}</h3><p>${t('tourIntro')}</p></div></div>
      <div class="tour-act"><button class="tour-go" type="button">${t('tourGo')} ${icon('next', 14)}</button></div>` });
    card.querySelector('.tour-hero').replaceWith(heroCanvas());
    card.querySelector('.tour-go').addEventListener('click', country);
    stop = onState(s => { if (busy(s)) tuning(s); });
  }

  const busy = s => s === 'loading' || s === 'playing';
  const scrollNear = (el, from) => { if (el) scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - from), behavior: 'smooth' }); };
  const nextBtn = () => `<div class="tour-act"><button class="tour-go" type="button">${t('tourNext')} ${icon('next', 12)}</button></div>`;
  // a getting-started step: moves on with Next, with the step's own action, or straight to "tuning in" if a station starts
  function startStep(step, next, listen) {
    let gone = false;
    const go = () => { if (gone || over) return; gone = true; next(); };
    show(step);
    card.querySelector('.tour-go')?.addEventListener('click', go);
    const offAction = listen ? listen(go) : null;
    const offState = onState(s => { if (busy(s)) tuning(s); });
    stop = () => { offAction?.(); offState(); };
  }

  // ---- 1. a country: yours is shown; Change country opens the list, and closing it moves on
  function country() {
    again = country;
    const bar = $('places');
    if (!bar || bar.hidden || !bar.children.length) return category();
    scrollNear(bar, innerHeight * 0.42);
    startStep({ el: () => $('places'), kids: true, point: () => $('places').querySelector('.place-all'), focus: '.tour-go',
      html: `${count(1)}<p class="tour-text">${t('tourCountry')}</p><p class="tour-sub">${t('tourCountrySub')}</p>${nextBtn()}` },
    category, go => {
      const dlg = $('placeDialog'), closed = () => setTimeout(go, 120);
      // tapping your own country (the station count beside Change country) keeps it and moves on
      const row = $('places'), mine = e => { if (e.target.closest('.place-here')) setTimeout(go, 120); };
      dlg.addEventListener('close', closed);
      row.addEventListener('click', mine);
      row.classList.add('tour-tap');
      return () => { dlg.removeEventListener('close', closed); row.removeEventListener('click', mine); row.classList.remove('tour-tap'); };
    });
  }
  // ---- 2. a category: tap one, or Next keeps All
  function category() {
    if (over) return;
    again = category;
    const cats = $('cats');
    if (!cats || !cats.children.length) return station();
    scrollNear(cats, innerHeight * 0.5);
    startStep({ el: () => $('cats'), kids: true, focus: '.tour-go',
      html: `${count(2)}<p class="tour-text">${t('tourCat')}</p><p class="tour-sub">${t('tourCatSub')}</p>${nextBtn()}` },
    station, go => {
      const picked = e => { if (e.target.closest('.cat')) setTimeout(go, 180); };
      cats.addEventListener('click', picked);
      return () => cats.removeEventListener('click', picked);
    });
  }
  // ---- 3. a station: the shelves are lit, the card is docked at the bottom of the screen
  function station() {
    if (over) return;
    again = station;
    scrollNear($('list'), 72);
    startStep({ el: () => $('list'), dock: true, cls: 'tour-dock',
      html: `${count(3)}<p class="tour-text">${t('tourStation')}</p><p class="tour-sub">${t('tourStationSub')}</p>` }, () => {});
    // the shelves may still be coming (a new country's list loads); if none come at all, the tour ends by itself
    let waited = 0;
    const watch = setInterval(() => {
      if (document.querySelector('#list .rec')) { waited = 0; return; }
      if ((waited += 500) >= 15000) { clearInterval(watch); end('done'); }
    }, 500);
    const off = stop;
    stop = () => { clearInterval(watch); off?.(); };
  }
  // ---- (a station's own link) the station is lit, its record, name and place with the play buttons (so it's clear
  // what will play; the user, 2026-12-03), and the card points at Play: it starts the station, and so does a tap
  // anywhere (app.js resumeOnOpen). On a phone that box also holds Sleep and the die, on a computer the volume too.
  function play() {
    if (over) return;
    again = play;
    skip = 2;
    const lit = () => around($('discCanvas'), $('tag'), $('stationName'), $('favBtn'), $('shareBtn'), $('line'), $('playBtn').closest('.transport-wrap'));
    startStep({ el: () => $('playBtn'), rect: lit, point: () => $('playBtn'),
      // one short line: a second one was the largest text on a phone's first screen and came late, so search engines
      // measured station pages as loading in 6.6 s (PageSpeed, 2026-12-17; the user chose to drop it)
      html: `${count(3)}<p class="tour-text">${t('tourPlay')}</p>` }, () => {});
  }
  // while it connects: a word on the scene, nothing dimmed; a station that doesn't answer sends you back to step 1
  function tuning(s) {
    stop?.(); stop = null;
    again = () => tuning(player.state);
    if (s === 'playing') { setTimeout(picture, 700); return; }
    show({ el: () => wrap, free: true, center: true, html: `<p class="tour-text">${t('tourTuning')}</p>` });
    stop = onState(st => {
      if (st === 'playing') { stop?.(); stop = null; setTimeout(picture, 700); }
      if (st === 'error') station();
    });
  }

  // ---- 2 and 3 only show something: Next / Done, the thing itself, or a tap anywhere outside moves on
  function showOnly(step, next) {
    let gone = false;
    const go = () => { if (gone || over) return; gone = true; next(); };
    show({ ...step, focus: '.tour-go', html: `${step.html}<div class="tour-act"><button class="tour-go" type="button">${step.btn}</button></div>` });
    card.querySelector('.tour-go').addEventListener('click', go);
    for (const b of blocks) b.onclick = go;
    const target = step.el(), ev = step.ev || 'click', later = () => setTimeout(go, step.delay ?? 400);
    target.addEventListener(ev, later, { once: true });
    stop = () => { target.removeEventListener(ev, later); for (const b of blocks) b.onclick = null; };
  }
  function picture() {
    if (over) return;
    again = picture;
    try { localStorage.setItem(KEY, 'dice'); } catch {}   // a station plays: from here a reload brings only the die card
    showOnly({ el: () => wrap, ev: 'pointerdown', btn: `${t('tourNext')} ${icon('next', 12)}`,
      html: `${count(4)}<p class="tour-text">${t('tourScene')}</p><p class="tour-sub">${t('tourSceneSub')}</p>` }, star);
  }
  function star() {
    again = star;
    const fav = $('favBtn');
    if (!fav || fav.hidden) return end('done');
    showOnly({ el: () => fav, btn: t('tourDone'),
      html: `${count(5)}<p class="tour-text">${t('tourFav')}</p><p class="tour-sub">${t('tourFavSub')}</p>` }, () => end('done'));
  }

  // ---- later, the die: after DICE_AFTER of listening (only while a station plays and the page is in front), once
  // the die is on screen and no dialog is open, a card lights it. Rolling it before then means it isn't needed.
  function diceLater() {
    phase = 'dice';
    const die = $('randomBtn');
    if (!die) return;
    let heard = 0, last = performance.now(), timer = 0;
    const self = () => { clearInterval(timer); try { localStorage.setItem(KEY, 'done'); } catch {} };
    die.addEventListener('click', self, { once: true });
    timer = setInterval(() => {
      const at = performance.now(), dt = at - last;
      last = at;
      if (player.state === 'playing' && !document.hidden) heard += dt;
      if (heard < DICE_AFTER) return;
      const r = die.getBoundingClientRect();
      if (document.hidden || !r.width || r.top < 0 || r.bottom > innerHeight || document.querySelector('dialog[open]')) return;
      clearInterval(timer);
      die.removeEventListener('click', self);
      over = false;
      boxAt = cardAt = null;   // it appears where the die is, without gliding in from the last step
      dice();
    }, 1000);
  }
  // the die card: rolling it, Done or a tap outside ends it
  function dice() {
    again = dice;
    const die = $('randomBtn');
    if (!die || !die.offsetWidth) return end('done');
    showOnly({ el: () => die, btn: t('tourDone'), delay: 0,   // a roll fades the card out at once, so its roulette shows in full
      html: `<p class="tour-text">${t('tourDice')}</p><p class="tour-sub">${t('tourDiceSub')}</p>` }, () => end('done'));
  }

  // a language picked during the tour (from the header, which stays usable): the card on screen says it again in it
  document.addEventListener('dalga:lang', () => { if (cur && !over) again?.(); });

  if (mode === 'dice') { diceLater(); return; }
  // a station's own link: if the browser wants a tap first, Play is step 1; once it plays, the scene and the star
  if (linked) {
    const heard = () => { stop?.(); stop = null; askForPlay?.(null); setTimeout(picture, 700); };
    askForPlay?.(() => {
      askForPlay(null);   // once: a later refusal is the toast's again
      if (over || cur) return false;
      play();
      return true;
    });
    if (player.state === 'playing') heard();
    else stop = onState(s => { if (s === 'playing') heard(); });
    return;
  }
  // the hello waits until the shelves are in, so the page under it has settled
  let tries = 0;
  (function wait() {
    if (over) return;
    if (document.querySelector('#list .rec') || ++tries > 40) setTimeout(hello, 400);
    else setTimeout(wait, 200);
  })();
}
