// The iOS app's scene page: the pixel page's scene (journey.js) on its own, driven by the app over a bridge instead of
// by app.js. The drawing, the stories, the speech bubble, the off-air card and the roulette are the website's own
// modules; this file only carries messages both ways and keeps what the app has told it.
//
// App → scene:  webView.evaluateJavaScript("dalgaScene.receive({type: 'title', track: {...}})"), one message at a
//               time (or, in a browser, postMessage({ dalga: message }) from the parent page: panel.html does that).
// Scene → app:  window.webkit.messageHandlers.dalga.postMessage(message) (or the parent's postMessage({ dalga })).
//
// The scene starts when `init` arrives (with whatever of the state below the app has), or after two seconds without.
//
// In (app → scene), each { type, ...fields }:
//   init      any of the fields below at once, before the first frame (seen, notes and outfit are read then)
//   station   { station: { id, name, country, city, genres, tags } | null }: a new station (its titles go blank)
//   title     { track: { artist, title } | null, program: { title } | null }: the song or show on now
//   playback  { state: 'idle' | 'loading' | 'playing' | 'paused' | 'error' }   ('error' = off air)
//   volume    { volume: 0–1, muted }
//   audio     { spectrum: [0–255 …, low to high up to half the sample rate], sampleRate } ~20 times a second, as Web
//             Audio's getByteFrequencyData gives it (fftSize 512–2048, smoothing ~0.8); or just { level: 0–1 }.
//             Nothing for a second: the radio bobs along to a gentle made-up beat while playing.
//   fav       { fav }: the station is a favorite (turning true floats a heart balloon)
//   sleep     { until: ms since 1970 | null }: the sleep timer (nightcap, the last five minutes get darker)
//   notes     { count }   outfit { outfit: { slot: item id | 'none' } }   seen { seen: [place, …] (oldest first) }
//   display   { theme: 'light' | 'dark', motion: 'full' | 'calm' ('still' reads as 'calm'), fps: 60 | 30 (the most frames a
//             second; default 60), text: 'readable' | 'pixel', size: 'm' |
//             'l' | 'xl', contrast, speak (read captions aloud in the page; default off: the app announces them),
//             chip (show the notes counter; default on), scale (scene pixel size in points; default 2, 3 from 420 wide) }
//   lang      { lang: 'tr' }   visible { on }: false stops the frames (scrolled away, another tab)
//   pick      { land, why, mood, track?, program? }: the place the app's brain chose for this song while the scene
//             slept (send the title first); the scene goes there instead of choosing again, so it matches the Lock Screen
//   roulette  { code, others: [codes] } | { code: null }: the die's flag roulette (flags from `flagBase` + 'de.svg' if
//             set in init, else flag-icons on jsDelivr)
//   ask       { what: 'hero' | 'size' }: answered with a `hero` or `size` message
//
// Out (scene → app):
//   ready     { }: the page is up, send init           size { width, height, W, H, scale }: the canvas, after a resize
//   place     { land, phase, hour, why, mood, station, title, show }: the scene arrived somewhere (artwork, widgets)
//   caption   { kind: 'song' | 'show' | 'place' | 'story' | 'unlock', text, why, item, label }: the bubble shows a line
//   notes     { count }: a note was collected            outfit { outfit }: an unlocked item went on
//   unlock    { item }: something new to wear             haptic { style: 'light' | 'success' }
//   revealing { on }: an unlock moment fills the scene   offAir { station: id | null }: the off-air card is up / gone
//   action    { action: 'wardrobe' | 'random' }: the notes counter, or the off-air card's die, was tapped
//   hero      { box: { x, y, w, h, W, H } | null }: where the little radio is, in scene pixels
//   error     { message }

import { t, getLang, setLang } from '../js/i18n.js';
import { labelOf, genreOf } from '../js/icons.js';
import { categoryOf } from '../js/shelves.js';
import { startScene, ITEMS } from '../js/pixel/journey.js';
import { chooseScene, remember, songText } from '../js/pixel/picker.js';
import { loadPlaces } from '../js/pixel/geo.js';
import { icon } from '../js/pixel/sprites.js';
import { makeCaptions, makeOffAir, makeRoulette, words, FLAG_SVG } from '../js/pixel/overlays.js';

const $ = id => document.getElementById(id);
const canvas = $('scene'), wrap = $('sceneWrap');

// ---- talking to the app
const native = window.webkit?.messageHandlers?.dalga;
function send(type, fields = {}) {
  const msg = { type, ...fields };
  if (native) native.postMessage(msg);
  else if (parent !== window) parent.postMessage({ dalga: msg }, '*');
}
addEventListener('error', e => send('error', { message: String(e.message || e.error || 'error') }));
addEventListener('unhandledrejection', e => send('error', { message: String(e.reason?.message || e.reason || 'rejection') }));

