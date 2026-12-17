// The pixel page: the same radio, drawn in pixels, with a little radio on a journey that follows the music.
// skin.js must come first so the app draws pixel icons from its very first render.
import './skin.js';
import { dalga } from '../app.js';
import { labelOf } from '../icons.js';
import { t, getLang } from '../i18n.js';
import { startScene, ITEMS, previewItem } from './journey.js';
import { makeCaptions, makeOffAir, makeRoulette, words } from './overlays.js';
import { outfitFor } from './pixkit.js';
import { icon } from './sprites.js';
import { coverDataURL } from './cover.js';
import { startTour } from './tour.js';

const $ = id => document.getElementById(id);
const canvas = $('scene');
const fmt = n => new Intl.NumberFormat(getLang()).format(n);
const itemName = id => t('item_' + id);

// notes collected on the way, and what the radio wears, are kept in the browser
const store = {
  get() { try { return Number(JSON.parse(localStorage.getItem('dalga:notes') || '0')) || 0; } catch { return 0; } },
  set(n) { try { localStorage.setItem('dalga:notes', JSON.stringify(n)); } catch {} },
  outfit() { try { return JSON.parse(localStorage.getItem('dalga:outfit') || '{}') || {}; } catch { return {}; } },
  setOutfit(o) { try { localStorage.setItem('dalga:outfit', JSON.stringify(o)); } catch {} },
};

// ---- what the little radio says: a speech bubble beside it in the scene, one at a time (overlays.js).
const captions = makeCaptions({
  el: $('sceneCap'), wrap: $('sceneWrap'), canvas, notes: $('notesBtn'), live: $('capLive'),
  hero: () => scene.hero(), speak: () => display.speak,
});
const caption = captions.caption, placeCap = captions.place;

// ---- the Display menu (Aa): text, text size, motion and frame rate, high contrast, captions read aloud. Kept in the browser.
// Motion starts Full for everyone, also where the system asks for less (the user, 2026-12-17: "motion should be full
// as default"); Calm is one tap away in the menu, and stays once picked.
const display = (() => {
  const base = { text: 'readable', size: 'm', motion: 'full', fps: 60, contrast: false, speak: true };
  try { return { ...base, ...JSON.parse(localStorage.getItem('dalga:display') || '{}') }; } catch { return base; }
})();
// Motion is Full or Calm (a Still saved before is Calm now); the scene draws at about 60 frames a second, or at most 30
const motionNow = () => (display.motion === 'calm' || display.motion === 'still' ? 'calm' : 'full');
const fpsNow = () => (display.fps === 30 ? 30 : 60);
const MOTION_HINT = { full: 'dispFullHint', calm: 'dispCalmHint' };
function renderDisplay() {
  for (const seg of document.querySelectorAll('.disp-seg')) {
    const key = seg.dataset.setting, val = key === 'motion' ? motionNow() : key === 'fps' ? String(fpsNow()) : key === 'theme' ? document.documentElement.dataset.theme : display[key];
    for (const btn of seg.querySelectorAll('button')) btn.setAttribute('aria-pressed', String(btn.dataset.value === val));
  }
  for (const box of document.querySelectorAll('.disp-switch input')) box.checked = !!display[box.dataset.setting];
  $('motionHint').textContent = t(MOTION_HINT[motionNow()]);
}
function applyDisplay(save = true) {
  const h = document.documentElement;
  const set = (k, v) => { if (v) h.dataset[k] = v; else delete h.dataset[k]; };
  set('text', display.text === 'readable' ? 'readable' : null);
  set('size', display.size === 'l' || display.size === 'xl' ? display.size : null);
  set('contrast', display.contrast ? 'high' : null);
  set('motion', motionNow());
  if (save) try { localStorage.setItem('dalga:display', JSON.stringify(display)); } catch {}
  renderDisplay();
  setTimeout(placeCap, 60);
}
for (const seg of document.querySelectorAll('.disp-seg')) {
  seg.addEventListener('click', e => {
    const btn = e.target.closest('button[data-value]');
    if (!btn) return;
    if (seg.dataset.setting === 'theme') {   // the page's own theme switch does the work (and remembers it)
      if (document.documentElement.dataset.theme !== btn.dataset.value) $('themeBtn').click();
      renderDisplay();
      return;
    }
    display[seg.dataset.setting] = seg.dataset.setting === 'fps' ? +btn.dataset.value : btn.dataset.value;
    applyDisplay();
  });
}
for (const box of document.querySelectorAll('.disp-switch input')) box.addEventListener('change', () => { display[box.dataset.setting] = box.checked; applyDisplay(); });
$('displayBtn').addEventListener('click', () => { renderDisplay(); $('displayDialog').showModal(); });
applyDisplay(false);

