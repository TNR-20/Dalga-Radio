// Where Dalga's data comes from.
//
// With server.py behind the page (on your computer, or on a host that runs Python)
// everything goes through its /api: program guides, song titles read from the
// streams, and the relay for streams that block browsers.
//
// On static hosting such as GitHub Pages there is no server, so the browser does
// what it can by itself:
//   * hand-picked stations: data/stations.json
//   * the station directory: Radio Browser, which allows browser requests
//   * program guides from feeds that block browsers (TRT, NTV, BBC, WNYC): live through
//     the Dalga relay (relay/worker.js, a small Cloudflare Worker) when one is set in
//     js/config.js; otherwise, or if it can't be reached, data/guides/<station>.json,
//     written by tools/build_static.py
//   * live guides and song titles from feeds that allow browsers: ABC, Radio France,
//     dublab, NTS, KEXP and SomaFM
// Song titles sent inside the streams themselves (ICY) can only be read by the server.

import { RELAY_URL } from './config.js';

let mode = 'server';
export const isStatic = () => mode === 'static';

// Guides that tools/build_static.py writes to data/guides/. Keep in sync with FILE_KINDS there.
// The relay serves the same ones live.
const FILE_KINDS = new Set(['trt', 'ntv', 'bbc', 'wnyc']);
const STATIC_TRACKS = new Set(['kexp', 'somafm', 'radiofrance', 'dublab']);

async function getJSON(url, ms = 0) {
  const signal = ms && AbortSignal.timeout ? AbortSignal.timeout(ms) : undefined;
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
}

const memo = new Map();
/** Share one request per key for `ttl` seconds. Failures are not remembered. */
function cached(key, ttl, fn) {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttl * 1000) return hit.promise;
  const promise = fn().catch(err => { memo.delete(key); throw err; });
  memo.set(key, { at: Date.now(), promise });
  return promise;
}

/** Like cached(), and also kept in this tab's sessionStorage for the next page: every country and station has a
 *  page of its own (tools/seo.py), and each one would otherwise download the same directory lists again.
 *  Radio Browser sends them uncompressed (a country's 200 stations are about 250 KB); what's kept is the
 *  trimmed result, a fraction of that. Kept no longer than `ttl`, and only for this tab. */
const KEEP = 'dalga:rb:';
function kept(key, ttl, fn) {
  if (!memo.has(key)) {
    try {
      const hit = JSON.parse(sessionStorage.getItem(KEEP + key) || 'null');
      if (hit && Date.now() - hit.at < ttl * 1000) memo.set(key, { at: hit.at, promise: Promise.resolve(hit.v) });
    } catch {}
  }
  return cached(key, ttl, async () => {
    const value = await fn();
    const item = JSON.stringify({ at: Date.now(), v: value });
    for (let attempt = 0; attempt < 2; attempt++) {
      try { sessionStorage.setItem(KEEP + key, item); break; } catch {
        // full (or not allowed): drop the lists kept so far and try once more
        try { for (const k of Object.keys(sessionStorage)) if (k.startsWith(KEEP)) sessionStorage.removeItem(k); } catch { break; }
      }
    }
    return value;
  });
}

const splitSpec = spec => {
  const i = spec.indexOf(':');
  return i < 0 ? [spec, ''] : [spec.slice(0, i), spec.slice(i + 1)];
};

/** Is server.py behind this page? Load the hand-picked stations either way. */
export async function loadStations() {
  // tools/build_static.py marks the pages it builds, so they don't look for a server that isn't there
  if (document.querySelector('meta[name="dalga-static"]')) {
    mode = 'static';
    return (await getJSON('data/stations.json')).stations;
  }
  try {
    const res = await fetch('api/stations', { headers: { Accept: 'application/json' } });
    if (res.ok && (res.headers.get('content-type') || '').includes('json')) {
      mode = 'server';
      return (await res.json()).stations;
    }
  } catch {}
  mode = 'static';
  return (await getJSON('data/stations.json')).stations;
}

/** Can song titles be shown for this station here? */
export function hasSongTitles(st) {
  const kind = splitSpec(st.track || 'icy')[0];
  if (kind === 'none') return false;
  return !isStatic() || STATIC_TRACKS.has(kind);
}

// ------------------------------------------------------------------ the API, both ways

