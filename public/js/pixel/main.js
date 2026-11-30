// The pixel page: the same radio, drawn in pixels, with a little radio on a journey that follows the music.
// skin.js must come first so the app draws pixel icons from its very first render.
import './skin.js';
import { dalga } from '../app.js';
import { labelOf } from '../icons.js';
import { t, getLang } from '../i18n.js';
import { startScene, ITEMS, previewItem } from './journey.js';
import { outfitFor, canRender } from './pixkit.js';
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

// ---- what the little radio says: a speech bubble beside it in the scene, one at a time.
// It never covers the radio; long lines stay up longer; tap it to move on. Screen readers hear song changes and new items.
const cap = { el: $('sceneCap'), queue: [], timer: 0, showing: false, restY: null };
const CAP_ICON = { song: 'note', show: 'antenna', place: 'globe', unlock: 'star', story: 'star' };
const CAP_LABEL = { song: 'capSong', show: 'capShow', place: 'capPlace', unlock: 'capUnlock', story: 'capStory' };
const SPOKEN = new Set(['song', 'show', 'place', 'unlock']);   // stories would be too chatty read aloud
const readTime = c => {
  const n = (c.text + ' ' + (c.why || '')).length;
  return Math.min(11000, Math.max(c.kind === 'song' || c.kind === 'show' || c.item ? 6000 : 4500, 3500 + n * 55));
};
/** Put the bubble beside the radio's head, inside the scene, never over the radio itself. */
function placeCap() {
  if (!cap.showing) return;
  const el = cap.el, wrap = $('sceneWrap'), hb = scene.hero();
  const W = wrap.clientWidth, Hh = wrap.clientHeight;
  if (!hb || !canvas.offsetWidth) {   // mid-transition there's no radio to point at: keep the bubble where it is, try again shortly
    if (!cap.placed) {   // for now: top left, under the notes counter
      const nb = $('notesBtn');
      el.classList.remove('tail-down'); el.classList.add('no-tail');
      el.style.maxWidth = `${W - 30}px`; el.style.left = '12px'; el.style.top = `${nb.offsetTop + nb.offsetHeight + 6}px`;
    }
    clearTimeout(cap.retry);
    cap.retry = setTimeout(placeCap, 300);
    return;
  }
  cap.placed = true;
  const k = canvas.offsetWidth / hb.W;
  cap.restY = Math.max(cap.restY ?? -1e9, hb.y);   // the radio hops on the beat: lean on where it rests
  const right = canvas.offsetLeft + (hb.x + hb.w) * k, head = canvas.offsetTop + cap.restY * k;
  const mid = canvas.offsetLeft + (hb.x + hb.w / 2) * k;
  const left = Math.round(right + 16), room = W - left - 14;
  // the notes counter lives in the top-right corner: the bubble keeps clear of it
  const nb = $('notesBtn'), nLeft = nb.offsetLeft - 8, nBottom = nb.offsetTop + nb.offsetHeight + 6;
  const hitsNotes = (x, y, w) => y < nBottom && x + w > nLeft;
  el.classList.remove('no-tail', 'tail-down');
  if (room < 230) {   // a narrow scene: above the radio, across the width, the tail pointing down at it
    const tryAbove = maxW => {
      el.style.maxWidth = `${maxW}px`;
      el.style.left = '12px';
      const h = el.offsetHeight, w = el.offsetWidth;
      return { w, top: Math.round(head - 8 * k - h - 14) };
    };
    let a = tryAbove(W - 30);
    if (hitsNotes(12, a.top, a.w) && nLeft - 18 >= 150) a = tryAbove(nLeft - 18);   // narrower, to the left of the counter
    if (a.top >= 4 && !hitsNotes(12, a.top, a.w)) {
      el.classList.add('tail-down');
      el.style.top = `${a.top}px`;
      el.style.setProperty('--tail-x', `${Math.round(Math.max(14, Math.min(a.w - 24, mid - 15)))}px`);
      return;
    }
    if (room < 150) {   // no room above or beside: across the top, under the counter
      el.classList.add('no-tail');
      el.style.maxWidth = `${W - 30}px`;
      el.style.top = `${nBottom}px`;
      return;
    }
  }
  el.style.maxWidth = `${Math.min(340, room)}px`;
  el.style.left = `${left}px`;
  let h = el.offsetHeight, w = el.offsetWidth;
  let top = Math.round(Math.max(10, Math.min(head - 26, Hh - h - 12)));
  if (hitsNotes(left, top, w)) {
    if (nLeft - left >= 180) { el.style.maxWidth = `${nLeft - left}px`; h = el.offsetHeight; top = Math.round(Math.max(10, Math.min(head - 26, Hh - h - 12))); }
    else top = Math.min(Math.max(top, nBottom), Hh - h - 8);
  }
  el.style.top = `${top}px`;
  el.style.setProperty('--tail', `${Math.round(Math.max(8, Math.min(h - 22, head - top + 2)))}px`);
}
function speak(c, label) {
  if (!display.speak || !SPOKEN.has(c.kind)) return;
  const live = $('capLive');
  live.textContent = '';
  setTimeout(() => { live.textContent = `${label}: ${c.text}${c.why ? '. ' + t('capBecause', { word: c.why }) : ''}`; }, 60);
}
function showNext() {
  const next = cap.queue.shift();
  if (!next) { cap.showing = false; cap.el.classList.add('out'); setTimeout(() => { if (!cap.showing) cap.el.hidden = true; }, 300); return; }
  cap.showing = true;
  // a new item shows its picture: the radio wearing it
  const item = next.item && ITEMS.find(i => i.id === next.item);
  cap.el.classList.toggle('has-item', !!item);
  if (item) { const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); previewItem(cv, item); $('capIcon').replaceChildren(cv); }
  else $('capIcon').innerHTML = icon(CAP_ICON[next.kind] || 'note', 18);
  const label = t(CAP_LABEL[next.kind]);
  $('capLabel').textContent = label;
  $('capText').textContent = next.text;
  $('capWhy').textContent = next.why ? t('capBecause', { word: next.why }) : '';
  cap.el.hidden = false;
  cap.restY = null;
  cap.placed = false;
  placeCap();
  requestAnimationFrame(() => cap.el.classList.remove('out'));
  setTimeout(placeCap, 250);
  setTimeout(placeCap, 700);
  speak(next, label);
  clearTimeout(cap.timer);
  cap.timer = setTimeout(showNext, readTime({ ...next, item }));
}
function caption(kind, text, why = null, extra = null) {
  if (!text) return;
  if (kind !== 'unlock') cap.queue = cap.queue.filter(c => c.kind !== kind);
  cap.queue = cap.queue.slice(-3);
  cap.queue.push({ kind, text, why, item: kind === 'unlock' ? extra : null });
  if (!cap.showing) showNext();
}
cap.el.addEventListener('click', () => { clearTimeout(cap.timer); showNext(); });
addEventListener('resize', () => placeCap());

