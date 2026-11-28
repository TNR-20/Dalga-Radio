// The Dalga relay: a small Cloudflare Worker for the online version of Dalga.
//
// A few stations' program guides can't be read by web pages, because their sites don't allow it (CORS):
// TRT, NTV Radyo, BBC and WNYC. This Worker reads them on request, turns them into Dalga's schedule
// format and hands them out with web pages allowed to read them. It serves only these four guides,
// with fixed addresses at the stations: it can't be used to fetch anything else.
//
//   GET /guide/trt?arg=/channel/trt-fm-turkce-pop    TRT (the path of the channel on trtdinle.com)
//   GET /guide/ntv                                   NTV Radyo
//   GET /guide/bbc?arg=bbc_radio_three               BBC (the service id)
//   GET /guide/wnyc?arg=wnyc-fm939                   WNYC / WQXR (the station slug)
//   → { "items": [{ title, start, end, host, desc, subtitle }, ...], "updated": <unix seconds> }
//
// Answers are kept for 10 minutes (in the Worker's memory and, on a custom domain, in Cloudflare's
// cache), so the stations see a handful of requests however many people listen.
// Setup: see "The relay for program guides" in the README. These readers mirror server.py's.

const KEEP_SECONDS = 600;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

// ---------------------------------------------------------------- the same small helpers as server.py

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function clean(text) {
  if (!text) return '';
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
      e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITIES[e.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

const program = (title, start, end, host = '', desc = '', subtitle = '') => ({
  title: clean(title), start: Math.trunc(start), end: Math.trunc(end),
  host: clean(host), desc: clean(desc).slice(0, 400), subtitle: clean(subtitle),
});

/** ISO 8601 with Z, +00:00 or +0000 → unix seconds (NaN when it isn't a time). */
const parseTime = v => Date.parse(String(v).trim().replace(' ', 'T').replace(/([+-]\d\d)(\d\d)$/, '$1:$2')) / 1000;

async function get(url, as = 'json') {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: as === 'json' ? 'application/json' : 'text/html,*/*' } });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return as === 'json' ? res.json() : res.text();
}

// ---------------------------------------------------------------- the four guides

const TR_DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

const GUIDES = {
  trt: {
    arg: /^\/[a-z0-9/-]{1,120}$/,
    async read(path) {
      const data = await get('https://www.trtdinle.com/api/detail?path=' + encodeURI(path));
      const items = [];
      for (const day of data.epg || []) {
        for (const entry of day.epg || []) {
          const start = parseTime(entry.startTime), end = parseTime(entry.endTime);
          if (Number.isFinite(start) && Number.isFinite(end)) items.push(program(entry.name, start, end));
        }
      }
      return items;
    },
  },
  ntv: {
    arg: /^$/,
    async read() {
      // the schedule is in the page's own data: the same weekly list, laid out from yesterday to a week ahead
      const page = await get('https://www.ntvradyo.com.tr/yayin-akisi', 'text');
      const match = page.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      const rows = JSON.parse(match[1]).props.pageProps.data.data;
      const TR = 3 * 3600;   // Türkiye: UTC+3 all year
      const today = new Date(Date.now() + TR * 1000);
      const starts = [];
      for (let offset = -1; offset < 7; offset++) {
        const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + offset));
        const name = TR_DAYS[(day.getUTCDay() + 6) % 7];
        for (const row of rows) {
          if (row.day !== name || !/^\d\d:\d\d$/.test(row.program_time || '')) continue;
          const [hh, mm] = row.program_time.split(':').map(Number);
          const start = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hh, mm) / 1000 - TR;
          const info = row.radio_program || {};
          const hosts = (info.broadcasters || []).map(b => b.name || '').join(', ');
          starts.push([start, row.program_name, hosts, info.program_spot || '']);
        }
      }
      starts.sort((a, b) => a[0] - b[0]);
      const items = [];
      starts.forEach(([start, title, hosts, spot], i) => {
        const end = i + 1 < starts.length ? starts[i + 1][0] : start + 3600;
        if (end > start) items.push(program(title, start, end, hosts, spot));
      });
      return items;
    },
  },
  bbc: {
    arg: /^[a-z0-9_]{2,60}$/,
    async read(service) {
      const data = await get(`https://rms.api.bbc.co.uk/v2/broadcasts/poll/${service}?limit=100`);
      return (data.data || []).map(b => {
        const titles = b.titles || {};
        let secondary = titles.secondary || '';
        if (/^\d\d\/\d\d\/\d{4}/.test(secondary)) secondary = '';   // just a date: not a subtitle
        return program(titles.primary, parseTime(b.start), parseTime(b.end), '', (b.synopses || {}).short, secondary);
      });
    },
  },
  wnyc: {
    arg: /^[a-z0-9-]{2,60}$/,
    async read(slug) {
      const data = await get(`https://api.wnyc.org/api/v1/whats_on/${slug}/`);
      return [data.current_show, ...(data.future || [])]
        .filter(show => show && show.iso_start && show.iso_end)
        .map(show => program(show.title, parseTime(show.iso_start), parseTime(show.iso_end), '', show.description));
    },
  },
};

// ---------------------------------------------------------------- answering

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Max-Age': '86400' };
const answer = (body, status = 200, keep = 0) => new Response(JSON.stringify(body), {
  status,
  headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': keep ? `public, max-age=${keep}` : 'no-store' },
});

const memory = new Map();   // kept while this copy of the Worker stays warm

export default {
  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method !== 'GET') return answer({ error: 'only GET' }, 405);
    const url = new URL(request.url);
    const match = url.pathname.match(/^\/guide\/([a-z]+)\/?$/);
    const guide = match && GUIDES[match[1]];
    if (!guide) return answer({ error: 'unknown guide', guides: Object.keys(GUIDES) }, 404);
    const arg = url.searchParams.get('arg') || '';
    if (!guide.arg.test(arg)) return answer({ error: 'bad arg' }, 400);

    const key = `${match[1]}|${arg}`, now = Date.now() / 1000;
    const kept = memory.get(key);
    if (kept && now - kept.updated < KEEP_SECONDS) return answer(kept, 200, KEEP_SECONDS);
    const cache = typeof caches !== 'undefined' ? caches.default : null;   // Cloudflare's cache (on a custom domain)
    const cacheKey = new Request(`https://dalga-relay.cache/guide/${match[1]}?arg=${encodeURIComponent(arg)}`);
    const hit = cache && await cache.match(cacheKey);
    if (hit) { const res = new Response(hit.body, hit); for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v); return res; }

    try {
      const items = (await guide.read(arg)).sort((a, b) => a.start - b.start);
      const body = { items, updated: Math.trunc(now) };
      memory.set(key, body);
      const res = answer(body, 200, KEEP_SECONDS);
      if (cache) ctx?.waitUntil?.(cache.put(cacheKey, res.clone()));
      return res;
    } catch (err) {
      if (kept) return answer(kept, 200, 60);   // the station's site is having trouble: the last good guide is better than none
      return answer({ error: 'the station\'s guide is unavailable right now' }, 502);
    }
  },
};