export function nowPlaying(st, adhoc) {
  if (!isStatic()) {
    const qs = new URLSearchParams({ id: st.id });
    if (adhoc) { qs.set('url', st.stream); qs.set('name', st.name); }
    return getJSON('api/now?' + qs);
  }
  return staticNow(st);
}

export async function schedule(st) {
  if (!isStatic()) return getJSON('api/schedule?id=' + encodeURIComponent(st.id));
  if (!st.schedule) return { items: [], available: false };
  try {
    const cutoff = Date.now() / 1000 - 36 * 3600;
    return { items: (await scheduleItems(st)).filter(p => p.end > cutoff), available: true };
  } catch {
    return { items: [], available: true, error: 'unavailable' };
  }
}

/** What's on now on every station with a guide. Without a server this is skipped:
 *  only the station you're listening to shows its program, and nowPlaying covers that. */
export function onAirAll() {
  return isStatic() ? Promise.resolve({}) : getJSON('api/onair');
}

export function search(params) {
  return isStatic() ? rbSearch(params) : getJSON('api/search?' + new URLSearchParams(params));
}

export function countries() {
  return isStatic() ? rbCountries() : getJSON('api/countries');
}

export function browse(params) {
  return isStatic() ? rbBrowse(params) : getJSON('api/browse?' + new URLSearchParams(params));
}

/** Directory stations by their Dalga id ('rb-<uuid>'), straight from Radio Browser in either mode
 *  (it lets browsers read it): brings back favorites whose saved details were lost. */
export async function lookup(ids) {
  const uuids = ids.map(id => /^rb-([0-9a-f-]{36})$/i.exec(id)?.[1]).filter(Boolean);
  if (!uuids.length) return [];
  return rbStations(await rbGet('/json/stations/byuuid', { uuids: uuids.join(',') }), 'atlas');
}

// ------------------------------------------------------------------ static: guides and songs

const nowSec = () => Date.now() / 1000;

function clean(text) {
  if (!text) return '';
  const doc = new DOMParser().parseFromString(String(text).replace(/<[^>]+>/g, ' '), 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

const program = (title, start, end, host = '', desc = '', subtitle = '') => ({
  title: clean(title), start: Math.trunc(start), end: Math.trunc(end),
  host: clean(host), desc: clean(desc).slice(0, 400), subtitle: clean(subtitle),
});

function song(artist, title, at) {
  artist = clean(artist);
  title = clean(title);
  if (!artist && !title) return null;
  return { artist, title, at: Math.trunc(at || nowSec()) };
}

/** ISO 8601 with Z, +00:00 or +0000 → unix seconds. */
const parseTime = v => Date.parse(String(v).trim().replace(' ', 'T').replace(/([+-]\d\d)(\d\d)$/, '$1:$2')) / 1000;

/** Minutes east of UTC in a time zone at a moment. */
function tzOffset(ts, timeZone) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(ts * 1000)).map(p => [p.type, p.value]));
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return (asUtc - ts * 1000) / 60000;
}
/** '2026-11-28 04:00:00' on a wall clock in `timeZone` → unix seconds. */
function zonedToTs(wall, timeZone) {
  const naive = Date.parse(wall.replace(' ', 'T') + 'Z') / 1000;
  return naive - tzOffset(naive, timeZone) * 60;
}

function onAir(items, n = nowSec()) {
  const current = items.find(p => p.start <= n && n < p.end) || null;
  const from = (current ? current.end : n) - 1;
  return [current, items.find(p => p.start >= from) || null];
}

const abcLive = service => cached('abc:' + service, 300, () =>
  getJSON(`https://program.abcradio.net.au/api/v1/programitems/${encodeURIComponent(service)}/live.json?include=next,prev`));
const rfLive = id => cached('rf:' + id, 20, () => getJSON(`https://api.radiofrance.fr/livemeta/pull/${encodeURIComponent(id)}`));
const dublabLive = () => cached('dublab', 20, () => getJSON('https://dublab.airtime.pro/api/live-info-v2?days=2&shows=16'));

/** The date (YYYY-MM-DD) and ISO weekday (Monday = 1) of a moment on the wall clock in `timeZone`. */
function zonedDay(ts, timeZone) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' })
    .formatToParts(new Date(ts * 1000)).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, weekday: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday) + 1 };
}