// ---- the Display menu (Aa): text, text size, motion, high contrast, captions read aloud. Kept in the browser.
const reducedMq = matchMedia('(prefers-reduced-motion: reduce)');
const display = (() => {
  const base = { text: 'readable', size: 'm', motion: null, contrast: false, speak: true };
  try { return { ...base, ...JSON.parse(localStorage.getItem('dalga:display') || '{}') }; } catch { return base; }
})();
const motionNow = () => display.motion || (reducedMq.matches ? 'still' : 'full');
const MOTION_HINT = { full: 'dispFullHint', calm: 'dispCalmHint', still: 'dispStillHint' };
function renderDisplay() {
  for (const seg of document.querySelectorAll('.disp-seg')) {
    const key = seg.dataset.setting, val = key === 'motion' ? motionNow() : key === 'theme' ? document.documentElement.dataset.theme : display[key];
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
    display[seg.dataset.setting] = btn.dataset.value;
    applyDisplay();
  });
}
for (const box of document.querySelectorAll('.disp-switch input')) box.addEventListener('change', () => { display[box.dataset.setting] = box.checked; applyDisplay(); });
$('displayBtn').addEventListener('click', () => { renderDisplay(); $('displayDialog').showModal(); });
reducedMq.addEventListener?.('change', () => applyDisplay(false));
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

let regions = null;
// words painted into the scene: the tiny pixel font only has Latin letters, so other scripts paint the English word
const painted = (key, en) => { const s = t(key); return canRender(s) ? s : en; };
const words = {
  get onAir() { return painted('pxOnAir', 'ON AIR'); },
  get live() { return painted('pxLive', 'LIVE'); },
  get goal() { return painted('pxGoal', 'GOAL!'); },
  get newTag() { return painted('pxNewTag', 'NEW!'); },
  unlocked: id => t('pxNew', { item: itemName(id) }),
  story: (key, vars) => t('story_' + key, vars),
  country(code) {
    if (!code) return '';
    try { if (!regions || regions.lang !== getLang()) regions = { lang: getLang(), names: new Intl.DisplayNames([getLang()], { type: 'region' }) }; return regions.names.of(code) || code; } catch { return code; }
  },
};