// ---- the random button is a die: pressed, it hops and turns (CSS) while flicking through its faces,
// then lands on one and keeps it. Calm and Still motion: it just shows the new face.
const die = $('randomBtn');
let rolling = 0;
const face = n => {
  const slot = die.querySelector('[data-icon]');
  slot.dataset.icon = 'dice' + n;   // a later redraw keeps the face it landed on
  slot.innerHTML = icon('dice' + n, 24);
};
die?.addEventListener('click', () => {
  const land = 1 + Math.floor(Math.random() * 6);
  clearInterval(rolling);
  if (motionNow() !== 'full') return face(land);
  die.classList.remove('rolling');
  void die.offsetWidth;   // restart the animation on a quick second press
  die.classList.add('rolling');
  let k = 0;
  rolling = setInterval(() => {   // faces flick while it's in the air; the last one shows as it lands (~0.66 s)
    if (++k < 6) return face(1 + Math.floor(Math.random() * 6));
    clearInterval(rolling);
    face(land);
  }, 110);
});
// after a roll the hover hop waits until the pointer has left, so it doesn't bounce again straight away
die?.addEventListener('animationend', e => { if (e.animationName === 'px-roll' && !die.matches(':hover')) die.classList.remove('rolling'); });
die?.addEventListener('pointerleave', () => { if (!die.getAnimations({ subtree: true }).length) die.classList.remove('rolling'); });

// ---- next and previous say where they go (when the station playing is in the list on screen)
function stationNames() {
  const st = dalga.now().station;
  const recs = [...document.querySelectorAll('#list .rec')];
  const i = st ? recs.findIndex(el => el.dataset.id === st.id) : -1;
  const name = el => el.querySelector('.rec-name')?.textContent.trim() || '';
  const back = dalga.rolledFrom();   // after the die, Previous goes back to the station before the roll
  const prev = back ? back.name : i >= 0 && recs.length > 1 ? name(recs[(i - 1 + recs.length) % recs.length]) : '';
  const fwd = dalga.rolledTo();   // and Next forward again to the rolled one
  const next = fwd ? fwd.name : i >= 0 && recs.length > 1 ? name(recs[(i + 1) % recs.length]) : '';
  for (const [id, btn, text, key, fallback] of [['prevName', 'prevBtn', prev, 'pxPrev', 'prev'], ['nextName', 'nextBtn', next, 'pxNext', 'nextStation']]) {
    if ($(id).textContent !== text) $(id).textContent = text;
    const aria = text ? t(key, { name: text }) : t(fallback);
    if ($(btn).getAttribute('aria-label') !== aria) $(btn).setAttribute('aria-label', aria);
  }
  $('peek').hidden = !(prev || next);
  // until the list is there this row (and the favorite button) kept its room: <html data-station>, css/pixel.css.
  // Now it is drawn or it isn't coming, so the room goes (after 10 s also when the list never came).
  if (recs.length || performance.now() > 10000) delete document.documentElement.dataset.station;
  $('prevName').title = prev; $('nextName').title = next;
}
setInterval(stationNames, 1000);
for (const id of ['list', 'prevBtn', 'nextBtn']) $(id).addEventListener('click', () => setTimeout(stationNames, 80));