const LIVE_SCHEDULES = {
  async abc(service) {
    const data = await abcLive(service);
    return ['prev', 'now', 'next'].map(k => data[k]).filter(Boolean).map(item => {
      const ev = item.primary_publication_event || {};
      const hosts = (item.presenters || []).map(p => p.name).filter(Boolean).join(', ');
      return program(item.title, parseTime(ev.start), parseTime(ev.end), hosts, item.short_synopsis);
    });
  },
  async radiofrance(id) {
    const data = await rfLive(id);
    const level = (data.levels || [{}])[0];
    return (level.items || []).map(sid => data.steps[sid]).filter(Boolean).map(step =>
      program(step.titleConcept || step.title, step.start, step.end, '', step.expressionDescription,
        step.titleConcept ? step.title : ''));
  },
  async dublab() {
    const shows = (await dublabLive()).shows || {};
    return [shows.current, ...(shows.next || [])].filter(s => s?.starts && s?.ends).map(s =>
      program(s.name, zonedToTs(s.starts, 'America/Los_Angeles'), zonedToTs(s.ends, 'America/Los_Angeles'), '', s.description));
  },
  // NTS and KEXP let browsers read their guides, so each listener's device fetches them itself (as server.py does)
  async nts(channel) {
    const data = await cached('nts:' + channel, 600, () => getJSON(`https://www.nts.live/api/v2/radio/schedule/${encodeURIComponent(channel)}`));
    return (data.results || []).flatMap(day => (day.broadcasts || []).filter(b => b.start_timestamp && b.end_timestamp).map(b =>
      program(b.broadcast_title, parseTime(b.start_timestamp), parseTime(b.end_timestamp), '', b.embeds?.details?.description)));
  },
  async kexp() {
    // weekly timeslots, laid out on the days from yesterday to a week ahead, on Seattle's clock
    const slots = (await cached('kexp:slots', 3600, () => getJSON('https://api.kexp.org/v2/timeslots/?limit=200'))).results || [];
    const tz = 'America/Los_Angeles', items = [];
    for (let d = -1; d < 7; d++) {
      const { date, weekday } = zonedDay(nowSec() + d * 86400, tz);
      for (const slot of slots) {
        if (slot.weekday !== weekday || (slot.start_date && slot.start_date > date) || (slot.end_date && slot.end_date < date)) continue;
        const start = zonedToTs(`${date} ${slot.start_time}`, tz);
        let end = zonedToTs(`${date} ${slot.end_time}`, tz);
        if (end <= start) end += 86400;
        const hosts = (slot.host_names || []).filter(Boolean).join(', ');
        items.push(program(slot.program_name, start, end, hosts !== 'Guest DJ' ? hosts : ''));
      }
    }
    return items;
  },
};

/** Guides the relay serves live (when js/config.js names one): the same ones tools/build_static.py writes to files. */
const relayGuide = (kind, arg) => cached(`relay:${kind}:${arg}`, 600, async () =>
  (await getJSON(`${RELAY_URL.replace(/\/+$/, '')}/guide/${kind}?arg=${encodeURIComponent(arg)}`)).items || []);

async function scheduleItems(st) {
  const [kind, arg] = splitSpec(st.schedule);
  let items = [];
  if (FILE_KINDS.has(kind)) {
    const fromFile = async () => (await cached('guide:' + st.id, 600, () => getJSON(`data/guides/${encodeURIComponent(st.id)}.json`))).items || [];
    if (RELAY_URL) {
      try { items = await relayGuide(kind, arg); } catch { items = await fromFile(); }   // the relay is down: the saved guide still helps
    } else items = await fromFile();
  } else if (LIVE_SCHEDULES[kind]) {
    items = await LIVE_SCHEDULES[kind](arg);
  }
  return [...items].sort((a, b) => a.start - b.start);
}