const scene = startScene({
  canvas,
  wrap: $('sceneWrap'),
  discCanvas: $('discCanvas'),
  getNow: dalga.now,
  player: dalga.player,
  labelOf,
  store,
  hooks: {
    caption, words, count: renderNotes, revealing: on => $('sceneWrap').classList.toggle('revealing', on), motion: motionNow,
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

// ---- the first-visit tour (tour.js): new visitors only, once
startTour({ player: dalga.player, now: dalga.now });

// ---- off air: once the scene has gone dark around the radio (journey.js), a card drops in saying the station isn't
// answering, with the die to roll for another one. It goes when anything plays again.
const offCard = document.createElement('div');
offCard.className = 'offair';
offCard.hidden = true;
offCard.setAttribute('role', 'status');
offCard.innerHTML = '<span class="off-label"></span><span class="off-title" dir="auto"></span><button type="button" class="off-roll"><span class="off-die"></span><span class="off-word"></span></button>';
$('sceneWrap').append(offCard);
offCard.querySelector('.off-roll').addEventListener('click', () => { offCard.hidden = true; $('randomBtn').click(); });
function showOffAir(st) {
  if (!st) { offCard.hidden = true; return; }
  offCard.querySelector('.off-label').textContent = t('tagOffline');
  offCard.querySelector('.off-title').textContent = t('offAirTitle', { name: st.name });
  offCard.querySelector('.off-die').innerHTML = icon('dice', 22);
  offCard.querySelector('.off-word').textContent = t('randomStation');
  offCard.classList.remove('in');
  offCard.hidden = false;
  void offCard.offsetWidth;
  offCard.classList.add('in');
}
dalga.player.addEventListener('state', e => { if (e.detail.state !== 'error') offCard.hidden = true; });

// ---- the die's country roulette: a card over the scene flicks through flags and country names, slowing down,
// and lands on the country the random station comes from (the station starts once it has landed and its list is
// in, so the wait for it is part of the show). Calm motion: a few slow flicks. Still: the country, straight away.
{
  const FLAG_SVG = code => `https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/${code.toLowerCase()}.svg`;
  const card = document.createElement('div');
  card.className = 'roulette';
  card.hidden = true;
  card.setAttribute('aria-hidden', 'true');   // the flicking names aren't read out; the landing is (below)
  card.innerHTML = '<span class="rl-label"></span><span class="rl-body"><canvas class="rl-flag" width="16" height="12"></canvas><span class="rl-name"></span></span>';
  $('sceneWrap').append(card);
  const flagCv = card.querySelector('.rl-flag'), fg = flagCv.getContext('2d'), nameEl = card.querySelector('.rl-name');
  const flags = new Map();   // code → its flag image, loading or loaded
  const flagImg = code => {
    if (!flags.has(code)) { const img = new Image(); img.decoding = 'async'; img.src = FLAG_SVG(code); flags.set(code, img); }
    return flags.get(code);
  };
  let shown = '', seq = 0, hideTimer = 0;
  // the flag is drawn 16×12 and shown four times bigger, so it comes out in pixels like the rest of the scene
  const paint = code => {
    shown = code;
    const img = flagImg(code);
    const draw = () => { if (shown === code) { fg.clearRect(0, 0, 16, 12); fg.drawImage(img, 0, 0, 16, 12); } };
    if (img.complete && img.naturalWidth) draw();
    else { fg.fillStyle = '#9A8E7C'; fg.fillRect(0, 0, 16, 12); img.addEventListener('load', draw, { once: true }); }
    nameEl.textContent = words.country(code);
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  dalga.setRandomShow(async (code, others = []) => {
    const mine = ++seq;
    clearTimeout(hideTimer);
    const wrap = $('sceneWrap');
    const hide = () => { card.hidden = true; wrap.classList.remove('picking'); };
    if (!code) { hide(); return; }
    const m = motionNow();
    const steps = m === 'still' ? [] : m === 'calm' ? [160, 230, 320] : [55, 55, 60, 70, 85, 105, 130, 165, 210, 270];
    const flicks = steps.map(() => (others.length ? others[Math.floor(Math.random() * others.length)] : code));
    flicks.forEach(flagImg); flagImg(code);   // all the flags start loading now
    card.querySelector('.rl-label').textContent = t('randomStation');
    card.classList.remove('landed');
    card.hidden = false;
    wrap.classList.add('picking');   // the scene's own captions wait while it spins
    for (let i = 0; i < steps.length; i++) {
      if (mine !== seq) return;
      paint(flicks[i]);
      await wait(steps[i]);
    }
    if (mine !== seq) return;
    paint(code);
    void card.offsetWidth;
    card.classList.add('landed');
    if (display.speak) { const live = $('capLive'); live.textContent = ''; setTimeout(() => { live.textContent = `${t('randomStation')}: ${words.country(code)}`; }, 60); }
    hideTimer = setTimeout(() => { if (mine === seq) hide(); }, 1900);
  });
}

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
    const W = canvas.width, H = canvas.height, w = Math.min(W, Math.round(H * 1.6));
    const hero = scene.hero();
    if (hero) cx = hero.x + hero.w / 2; else cx ||= W / 2;   // (on the wave it keeps where it was)
    const sx = Math.max(0, Math.min(W - w, Math.round(cx - w / 2)));
    if (view.width !== w || view.height !== H) { view.width = w; view.height = H; }
    g.drawImage(canvas, sx, 0, w, H, 0, 0, w, H);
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
