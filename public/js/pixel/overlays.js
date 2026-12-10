// What shows over the scene: the words it paints, the little radio's speech bubble, the off-air card and the die's
// country roulette.
// The pixel page (main.js) and the app's scene page (app/scene.js) both put them on their scene, so the two look and
// behave the same. Each takes the elements it works with and says what it needs from the page.

import { t, getLang } from '../i18n.js';
import { ITEMS, previewItem } from './journey.js';
import { canRender } from './pixkit.js';
import { icon } from './sprites.js';

let regions = null;
// words painted into the scene: the tiny pixel font only has Latin letters, so other scripts paint the English word
const painted = (key, en) => { const s = t(key); return canRender(s) ? s : en; };
export const words = {
  get onAir() { return painted('pxOnAir', 'ON AIR'); },
  get live() { return painted('pxLive', 'LIVE'); },
  get goal() { return painted('pxGoal', 'GOAL!'); },
  get newTag() { return painted('pxNewTag', 'NEW!'); },
  unlocked: id => t('pxNew', { item: t('item_' + id) }),
  story: (key, vars) => t('story_' + key, vars),
  country(code) {
    if (!code) return '';
    try { if (!regions || regions.lang !== getLang()) regions = { lang: getLang(), names: new Intl.DisplayNames([getLang()], { type: 'region' }) }; return regions.names.of(code) || code; } catch { return code; }
  },
};

// ---- what the little radio says: a speech bubble beside it in the scene, one at a time.
// It never covers the radio; long lines stay up longer; tap it to move on. Screen readers hear song changes and new items.
const CAP_ICON = { song: 'note', show: 'antenna', place: 'globe', unlock: 'star', story: 'star' };
const CAP_LABEL = { song: 'capSong', show: 'capShow', place: 'capPlace', unlock: 'capUnlock', story: 'capStory' };
const SPOKEN = new Set(['song', 'show', 'place', 'unlock']);   // stories would be too chatty read aloud
const TUNE = new Set(['song', 'show']);   // (the app) what goes up in the sky while the place sign drives by, and keeps short
const readTime = c => {
  const n = (c.text + ' ' + (c.why || '')).length;
  return Math.min(11000, Math.max(c.kind === 'song' || c.kind === 'show' || c.item ? 6000 : 4500, 3500 + n * 55));
};

/**
 * The speech bubble. `el` is the .scene-cap element (with #capIcon, #capLabel, #capText, #capWhy inside), `wrap` the
 * scene's box, `canvas` the scene, `notes` the notes counter it keeps clear of, `live` the screen readers' polite
 * region; `hero()` says where the radio is (startScene's hero()), `speak()` whether to read captions aloud, and
 * `said(c, label)` (optional) hears every caption as it shows (the app passes it on to VoiceOver).
 * `sign()` (optional, the app's) says where the place sign is (startScene's sign()): while it drives by, a place caption
 * that came with it (`how.sign`) is only said, and the song goes up in the sky in one line, off the sign; once the sign
 * has gone by, it comes down beside the radio again. `short` (the app's): a song or show keeps to two lines and half the
 * scene's width (the whole title is under the scene; the .cap-line clamp is in app/scene.html).
 * Returns { caption(kind, text, why, extra, how), place() }: place() puts the bubble beside the radio again (after a resize).
 */