// ---- what the app has told us
const S = {
  station: null, track: null, program: null, state: 'idle', fav: false, sleep: null,
  volume: 0.8, muted: false, notes: 0, outfit: {}, seen: [], visible: true, flagBase: '',
  display: { theme: 'dark', motion: 'full', fps: 60, text: 'readable', size: 'm', contrast: false, speak: false, chip: true, scale: 0 },
  audio: { spectrum: null, sampleRate: 48000, at: -1e9 },
  pick: null,   // { key, choice }: the brain's place for one song
};
/** Full or Calm: a Still sent before is Calm now, anything else Full. */
const motionOf = () => (S.display.motion === 'calm' || S.display.motion === 'still' ? 'calm' : 'full');
const keyOf = (station, track, program) => `${station?.id || ''}|${songText({ track }) || program?.title || ''}`;

const player = {
  get volume() { return S.volume; },
  get muted() { return S.muted; },
  get sampleRate() { return S.audio.sampleRate; },
  /** The latest frequencies the app sent (none for a second: the scene makes up a gentle beat itself). */
  spectrum() { return S.state === 'playing' && performance.now() - S.audio.at < 1000 ? S.audio.spectrum : null; },
};
const store = {
  get: () => S.notes,
  set(n) { const more = n > S.notes; S.notes = n; send('notes', { count: n }); if (more) send('haptic', { style: 'light' }); },
  outfit: () => S.outfit,
  setOutfit(o) { S.outfit = o; send('outfit', { outfit: o }); },
};