const TRACKS = {
  async kexp() {
    const data = await cached('kexp:plays', 15, () => getJSON('https://api.kexp.org/v2/plays/?limit=12'));
    const songs = (data.results || []).filter(p => p.song).map(p => song(p.artist, p.song, parseTime(p.airdate))).filter(Boolean);
    return songs[0] && nowSec() - songs[0].at < 12 * 60 ? [songs[0], songs.slice(1, 8)] : [null, songs.slice(0, 8)];
  },
  async somafm(channel) {
    const data = await cached('soma:' + channel, 15, () => getJSON(`https://api.somafm.com/songs/${encodeURIComponent(channel)}.json`));
    const songs = (data.songs || []).map(s => song(s.artist, s.title, Number(s.date) || 0)).filter(Boolean);
    return [songs[0] || null, songs.slice(1, 8)];
  },
  async radiofrance(id) {
    const data = await rfLive(id);
    const level = (data.levels || [{}])[0];
    const ids = level.items || [];
    const pos = level.position ?? -1;
    const toSong = sid => {
      const step = data.steps[sid] || {};
      const artist = (step.highlightedArtists || []).join(', ') || step.authors || step.performers;
      return song(artist, step.title, step.start);
    };
    let current = pos >= 0 && pos < ids.length ? toSong(ids[pos]) : null;
    if (current && nowSec() > (data.steps[ids[pos]].end || 0) + 30) current = null;
    const recent = ids.slice(0, Math.max(pos, 0)).reverse().map(toSong).filter(Boolean);
    return [current, recent.slice(0, 8)];
  },
  async dublab() {
    const tracks = (await dublabLive()).tracks || {};
    const toSong = tr => {
      if (!tr || tr.type !== 'track') return null;
      const meta = tr.metadata || {};
      if (meta.artist_name || meta.track_title) return song(meta.artist_name, meta.track_title);
      const [artist, ...rest] = String(tr.name || '').split(' - ');
      return rest.length ? song(artist, rest.join(' - ')) : song('', artist);
    };
    const previous = toSong(tracks.previous);
    return [toSong(tracks.current), previous ? [previous] : []];
  },
};

async function staticNow(st) {
  const result = { id: st.id, program: null, next: null, track: null, recent: [], hasSchedule: !!st.schedule };
  const [kind, arg] = splitSpec(st.track || 'icy');
  const [sched, tracks] = await Promise.allSettled([
    st.schedule ? scheduleItems(st) : Promise.resolve(null),
    TRACKS[kind] ? TRACKS[kind](arg) : Promise.resolve(null),
  ]);
  if (sched.status === 'fulfilled' && sched.value) [result.program, result.next] = onAir(sched.value);
  if (tracks.status === 'fulfilled' && tracks.value) [result.track, result.recent] = tracks.value;
  return result;
}

// ------------------------------------------------------------------ static: Radio Browser

const RB_FALLBACK = ['de1.api.radio-browser.info', 'de2.api.radio-browser.info', 'fi1.api.radio-browser.info'];
// On an https page the browser refuses http streams, so only list stations with https streams.
const secureOnly = () => location.protocol === 'https:';

function rbServers() {
  return kept('servers', 86400, async () => {
    const list = await getJSON('https://all.api.radio-browser.info/json/servers');
    const names = [...new Set(list.map(s => s.name).filter(Boolean))];
    // spread the load: start at a random server, keep the rest as fallbacks
    for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
    if (!names.length) throw new Error('Radio Browser lists no servers');
    return names;
  }).catch(() => {
    // the known servers, for the rest of this page (not kept: the next page asks for the list again)
    memo.set('servers', { at: Date.now(), promise: Promise.resolve(RB_FALLBACK) });
    return RB_FALLBACK;
  });
}

/** Tell Radio Browser that one of its stations started playing: its API asks every app to, so that its click counts
 *  (the "most listened" order Dalga's lists and pages use too) follow what people listen to. It counts the station,
 *  once a day per listener; nothing else is sent. Never in the way: a failure is ignored. */
export async function countPlay(st) {
  if (!st?.uuid) return;   // (hand-picked stations aren't Radio Browser's)
  try {
    const [server] = await rbServers();
    await fetch(`https://${server}/json/url/${encodeURIComponent(st.uuid)}`, { mode: 'cors', credentials: 'omit', keepalive: true });
  } catch {}
}

async function rbGet(path, params) {
  let last;
  for (const server of await rbServers()) {
    // a server that doesn't answer is given 8 seconds, then the next one is asked: a city's page waited on one
    // (Radio Browser's list has had a server down) and opened on an empty search
    try { return await getJSON(`https://${server}${path}?${new URLSearchParams(params)}`, 8000); } catch (err) { last = err; }
  }
  throw last || new Error('Radio Browser unavailable');
}

