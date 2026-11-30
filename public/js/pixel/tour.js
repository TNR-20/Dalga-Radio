// The first-visit tour (the user chose this design on 2026-11-30, after trying several in a mock):
//   a hello card in the middle of the scene ("Let's go" or Skip), then three short steps.
//   1. Pick any station: nothing is dimmed or blocked, a card docked at the bottom of the screen says it, and any
//      way of starting a station counts (a record, World, search, the die, Play on a station's own page).
//   2. The living picture and 3. the favorite star are only shown, never required: the page dims around the one
//      lit thing, and Next / Done, tapping the thing itself or tapping anywhere outside moves on.
//   It ends with "All set!" and gives nothing (no notes: the user didn't want the outfits unlocking any faster).
//   It shows once, only to new visitors (nothing played, saved or collected yet); Skip or Escape ends it for good.

import { t, getLang } from '../i18n.js';
import { icon } from './sprites.js';
import { stage } from './reveal.js';

const KEY = 'dalga:tour';
const STEPS = 3;

/** Someone who has played, saved or collected anything before, or has seen the tour, doesn't get it
 *  (unless the address asks for it with ?tour, to try it out). */
function seenBefore() {
  if (new URLSearchParams(location.search).has('tour')) return false;
  try {
    if (localStorage.getItem(KEY)) return true;
    return ['last', 'recent', 'favs', 'notes'].some(k => localStorage.getItem('dalga:' + k) != null);
  } catch { return true; }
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

/** player: the app's player (its 'state' events); now(): what's selected. */
export function startTour({ player, now }) {
  if (seenBefore()) return;
  const $ = id => document.getElementById(id);
  const wrap = $('sceneWrap');
  const make = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
  const fmt = n => new Intl.NumberFormat(getLang()).format(n);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // the dimmed page with one lit thing: a frame around it (its box-shadow dims everything else), four see-through
  // blocks over the rest so a stray tap doesn't start something else, and the card that says what this is
  const hole = make('tour-hole'), blocks = [0, 1, 2, 3].map(() => make('tour-block')), card = make('tour-card');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', t('tourLabel'));
  let cur = null, raf = 0, stop = null, over = false;

  function frame() {
    raf = requestAnimationFrame(frame);
    const target = cur?.el();
    if (!target || !target.isConnected) return;
    const r = target.getBoundingClientRect(), p = 8, W = innerWidth, H = innerHeight;
    const x = r.left - p, y = r.top - p, w = r.width + p * 2, h = r.height + p * 2;
    if (!cur.free) {
      Object.assign(hole.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
      const [top, bottom, left, right] = blocks;
      Object.assign(top.style, { left: '0', top: '0', width: '100%', height: `${Math.max(0, y)}px` });
      Object.assign(bottom.style, { left: '0', top: `${y + h}px`, width: '100%', height: `${Math.max(0, H - y - h)}px` });
      Object.assign(left.style, { left: '0', top: `${y}px`, width: `${Math.max(0, x)}px`, height: `${h}px` });
      Object.assign(right.style, { left: `${x + w}px`, top: `${y}px`, width: `${Math.max(0, W - x - w)}px`, height: `${h}px` });
    }
    card.classList.remove('up', 'down');
    if (cur.dock) { card.style.left = card.style.top = ''; return; }
    const cw = card.offsetWidth, ch = card.offsetHeight;
    if (cur.center) {
      card.style.left = `${r.left + (r.width - cw) / 2}px`;
      card.style.top = `${r.top + (r.height - ch) / 2}px`;
      return;
    }
    // beside it, with the tail pointing at it: above a small thing when there's room, else below
    const cx = r.left + r.width / 2;
    const left = clamp(cx - cw / 2, 12, W - cw - 12);
    const fitsAbove = y - 24 - ch > 8;
    const above = r.height < 140 && fitsAbove;
    card.classList.add(above ? 'down' : 'up');
    card.style.left = `${left}px`;
    card.style.top = `${above ? y - 24 - ch : Math.min(y + h + 24, H - ch - 8)}px`;
    card.style.setProperty('--tail', `${clamp(cx - left - 10, 16, cw - 34)}px`);
  }

  function show(step) {
    stop?.(); stop = null;
    cur = step;
    card.className = 'tour-card' + (step.cls ? ' ' + step.cls : '');
    card.innerHTML = step.html;
    card.querySelector('.tour-skip')?.addEventListener('click', () => end('skipped'));
    for (const e of [hole, ...blocks]) e.hidden = !!step.free;
    wrap.classList.toggle('touring', !step.dock);   // the radio's own captions wait while a card sits on the scene
    if (!card.isConnected) document.body.append(hole, ...blocks, card);
    if (!raf) frame();
    if (step.focus) card.querySelector(step.focus)?.focus({ preventScroll: true });
  }
  const count = n => `<div class="tour-top"><span>${fmt(n)} / ${fmt(STEPS)}</span><button class="tour-skip" type="button">${t('tourSkip')}</button></div>`;

  function end(how) {
    if (over) return;
    over = true;
    try { localStorage.setItem(KEY, how); } catch {}
    stop?.(); stop = null; cur = null;
    cancelAnimationFrame(raf); raf = 0;
    for (const e of [hole, ...blocks, card]) e.remove();
    wrap.classList.remove('touring');
    removeEventListener('keydown', onKey, true);
  }
  const onKey = e => { if (e.key === 'Escape' && cur) { e.preventDefault(); end('skipped'); } };
  addEventListener('keydown', onKey, true);

  // a state change from the player, until stop() is called
  const onState = fn => {
    const h = e => fn(e.detail.state);
    player.addEventListener('state', h);
    return () => player.removeEventListener('state', h);
  };

  // ---- hello: a card in the middle of the scene. Starting a station right away counts as step 1.
  function hello() {
    show({ el: () => wrap, center: true, cls: 'tour-hello', focus: '.tour-go', html: `
      <div class="tour-hi"><span class="tour-hero"></span><div><h3>${t('tourHi')}</h3><p>${t('tourIntro')}</p></div></div>
      <div class="tour-act"><button class="tour-skip" type="button">${t('tourSkip')}</button><button class="tour-go" type="button">${t('tourGo')} ${icon('next', 14)}</button></div>` });
    card.querySelector('.tour-hero').replaceWith(heroCanvas());
    card.querySelector('.tour-go').addEventListener('click', pick);
    stop = onState(s => { if (s === 'loading' || s === 'playing') tuning(s); });
  }

  // ---- 1. pick any station: the page stays free; the card is docked at the bottom of the screen
  function pick() {
    const chosen = !!now().station;   // a station's own page: its Play is right there
    if (!chosen) {
      const head = document.querySelector('.browse-head');
      if (head) scrollTo({ top: Math.max(0, head.getBoundingClientRect().top + scrollY - 12), behavior: 'smooth' });
    }
    show({ el: () => document.querySelector('.browse-head'), free: true, dock: true, cls: 'tour-dock', html: `${count(1)}
      <p class="tour-text">${t('tourPick')} <span class="tour-down">${icon('arrow', 18)}</span></p>
      <p class="tour-sub">${t(chosen ? 'tourPickPlay' : 'tourPickSub')}</p>` });
    stop = onState(s => { if (s === 'loading' || s === 'playing') tuning(s); });
  }
  // while it connects: a word on the scene, nothing dimmed; a station that doesn't answer sends you back to step 1
  function tuning(s) {
    stop?.(); stop = null;
    if (s === 'playing') { setTimeout(picture, 700); return; }
    show({ el: () => wrap, free: true, center: true, html: `<p class="tour-text">${t('tourTuning')}</p>` });
    stop = onState(st => {
      if (st === 'playing') { stop?.(); stop = null; setTimeout(picture, 700); }
      if (st === 'error') pick();
    });
  }

  // ---- 2 and 3 only show something: Next / Done, the thing itself, or a tap anywhere outside moves on
  function showOnly(step, next) {
    let gone = false;
    const go = () => { if (gone || over) return; gone = true; next(); };
    show({ ...step, focus: '.tour-go', html: `${step.html}<div class="tour-act"><button class="tour-go" type="button">${step.btn}</button></div>` });
    card.querySelector('.tour-go').addEventListener('click', go);
    for (const b of blocks) b.onclick = go;
    const target = step.el(), ev = step.ev || 'click', later = () => setTimeout(go, 400);
    target.addEventListener(ev, later, { once: true });
    stop = () => { target.removeEventListener(ev, later); for (const b of blocks) b.onclick = null; };
  }
  function picture() {
    if (over) return;
    showOnly({ el: () => wrap, ev: 'pointerdown', btn: `${t('tourNext')} ${icon('next', 12)}`,
      html: `${count(2)}<p class="tour-text">${t('tourScene')}</p><p class="tour-sub">${t('tourSceneSub')}</p>` }, star);
  }
  function star() {
    const fav = $('favBtn');
    if (!fav || fav.hidden) return done();
    showOnly({ el: () => fav, btn: t('tourDone'),
      html: `${count(3)}<p class="tour-text">${t('tourFav')}</p><p class="tour-sub">${t('tourFavSub')}</p>` }, done);
  }

  // ---- done: a last word in the middle of the scene
  function done() {
    show({ el: () => wrap, free: true, center: true, html: `<p class="tour-text tour-end">${icon('note', 24)} ${t('tourEnd')}</p>` });
    setTimeout(() => end('done'), 2600);
  }

  // the hello waits until the shelves are in, so the page under it has settled
  let tries = 0;
  (function wait() {
    if (over) return;
    if (document.querySelector('#list .rec') || ++tries > 40) setTimeout(hello, 400);
    else setTimeout(wait, 200);
  })();
}