export function makeCaptions({ el, wrap, canvas, notes, live, hero, speak: speakOn, said, sign = null, short = false }) {
  const cap = { el, queue: [], timer: 0, showing: false, restY: null, sky: false, held: false, now: null };
  const part = id => el.querySelector('#' + id);
  /** (the app) Is the place sign in view under a song or show? Then the bubble is one line up in the sky, with no label. */
  const skyNow = () => !!(sign && TUNE.has(cap.kind) && sign());
  function setSky(on) {
    cap.sky = on;
    cap.el.classList.toggle('sky', on);
    part('capLabel').textContent = on ? '' : cap.label;
  }
  /** (the app) The sign drives on, or a new chapter clears it: look every 300 ms, and move the bubble when it changes. */
  function follow() {
    clearTimeout(cap.watch);
    if (!cap.showing || !sign || !TUNE.has(cap.kind)) return;
    if (skyNow() !== cap.sky) placeCap();
    cap.watch = setTimeout(follow, 300);
  }
  /** Put the bubble beside the radio's head, inside the scene, never over the radio itself. It moves by --cap-x and
   *  --cap-y (a CSS translate, css/pixel.css): moved with left and top it counted as the page jumping (layout shift). */
  function placeCap() {
    if (!cap.showing) return;
    const el = cap.el, hb = hero();
    const W = wrap.clientWidth, Hh = wrap.clientHeight;
    const cw = short && TUNE.has(cap.kind) ? Math.max(200, Math.round(W / 2)) : Infinity;   // (the app) half the scene, for a song
    if (skyNow() !== cap.sky) { setSky(!cap.sky); cap.placed = false; cap.restY = null; }
    if (cap.sky) {   // (the app) while the place sign drives by: one line up in the sky, left of the notes counter
      const nb = notes, chip = nb.offsetWidth > 0;
      el.classList.remove('tail-down'); el.classList.add('no-tail');
      el.style.maxWidth = `${(chip ? nb.offsetLeft - 8 : W - 6) - 12}px`;
      el.style.setProperty('--cap-x', '6px');
      let top = chip ? nb.offsetTop - 3 : 6;
      const sg = sign?.();   // a sign high up (space, under the sea) would be covered: the bubble goes to the bottom edge
      if (sg && canvas.offsetWidth && top + el.offsetHeight + 4 > canvas.offsetTop + sg.top * canvas.offsetWidth / sg.W) top = Hh - el.offsetHeight - 12;
      el.style.setProperty('--cap-y', `${top}px`);
      cap.placed = true;
      return;
    }
    if (!hb || !canvas.offsetWidth) {   // mid-transition there's no radio to point at: keep the bubble where it is, try again shortly
      if (!cap.placed) {   // for now: top left, under the notes counter
        const nb = notes;
        el.classList.remove('tail-down'); el.classList.add('no-tail');
        el.style.maxWidth = `${Math.min(W - 30, cw)}px`; el.style.setProperty('--cap-x', '12px'); el.style.setProperty('--cap-y', `${nb.offsetTop + nb.offsetHeight + 6}px`);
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
    const nb = notes, nLeft = nb.offsetLeft - 8, nBottom = nb.offsetTop + nb.offsetHeight + 6;
    const hitsNotes = (x, y, w) => y < nBottom && x + w > nLeft;
    el.classList.remove('no-tail', 'tail-down');
    if (room < 230) {   // a narrow scene: above the radio, across the width, the tail pointing down at it
      const tryAbove = maxW => {
        el.style.maxWidth = `${Math.min(maxW, cw)}px`;
        el.style.setProperty('--cap-x', '12px');
        const h = el.offsetHeight, w = el.offsetWidth;
        return { w, top: Math.round(head - 8 * k - h - 14) };
      };
      let a = tryAbove(W - 30);
      if (hitsNotes(12, a.top, a.w) && nLeft - 18 >= 150) a = tryAbove(nLeft - 18);   // narrower, to the left of the counter
      if (a.top >= 4 && !hitsNotes(12, a.top, a.w)) {
        el.classList.add('tail-down');
        el.style.setProperty('--cap-y', `${a.top}px`);
        el.style.setProperty('--tail-x', `${Math.round(Math.max(14, Math.min(a.w - 24, mid - 15)))}px`);
        return;
      }
      if (room < 150) {   // no room above or beside: across the top, under the counter
        el.classList.add('no-tail');
        el.style.maxWidth = `${Math.min(W - 30, cw)}px`;
        el.style.setProperty('--cap-y', `${nBottom}px`);
        return;
      }
    }
    el.style.maxWidth = `${Math.min(340, room, cw)}px`;
    el.style.setProperty('--cap-x', `${left}px`);
    let h = el.offsetHeight, w = el.offsetWidth;
    let top = Math.round(Math.max(10, Math.min(head - 26, Hh - h - 12)));
    if (hitsNotes(left, top, w)) {
      if (nLeft - left >= 180) { el.style.maxWidth = `${Math.min(nLeft - left, cw)}px`; h = el.offsetHeight; top = Math.round(Math.max(10, Math.min(head - 26, Hh - h - 12))); }
      else top = Math.min(Math.max(top, nBottom), Hh - h - 8);
    }
    el.style.setProperty('--cap-y', `${top}px`);
    el.style.setProperty('--tail', `${Math.round(Math.max(8, Math.min(h - 22, head - top + 2)))}px`);
  }
  function speak(c, label) {
    if (!speakOn() || !SPOKEN.has(c.kind)) return;
    live.textContent = '';
    setTimeout(() => { live.textContent = `${label}: ${c.text}${c.why ? '. ' + t('capBecause', { word: c.why }) : ''}`; }, 60);
  }
  function showNext() {
    // while held (an unlock, journey.js), only the unlock's own line shows; the rest waits its turn
    const i = cap.held ? cap.queue.findIndex(c => c.kind === 'unlock') : 0;
    const next = i < 0 ? null : cap.queue.splice(i, 1)[0];
    cap.now = next;
    if (!next) { cap.showing = false; cap.el.classList.add('out'); setTimeout(() => { if (!cap.showing) cap.el.hidden = true; }, 300); return; }
    cap.showing = true;
    // a new item shows its picture: the radio wearing it
    const item = next.item && ITEMS.find(i => i.id === next.item);
    cap.el.classList.toggle('has-item', !!item);
    cap.el.classList.toggle('short', short && TUNE.has(next.kind));
    if (item) { const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); previewItem(cv, item); part('capIcon').replaceChildren(cv); }
    else part('capIcon').innerHTML = icon(CAP_ICON[next.kind] || 'note', 18);
    const label = t(CAP_LABEL[next.kind]);
    cap.kind = next.kind; cap.label = label;
    setSky(skyNow());
    part('capText').textContent = next.text;
    part('capWhy').textContent = next.why ? t('capBecause', { word: next.why }) : '';
    cap.el.hidden = false;
    cap.restY = null;
    cap.placed = false;
    placeCap();
    requestAnimationFrame(() => cap.el.classList.remove('out'));
    setTimeout(placeCap, 250);
    setTimeout(placeCap, 700);
    follow();
    speak(next, label);
    said?.(next, label);
    clearTimeout(cap.timer);
    cap.timer = setTimeout(showNext, readTime({ ...next, item }));
  }
  function caption(kind, text, why = null, extra = null, how = null) {
    if (!text) return;
    if (how?.sign && sign) {   // (the app) the sign shows the place: it's said, not shown in a bubble
      const c = { kind, text, why }, label = t(CAP_LABEL[kind]);
      speak(c, label); said?.(c, label);
      return;
    }
    if (kind !== 'unlock') cap.queue = cap.queue.filter(c => c.kind !== kind);
    cap.queue = cap.queue.slice(-3);
    cap.queue.push({ kind, text, why, item: kind === 'unlock' ? extra : null });
    if (!cap.showing) showNext();
  }
  /** Hold the captions (on) while the radio unlocks something and just after; the line on show goes back to wait. */
  function hold(on) {
    if (cap.held === on) return;
    cap.held = on;
    if (on && cap.showing && cap.now?.kind !== 'unlock') { clearTimeout(cap.timer); cap.queue.unshift(cap.now); showNext(); }
    else if (!on && !cap.showing) showNext();
  }
  cap.el.addEventListener('click', () => { clearTimeout(cap.timer); showNext(); });
  addEventListener('resize', () => placeCap());
  return { caption, place: placeCap, hold };
}

// ---- off air: once the scene has gone dark around the radio (journey.js), a card drops in saying the station isn't
// answering, with the die to roll for another one. It goes when anything plays again.
/** The off-air card in `wrap`; `roll()` rolls the die. Returns show(station), and show(null) hides it. */
export function makeOffAir({ wrap, roll }) {
  const offCard = document.createElement('div');
  offCard.className = 'offair';
  offCard.hidden = true;
  offCard.setAttribute('role', 'status');
  offCard.innerHTML = '<span class="off-label"></span><span class="off-title" dir="auto"></span><button type="button" class="off-roll"><span class="off-die"></span><span class="off-word"></span></button>';
  wrap.append(offCard);
  offCard.querySelector('.off-roll').addEventListener('click', () => { offCard.hidden = true; roll(); });
  return function showOffAir(st) {
    if (!st) { offCard.hidden = true; return; }
    offCard.querySelector('.off-label').textContent = t('tagOffline');
    offCard.querySelector('.off-title').textContent = t('offAirTitle', { name: st.name });
    offCard.querySelector('.off-die').innerHTML = icon('dice', 22);
    offCard.querySelector('.off-word').textContent = t('randomStation');
    offCard.classList.remove('in');
    offCard.hidden = false;
    void offCard.offsetWidth;
    offCard.classList.add('in');
  };
}

// ---- the die's country roulette: a card over the scene flicks through flags and country names, slowing down,
// and lands on the country the random station comes from (the station starts once it has landed and its list is
// in, so the wait for it is part of the show). Calm motion: a few slow flicks. Still: the country, straight away.
export const FLAG_SVG = code => `https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/${code.toLowerCase()}.svg`;
/**
 * The roulette card in `wrap`. `motion()` is full, calm or still; `country(code)` a country's name; `speak()` whether
 * to read the landing aloud into `live`; `flag(code)` a flag's SVG address (default: flag-icons on jsDelivr; the app
 * passes its bundled copies). Returns an async show(code, others): others are the flags it flicks through first.
 */
export function makeRoulette({ wrap, motion, country, speak, live, flag = FLAG_SVG }) {
  const card = document.createElement('div');
  card.className = 'roulette';
  card.hidden = true;
  card.setAttribute('aria-hidden', 'true');   // the flicking names aren't read out; the landing is (below)
  card.innerHTML = '<span class="rl-label"></span><span class="rl-body"><canvas class="rl-flag" width="16" height="12"></canvas><span class="rl-name"></span></span>';
  wrap.append(card);
  const flagCv = card.querySelector('.rl-flag'), fg = flagCv.getContext('2d'), nameEl = card.querySelector('.rl-name');
  const flags = new Map();   // code → its flag image, loading or loaded
  const flagImg = code => {
    if (!flags.has(code)) { const img = new Image(); img.decoding = 'async'; img.src = flag(code); flags.set(code, img); }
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
    nameEl.textContent = country(code);
  };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  return async (code, others = []) => {
    const mine = ++seq;
    clearTimeout(hideTimer);
    const hide = () => { card.hidden = true; wrap.classList.remove('picking'); };
    if (!code) { hide(); return; }
    const m = motion();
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
    if (speak()) { live.textContent = ''; setTimeout(() => { live.textContent = `${t('randomStation')}: ${country(code)}`; }, 60); }
    hideTimer = setTimeout(() => { if (mine === seq) hide(); }, 1900);
  };
}