const Q = 'mp3|aac\\+?|he-?aac|opus|ogg|vorbis|flac|hls|hq|lq|hi-?fi|\\d{2,3}\\s*k(?:bps|bit/?s?|b)?';
const QUALITY = new RegExp(`\\b(?:${Q})\\b`, 'gi');
const QUALITY_TAIL = new RegExp(`(?:\\s+(?:${Q}))+\\s*$`, 'i');
const trimJunk = s => s.replace(/^[\s\-_|.]+|[\s\-_|.]+$/g, '');
const isQuality = text => !text.replace(QUALITY, '').replace(/^[\s,/+|-]+|[\s,/+|-]+$/g, '');

/** 'SomaFM Groove Salad (128k MP3)' / 'Deutschlandfunk | DLF | MP3 128k' → drop the stream-quality bits.
 *  Same rules as station_name() in server.py. */
function stationName(raw) {
  let name = trimJunk(String(raw || '').replace(/\s+/g, ' '));
  name = name.replace(/\s*[([]([^)\]]*)[)\]]/g, (m, inner) => (isQuality(inner) ? '' : m));
  const parts = name.split(/\s+[|•·]\s+|\s+-\s+/);
  while (parts.length > 1 && isQuality(parts[parts.length - 1])) {
    parts.pop();
    const last = parts[parts.length - 1];
    name = name.slice(0, name.lastIndexOf(last) + last.length);
  }
  return trimJunk(name.replace(QUALITY_TAIL, '')) || String(raw || '').trim();
}

// Station sites whose domain lapsed (now a casino, a betting app, a parked page, someone else's site, or gone):
// no link to them, nor to an address whose host isn't a domain name ("https://https//…", "vintageradio,ch").
// The same list as data/lapsed_homepages.txt (server.py drops them from the build; tools/seo.py checks the two match),
// for what the player gets from Radio Browser itself and keeps (search, favourites).
const LAPSED = [
  '360africahitz.com',
  '9paradio.com',
  'aloula.sa',
  'angelfmonlinegh.com',
  'antinearadio.com',
  'bamtaarefm.com',
  'bitrecord.one',
  'chinaghana.com',
  'damarturkfm.com',
  'deephouseradio.co',
  'dramaradio.hr',
  'drdicksdubshack.com',
  'emisora.info',
  'escuelagraciayverdad.com',
  'fm101.cn',
  'fresh1059fm.com',
  'infinityradiohn.com',
  'kalaifm.in',
  'kuula-raadiojaama.online',
  'llanerosporvenezuela.com',
  'mysoulfmlive.com',
  'newstalk93fm.net',
  'originalradio.org',
  'p247mix.no',
  'paradise.cw',
  'peoplesradio.fm',
  'plainrock127.xyz',
  'play.jo',
  'radio-rapar.sr',
  'radioadorationmatinale.ci',
  'radiobhumi.fm',
  'radiobienetre.com',
  'radiobizi.com',
  'radioboursiquotfm.com',
  'radiodialoguecitoyens.com',
  'radiogauchafm.com',
  'radiogigantebolivia.com.bo',
  'radiohimalaya.com',
  'radiojehona.al',
  'radionouraleman.com',
  'radiopikan.fr',
  'radioretrobollywood.com',
  'radiorosak.com',
  'rce.cv',
  'rockandpopmdp.com.ar',
  'rsa.cv',
  'rtl.re',
  'smsradio.co.za',
  'tinder.radio',
  'trn.lk',
  'vibras.com.py',
  'zefir-fm.by'
];
export const siteOk = u => { try { const h = new URL(u).hostname.toLowerCase(); return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.(xn--[a-z0-9-]+|[a-z]{2,})$/.test(h)
  && !LAPSED.some(l => h === l || h.endsWith('.' + l)); } catch { return false; } };

const UNPLAYABLE = new Set(['WMA', 'ASF', 'WMV', 'RTMP']);