// ---- the notes counter and the wardrobe
const wardrobe = $('wardrobe');
$('notesIcon').innerHTML = icon('note', 14);
let lastCount = null;
function renderNotes(count) {
  const next = ITEMS.find(i => count < i.at);
  $('notesCount').textContent = next ? `${fmt(count)} / ${fmt(next.at)}` : fmt(count);
  if (lastCount != null && count > lastCount) { const b = $('notesBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  lastCount = count;
  if (wardrobe.open) renderWardrobe();
}
function renderWardrobe() {
  const count = store.get(), wear = outfitFor(count, store.outfit());
  const next = ITEMS.find(i => count < i.at);
  const prev = [...ITEMS].reverse().find(i => count >= i.at);
  $('wardrobeStatus').textContent = t('notesHave', { n: fmt(count) }) + ' ' + (next ? t('notesNext', { item: itemName(next.id), n: fmt(next.at) }) : t('notesAll'));
  $('wardrobeFill').style.width = (next ? Math.max(2, (count - (prev?.at || 0)) / (next.at - (prev?.at || 0)) * 100) : 100) + '%';
  const grid = $('wardrobeGrid');
  grid.textContent = '';
  for (const it of ITEMS) {
    const locked = count < it.at, worn = wear[it.slot] === it.id;
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'item';
    btn.dataset.id = it.id;
    btn.disabled = locked;
    btn.setAttribute('aria-pressed', String(worn));
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    previewItem(cv, it, locked);
    const name = document.createElement('span');
    name.className = 'item-name';
    name.textContent = locked && it !== next ? '???' : itemName(it.id);
    const meta = document.createElement('span');
    meta.className = 'item-meta';
    meta.textContent = locked ? t('itemLocked', { n: fmt(it.at) }) : worn ? t('wearing') : t('tapWear');
    btn.append(cv, name, meta);
    li.append(btn);
    grid.append(li);
  }
}
$('wardrobeGrid').addEventListener('click', e => {
  const id = e.target.closest('.item:not(:disabled)')?.dataset.id;
  const it = ITEMS.find(i => i.id === id);
  if (!it) return;
  const wear = outfitFor(store.get(), store.outfit());
  store.setOutfit({ ...store.outfit(), [it.slot]: wear[it.slot] === it.id ? 'none' : it.id });
  scene.refresh();
  renderWardrobe();
});
$('notesBtn').addEventListener('click', () => {
  renderWardrobe();
  wardrobe.showModal();
  wardrobe.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
});

// words painted into the scene and said in its captions: overlays.js

const scene = startScene({
  canvas,
  wrap: $('sceneWrap'),
  discCanvas: $('discCanvas'),
  getNow: dalga.now,
  player: dalga.player,
  labelOf,
  store,
  hooks: {
    caption, words, count: renderNotes, revealing: on => $('sceneWrap').classList.toggle('revealing', on), quiet: on => captions.hold(on), motion: motionNow, fps: fpsNow,
    // off air: after the scene has reacted, the off-air card comes up (st = null: something plays again, it goes)
    offAir: st => showOffAir(st),
    // out of view, the scene may rest when no station plays (a playing one sends captions, read aloud too) and the
    // phone's mini player, which shows a window onto it, isn't up
    resting: () => $('mini').hidden && !['playing', 'loading'].includes(dalga.player.state),
  },
  describe: name => {
    canvas.title = t('sceneHint');
    return t('sceneLabel', { scene: t('scene_' + name) });
  },
});
renderNotes(store.get());

// ---- the first-visit tour (tour.js): new visitors only, once; a station's own link gets the short one, and so does
// every other page made for search (a country, a genre, the lists: route.country or route.world): someone who searched
// "jazz radio" came for the list under the player, so nothing dims the page on arrival (the user, 2026-12-17).
// The full tour is the home page's.
startTour({ player: dalga.player, now: dalga.now, askForPlay: dalga.setAskForPlay,
            linked: dalga.linked || Boolean(dalga.route.country || dalga.route.world) });

// ---- off air: once the scene has gone dark around the radio (journey.js), a card drops in saying the station isn't
// answering, with the die to roll for another one (overlays.js). It goes when anything plays again.
const showOffAir = makeOffAir({ wrap: $('sceneWrap'), roll: () => $('randomBtn').click() });
dalga.player.addEventListener('state', e => { if (e.detail.state !== 'error') showOffAir(null); });

// ---- the die's country roulette: a card over the scene flicks through flags and country names and lands on the
// country the random station comes from (overlays.js)
dalga.setRandomShow(makeRoulette({
  wrap: $('sceneWrap'), motion: motionNow, country: code => words.country(code), speak: () => display.speak, live: $('capLive'),
}));

// ---- the bar at the bottom of a phone shows a window onto the scene, around the little radio, so it's clear
// that it is the player and that the picture goes on up there. It copies the scene ten times a second while shown,
// right after the scene draws (so it starts again with the scene's loop when a phone comes back from the lock screen).
{
  const mini = $('mini'), view = $('miniScene'), g = view.getContext('2d');
  let last = 0, cx = 0;
  document.addEventListener('visibilitychange', () => { if (!document.hidden) view.width = 0; });   // fresh memory on the next copy
  const copy = now => {
    if (now < last) last = 0;
    if (mini.hidden || now - last < 100 || !canvas.width) return;
    last = now;
    const S = +canvas.dataset.s || 1, W = canvas.width / S, H = canvas.height / S, w = Math.min(W, Math.round(H * 1.6));   // (S: the glide's fineness, journey.js)
    const hero = scene.hero();
    if (hero) cx = hero.x + hero.w / 2; else cx ||= W / 2;   // (on the wave it keeps where it was)
    const sx = Math.max(0, Math.min(W - w, Math.round(cx - w / 2)));
    if (view.width !== w * S || view.height !== H * S) { view.width = w * S; view.height = H * S; }
    g.drawImage(canvas, sx * S, 0, w * S, H * S, 0, 0, w * S, H * S);
  };
  scene.afterFrame(copy);
}

// ---- the lock-screen picture: the little radio in what it wears, by the station's flag, with notes while a song plays.
// It's drawn here, so it goes as a data URL; the plain radio in a file comes second, in case a phone won't take one.
const covers = new Map();
const PLAIN_COVER = { src: new URL('pixel-cover.png', document.baseURI).href, sizes: '512x512', type: 'image/png' };
dalga.setArtwork((st, { track }) => {
  const o = { wear: outfitFor(store.get(), store.outfit()), flag: st.country || '', notes: track ? labelOf(st).bg : null };
  const key = JSON.stringify([o, new Date().getHours()]);
  if (!covers.has(key)) {
    if (covers.size > 24) covers.clear();
    covers.set(key, coverDataURL(o));
  }
  return [{ src: covers.get(key), sizes: '512x512', type: 'image/png' }, PLAIN_COVER];
});

if (die) die.title = t('randomStation');   // the die says what it does on hover
document.addEventListener('dalga:lang', () => { renderNotes(store.get()); renderDisplay(); setTimeout(stationNames, 50); if (die) die.title = t('randomStation'); });
stationNames();
