import { t, getLang, setLang, applyI18n, has, LANGS, regionName } from './i18n.js';
import { countryOfZone } from './tzcountry.js';
import { Player } from './player.js';
import * as backend from './backend.js';
import { icon, discSVG, catDisc, genreOf, LABELS } from './icons.js';
import { fold, matches, countryIndex, readQuery } from './find.js';
import { CATS, categoryOf as shelfOf } from './shelves.js';
import { track, trackSettled } from './stats.js';

// ------------------------------------------------------------------ helpers

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nowSec = () => Date.now() / 1000;

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem('dalga:' + key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem('dalga:' + key, JSON.stringify(value)); } catch {} },
};

const fmtTime = sec => new Intl.DateTimeFormat(getLang(), { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(sec * 1000));
const dayKey = sec => { const d = new Date(sec * 1000); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const startOfDay = (offset = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + offset); return d.getTime() / 1000; };
function dayLabel(sec) {
  const k = dayKey(sec);
  if (k === dayKey(startOfDay(0))) return t('today');
  if (k === dayKey(startOfDay(1))) return t('tomorrow');
  if (k === dayKey(startOfDay(-1))) return t('yesterday');
  return new Intl.DateTimeFormat(getLang(), { weekday: 'long' }).format(new Date(sec * 1000));
}
function leftText(endSec) {
  const mins = Math.max(1, Math.round((endSec - nowSec()) / 60));
  return mins < 60 ? t('leftMin', { m: fmtNum(mins) }) : t('leftH', { h: fmtNum(Math.floor(mins / 60)), m: fmtNum(mins % 60) });
}
const genreLabel = g => (has('g_' + g) ? t('g_' + g) : g);

// ------------------------------------------------------------------ categories
// The shelves (CATS) and which one a station goes on: shelves.js.

// ------------------------------------------------------------------ countries

function countryName(code) {
  return regionName(code) || state.countries?.find(c => c.code === code)?.name || code;
}

// The first tab is the country of the page's language: Türkçe → Türkiye, Deutsch → Germany.
// Where a language has several countries, the one the listener is in wins (German in Vienna → Austria),
// then the region of a matching browser language ("en-GB", "es-US"), then the first one listed.
const LANG_HOMES = {
  en: 'US GB IE CA AU NZ ZA SG PH NG KE GH JM MT', tr: 'TR CY', de: 'DE AT CH LI LU',
  fr: 'FR BE CH CA LU MC SN CI CM MA DZ TN HT', es: 'ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR',
  pt: 'BR PT AO MZ CV', it: 'IT CH SM', nl: 'NL BE SR', pl: 'PL', sv: 'SE FI', el: 'GR CY', ru: 'RU BY KZ KG',
  uk: 'UA', az: 'AZ', ar: 'EG SA AE MA DZ TN IQ JO LB SY KW QA BH OM YE LY SD PS', fa: 'IR AF TJ', hi: 'IN',
  id: 'ID', vi: 'VN', ja: 'JP', ko: 'KR', zh: 'CN TW HK SG MO',
};
const BROWSER_TAGS = (navigator.languages?.length ? navigator.languages : [navigator.language || ''])
  .map(tag => /^([a-z]{2,3})(?:-[a-z]{4})?(?:-([a-z]{2}))?\b/i.exec(tag))
  .filter(Boolean)
  .map(m => ({ lang: m[1].toLowerCase(), region: m[2]?.toUpperCase() || null }));
let ZONE_COUNTRY = null;
try { ZONE_COUNTRY = countryOfZone(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch {}
/** Where the listener probably is, for "Near you" in the country list: the time zone, else a browser region. */
const NEAR = ZONE_COUNTRY || BROWSER_TAGS.find(t => t.region)?.region || null;

function homeFor(lang) {
  const homes = (LANG_HOMES[lang] || 'US').split(' ');
  if (homes.includes(ZONE_COUNTRY)) return ZONE_COUNTRY;
  const tagged = BROWSER_TAGS.find(t => t.lang === lang && t.region);
  return tagged ? tagged.region : homes[0];
}

// Flags are SVGs from the open flag-icons set (MIT): Windows can't draw flag emoji.
// If one fails to load, the two-letter code badge takes its place.
const FLAG_CDN = 'https://cdn.jsdelivr.net/npm/flag-icons@7.6.0/flags/4x3/';
const flagHtml = code =>
  `<img class="flag" src="${FLAG_CDN}${code.toLowerCase()}.svg" alt="" width="22" height="16" loading="lazy" decoding="async" data-cc="${code}">`;
document.addEventListener('error', e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains('flag')) return;
  const badge = document.createElement('span');
  badge.className = 'cc';
  badge.textContent = img.dataset.cc;
  img.replaceWith(badge);
}, true);
const isCountry = place => /^[A-Z]{2}$/.test(place || '');
const numFormats = new Map();   // one formatter per language: making one is slow, and a list asks for hundreds
const fmtNum = n => {
  const lang = getLang();
  if (!numFormats.has(lang)) numFormats.set(lang, new Intl.NumberFormat(lang));
  return numFormats.get(lang).format(n);
};
const countryCount = code => state.countries?.find(c => c.code === code)?.count || 0;

// ------------------------------------------------------------------ state

const state = {
  stations: [],
  byId: new Map(),
  tab: store.get('tab', 'home'),
  home: isCountry(store.get('home', null)) ? store.get('home', null) : homeFor(getLang()),   // the first tab's country
  cat: 'all',
  current: null,
  now: null,
  onair: {},
  schedule: null,
  guideView: null,
  guideDay: null,
  showAll: false,
  view: 'list',
  favs: new Set(store.get('favs', [])),
  extra: store.get('extraStations', {}),
  recent: store.get('recent', []),
  place: store.get('place', 'picks'),      // World tab: 'picks' (hand-picked), 'top' (worldwide) or a country code
  pinnedPlaces: store.get('pinnedPlaces', []),
  countries: null,                         // [{code, name, count}] from the directory
  atlas: new Map(),                        // place -> {stations, next, loading, error}
  search: { open: false, q: '', results: null, inPlace: null, loading: false, seq: 0 },   // inPlace: "rock germany"
  sleep: null,
};

const audio = $('#audio');
const player = new Player(audio);
const playerEl = $('#player');
const mini = $('#mini');
const phone = matchMedia('(max-width: 760px)');
const compact = matchMedia('(max-width: 960px)');
const pixelSkin = document.documentElement.dataset.skin === 'pixel';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
/** How the page scrolls to something: gliding, unless Motion is Calm (the pixel page's Display menu, data-motion; Full
 *  by default) or, without that menu, the system asks for less motion. */
const glide = () => { const m = document.documentElement.dataset.motion; return (m ? m === 'full' : !reducedMotion.matches) ? 'smooth' : 'auto'; };
const PAGE_TITLE = document.title;   // what the tab says while nothing plays (each search page has its own)

/** A page made for one station or country (tools/seo.py) says which: {station}, {country} or {world}. */
const ROUTE = (() => {
  try { return JSON.parse(document.getElementById('dalga-route')?.textContent || 'null') || {}; } catch { return {}; }
})();

/** A link to any station, on any page: ?station=<its Radio Browser id> (or a hand-picked station's id). Only some
 *  stations have a page of their own, so the iOS app's Share sends the others this way, on their country's page.
 *  The search pages' own links (tools/seo.py) say #station= instead: to a search engine that's the country's page
 *  itself, where every ?station= is one more address to fetch, with the same page on it. */
const LINKED = (new URLSearchParams(location.search).get('station') || new URLSearchParams(location.hash.slice(1)).get('station'))?.trim() || null;
const LINKED_UUID = /^(?:rb-)?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(LINKED || '')?.[1]?.toLowerCase();

/** The linked station's details from Radio Browser: `soon` as the page starts (null after 3 seconds without an
 *  answer), `late` whenever the answer comes (null for an unknown id, or none in 20 seconds). */
function linkedStation() {
  const by = (ms, promise) => Promise.race([promise, new Promise(resolve => setTimeout(resolve, ms, null))]);
  if (!LINKED_UUID) return { soon: Promise.resolve(null), late: Promise.resolve(null) };
  const late = by(20000, backend.lookup(['rb-' + LINKED_UUID]).then(found => found[0] || null, () => null));
  return { soon: by(3000, late), late };
}

/** Once another station plays, the link no longer says what's on: drop it, so reloading or copying the address
 *  doesn't bring the linked station back. */
function letGoOfLink(st) {
  if (!LINKED || st.id === LINKED || st.id === 'rb-' + LINKED_UUID) return;
  const url = new URL(location.href);
  if (url.searchParams.has('station')) url.searchParams.delete('station');
  else if (new URLSearchParams(url.hash.slice(1)).has('station')) url.hash = '';
  else return;
  history.replaceState(history.state, '', url.pathname + url.search + url.hash);
}

// ------------------------------------------------------------------ stations

function stationById(id) {
  const st = state.byId.get(id) || state.extra[id] || state.search.results?.find(s => s.id === id) ||
    state.search.inPlace?.find(s => s.id === id);
  if (st) return st;
  for (const atlas of state.atlas.values()) {
    const found = atlas.stations?.find(s => s.id === id);
    if (found) return found;
  }
  return null;
}

/** Directory stations have no tagline: describe them by genre and place instead. */
function describe(st) {
  const g = genreOf(st);
  const where = [st.city, st.country && countryName(st.country)].filter(Boolean);
  return [g ? genreLabel(g) : '', ...where].filter(Boolean).join(' · ');
}
// hand-picked stations carry an English and a Turkish line; other languages describe the station in their own words
const tagline = st => st['tagline_' + getLang()] || (getLang() === 'en' && st.tagline) || describe(st);

/** A station as the visitor statistics name it (js/stats.js). */
const statsOf = st => ({
  station_name: st.name,
  station_country: st.country || 'none',
  station_source: state.byId.has(st.id) ? 'hand_picked' : 'directory',
});

/** Favorites, recent stations and the directory stations they need are shared by every open Dalga tab.
 *  Read them again before changing them, so a tab opened earlier never writes back its old copy
 *  (that used to drop favorites added in another tab, or the details a directory favorite needs). */
function syncSaved() {
  state.favs = new Set(store.get('favs', []));
  state.recent = store.get('recent', []);
  state.extra = store.get('extraStations', {});
}

/** Keep a directory station's details while it is a favorite or recent. Call syncSaved() first. */
function keepExtra(st) {
  if (state.byId.has(st.id)) return;
  state.extra[st.id] = st;
  const used = new Set([...state.favs, ...state.recent]);
  for (const id of Object.keys(state.extra)) if (!used.has(id) && id !== st.id) delete state.extra[id];
  store.set('extraStations', state.extra);
}

/** The place a tab shows: the listener's country, the World tab's choice, or none (favorites). */
const activePlace = () => (state.tab === 'home' ? state.home : state.tab === 'world' ? state.place : null);

function listFor(tab) {
  if (tab === 'home') return placeList(state.home);
  if (tab === 'world') return placeList(state.place);
  if (tab === 'favs') return [...state.favs].map(stationById).filter(Boolean);
  return [];
}

const normName = s => String(s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '');

/** A country's hand-picked stations first, then the directory's, without listing a station twice. */
function placeList(place) {
  if (place === 'picks') {   // every hand-picked station from outside the listener's country, the Turkish set last
    const picks = state.stations.filter(s => s.country !== state.home);
    return [...picks.filter(s => s.region !== 'tr'), ...picks.filter(s => s.region === 'tr')];
  }
  const own = isCountry(place) ? state.stations.filter(s => s.country === place) : [];
  const found = state.atlas.get(place)?.stations || [];
  const dupe = twinOf(own);
  // a page's own stations (route.shelf) only give way to the very same name: "ERT-kosmos-jazz", named in the Greek
  // jazz page's search result, is not hand-picked "ERT Kosmos" again
  const same = twinOf(own, { exact: true });
  return [...own, ...found.filter(st => !(PAGE_SHELF.has(st.id) ? same(st) : dupe(st)))];
}

/** Tells whether a directory station is one of `own` again: the same stream, or the same name in the same country.
 *  A country's list takes names that start alike as the same ("Kral FM 90s" with Kral FM); `exact` (for search,
 *  where people look for those sister stations) takes only the same name, give or take "FM" or "Radio". */
const plainName = s => normName(String(s.name || '').replace(/\b(fm|am|radio|radyo)\b/gi, ''));
function twinOf(own, { exact = false } = {}) {
  const name = exact ? plainName : s => normName(s.name);
  const names = own.map(s => [name(s), s.country]).filter(([n]) => n.length >= 4);
  const streams = new Set(own.map(s => s.stream));
  return st => {
    const n = name(st);
    return streams.has(st.stream) || (n.length >= 4 && names.some(([m, c]) => (!c || !st.country || c === st.country) &&
      (exact ? n === m : n.startsWith(m) || m.startsWith(n))));
  };
}

function onAirFor(st) {
  if (state.current?.id === st.id && state.now?.program) return { program: state.now.program, next: state.now.next };
  return state.onair[st.id] || null;
}
function currentProgram(info) {
  if (!info) return null;
  const n = nowSec();
  if (info.program && info.program.end > n) return info.program;
  if (info.next && info.next.start <= n && info.next.end > n) return info.next;
  return null;
}
function nextProgram(info, prog) {
  if (!info?.next || info.next === prog) return null;
  return info.next.start >= prog.end - 60 ? info.next : null;
}
const currentTrack = st => (st && state.current?.id === st.id && state.now?.id === st.id ? state.now.track : null);
const trackText = tr => (tr.artist ? `${tr.artist} — ${tr.title}` : tr.title);

// ------------------------------------------------------------------ records & shelves

function badgeHtml(st) {
  if (state.current?.id === st.id) {
    if (player.state === 'playing') return icon('pause', 13);
    if (player.state === 'loading') return '<span class="spinner"></span>';
  }
  return icon('play', 13);
}

const favMark = () => `<span class="rec-fav" title="${esc(t('favOn'))}">${icon('starFill', 12)}</span>`;

function recHtml(st) {
  return `<button type="button" class="rec" data-id="${esc(st.id)}" aria-current="${state.current?.id === st.id}" aria-label="${esc(t('playStation', { name: st.name }))}" title="${esc(st.name)}">
    <span class="rec-disc">${discSVG(st)}<span class="rec-badge">${badgeHtml(st)}</span>${state.favs.has(st.id) ? favMark() : ''}</span>
    <span class="rec-name" dir="auto">${esc(st.name)}</span>
  </button>`;
}

function shelfDot(labelKey) {
  const s = LABELS[labelKey] || LABELS.pop;
  return `<span class="shelf-dot" aria-hidden="true"><i style="--lb:${s.bg}${s.ring ? `;--lr:${s.ring}` : ''}"></i></span>`;
}

function shelfCols() {
  const w = $('#list').clientWidth || 700;
  return Math.max(2, Math.floor((w + 14) / (124 + 14)));
}

/** One labelled shelf of records. Truncated shelves get a "see all" that opens the category, or with `place`
 *  (a country's shelf in search results) the country. */
function shelfHtml({ title, dot, catId, place, count }, items, { truncate = false } = {}) {
  const cols = shelfCols();
  const limit = truncate ? (phone.matches ? (place ? 24 : Infinity) : cols) : Infinity;
  const showAll = place || (truncate && catId && items.length > (phone.matches ? 3 : cols));
  return `<section class="shelf">
    <div class="shelf-head">
      ${place ? `<span class="shelf-flag" aria-hidden="true">${flagHtml(place)}</span>` : shelfDot(dot)}
      <h2 class="shelf-title" dir="auto">${esc(title)}</h2>
      <span class="shelf-count">${esc(t('stationsN', { n: fmtNum(count || items.length) }))}</span>
      ${showAll ? `<button type="button" class="see-all" ${place ? `data-open-place="${place}"` : `data-cat="${catId}"`}>${esc(t('seeAll'))}${icon('arrow', 15)}</button>` : ''}
    </div>
    <div class="shelf-grid${truncate ? '' : ' wrap'}">${items.slice(0, limit).map(recHtml).join('')}</div>
    <div class="plank" aria-hidden="true"></div>
  </section>`;
}

function renderTabs() {
  for (const btn of $$('#tabs .tab')) btn.setAttribute('aria-selected', String(btn.dataset.tab === state.tab));
  const home = countryName(state.home);
  $('#homeName').textContent = home;
  $('#tabs [data-tab="home"]').title = home;
  const count = $('#favCount');
  count.textContent = state.favs.size ? fmtNum(state.favs.size) : '';
  count.hidden = !state.favs.size;
}

function renderCats() {
  const bar = $('#cats');
  const base = listFor(state.tab);
  const counts = {};
  for (const s of base) counts[categoryOf(s)] = (counts[categoryOf(s)] || 0) + 1;
  // (not while the list is still loading: a country's few hand-picked stations come first, and a genre page's shelf
  // was lost to "All" before the rest arrived, as on /radio/greece/genre/jazz/)
  const place = activePlace(), atlas = place && place !== 'picks' ? state.atlas.get(place) : null;
  const loading = Boolean(place && place !== 'picks' && (!atlas || atlas.loading));
  if (state.cat !== 'all' && !counts[state.cat] && base.length && !loading) state.cat = 'all';
  const cats = CATS.filter(c => counts[c.id]);
  bar.hidden = cats.length < 2 || (state.search.open && !!state.search.q.trim());
  if (bar.hidden) return;
  bar.innerHTML =
    `<button type="button" class="cat" data-cat="all" aria-pressed="${state.cat === 'all'}" title="${base.length}"><span class="cat-all">${icon('grid', 16)}</span>${esc(t('all'))}</button>` +
    cats.map(c => `<button type="button" class="cat" data-cat="${c.id}" aria-pressed="${state.cat === c.id}" title="${esc(t('stationsN', { n: fmtNum(counts[c.id]) }))}">${catDisc(c.disc)}${esc(t(c.label))}</button>`).join('');
}

// Breaks in the shelves: in a country's (or the world's) full set of shelves, a break after the 3rd shelf, and on long
// lists another after the 8th. On dalgaradio.com js/ads.js puts an ad shelf in each; elsewhere they stay empty.
// The list is drawn in parts around the breaks and the breaks are never redrawn, so an ad that has arrived stays put
// while the shelves change around it (moving an ad would load it again).
const BREAKS = [{ after: 3, min: 4 }, { after: 8, min: 10 }];   // min: how many shelves the list needs for the break

/** Puts the list on screen: `shelves` (one html string per shelf), with breaks between them when `feed`, then `after`. */
function showList(shelves, after = '', feed = false) {
  const list = $('#list');
  if (!list.querySelector(':scope > .list-part')) {
    list.innerHTML = '<div class="list-part"></div>' +
      BREAKS.map(() => '<div class="shelf-break" hidden></div><div class="list-part"></div>').join('');
  }
  const parts = list.querySelectorAll(':scope > .list-part');
  const breaks = list.querySelectorAll(':scope > .shelf-break');
  let from = 0;
  BREAKS.forEach((b, i) => {
    const on = feed && shelves.length >= b.min;
    breaks[i].hidden = !on;
    parts[i].innerHTML = on ? shelves.slice(from, b.after).join('') : '';
    if (on) from = b.after;
  });
  parts[BREAKS.length].innerHTML = shelves.slice(from).join('') + after;
}

let lastCols = 0;
function renderList() {
  lastCols = shelfCols();
  if (state.search.open && state.search.q.trim()) { renderSearch(); return; }
  const base = listFor(state.tab);
  const place = activePlace();
  const atlas = place && place !== 'picks' ? state.atlas.get(place) || { loading: true } : null;
  const shelves = base.length ? shelvesHtml(base) : [];
  let after = atlas ? atlasFootHtml(atlas, base.length, place) : '';
  if (!shelves.length && !after) after = `<p class="empty">${esc(state.tab === 'favs' ? t('favsEmpty') : t('noMatch'))}</p>`;
  showList(shelves, after, state.cat === 'all' && state.tab !== 'favs');
}

/** The shelves to show, one html string each. */
function shelvesHtml(base) {
  if (state.cat === 'all') {
    // a country's page: its most listened first, the stations its search result names (seo.py, country_desc)
    const lead = !ROUTE.cat && !ROUTE.q && ROUTE.country && activePlace() === ROUTE.country && base.length > 6
      ? [shelfHtml({ title: t('shelfTop'), dot: 'world' }, base.slice(0, 12), { truncate: true })] : [];
    return [...lead, ...CATS
      .map(c => ({ c, items: base.filter(s => categoryOf(s) === c.id) }))
      .filter(g => g.items.length)
      .map(g => shelfHtml({ title: t(g.c.title), dot: g.c.disc, catId: g.c.id }, g.items, { truncate: true }))];
  }
  const c = CATS.find(x => x.id === state.cat);
  const items = base.filter(s => categoryOf(s) === c.id);
  // a genre page's shelf: the stations its search result names first, in that order (then the rest as they were)
  if (c.id === ROUTE.cat && PAGE_SHELF.size) {
    const at = [...PAGE_SHELF];
    const rank = st => (at.includes(st.id) ? at.indexOf(st.id) : at.length);
    items.sort((a, b) => rank(a) - rank(b));
  }
  return [shelfHtml({ title: t(c.title), dot: c.disc }, items)];
}

/** Under a country's shelves: loading, an error with retry, or how many there are and "load more". */
function atlasFootHtml(atlas, shown, place) {
  if (atlas.loading) return `<p class="loading-row">${esc(t('loadingStations'))}…</p>`;
  if (atlas.error && !atlas.stations) {
    return `<p class="empty">${esc(t('placeError'))} <button type="button" class="linkbtn" data-retry>${esc(t('retry'))}</button></p>`;
  }
  if (!atlas.stations) return '';
  if (!shown) return `<p class="empty">${esc(t('placeEmpty'))}</p>`;
  const total = isCountry(place) ? countryCount(place) : (state.countries || []).reduce((n, c) => n + c.count, 0);
  const where = isCountry(place) ? countryName(place) : t('placeWorld');
  // on GitHub Pages only https streams are listed, so the directory's totals don't apply
  const note = backend.isStatic() ? t('showingSome', { n: fmtNum(shown), where })
    : total > shown ? t('showingOf', { n: fmtNum(shown), total: fmtNum(total), where })
    : t('showingAll', { n: fmtNum(shown), where });
  return `<div class="atlas-foot">
    <p>${esc(note)}</p>
    ${atlas.next != null ? `<button type="button" class="pillbtn" data-more-stations${atlas.busy ? ' disabled' : ''}>${esc(atlas.busy ? t('loadingStations') + '…' : t('moreStations'))}</button>` : ''}
    ${atlas.error ? `<p class="atlas-err">${esc(t('placeError'))}</p>` : ''}
  </div>`;
}

// ------------------------------------------------------------------ the country bar

/** World tab chips: hand-picked, worldwide, countries picked from the full list, then the biggest ones
 *  (the listener's own country has the first tab, so it only shows up here when picked). */
function placeChips() {
  const codes = [];
  const add = c => { if (isCountry(c) && !codes.includes(c)) codes.push(c); };
  state.pinnedPlaces.forEach(add);
  if (isCountry(state.place)) add(state.place);
  for (const c of state.countries || []) { if (codes.length >= 6) break; if (c.code !== state.home) add(c.code); }
  return codes;
}

function renderPlaces() {
  const bar = $('#places');
  bar.hidden = state.tab === 'favs' || (state.search.open && !!state.search.q.trim());
  if (bar.hidden) return;
  if (state.tab === 'home') {   // the first tab: how many stations its country has (the tab names it), and a way to pick another
    const n = countryCount(state.home);
    bar.innerHTML =
      (n ? `<span class="place place-here">${flagHtml(state.home)}${esc(t('stationsN', { n: fmtNum(n) }))}</span>` : '') +
      `<button type="button" class="place place-all" data-home-dialog aria-haspopup="dialog">${esc(t('homeChange'))}${icon('chevron', 14)}</button>`;
    return;
  }
  const chip = (place, inner, title = '') =>
    `<button type="button" class="place" data-place="${place}" aria-pressed="${state.place === place}"${title ? ` title="${esc(title)}"` : ''}>${inner}</button>`;
  bar.innerHTML =
    chip('picks', `${icon('record', 17)}${esc(t('placePicks'))}`, t('placePicksHint')) +
    chip('top', `${icon('globe', 17)}${esc(t('placeTop'))}`) +
    placeChips().map(c => chip(c, `${flagHtml(c)}${esc(countryName(c))}`,
      countryCount(c) ? t('stationsN', { n: fmtNum(countryCount(c)) }) : '')).join('') +
    `<button type="button" class="place place-all" data-place-dialog aria-haspopup="dialog">${esc(t('allCountries'))}${state.countries ? `<span class="pill-n">${state.countries.length}</span>` : ''}${icon('chevron', 14)}</button>`;
  // on phones the bar scrolls sideways: keep the chosen place in view
  const on = bar.querySelector('[aria-pressed="true"]');
  if (on && bar.scrollWidth > bar.clientWidth) {
    const r = on.getBoundingClientRect();
    const b = bar.getBoundingClientRect();
    if (r.left < b.left || r.right > b.right) bar.scrollLeft += r.left - b.left - 16;
  }
}

function choosePlace(place, { pin = false } = {}) {
  if (pin && isCountry(place) && !placeChips().includes(place)) {
    state.pinnedPlaces = [place, ...state.pinnedPlaces.filter(c => c !== place)].slice(0, 3);
    store.set('pinnedPlaces', state.pinnedPlaces);
  }
  state.place = place;
  state.cat = 'all';
  store.set('place', place);
  track('country_open', { place, tab_name: 'world' });
  renderPlaces();
  renderCats();
  renderList();
  loadPlace(place);
}

/** A genre page's own stations (route.shelf): directory stations come whole, hand-picked ones by id. */
const routeShelf = () => (Array.isArray(ROUTE.shelf) ? ROUTE.shelf : [])
  .map(s => state.byId.get(s?.id) || (s?.stream && String(s.id).startsWith('rb-') ? s : null)).filter(Boolean);
/** The shelf a station goes on (shelves.js), but a genre page's own stations go on that genre's shelf: the page names
 *  them, so that's where the visitor looks ("Instrumental Jazz" would go to Chill by its tags, on the jazz page). */
const PAGE_SHELF = new Set(ROUTE.cat && Array.isArray(ROUTE.shelf) ? ROUTE.shelf.map(s => s?.id) : []);
const categoryOf = st => (PAGE_SHELF.has(st.id) ? ROUTE.cat : shelfOf(st));

/** Fetch a country's (or the world's) most listened stations; `more` fetches the next page. */
async function loadPlace(place, more = false) {
  if (place === 'picks') return;
  let atlas = state.atlas.get(place);
  if (atlas?.loading || (atlas?.stations && !more) || (more && atlas?.next == null)) return;
  atlas ??= { stations: null, next: 0 };
  atlas.loading = !atlas.stations;   // a first load replaces the list; "more" keeps it on screen
  atlas.busy = true;
  atlas.error = false;
  state.atlas.set(place, atlas);
  const refresh = () => { if (activePlace() === place || state.search.open) { renderCats(); renderList(); } };
  refresh();
  try {
    const params = { offset: String(atlas.next || 0), limit: '200' };
    if (isCountry(place)) params.country = place;
    const data = await backend.browse(params);
    // a genre's page: its own stations (route.shelf, the ones its search result names) first on the world's list, so
    // its shelf opens on them. The world's most listened alone has few of most genres (jazz: three classical stations
    // and a pop one, what searchers see, 2026-12-17)
    const first = !atlas.stations && ((place === 'top' && ROUTE.world) || (place === ROUTE.country && ROUTE.cat)) ? routeShelf() : [];
    const seen = new Set([...(atlas.stations || []), ...first].map(s => s.id));
    atlas.stations = [...(atlas.stations || []), ...first, ...data.stations.filter(s => !seen.has(s.id))];
    atlas.next = data.next;
    // favorites saved before a station had a logo here pick it up
    syncSaved();
    let logos = false;
    for (const s of data.stations) {
      const kept = state.extra[s.id];
      if (kept && s.logo && kept.logo !== s.logo) { kept.logo = s.logo; logos = true; }
    }
    if (logos) store.set('extraStations', state.extra);
  } catch (err) {
    console.warn(err);
    atlas.error = true;
  }
  atlas.loading = atlas.busy = false;
  refresh();
}

async function loadCountries() {
  if (state.countries) return;
  try {
    state.countries = (await backend.countries()).countries;
    renderPlaces();
    if (state.tab !== 'favs') renderList();   // counts in the footers
    if ($('#placeDialog').open) renderPlaceList();
    if (state.search.open) runWorldSearch();   // a search typed before the country names arrived
  } catch (err) { console.warn(err); }
}

/** The listener picked another country for the first tab (kept until they pick another language). */
function setHome(code) {
  if (!isCountry(code) || code === state.home) return;
  state.home = code;
  store.set('home', code);
  state.cat = 'all';
  track('country_open', { place: code, tab_name: 'home' });
  renderBrowse();
  loadPlace(code);
  toast(t('homeSet', { country: countryName(code) }));
}

// ---- the full country list: for the World tab, or ('home') for the first tab's country
let placeMode = 'world';
function renderPlaceList() {
  const q = normName($('#placeInput').value);
  const lang = getLang();
  const collator = new Intl.Collator(lang);
  const rows = (state.countries || [])
    .map(c => ({ ...c, local: countryName(c.code) }))
    .filter(c => !q || normName(c.local).includes(q) || normName(c.name).includes(q) || c.code.toLowerCase() === q)
    .sort((a, b) => collator.compare(a.local, b.local));
  const chosen = placeMode === 'home' ? state.home : state.place;
  const row = c => `<button type="button" class="place-row" data-place="${c.code}" aria-current="${chosen === c.code}">
      ${flagHtml(c.code)}<span class="place-row-name">${esc(c.local)}</span><span class="place-row-n">${esc(fmtNum(c.count))}</span>
    </button>`;
  const home = !q && NEAR ? rows.find(c => c.code === NEAR) : null;
  let html = '';
  if (!state.countries) html = `<p class="loading-row">${esc(t('loadingStations'))}…</p>`;
  else if (!rows.length) html = `<p class="empty">${esc(t('searchNone'))}</p>`;
  else {
    if (home) html += `<p class="place-group">${esc(t('nearYou'))}</p>${row(home)}<p class="place-group">${esc(t('allCountries'))}</p>`;
    html += rows.map(row).join('');
  }
  $('#placeList').innerHTML = html;
}

function openPlaceDialog(mode = 'world') {
  const dlg = $('#placeDialog');
  placeMode = mode;
  const title = $('#placeDialogTitle');
  title.dataset.i18n = mode === 'home' ? 'homeTitle' : 'countryTitle';
  title.textContent = t(title.dataset.i18n);
  $('#placeInput').value = '';
  renderPlaceList();
  dlg.showModal();
  loadCountries();
  if (!phone.matches) $('#placeInput').focus();
  $('#placeList [aria-current="true"]')?.scrollIntoView({ block: 'center' });
}

// ---- search: stations, genres, cities and countries

let searchIndex = null, searchIndexKey = '';
/** Country names in every language the page speaks (and the browser's), built on the first search. */
function searchCountries() {
  if (!state.countries) return null;
  const key = getLang() + ':' + state.countries.length;
  if (key !== searchIndexKey) {
    searchIndexKey = key;
    const langs = [...new Set([getLang(), 'en', ...LANGS.map(([code]) => code), ...BROWSER_TAGS.map(b => b.lang)])];
    searchIndex = countryIndex(state.countries.map(c => c.code), langs, Object.fromEntries(state.countries.map(c => [c.code, c.name])), (lang, code) => regionName(code, lang));
  }
  return searchIndex;
}

/** What a station is known by, for matching it against a search. */
const stationText = st => [st.name, st.city, st.tagline, st.tagline_tr, t(CATS.find(c => c.id === categoryOf(st))?.label || ''),
  ...(st.genres || []).map(genreLabel), ...(st.tags || [])].join(' ');

const placeChip = code => `<button type="button" class="place" data-open-place="${code}">${flagHtml(code)}${esc(countryName(code))}${
  countryCount(code) ? `<span class="pill-n">${esc(fmtNum(countryCount(code)))}</span>` : ''}</button>`;

function renderSearch() {
  const s = state.search;
  const q = s.q.trim();
  const { country, rest, restText, suggest } = readQuery(q, searchCountries());
  const city = cityScope(q);
  const onlyCountry = country && !rest && !city;
  const shown = [];
  const fresh = items => {
    const twin = twinOf(shown, { exact: true });
    const ids = new Set(shown.map(st => st.id));
    const out = items.filter(st => !ids.has(st.id) && !twin(st) && ids.add(st.id));
    shown.push(...out);
    return out;
  };
  let html = '';
  // countries half-typed in the search ("germ", "jap"): a way straight to their stations
  if (suggest.length && !country && !city) {
    const codes = [...suggest].sort((a, b) => countryCount(b) - countryCount(a)).slice(0, 6);
    html += `<section class="shelf"><div class="shelf-head">${shelfDot('world')}<h2 class="shelf-title">${esc(t('searchCountries'))}</h2></div>
      <div class="places search-places">${codes.map(placeChip).join('')}</div></section>`;
  }
  if (onlyCountry) {   // "Japan", "radios in Japan": that country's stations
    const atlas = state.atlas.get(country);
    const items = fresh(placeList(country));
    if (items.length) html += shelfHtml({ title: countryName(country), place: country, count: countryCount(country) }, items, { truncate: true });
    else if (!atlas || atlas.loading) html += `<p class="loading-row">${esc(t('loadingStations'))}…</p>`;
  } else if (country && !city) {   // "rock germany": rock in Germany
    const own = state.stations.filter(st => st.country === country && matches(stationText(st), rest));
    const items = fresh([...own, ...(s.place === country && s.rest === rest ? s.inPlace || [] : [])]);
    if (items.length) html += shelfHtml({ title: `${countryName(country)} · ${restText}`, place: country }, items);
  } else if (city) {   // a city's page: the city's stations, in its country (cityScope); the page's own first
    const own = state.stations.filter(st => st.country === city && matches(stationText(st), q));
    const items = fresh([...routeShelf(), ...own, ...(s.place === city && s.rest === q ? s.inPlace || [] : [])]);
    if (items.length) html += shelfHtml({ title: `${q} · ${countryName(city)}`, place: city }, items);
  }
  if (!onlyCountry && !city) {   // hand-picked and saved stations
    const pool = [...state.stations, ...Object.values(state.extra).filter(st => !state.byId.has(st.id))];
    const local = fresh(pool.filter(st => matches(stationText(st), q)));
    // all hand-picked (a first visit, a city's page): "Dalga picks", not "In your lists" (they have none yet)
    const mine = local.some(st => !state.byId.has(st.id) || state.favs.has(st.id));
    if (local.length) html += shelfHtml({ title: t(mine ? 'searchLocal' : 'placePicks'), dot: 'eclectic' }, local);
  }
  const world = fresh(s.results || []);
  if (s.loading) html += `<p class="loading-row">${esc(t('searching'))}…</p>`;
  else if (world.length) html += shelfHtml({ title: t('searchWorld'), dot: 'world' }, world);
  if (!html) html = `<p class="empty">${esc(s.results ? t('searchNone') : t('searchHint'))}</p>`;
  showList([], html);   // no breaks in search results
}

/** Leave the search for a country's full list: the first tab when it's the listener's own country. */
function openCountry(code) {
  openSearch(false);
  state.cat = 'all';
  if (code === state.home) {
    state.tab = 'home';
    store.set('tab', 'home');
    track('country_open', { place: code, tab_name: 'home' });
    renderBrowse();
    loadPlace(code);
  } else {
    state.tab = 'world';
    store.set('tab', 'world');
    renderTabs();
    choosePlace(code, { pin: true });
  }
  $('#tabs').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/** Update the playing ring and badges without rebuilding the shelves. */
function refreshCards() {
  for (const el of $$('#list .rec')) {
    const st = stationById(el.dataset.id);
    if (!st) continue;
    el.setAttribute('aria-current', String(state.current?.id === st.id));
    el.querySelector('.rec-badge').innerHTML = badgeHtml(st);
    const mark = el.querySelector('.rec-fav');
    if (state.favs.has(st.id) && !mark) el.querySelector('.rec-disc').insertAdjacentHTML('beforeend', favMark());
    else if (!state.favs.has(st.id) && mark) mark.remove();
  }
}

function renderBrowse() { renderTabs(); renderPlaces(); renderCats(); renderList(); }

// ------------------------------------------------------------------ player card

let discKey = '';
function renderPlayer() {
  const st = state.current;
  const ps = player.state;
  playerEl.dataset.state = ps;
  mini.dataset.state = ps;

  if (discKey !== (st?.id || '-')) { discKey = st?.id || '-'; $('#playerDisc').innerHTML = discSVG(st); }

  $('#tagText').textContent = !st ? t('tagWelcome') : ({ playing: t('tagOnAir'), loading: t('tagConnecting'), error: t('tagOffline') }[ps] || t('tagStandby'));
  $('#stationName').textContent = st ? st.name : t('pickRecord');

  const fav = $('#favBtn');
  fav.hidden = !st;
  if (st) {
    const on = state.favs.has(st.id);
    fav.setAttribute('aria-pressed', String(on));
    fav.setAttribute('aria-label', t(on ? 'favRemove' : 'favAdd', { name: st.name }));
    fav.title = t(on ? 'favRemove' : 'favAdd', { name: st.name });
    $('#favIcon').innerHTML = icon(on ? 'starFill' : 'star', 18);
    $('#favText').textContent = t(on ? 'favOn' : 'favOff');
  }
  const share = $('#shareBtn');
  share.hidden = !st;
  if (st) {
    share.setAttribute('aria-label', t('shareStation', { name: st.name }));
    share.title = t('shareStation', { name: st.name });
  }

  const track = currentTrack(st);
  const info = st ? onAirFor(st) : null;
  const prog = currentProgram(info);
  const line = $('#line');
  line.textContent = !st ? t('pickHint') : track ? trackText(track) : prog ? prog.title : tagline(st);
  line.title = line.textContent;

  const bar = $('#bar');
  bar.hidden = !prog;
  if (prog) $('#barFill').style.width = Math.max(0, Math.min(100, (nowSec() - prog.start) / (prog.end - prog.start) * 100)) + '%';

  let small = '';
  if (prog && track) small = `${prog.title} · ${leftText(prog.end)}`;
  else if (prog) {
    const next = nextProgram(info, prog);
    small = leftText(prog.end) + (next ? ' · ' + t('nextColon', { title: next.title }) : '');
  } else if (st && state.now?.id === st.id && state.now.recent?.[0]) {
    small = `${t('before')}: ${trackText(state.now.recent[0])}`;
  }
  $('#small').textContent = small;

  $('#prevBtn').disabled = $('#nextBtn').disabled = !st;

  renderSleepLabel();
  renderMini();
  updateTitle();
}

function updateTitle() {
  const st = state.current;
  const track = currentTrack(st);
  document.title = st && player.state === 'playing' ? `${track ? trackText(track) + ' · ' : ''}${st.name} — Dalga` : PAGE_TITLE;
}

// the antenna in the status line follows the real signal level
let lvlRaf = 0;
let lvlSmooth = -60;
function levelTick() {
  const tag = $('#tag');
  const db = player.level();
  if (db == null) { tag.dataset.lvl = '0'; lvlRaf = 0; return; }
  lvlSmooth = lvlSmooth * 0.75 + db * 0.25;
  tag.dataset.lvl = lvlSmooth > -17 ? '2' : lvlSmooth > -30 ? '1' : '0';
  lvlRaf = requestAnimationFrame(levelTick);
}
function startLevel() {
  if (!player.canMeasure) { $('#tag').dataset.lvl = player.state === 'playing' ? '2' : '0'; return; }
  if (!lvlRaf) lvlRaf = requestAnimationFrame(levelTick);
}

// ------------------------------------------------------------------ guide: now and next

function renderGuide() {
  const st = state.current;
  const body = $('#guideBody');
  const seg = $('#guideSeg');
  if (!st) {
    seg.hidden = true;
    $('#dayPick').hidden = true;
    body.innerHTML = `<p class="guide-empty">${esc(t('noStation'))}</p>`;
    $('#guideFoot').innerHTML = '';
    return;
  }
  const hasSchedule = !!st.schedule;
  const hasTracks = backend.hasSongTitles(st);
  const view = hasSchedule ? (state.guideView || 'schedule') : 'recent';
  seg.hidden = !(hasSchedule && hasTracks);
  for (const b of $$('.seg-btn', seg)) b.setAttribute('aria-selected', String(b.dataset.gview === view));

  if (view === 'schedule') renderSchedule(st);
  else { $('#dayPick').hidden = true; renderRecent(st, hasSchedule, hasTracks); }

  const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').replace(/_/g, ' ');
  $('#guideFoot').innerHTML = esc(t('tzNote', { tz })) +
    (st.homepage && backend.siteOk(st.homepage) ? ` · <a href="${esc(st.homepage)}" target="_blank" rel="noopener">${esc(t('website'))}</a>` : '');
}

const rowHtml = (time, title, past = false) =>
  `<li class="row${past ? ' past' : ''}"><span class="row-time">${esc(time)}</span><span class="row-title">${esc(title)}</span></li>`;

function nowBoxHtml(title, { sub = '', pct = null, left = '' } = {}) {
  return `<div class="now-box" data-now>
    <span class="now-tag">${esc(t('nowTag'))}</span>
    <span class="now-title">${esc(title)}</span>
    ${sub ? `<span class="now-sub">${esc(sub)}</span>` : ''}
    ${pct != null ? `<div class="now-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>` : ''}
    ${left ? `<span class="now-left">${esc(left)}</span>` : ''}
  </div>`;
}

function renderSchedule(st) {
  const body = $('#guideBody');
  const pick = $('#dayPick');
  const sched = state.schedule?.id === st.id ? state.schedule : null;
  if (!sched) { pick.hidden = true; body.innerHTML = '<p class="loading-row">…</p>'; return; }
  if (sched.error || !sched.items.length) { pick.hidden = true; body.innerHTML = `<p class="guide-empty">${esc(t('guideUnavailable'))}</p>`; return; }

  const n = nowSec();
  const today0 = startOfDay(0);
  const items = sched.items.filter(p => p.end > today0);
  const keyOf = p => dayKey(Math.max(p.start, today0));
  const keys = [...new Set(items.map(keyOf))];
  if (!state.guideDay || !keys.includes(state.guideDay)) state.guideDay = keys.includes(dayKey(n)) ? dayKey(n) : keys[0];
  pick.hidden = keys.length < 2;
  $('#daySelect').innerHTML = keys.map(k => {
    const sample = items.find(p => keyOf(p) === k);
    return `<option value="${k}"${k === state.guideDay ? ' selected' : ''}>${esc(dayLabel(Math.max(sample.start, today0)))}</option>`;
  }).join('');

  const dayItems = items.filter(p => keyOf(p) === state.guideDay);
  if (state.guideDay !== dayKey(n)) {
    body.innerHTML = `<ol class="rows">${dayItems.map(p => rowHtml(fmtTime(p.start), p.title)).join('')}</ol>`;
    return;
  }
  const live = dayItems.find(p => p.start <= n && n < p.end);
  const past = dayItems.filter(p => p.end <= n);
  const upcoming = dayItems.filter(p => p.start > n && p !== live);
  const shown = state.showAll ? upcoming : upcoming.slice(0, 6);
  let html = '';
  if (state.showAll && past.length) html += `<ol class="rows">${past.map(p => rowHtml(fmtTime(p.start), p.title, true)).join('')}</ol>`;
  if (live) {
    html += nowBoxHtml(live.title, {
      sub: [live.host, live.subtitle].filter(Boolean).join(' · '),
      pct: Math.round((n - live.start) / (live.end - live.start) * 100),
      left: `${fmtTime(live.start)}–${fmtTime(live.end)} · ${leftText(live.end)}`,
    });
  }
  if (shown.length) html += `<ol class="rows">${shown.map(p => rowHtml(fmtTime(p.start), p.title)).join('')}</ol>`;
  if (past.length || upcoming.length > 6) {
    html += `<button type="button" class="more" data-more>${esc(state.showAll ? t('lessDay') : t('wholeDay'))}${icon(state.showAll ? 'chevron' : 'arrow', 15)}</button>`;
  }
  body.innerHTML = html;
  if (state.showAll) requestAnimationFrame(() => body.querySelector('[data-now]')?.scrollIntoView({ block: 'nearest' }));
}

function renderRecent(st, hasSchedule, hasTracks) {
  const body = $('#guideBody');
  const now = state.now?.id === st.id ? state.now : null;
  const intro = !hasSchedule
    ? `<p class="guide-empty"><b>${esc(t('noGuideTitle'))}</b>${esc(hasTracks ? t('noGuide', { name: st.name }) : t(backend.isStatic() ? 'noGuideStatic' : 'noGuideNoSongs', { name: st.name }))}</p>`
    : '';
  if (!now?.track && !now?.recent?.length) {
    body.innerHTML = intro || `<p class="guide-empty">${esc(t('noSongsYet'))}</p>`;
    return;
  }
  body.innerHTML = intro +
    (now.track ? nowBoxHtml(trackText(now.track)) : '') +
    (now.recent?.length ? `<ol class="rows">${now.recent.map(s => rowHtml(fmtTime(s.at), trackText(s))).join('')}</ol>` : '');
}

// ------------------------------------------------------------------ mini player

let playerVisible = true;
let miniKey = '';
function renderMini() {
  const st = state.current;
  mini.hidden = !st || playerVisible || !compact.matches;
  if (mini.hidden) return;
  if (miniKey !== st.id) {   // a new station, or the bar just came up: it hops, to be seen
    $('#miniDisc').innerHTML = discSVG(st);
    miniKey = st.id;
    mini.classList.remove('bump');
    void mini.offsetWidth;
    mini.classList.add('bump');
  }
  $('#miniName').textContent = st.name;
  const track = currentTrack(st);
  const prog = currentProgram(onAirFor(st));
  $('#miniLine').textContent = track ? trackText(track) : (prog?.title || tagline(st));
}
new IntersectionObserver(([e]) => { playerVisible = e.isIntersecting; renderMini(); }, { threshold: 0.1 }).observe(playerEl);
mini.addEventListener('animationend', () => mini.classList.remove('bump'));
// back up to the player: all the way to the top, so the page's name shows above it too
const showPlayer = () => scrollTo({ top: 0, behavior: glide() });

/** Fully on screen, in what's left of the screen around a phone's keyboard? */
function onScreen(el) {
  if (!el) return true;
  const r = el.getBoundingClientRect(), vv = window.visualViewport;
  const top = vv ? vv.offsetTop : 0, bottom = top + (vv ? vv.height : innerHeight);
  return r.top >= top && r.bottom <= bottom;
}

/** After a pick, scroll up unless the station's name and the play button are already in view. A sliver of the
 *  player card isn't enough (that used to count). Picked from search on a phone, the keyboard closes first:
 *  the page resizes as it goes, which would cut a smooth scroll short, so the scroll waits for it. */
function revealPlayer() {
  const go = () => { if (!onScreen($('#stationName')) || !onScreen($('#playBtn'))) showPlayer(); };
  const field = document.activeElement?.matches?.('input, textarea') ? document.activeElement : null;
  if (!field) { go(); return; }
  field.blur();
  if (!matchMedia('(pointer: coarse)').matches || !window.visualViewport) { go(); return; }
  let done = false;
  const settle = () => {
    if (done) return;
    done = true;
    visualViewport.removeEventListener('resize', settle);
    setTimeout(go, 60);
  };
  visualViewport.addEventListener('resize', settle);
  setTimeout(settle, 450);   // no keyboard was open after all
}
compact.addEventListener('change', renderMini);
phone.addEventListener('change', renderList);
new ResizeObserver(() => { if (!phone.matches && shelfCols() !== lastCols) renderList(); }).observe($('#list'));

// ------------------------------------------------------------------ data

let nowSeq = 0;
let nowLoading = null;   // the last now-playing request, for boot()
async function fetchNow() {
  const st = state.current;
  if (!st) return;
  const seq = ++nowSeq;
  try {
    const data = await backend.nowPlaying(st, !state.byId.has(st.id));
    if (seq !== nowSeq || state.current?.id !== st.id) return;
    const before = JSON.stringify(state.now?.track);
    state.now = { ...data, id: st.id };
    if (data.program) state.onair[st.id] = { program: data.program, next: data.next };
    renderPlayer();
    renderGuide();
    if (JSON.stringify(data.track) !== before) updateMediaSession();
  } catch (err) { console.warn(err); }
}

async function fetchSchedule() {
  const st = state.current;
  if (!st?.schedule) return;
  try {
    const data = await backend.schedule(st);
    if (state.current?.id !== st.id) return;
    state.schedule = { id: st.id, items: data.items || [], error: data.error };
  } catch {
    if (state.current?.id === st.id) state.schedule = { id: st.id, items: [], error: true };
  }
  renderGuide();
}

async function fetchOnAir() {
  try {
    Object.assign(state.onair, await backend.onAirAll());
    renderPlayer();
  } catch (err) { console.warn(err); }
}

/** A city's page (route.q in route.country) searches the city in that country: Santa Fe, Argentina, not Santa Fe,
 *  New Mexico (what searchers see, 2026-12-17). Only while the search is still the page's own words. */
const cityScope = q => (ROUTE.q && isCountry(ROUTE.country) && q === String(ROUTE.q).trim() ? ROUTE.country : null);

// words that are in a great many station names: the rarest word of a query finds more of what was meant
const COMMON = new Set(['radio', 'radyo', 'fm', 'am', 'the', 'station', 'music', 'muzik', 'online', 'live', 'web', 'hits']);

/** Search the open directory: by name, by genre tag and by city at once, and within a country when one
 *  was named ("rock germany"). Words in another order than the station's name still find it. */
let searchTimer;
async function runWorldSearch() {
  const s = state.search;
  const q = s.q.trim();
  const seq = ++s.seq;
  if (fold(q).length < 2) { s.results = s.inPlace = null; s.loading = false; renderList(); return; }
  const { country, rest } = readQuery(q, searchCountries());
  const city = cityScope(q);
  s.loading = true;
  renderList();
  if (country && !rest && !city) {   // only a country: its own list is the answer (names with "usa" in them are not)
    loadPlace(country);
    s.results = []; s.inPlace = null; s.loading = false;
    renderList();
    trackSettled('station_search', { search_country: country, search_results: 0 });
    return;
  }
  const words = fold(q).split(' ');
  const key = words.filter(w => !COMMON.has(w)).reduce((a, b) => (b.length > a.length ? b : a), '');
  // each question gets 12 seconds: one that hangs doesn't keep the others' answers from ever showing (Radio Browser
  // takes 6-8 seconds for some searches by region, so not less)
  const ask = params => Promise.race([backend.search({ limit: '30', ...params }),
    new Promise((_, no) => setTimeout(no, 12000, new Error('search timed out')))]);
  const got = await Promise.allSettled([
    ask({ name: q }),
    words.length > 1 && key.length >= 2 ? ask({ name: key, limit: '100' }) : null,
    !country && q.length >= 3 ? ask({ state: q }) : null,   // a city or region: "istanbul", "bavaria"
    ask({ tag: q }),
    country && rest ? ask({ countrycode: country, name: rest }) : null,
    country && rest ? ask({ countrycode: country, tag: rest }) : null,
    city ? ask({ countrycode: city, state: q, limit: '60' }) : null,
  ]);
  if (seq !== s.seq) return;
  const list = i => (got[i].status === 'fulfilled' && got[i].value?.stations) || [];
  const seen = new Set();
  const once = st => !seen.has(st.id) && seen.add(st.id);
  s.place = city || country;
  s.rest = city ? q : rest;
  const reordered = list(1).filter(st => matches([st.name, st.city, ...(st.tags || [])].join(' '), q));
  if (city) {   // the city's stations, then the country's others with its name: one shelf, no world results
    s.inPlace = [...list(6), ...[...list(0), ...reordered, ...list(2), ...list(3)].filter(st => st.country === city)].filter(once);
    s.results = [];
  } else {
    s.inPlace = country && rest ? [...list(4), ...list(5)].filter(once) : null;
    s.results = [...list(0), ...reordered, ...list(2), ...list(3)].filter(once).slice(0, 60);
  }
  s.loading = false;
  renderList();
  // how the search went, never what was typed (not a city page's own search: the visitor didn't type it)
  if (s.q !== ROUTE.q) trackSettled('station_search', { search_country: country || 'none', search_results: s.results.length + (s.inPlace?.length || 0) });
}

/** The search field is always on screen: "open" focuses it, closing clears it. */
function openSearch(open) {
  const s = state.search;
  if (open) { $('#searchInput').focus(); return; }
  s.open = false;
  s.q = ''; s.results = null; s.loading = false; s.seq++;
  $('#searchInput').value = '';
  $('#searchClose').hidden = true;
  renderPlaces();
  renderCats();
  renderList();
}

// ------------------------------------------------------------------ actions

// The die's trail: Previous after a roll goes back to the station before it (and after several rolls, back through
// them one by one), not to a neighbour in a list the rolled station isn't in; Next then goes forward again through
// the rolls Previous stepped back over, like a browser's Back and Forward. A new roll drops the way forward;
// picking any other way starts the whole trail over.
const rolled = [];   // { from: station, to: station }, newest last
const ahead = [];    // the rolls Previous stepped back over, for Next: the last one is next

function selectStation(st, { play = true, keepRolls = false } = {}) {
  if (!st) return;
  const changed = state.current?.id !== st.id;
  if (changed && !keepRolls) rolled.length = ahead.length = 0;
  if (changed) letGoOfLink(st);
  state.current = st;
  syncSaved();
  keepExtra(st);
  state.recent = [st.id, ...state.recent.filter(id => id !== st.id)].slice(0, 12);
  store.set('recent', state.recent);
  store.set('last', st.id);
  if (changed) {
    state.now = null;
    state.schedule = null;
    state.guideDay = null;
    state.guideView = null;
    state.showAll = false;
  }
  if (play) player.play(st);
  renderPlayer();
  refreshCards();
  renderGuide();
  updateMediaSession();
  if (changed || !state.now) { nowLoading = fetchNow(); fetchSchedule(); }
}

function togglePlay() {
  if (player.state === 'playing' || player.state === 'loading') player.pause();
  else if (state.current) player.play(state.current);
}

// The pixel page picks up where the listener left off: the station from last time plays as soon as it opens.
const resumes = pixelSkin;

// Other Dalga tabs: a page that opens while another tab is playing doesn't start a second stream. It asks, and a
// playing tab answers; the new page then stays on its station, paused, until its play button is pressed.
const otherTabs = 'BroadcastChannel' in window ? new BroadcastChannel('dalga:playing') : null;
otherTabs?.addEventListener('message', e => {
  if (e.data === 'anyone playing?' && (player.state === 'playing' || player.state === 'loading')) otherTabs.postMessage('playing');
});
function anotherTabPlays() {
  if (!otherTabs) return Promise.resolve(false);
  return new Promise(resolve => {
    const heard = e => { if (e.data === 'playing') done(true); };
    const done = yes => { clearTimeout(timer); otherTabs.removeEventListener('message', heard); resolve(yes); };
    const timer = setTimeout(() => done(false), 200);   // (a playing tab answers within a few ms, even in the background)
    otherTabs.addEventListener('message', heard);
    otherTabs.postMessage('anyone playing?');
  });
}

/** Plays the current station on opening the page. Browsers let a page start sound by itself only once it has
 *  been used for listening a few times; until then the listener's first click, tap or key starts it, unless
 *  that already played something (a station, the play button). Not while another Dalga tab is playing. */
async function resumeOnOpen() {
  if (!state.current || (player.state === 'playing' && !audio.paused)) return;
  if (await anotherTabPlays()) return;
  if (player.state === 'playing' || player.state === 'loading') return;   // (play was pressed meanwhile)
  const events = ['click', 'keydown', 'touchstart', 'touchmove', 'touchend'];
  let moved = false;
  const go = e => {
    if (e.type === 'touchstart') { moved = false; return; }
    if (e.type === 'touchmove') { moved = true; return; }
    // controls and fields have their own click (Enter and Space on a button too), so they're left to that
    if (e.type !== 'click' && e.target.closest?.('button, a, input, select, textarea, label, [role="button"], [contenteditable]')) return;
    if (e.type === 'touchend' && moved) return;   // a scroll isn't a go-ahead
    if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Tab' || e.ctrlKey || e.metaKey || e.altKey || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key))) return;
    disarm();
    if (player.state === 'paused' || player.state === 'idle') player.play();
  };
  const arm = () => { for (const type of events) document.addEventListener(type, go, { passive: true }); };
  const disarm = () => { for (const type of events) document.removeEventListener(type, go, { passive: true }); };
  const settled = e => {
    if (e.detail.state !== 'playing' && e.detail.state !== 'error') return;
    disarm();
    player.removeEventListener('autoplay-blocked', arm);
    player.removeEventListener('state', settled);
  };
  player.addEventListener('autoplay-blocked', arm);
  player.addEventListener('state', settled);
  player.play(state.current);
}

function step(dir) {
  const st = state.current;
  if (!st) return;
  if (dir < 0 && rolled.at(-1)?.to.id === st.id) { const r = rolled.pop(); ahead.push(r); selectStation(r.from, { keepRolls: true }); return; }
  if (dir > 0 && ahead.at(-1)?.from.id === st.id) { const r = ahead.pop(); rolled.push(r); selectStation(r.to, { keepRolls: true }); return; }
  const visible = $$('#list .rec').map(el => stationById(el.dataset.id)).filter(Boolean);
  let list = visible.some(s => s.id === st.id) ? visible : null;
  list ??= st.region === 'search' ? (state.search.results || [])
    : st.country === state.home ? listFor('home')
    : st.region === 'atlas' ? placeList(state.place) : placeList('picks');
  if (!list.length) return;
  const i = list.findIndex(s => s.id === st.id);
  selectStation(list[(i + dir + list.length) % list.length]);
}

/** A random record from the ones on screen (this tab and genre): never the current one, and not one played lately if there are others. */
/** A random pick from the shelves on screen: the die's fallback when the directory can't be reached. */
function randomOnScreen() {
  const onScreen = $$('#list .rec').map(el => stationById(el.dataset.id)).filter(Boolean);
  const pool = [...new Map((onScreen.length ? onScreen : listFor(state.tab)).map(s => [s.id, s])).values()]
    .filter(s => s.id !== state.current?.id);
  const fresh = pool.filter(s => !state.recent.includes(s.id));
  const from = fresh.length ? fresh : pool;
  return from.length ? from[Math.floor(Math.random() * from.length)] : null;
}

const pickOne = list => list[Math.floor(Math.random() * list.length)];

/** One of a country's stations: its hand-picked ones and its 40 most listened (the most likely to be on air). */
async function randomIn(code) {
  let stations = state.atlas.get(code)?.stations;
  if (!stations?.length) {
    const data = await backend.browse({ country: code, offset: '0', limit: '200' });
    stations = data.stations;
    if (!state.atlas.get(code)?.stations) state.atlas.set(code, { stations, next: data.next });
  }
  const all = [...state.stations.filter(s => s.country === code), ...stations.slice(0, 40)]
    .filter(s => s.id !== state.current?.id);
  const fresh = all.filter(s => !state.recent.includes(s.id));
  return (fresh.length ? fresh : all).length ? pickOne(fresh.length ? fresh : all) : null;
}

// The die: a random country of the world, then a random station there. A skin can show the country being picked
// (the pixel page spins through flags); the station plays once that has landed and the country's list is in.
let randomShow = null;
let rolling = false;
async function playRandom() {
  if (rolling) return;
  rolling = true;
  try {
    let countries = state.countries;
    if (!countries) { try { countries = (await backend.countries()).countries; } catch { countries = []; } }
    const here = state.current?.country;
    const codes = countries.filter(c => c.count >= 5 && isCountry(c.code) && c.code !== here).map(c => c.code);
    let st = null, code = null;
    for (let tries = 0; tries < 4 && codes.length && !st; tries++) {
      code = codes.splice(Math.floor(Math.random() * codes.length), 1)[0];
      const show = randomShow ? randomShow(code, tries === 0 ? codes : []) : null;   // a second try lands straight away
      try { [st] = await Promise.all([randomIn(code), show]); } catch (err) { console.warn(err); await show; }
      if (!st && randomShow) randomShow(null);   // that country had nothing playable: the card goes, another is tried
    }
    if (!st) { st = randomOnScreen(); code = null; }
    if (!st) return;
    const from = state.current;
    selectStation(st, { keepRolls: true });
    if (from && from.id !== st.id) { rolled.push({ from, to: st }); ahead.length = 0; if (rolled.length > 30) rolled.shift(); }
    track('random_station', { ...statsOf(st), random_country: code || 'on_screen' });
  } finally {
    rolling = false;
  }
}

function toggleFav(st) {
  if (!st) return;
  syncSaved();
  const adding = !state.favs.has(st.id);
  if (adding) { state.favs.add(st.id); keepExtra(st); toast(t('favAdded', { name: st.name }), 4500); track('favorite_add', statsOf(st)); }
  else { state.favs.delete(st.id); toast(t('favRemoved', { name: st.name })); }
  store.set('favs', [...state.favs]);
  renderPlayer();
  renderTabs();
  refreshCards();
  if (state.tab === 'favs') { renderCats(); renderList(); }
  // a little pop on the star and the tab count, so it's clear where the station went
  if (adding) for (const el of [$('#favIcon'), $('#favCount')]) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}

/** Show what changed after another tab saved favorites or recent stations. */
function renderSaved() {
  renderPlayer();
  renderTabs();
  refreshCards();
  if (state.tab === 'favs') { renderCats(); renderList(); }
}

addEventListener('storage', e => {
  if (e.key !== null && !['dalga:favs', 'dalga:recent', 'dalga:extraStations'].includes(e.key)) return;
  syncSaved();
  if (booted) renderSaved();
});

/** Directory favorites whose details this browser lost (to an older tab, before tabs kept in sync)
 *  are looked up again by their id, so they come back to Favorites. */
async function recoverFavorites() {
  const lost = [...state.favs].filter(id => id.startsWith('rb-') && !stationById(id));
  if (!lost.length) return;
  try {
    const found = await backend.lookup(lost.slice(0, 100));
    if (!found.length) return;
    syncSaved();
    for (const st of found) if (state.favs.has(st.id)) state.extra[st.id] = st;
    store.set('extraStations', state.extra);
    renderSaved();
  } catch (err) {
    console.warn(err);
  }
}

// ---- a genre's page (route.cat) or a city's (route.q): once the lists are in, the page shows what the visitor
// clicked for and glides down to it (the user, 2026-12-17: "Türkiye türkü radyoları" should open on the türkü records,
// "İstanbul radyoları" on İstanbul's, not on the player). A genre opens its shelf; a city is typed into the search,
// which finds stations by city. Not once they've scrolled or picked something else. A record from it starts in the
// player, which the page glides back up to. A country's page (route.country alone) glides to its tabs, its name on
// the first one: a search result naming TRT FM or KEXP opened on "Pick a record" with the stations below the first
// screen (what searchers see, 2026-12-17).
// "Radio by country" and "Radio by genre" (route.world alone) glide there too: to the World tab's countries and
// genres, which is what their search results offer.
function snapToShelf() {
  if (!ROUTE.cat && !ROUTE.q && !ROUTE.country && !ROUTE.world) return;
  let tries = 0, typed = false;
  (function wait() {
    if ((ROUTE.cat && state.cat !== ROUTE.cat) || (typed && state.search.q !== ROUTE.q)) return;   // they picked something else
    if (!document.querySelector('#list .rec')) { if (++tries < 60) setTimeout(wait, 150); return; }
    if (ROUTE.q && !typed) {   // typed once the country's list is in, so the search finds its stations
      if (state.search.q.trim()) return;   // (they're searching for something themselves)
      const input = $('#searchInput');
      input.value = ROUTE.q;
      input.dispatchEvent(new Event('input'));
      typed = true;
      tries = 0;   // and as long again for the search's answer
      setTimeout(wait, 300);
      return;
    }
    // the glide only from the top: not over a place they scrolled to, or the browser brought them back to (a reload)
    if (window.scrollY > 40) return;
    const to = ROUTE.q ? $('#searchInput') : !ROUTE.cat ? $('.browse-head') : $('#cats').hidden ? $('#list') : $('#cats');
    window.scrollTo({ top: to.getBoundingClientRect().top + window.scrollY - 12, behavior: glide() });
  })();
}

// ---- share: a link that opens and plays the station (?station=, LINKED above)

/** The address that opens `st`: this page when it's the station's own; else its country's page (this one, or the one
 *  this station page sits in) with ?station=, or the home page in this page's language with it. */
function shareUrl(st) {
  const url = new URL(location.href);
  url.search = url.hash = '';
  const onPage = ROUTE.station && (state.byId.get(ROUTE.station.id) || ROUTE.station);
  if (onPage?.id === st.id) return url.href;
  if (ROUTE.country !== st.country) {
    url.pathname = onPage?.country === st.country ? url.pathname.replace(/[^/]+\/?$/, '') : ROUTE.lang ? `/${ROUTE.lang}/` : '/';
  }
  url.searchParams.set('station', st.uuid || st.id.replace(/^rb-/, ''));
  return url.href;
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  const area = document.createElement('textarea');   // (older browsers, and pages the clipboard isn't open to)
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position: fixed; top: 0; opacity: 0;';
  document.body.appendChild(area);
  area.select();
  let done = false;
  try { done = document.execCommand('copy'); } catch {}
  area.remove();
  return done;
}

/** Phones and tablets: the device's share sheet. Computers: the link is copied (picked 11 Dec). */
async function shareStation(st) {
  if (!st) return;
  const url = shareUrl(st);
  if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: `${st.name} — Dalga`, url }); return; } catch (err) {
      if (err?.name === 'AbortError') return;   // closed without sharing
    }
  }
  if (await copyText(url)) toast(t('linkCopied'));
  else toast(url, 8000);   // nothing could copy it: at least it can be read off
}

let toastTimer;
function toast(msg, ms = 3200) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

// ---- volume
const volInput = $('#vol');
function renderVolume() {
  const v = Math.round(player.volume * 100);
  volInput.value = String(v);
  volInput.style.setProperty('--pct', v + '%');
  $('#muteBtn').setAttribute('aria-pressed', String(player.muted));
  $('#muteIcon').innerHTML = icon(player.muted || v === 0 ? 'speakerMute' : 'speaker', 20);
}
function setVolume(v) {
  player.setVolume(v);
  if (player.muted && v > 0) player.setMuted(false);
  store.set('volume', player.volume);
  store.set('muted', player.muted);
  renderVolume();
}
function toggleMute() {
  player.setMuted(!player.muted);
  store.set('muted', player.muted);
  renderVolume();
}

// ---- sleep timer
const SLEEP_OPTIONS = [0, 15, 30, 45, 60, 90];
let sleepTick = null;
function setSleep(minutes) {
  clearInterval(sleepTick);
  player.setFade(1);
  if (!minutes) {
    if (state.sleep) toast(t('sleepCancel'));
    state.sleep = null;
  } else {
    state.sleep = { until: Date.now() + minutes * 60000 };
    sleepTick = setInterval(onSleepTick, 1000);
    track('sleep_timer_set', { minutes });
    toast(t('sleepSet', { m: fmtNum(minutes) }));
  }
  renderSleepMenu();
  renderSleepLabel();
}
function onSleepTick() {
  if (!state.sleep) return;
  const left = (state.sleep.until - Date.now()) / 1000;
  if (left <= 0) {
    clearInterval(sleepTick);
    state.sleep = null;
    player.pause();
    player.setFade(1);
    toast(t('sleepDone'), 6000);
  } else if (left < 30) {
    player.setFade(left / 30);   // gentle fade over the last 30 seconds
  }
  renderSleepLabel();
}
function renderSleepLabel() {
  $('#sleepBtn').setAttribute('aria-pressed', String(!!state.sleep));
  if (!state.sleep) { $('#sleepLabel').textContent = ''; return; }
  const left = Math.max(0, Math.round((state.sleep.until - Date.now()) / 1000));
  $('#sleepLabel').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
}
function renderSleepMenu() {
  $('#sleepMenu').innerHTML = SLEEP_OPTIONS.map(m =>
    `<button type="button" role="menuitemradio" data-min="${m}" aria-checked="${m === 0 && !state.sleep}">${esc(m ? t('minutes', { m: fmtNum(m) }) : t('sleepOff'))}</button>`
  ).join('');
}
function openSleepMenu(open) {
  const menu = $('#sleepMenu');
  menu.hidden = !open;
  $('#sleepBtn').setAttribute('aria-expanded', String(open));
  if (open) { renderSleepMenu(); menu.querySelector('button')?.focus(); }
}

// ---- media session (lock screen, media keys)
// iOS shows no SVG artwork and drops metadata set before the sound starts,
// so the cover is a PNG and the metadata is set again on every 'playing'.
// The station's name on top, then "singer — song" (or the show on air), and a picture:
// the Dalga logo, or whatever a skin draws instead (the pixel page draws its little radio).
const COVER = new URL('cover.png', document.baseURI).href;
let artworkFor = null;
function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const st = state.current;
  if (!st) return;
  const track = currentTrack(st);
  const prog = currentProgram(onAirFor(st));
  let artwork = null;
  try { artwork = artworkFor?.(st, { track, program: prog }); } catch (err) { console.warn(err); }
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: st.name,
      artist: track ? trackText(track) : (prog?.title || tagline(st)),
      album: track && prog ? prog.title : 'Dalga Playful Radio',
      artwork: artwork || [{ src: COVER, sizes: '512x512', type: 'image/png' }],
    });
  } catch {}
}
// The buttons: play/pause, and previous/next station. Live radio can't be skipped through, so the
// seek actions stay empty: iOS shows either ±10 s or previous/next, and ±10 s whenever a seek action is set.
// iOS also ignores handlers set before the sound starts, so they're set again on every 'playing'.
function setMediaHandlers() {
  if (!('mediaSession' in navigator)) return;
  const set = (a, fn) => { try { navigator.mediaSession.setActionHandler(a, fn); } catch {} };
  set('play', () => state.current && player.play(state.current));
  set('pause', () => player.pause());
  set('stop', () => player.pause());
  set('previoustrack', () => step(-1));
  set('nexttrack', () => step(1));
  for (const a of ['seekbackward', 'seekforward', 'seekto']) set(a, null);
  try { navigator.mediaSession.setPositionState?.(); } catch {}   // no position: it's live
}
setMediaHandlers();

// iOS builds its lock-screen card a moment after the sound starts, and can build it over what the page
// gave it (it then shows no name and no picture), so it gets them again a little later, and again
// whenever the page is hidden (the phone is locked, or another app comes up).
let lockTimers = [];
function tellLockScreen() {
  setMediaHandlers();
  updateMediaSession();
  lockTimers.forEach(clearTimeout);
  lockTimers = [1500, 5000].map(ms => setTimeout(() => { if (player.state === 'playing') { setMediaHandlers(); updateMediaSession(); } }, ms));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && player.state === 'playing') { setMediaHandlers(); updateMediaSession(); }
});

// ------------------------------------------------------------------ player events

let counted = null;   // the station whose start was last counted, so pause and play again isn't another one
player.addEventListener('state', e => {
  const playing = e.detail.state === 'playing';
  if (playing) tellLockScreen();   // first, so nothing below can keep it off the lock screen
  if (playing && state.current && state.current.id !== counted) {
    counted = state.current.id;
    track('station_play', statsOf(state.current));
    backend.countPlay(state.current);   // Radio Browser's click count (its API asks apps to report plays)
  }
  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = playing || e.detail.state === 'loading' ? 'playing' : 'paused';
  }
  renderPlayer();
  refreshCards();
  if (playing) { startLevel(); fetchNow(); }
  else if (!player.canMeasure) $('#tag').dataset.lvl = '0';
});
player.addEventListener('failed', () => {
  if (!pixelSkin || !playerVisible) toast(t('errStation', { name: state.current?.name || '' }), 5000);   // in view, the radio says it
  if (state.current) track('station_error', statsOf(state.current));
});
player.addEventListener('reconnecting', () => toast(t('reconnecting')));
// the browser wants a tap before any sound: a toast says so, unless the skin shows it its own way (the tour's first
// step on a station's own link)
let askForPlay = null;
player.addEventListener('autoplay-blocked', () => { if (!askForPlay?.()) toast(t('autoplayBlocked')); });

// ------------------------------------------------------------------ UI wiring

$('#playBtn').addEventListener('click', () => {
  if (!state.current) { const first = $('#list .rec'); if (first) selectStation(stationById(first.dataset.id)); return; }
  togglePlay();
});
$('#miniPlay').addEventListener('click', togglePlay);
$('#miniInfo').addEventListener('click', showPlayer);
$('#prevBtn').addEventListener('click', () => step(-1));
$('#nextBtn').addEventListener('click', () => step(1));
$('#randomBtn')?.addEventListener('click', playRandom);
$('#favBtn').addEventListener('click', () => toggleFav(state.current));
$('#shareBtn').addEventListener('click', () => shareStation(state.current));
$('#muteBtn').addEventListener('click', toggleMute);
volInput.addEventListener('input', () => setVolume(volInput.value / 100));
volInput.addEventListener('wheel', e => { e.preventDefault(); setVolume(player.volume + (e.deltaY < 0 ? 0.04 : -0.04)); }, { passive: false });

$('#sleepBtn').addEventListener('click', () => openSleepMenu($('#sleepMenu').hidden));
$('#sleepMenu').addEventListener('click', e => {
  const b = e.target.closest('button[data-min]');
  if (!b) return;
  setSleep(Number(b.dataset.min));
  openSleepMenu(false);
  $('#sleepBtn').focus();   // not left on a button that just hid
});
// a menu's keys: arrows move between the times (not the volume), Escape goes back to the button
$('#sleepMenu').addEventListener('keydown', e => {
  const items = [...$('#sleepMenu').querySelectorAll('button')];
  const i = items.indexOf(document.activeElement);
  const to = { ArrowDown: i + 1, ArrowUp: Math.max(i, 0) - 1, Home: 0, End: items.length - 1 }[e.key];
  if (to !== undefined) {
    e.preventDefault();
    e.stopPropagation();
    items[(to + items.length) % items.length]?.focus();
  } else if (e.key === 'Escape') {
    e.stopPropagation();
    openSleepMenu(false);
    $('#sleepBtn').focus();
  } else if (e.key === 'Tab') openSleepMenu(false);
});
document.addEventListener('click', e => { if (!e.target.closest('.sleep-wrap')) openSleepMenu(false); });

$('#list').addEventListener('click', e => {
  if (e.target.closest('[data-more-stations]')) { loadPlace(activePlace(), true); return; }
  if (e.target.closest('[data-retry]')) { state.atlas.delete(activePlace()); loadPlace(activePlace()); return; }
  const country = e.target.closest('[data-open-place]')?.dataset.openPlace;
  if (country) { openCountry(country); return; }
  const more = e.target.closest('.see-all');
  if (more) {
    state.cat = more.dataset.cat;
    renderCats();
    renderList();
    $('#cats').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  const rec = e.target.closest('.rec');
  if (!rec) return;
  const st = stationById(rec.dataset.id);
  if (!st) return;
  if (state.current?.id === st.id && player.state !== 'error') { togglePlay(); if (pixelSkin) revealPlayer(); return; }
  selectStation(st);
  if (pixelSkin) revealPlayer();   // a station picked further down (or from search): up to the player, so it's seen
});

$('#tabs').addEventListener('click', e => {
  const tab = e.target.closest('.tab')?.dataset.tab;
  if (!tab || tab === state.tab) return;
  state.tab = tab;
  state.cat = 'all';
  store.set('tab', tab);
  track('tab_open', { tab_name: tab });
  if (state.search.open) openSearch(false);
  renderBrowse();
  if (tab === 'world') { loadCountries(); loadPlace(state.place); }
  if (tab === 'home') loadPlace(state.home);
});

$('#places').addEventListener('click', e => {
  if (e.target.closest('[data-home-dialog]')) { openPlaceDialog('home'); return; }
  if (e.target.closest('[data-place-dialog]')) { openPlaceDialog('world'); return; }
  const place = e.target.closest('button.place')?.dataset.place;
  if (place && place !== state.place) choosePlace(place);
});
$('#placeInput').addEventListener('input', renderPlaceList);
$('#placeInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); $('#placeList .place-row')?.click(); }
});
$('#placeList').addEventListener('click', e => {
  const place = e.target.closest('.place-row')?.dataset.place;
  if (!place) return;
  $('#placeDialog').close();
  if (placeMode === 'home') setHome(place);
  else choosePlace(place, { pin: true });
});
$('#cats').addEventListener('click', e => {
  const c = e.target.closest('.cat')?.dataset.cat;
  if (!c) return;
  state.cat = c;
  renderCats();
  renderList();
});

$('#searchbar').addEventListener('click', e => { if (!e.target.closest('button')) $('#searchInput').focus(); });
$('#searchClose').addEventListener('click', () => { openSearch(false); $('#searchInput').focus(); });
$('#searchInput').addEventListener('input', e => {
  state.search.q = e.target.value;
  state.search.open = !!e.target.value.trim();
  // on narrow screens the guide and the list take turns: a search shows its results, not the guide
  if (state.search.open && state.view === 'guide') setView('list');
  $('#searchClose').hidden = !e.target.value;
  renderPlaces();
  renderCats();
  renderList();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(runWorldSearch, 400);
});

$('#searchInput').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const { country, rest } = readQuery(e.target.value, searchCountries());
  if (country && !rest) { e.preventDefault(); openCountry(country); return; }   // "Japan" + Enter: Japan's stations
  if (phone.matches) e.target.blur();   // phones: put the keyboard away to show the results
});

/** Narrow screens show either the stations ('list') or the program guide ('guide'). */
function setView(view) {
  state.view = view;
  $('.content').dataset.view = view;
  $('#guideBtn').setAttribute('aria-pressed', String(view === 'guide'));
  renderGuide();
}
$('#guideBtn').addEventListener('click', () => setView(state.view === 'guide' ? 'list' : 'guide'));
$('#guideSeg').addEventListener('click', e => {
  const v = e.target.closest('.seg-btn')?.dataset.gview;
  if (!v) return;
  state.guideView = v;
  renderGuide();
});
$('#daySelect').addEventListener('change', e => { state.guideDay = e.target.value; state.showAll = false; renderGuide(); });
$('#guideBody').addEventListener('click', e => {
  if (!e.target.closest('[data-more]')) return;
  state.showAll = !state.showAll;
  renderGuide();
});

function renderThemeBtn() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('#themeIcon').innerHTML = icon(dark ? 'sun' : 'moon', 18);
  document.querySelector('meta[name="theme-color"]').content = dark ? '#23120E' : '#EFE3C9';
}
$('#themeBtn').addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('dalga:theme', next);
  renderThemeBtn();
});
// ---- language: every language by its own name, and by its name in the current one
function renderLangList() {
  let names = null;
  try { names = new Intl.DisplayNames([getLang()], { type: 'language' }); } catch {}
  $('#langList').innerHTML = LANGS.map(([code, own]) => {
    let here = '';
    try { here = names?.of(code) || ''; } catch {}
    if (here.toLocaleLowerCase(getLang()) === own.toLocaleLowerCase(code)) here = '';
    return `<button type="button" class="place-row lang-row" data-lang="${code}" aria-current="${getLang() === code}">
      <span class="cc">${code.toUpperCase()}</span><span class="place-row-name" lang="${code}">${esc(own)}</span><span class="place-row-n">${esc(here)}</span>
    </button>`;
  }).join('');
}
$('#langBtn').addEventListener('click', () => {
  renderLangList();
  $('#langDialog').showModal();
  $('#langList [aria-current="true"]')?.focus();
});
$('#langList').addEventListener('click', e => {
  const code = e.target.closest('[data-lang]')?.dataset.lang;
  if (!code) return;
  $('#langDialog').close();
  if (code !== getLang()) {
    store.set('home', null);   // a new language brings its own country to the first tab
    track('language_change', { ui_language: code });
  }
  setLang(code, { save: true });
});
document.addEventListener('dalga:lang', () => {
  if (!booted) return;   // boot draws everything once the stations are in
  const home = isCountry(store.get('home', null)) ? store.get('home', null) : homeFor(getLang());
  const moved = home !== state.home;
  if (moved) { state.home = home; if (state.tab === 'home') state.cat = 'all'; }
  renderAll();
  if (moved && state.tab === 'home') loadPlace(home);
  if ($('#placeDialog').open) renderPlaceList();
});

document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const typing = e.target.closest('input, select, textarea, [contenteditable]');
  if (e.key === 'Escape') {
    openSleepMenu(false);
    if (e.target.id === 'searchInput') { openSearch(false); e.target.blur(); }
    else if (typing) e.target.blur();
    return;
  }
  if (typing && e.target.type !== 'range') return;
  if (e.target.type === 'range' && e.key.startsWith('Arrow')) return;
  switch (e.key) {
    case ' ': case 'k':
      if (e.key === ' ' && e.target.closest('button, a')) return;
      e.preventDefault(); $('#playBtn').click(); break;
    case 'ArrowUp': e.preventDefault(); setVolume(player.volume + 0.05); break;
    case 'ArrowDown': e.preventDefault(); setVolume(player.volume - 0.05); break;
    case 'm': case 'M': toggleMute(); break;
    case 'n': case 'N': step(1); break;
    case 'p': case 'P': step(-1); break;
    case 'f': case 'F': toggleFav(state.current); break;
    case '/': e.preventDefault(); openSearch(true); break;
    case '?': $('#helpDialog').showModal(); break;
  }
});

document.addEventListener('visibilitychange', () => { if (!document.hidden) { fetchNow(); fetchOnAir(); } });
// back to the page with the Back button: browsers that kept it silenced it on the way out, so it plays again
window.addEventListener('pageshow', e => { if (e.persisted && booted && resumes) resumeOnOpen(); });

// ------------------------------------------------------------------ clocks

setInterval(() => {   // every 15 s: move the progress bars, roll over finished programs
  renderPlayer();
  if (state.current?.schedule && (!state.guideView || state.guideView === 'schedule')) renderGuide();
  const prog = state.current && currentProgram(onAirFor(state.current));
  if (prog && prog.end - nowSec() < 15) setTimeout(fetchNow, 16000);
}, 15000);
setInterval(() => { if (player.state === 'playing' || player.state === 'loading') fetchNow(); }, 20000);
setInterval(() => { if (!document.hidden) fetchOnAir(); }, 60000);

// ------------------------------------------------------------------ boot

function fillIcons(root = document) {
  for (const el of root.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 18);
}

/** The footer's About page in the listener's language where there is one (data-href-<lang>; tools/seo.py ABOUT_PATH),
 *  the privacy policy in Turkish or English. */
function renderFootLinks() {
  const key = 'href' + getLang()[0].toUpperCase() + getLang().slice(1);
  for (const a of document.querySelectorAll('[data-href-en]')) a.setAttribute('href', a.dataset[key] || a.dataset.hrefEn);
}

function renderAll() {
  applyI18n();
  renderFootLinks();
  $('#langLabel').textContent = getLang().toUpperCase();
  renderThemeBtn();
  renderBrowse();
  renderPlayer();
  renderGuide();
  renderSleepMenu();
  renderVolume();
}

let booted = false;
async function boot() {
  fillIcons();
  renderTabs();   // the first tab's country name needs no strings, only Intl
  const linking = linkedStation();   // (asked now, while the language and the stations load)
  await setLang(getLang());
  player.setVolume(store.get('volume', 0.8));
  player.setMuted(store.get('muted', false));
  try {
    state.stations = await backend.loadStations();
    state.byId = new Map(state.stations.map(s => [s.id, s]));
  } catch (err) {
    console.error(err);
  }
  // Without server.py (e.g. on GitHub Pages) there is no relay, and streams without CORS
  // would play silent through Web Audio, so play them plainly. The antenna then shows a
  // steady signal instead of following the level.
  if (backend.isStatic()) { player.useGraph = false; player.directOnly = true; }
  // iPhones and iPads: the device's buttons set the volume (a skin can show that instead of the slider)
  document.documentElement.toggleAttribute('data-fixed-volume', !player.canSetVolume);
  if (!['home', 'world', 'favs'].includes(state.tab)) state.tab = 'home';   // 'tr' from before the first tab followed the listener
  if (state.place !== 'picks' && state.place !== 'top' && !isCountry(state.place)) state.place = 'picks';
  let last = stationById(store.get('last', null));
  // a station's own page opens on that station, and the shelves on its country; so does a link to a station
  const linked = (LINKED && state.byId.get(LINKED)) || await linking.soon;
  const waiting = Boolean(LINKED_UUID && !linked);   // Radio Browser hasn't said yet which station the link is
  const routed = linked || (ROUTE.station && (state.byId.get(ROUTE.station.id) || (ROUTE.station.stream ? ROUTE.station : null)));
  if (routed) last = routed;
  // (a world genre page's station is from anywhere: its shelves stay on the world)
  const routeCountry = isCountry(ROUTE.country) ? ROUTE.country : !ROUTE.world && routed && isCountry(routed.country) ? routed.country : null;
  if (routeCountry) {
    if (routeCountry === state.home) state.tab = 'home';
    else { state.tab = 'world'; state.place = routeCountry; }
  } else if (ROUTE.world) {
    state.tab = 'world';
    // a genre's page is the world's genre (its stations are from everywhere): not the country browsed last time
    if (!isCountry(state.place) || ROUTE.cat) state.place = 'top';
  }
  // a genre's page opens its shelf (route.cat: a CATS id), the genre the visitor came for
  if (ROUTE.cat && CATS.some(c => c.id === ROUTE.cat)) state.cat = ROUTE.cat;
  if (last && !waiting) selectStation(last, { play: false });
  booted = true;
  renderAll();
  snapToShelf();
  if (last && resumes && !waiting) resumeOnOpen();
  // a slow answer: the linked station (or, without one, the station from last time) once it comes, unless a
  // station was picked meanwhile
  if (waiting) linking.late.then(st => {
    if (state.current || !(st ||= last)) return;
    selectStation(st, { play: false });
    if (resumes) resumeOnOpen();
  });
  recoverFavorites();
  // css/pixel.css kept room for the program bar and the line under the song (<html data-guide, data-small>, from
  // tools/seo.py). Once the first answers are in, each is drawn or isn't coming: let the room go, so a row that stays
  // empty doesn't stay as a gap. (data-station lets go in pixel/main.js, when the names beside Next are known.)
  Promise.allSettled([fetchOnAir(), last && nowLoading]).then(() => {
    delete document.documentElement.dataset.guide;
    delete document.documentElement.dataset.small;
  });
  loadCountries();
  if (state.tab === 'world') loadPlace(state.place);
  if (state.tab === 'home') loadPlace(state.home);
}

boot();

// A read-only view for alternative skins: the pixel page draws its scene from this.
export const dalga = {
  player,
  /** A page made for one station or country (tools/seo.py): {station}, {country} or {world}; {} for the home page. */
  route: ROUTE,
  /** The page was opened from a link to a station (?station=), whether or not it has a page of its own. */
  linked: Boolean(ROUTE.station || LINKED),
  /** fn(station, { track, program }) → MediaMetadata artwork for the lock screen, or null for the Dalga logo. */
  setArtwork(fn) { artworkFor = fn; updateMediaSession(); },
  /** fn() → true when it has shown that the browser wants a tap to start (instead of the toast); null for the toast. */
  setAskForPlay(fn) { askForPlay = fn; },
  /** fn(code, others) → a promise that settles when the die's country pick has been shown; fn(null) hides it. */
  setRandomShow(fn) { randomShow = fn; },
  /** The station Previous goes back to after a roll of the die, or null. */
  rolledFrom() { const r = rolled.at(-1); return r && r.to.id === state.current?.id ? r.from : null; },
  /** The station Next goes forward to after Previous stepped back over a roll, or null. */
  rolledTo() { const r = ahead.at(-1); return r && r.from.id === state.current?.id ? r.to : null; },
  now() {
    const st = state.current;
    const info = st ? onAirFor(st) : null;
    return {
      station: st,
      state: player.state,
      track: currentTrack(st),
      program: currentProgram(info),
      category: st ? categoryOf(st) : null,
      genre: genreOf(st),
      fav: st ? state.favs.has(st.id) : false,
      sleep: state.sleep ? state.sleep.until : null,
    };
  },
};