/** Same as rb_stations() in server.py: one entry per station, playable streams only. */
function rbStations(rows, region) {
  const seen = new Set();
  const out = [];
  for (const r of rows) {
    const url = String(r.url_resolved || r.url || '').trim();
    const name = stationName(r.name);
    const key = name.toLowerCase().replace(QUALITY, '').replace(/[^\p{L}\p{N}]+/gu, '') + '|' + r.countrycode;
    if (!/^https?:\/\//i.test(url) || (secureOnly() && !/^https:/i.test(url)) || !name || seen.has(key) ||
        UNPLAYABLE.has(String(r.codec || '').toUpperCase())) continue;
    seen.add(key);
    const tags = String(r.tags || '').split(',').map(t => t.trim()).filter(Boolean);
    const logo = String(r.favicon || '').trim();
    const home = String(r.homepage || '').trim();
    out.push({
      id: 'rb-' + r.stationuuid, uuid: r.stationuuid, name: name.slice(0, 80),
      country: String(r.countrycode || '').toUpperCase().slice(0, 2), city: String(r.state || '').trim().slice(0, 40),
      genres: tags.slice(0, 3), tags: tags.slice(0, 10).map(t => t.slice(0, 40)),
      stream: url, homepage: home && siteOk(home) ? home : '', codec: r.codec || '', bitrate: r.bitrate || 0, hls: !!r.hls, region,
      logo: /^https?:\/\//i.test(logo) && logo.length < 600 && siteOk(logo) ? logo : '',
    });
  }
  return out;
}

function rbQuery(extra) {
  const q = { hidebroken: 'true', order: 'clickcount', reverse: 'true', ...extra };
  if (secureOnly()) q.is_https = 'true';
  return q;
}

async function rbSearch(params) {
  const q = rbQuery({ limit: String(Math.min(Number(params.limit) || 60, 120)) });
  for (const key of ['name', 'countrycode', 'tag', 'state']) if (params[key]) q[key] = String(params[key]).trim();
  if (q.tag) q.tagExact = 'false';
  const rows = await cached('rb:' + JSON.stringify(q), 600, () => rbGet('/json/stations/search', q));
  return { stations: rbStations(rows, 'search') };
}

// Lists saved in the site by the build (tools/seo.py, write_directory): each country's first page of stations, the
// world's, and the country list. They come from this site, compressed (about 20 KB, where Radio Browser sends the
// same list as about 250 KB from two other servers). Used while under two days old; older ones (no deploy since)
// and missing ones fall back to asking Radio Browser live. They hold https streams only, like an https page asks for.
const SAVED_PAGE = 200;
const SAVED_MAX_AGE = 2 * 86400;
async function savedList(name) {
  try {
    const data = await getJSON(`data/directory/${name}.json`);
    if (Date.now() / 1000 - data.updated < SAVED_MAX_AGE) return data;
  } catch {}
  return null;
}

async function rbCountries() {
  return kept('countries', 12 * 3600, async () => {
    const saved = await savedList('countries');
    if (saved?.countries?.length) return { countries: saved.countries };
    const totals = new Map();
    for (const r of await rbGet('/json/countries', { hidebroken: 'true' })) {
      const code = String(r.iso_3166_1 || '').toUpperCase();
      if (!/^[A-Z]{2}$/.test(code) || !r.stationcount) continue;
      const entry = totals.get(code) || { code, name: String(r.name || code).trim(), count: 0 };
      entry.count += Number(r.stationcount);
      totals.set(code, entry);
    }
    return { countries: [...totals.values()].sort((a, b) => b.count - a.count) };
  });
}

async function rbBrowse(params) {
  const offset = Math.max(0, Number(params.offset) || 0);
  const limit = Math.max(20, Math.min(Number(params.limit) || 200, 300));
  const q = rbQuery({ limit: String(limit), offset: String(offset) });
  const country = String(params.country || '').toUpperCase();
  if (/^[A-Z]{2}$/.test(country)) q.countrycode = country;
  return kept('browse:' + JSON.stringify(q), 1800, async () => {
    if (!offset && limit === SAVED_PAGE) {
      const saved = await savedList(q.countrycode || 'world');
      if (saved?.stations) return { stations: saved.stations, next: saved.next ?? null };
    }
    const rows = await rbGet('/json/stations/search', q);
    return { stations: rbStations(rows, 'atlas'), next: rows.length >= limit ? offset + limit : null };
  });
}