// ---- the notes counter in the scene's corner (the app opens its wardrobe when it's tapped)
const fmt = n => new Intl.NumberFormat(getLang()).format(n);
let lastCount = null;
function renderNotes(count) {
  const next = ITEMS.find(i => count < i.at);
  $('notesCount').textContent = next ? `${fmt(count)} / ${fmt(next.at)}` : fmt(count);
  if (lastCount != null && count > lastCount) { const b = $('notesBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  lastCount = count;
}
$('notesIcon').innerHTML = icon('note', 14);
$('notesBtn').addEventListener('click', () => send('action', { action: 'wardrobe' }));

// ---- over the scene: the speech bubble, the off-air card, the roulette (the website's own, overlays.js)
let scene = null;
const captions = makeCaptions({
  el: $('sceneCap'), wrap, canvas, notes: $('notesBtn'), live: $('capLive'),
  hero: () => scene?.hero() || null, speak: () => S.display.speak,
  said: (c, label) => send('caption', { kind: c.kind, text: c.text, why: c.why || null, item: c.item || null, label }),
  sign: () => scene?.sign() || null,   // while the place sign drives by, the song goes up in the sky in one line
  short: true,   // a song keeps to two lines: the whole title is under the scene
});
const showOffAir = makeOffAir({ wrap, roll: () => send('action', { action: 'random' }) });
const roulette = makeRoulette({
  wrap, motion: motionOf, country: code => words.country(code), speak: () => S.display.speak, live: $('capLive'),
  flag: code => (S.flagBase ? `${S.flagBase}${code.toLowerCase()}.svg` : FLAG_SVG(code)),
});

function applyDisplay() {
  const d = S.display, h = document.documentElement;
  const set = (k, v) => { if (v) h.dataset[k] = v; else delete h.dataset[k]; };
  h.dataset.theme = d.theme === 'light' ? 'light' : 'dark';
  set('text', d.text === 'pixel' ? null : 'readable');
  set('size', d.size === 'l' || d.size === 'xl' ? d.size : null);
  set('contrast', d.contrast ? 'high' : null);
  h.dataset.motion = motionOf();
  wrap.classList.toggle('no-chip', d.chip === false);
  dispatchEvent(new Event('resize'));   // the canvas may take another scale; the bubble finds the radio again
}

// ---- messages in
const ASK = {
  hero: () => send('hero', { box: scene?.hero() || null }),
  size: () => sendSize(),
};
function receive(msg) {
  if (!msg || typeof msg !== 'object') return;
  switch (msg.type) {
    case 'init': {
      for (const k of ['station', 'track', 'program', 'state', 'fav', 'sleep', 'volume', 'muted', 'notes', 'outfit', 'seen', 'visible', 'flagBase']) if (k in msg) S[k] = msg[k];
      if (msg.display) Object.assign(S.display, msg.display);
      if ('scale' in msg) S.display.scale = msg.scale;
      applyDisplay();
      if (msg.station?.country) loadPlaces(msg.station.country);
      if (msg.lang && msg.lang !== getLang()) setLang(msg.lang).then(start); else start();
      if (msg.pick) receive({ ...msg.pick, type: 'pick' });
      break;
    }
    case 'station':
      if (msg.station?.id !== S.station?.id) { S.track = null; S.program = null; }
      S.station = msg.station || null;
      if (S.station?.country) loadPlaces(S.station.country);
      break;
    case 'title': S.track = msg.track || null; S.program = msg.program || null; break;
    case 'playback': S.state = msg.state || 'idle'; if (S.state !== 'error') showOffAir(null); break;
    case 'volume': if ('volume' in msg) S.volume = Math.max(0, Math.min(1, +msg.volume || 0)); if ('muted' in msg) S.muted = !!msg.muted; break;
    case 'audio':
      if (Array.isArray(msg.spectrum) || ArrayBuffer.isView(msg.spectrum)) S.audio.spectrum = Uint8Array.from(msg.spectrum);
      else if (typeof msg.level === 'number') S.audio.spectrum = levelSpectrum(msg.level);
      else break;
      if (msg.sampleRate) S.audio.sampleRate = msg.sampleRate;
      S.audio.at = performance.now();
      break;
    case 'fav': S.fav = !!msg.fav; break;
    case 'sleep': S.sleep = msg.until || null; break;
    case 'notes': S.notes = Math.max(0, msg.count | 0); renderNotes(S.notes); scene?.setNotes(S.notes); break;
    case 'outfit': S.outfit = msg.outfit || {}; scene?.refresh(); break;
    case 'seen': S.seen = Array.isArray(msg.seen) ? msg.seen.slice(-40) : []; break;
    case 'display': Object.assign(S.display, msg); delete S.display.type; applyDisplay(); break;
    case 'lang': if (msg.lang) setLang(msg.lang); break;
    case 'visible': S.visible = msg.on !== false; break;
    case 'pick': {
      const track = 'track' in msg ? msg.track : S.track, program = 'program' in msg ? msg.program : S.program;
      S.pick = msg.land ? { key: keyOf(S.station, track, program), choice: { land: msg.land, why: msg.why || null, mood: msg.mood || {} } } : null;
      break;
    }
    case 'roulette': roulette(msg.code || null, msg.others || []); break;
    case 'ask': ASK[msg.what]?.(); break;
    default: send('error', { message: `unknown message ${msg.type}` });
  }
}
window.dalgaScene = { receive };
addEventListener('message', e => { if (e.source === parent && e.data?.dalga) receive(e.data.dalga); });

/** With only a level from the app: a flat spectrum at that level (the scene still hears loud and quiet, and beats). */
function levelSpectrum(level) {
  const v = Math.round(Math.max(0, Math.min(1, level)) * 255);
  return new Uint8Array(128).fill(v);
}

function sendSize() {
  if (!canvas.width) return;
  const S = +canvas.dataset.s || 1;   // (the canvas holds S pixels for each of the scene's: the glide, journey.js)
  send('size', { width: canvas.offsetWidth, height: canvas.offsetHeight, W: canvas.width / S, H: canvas.height / S, scale: canvas.offsetWidth * S / canvas.width });
}

// ---- the scene itself
let started = false;
function start() {
  if (started) return;
  started = true;
  try { localStorage.setItem('dalga:px:seen', JSON.stringify(S.seen.slice(-40))); } catch {}   // (Journey reads it once)
  renderNotes(S.notes);
  scene = startScene({
    canvas, wrap, discCanvas: null, player, labelOf, store,
    getNow: () => {
      const st = S.station;
      return { station: st, state: S.state, track: S.track, program: S.program, category: st ? categoryOf(st) : null, genre: genreOf(st), fav: S.fav, sleep: S.sleep };
    },
    describe: name => t('sceneLabel', { scene: t('scene_' + name) }),
    hooks: {
      caption: (kind, text, why, extra, how) => {
        captions.caption(kind, text, why, extra, how);
        if (kind === 'unlock' && extra) { send('unlock', { item: extra }); send('haptic', { style: 'success' }); }
      },
      words, count: renderNotes,
      revealing: on => { wrap.classList.toggle('revealing', on); send('revealing', { on }); },
      quiet: on => captions.hold(on),
      motion: motionOf,
      fps: () => (S.display.fps === 30 ? 30 : 60),
      offAir: st => { showOffAir(st); send('offAir', { station: st?.id || null }); },
      resting: () => false,
      paused: () => !S.visible,
      scale: () => S.display.scale || 0,
      // the brain's place for this song, if the app sent one (once); else the website's own choice, from the app's `seen`
      choose: (info, chapter, prev) => {
        const pinned = S.pick;
        if (pinned && pinned.key === keyOf(info.station, info.track, info.program)) { S.pick = null; return pinned.choice; }
        return chooseScene(info, chapter, prev, S.seen);
      },
      place: (land, ctx, why) => {
        S.seen = remember(S.seen, land);
        send('place', { land, phase: ctx.phase, hour: ctx.hour, why: why || null, mood: ctx.mood || {}, station: S.station?.id || null, title: ctx.title || '', show: ctx.show || '' });
      },
    },
  });
  new ResizeObserver(() => requestAnimationFrame(sendSize)).observe(wrap);
}
setTimeout(start, 2000);   // no app (a plain browser): start anyway
document.addEventListener('dalga:lang', () => renderNotes(S.notes));
send('ready', {});
