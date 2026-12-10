// Understanding what a listener typed into search: a station, a genre, a city, a country, or a mix of them
// ("jazz france", "radios in Japan", "Almanya'da rock"). Country names work in every language the page
// speaks, whatever language the page is in, so "Almanya", "Deutschland" and "Germany" all find Germany.

const EXTRA = { ı: 'i', ß: 'ss', ø: 'o', æ: 'ae', œ: 'oe', đ: 'd', ð: 'd', ł: 'l', þ: 'th' };

/** Lower case, no accents, words split by single spaces: "İstanbul'un Sesi" → "istanbul un sesi". */
export function fold(text) {
  return String(text || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[ıßøæœđðłþ]/g, c => EXTRA[c])
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

/** Does `text` contain every word of the query, in any order? Run-together words count too ("powerturk"). */
export function matches(text, query) {
  const hay = fold(text);
  const words = fold(query).split(' ').filter(Boolean);
  if (!words.length) return false;
  if (words.every(w => hay.includes(w))) return true;
  const joined = words.join('');
  return joined.length >= 4 && hay.replace(/ /g, '').includes(joined);
}

// Names people use that aren't a country's name in any of the page's languages.
const ALIASES = {
  US: 'usa, us, u s a, america, united states of america, amerika, abd, estados unidos',
  GB: 'uk, u k, britain, great britain, england, scotland, wales, northern ireland, ingiltere, iskocya, galler',
  NL: 'holland, hollanda',
  TR: 'turkey, turkiye, turkei, turquie, turquia',
  KR: 'korea, south korea, kore, guney kore',
  KP: 'north korea, kuzey kore',
  CZ: 'czech republic, czech, cekya',
  CI: 'ivory coast',
  AE: 'uae, emirates, birlesik arap emirlikleri',
  IR: 'persia',
  MM: 'burma',
  MK: 'macedonia',
  SZ: 'swaziland',
  CV: 'cape verde',
  VA: 'vatican',
  BA: 'bosnia',
  PS: 'palestine',
  CD: 'dr congo, drc',
  KN: 'st kitts',
  LC: 'st lucia',
  VC: 'st vincent',
};

// A country's name in a language, as the browser (or JavaScriptCore, for the brain) knows it; '' if it doesn't.
const browserNames = new Map();
function browserName(lang, code) {
  if (!browserNames.has(lang)) {
    try { browserNames.set(lang, new Intl.DisplayNames([lang], { type: 'region' })); } catch { browserNames.set(lang, null); }
  }
  try { const n = browserNames.get(lang)?.of(code); return n && n !== code ? n : ''; } catch { return ''; }
}

// Words that only say "radio" or "in" around a country: "radios in Japan", "Almanya'da" (→ "almanya da").
const FILLER = new Set(('in from the of at for radio radios radyo radyolar radyolari radyolarini station stations ' +
  'sender senders emisoras emisora stations radiosender da de te ta dan den tan ten daki deki').split(' '));

/**
 * The country names to look for, built once per set of countries and page language.
 * `codes`: the directory's country codes; `langs`: every language the page speaks (the page's own first).
 * `extra`: code → more names (the directory's own English names). `nameOf(lang, code)`: a country's name in a language
 * ('' if unknown); the browser's by default, the website's own where the browser lacks a language (i18n.js regionName).
 */
export function countryIndex(codes, langs, extra = {}, nameOf = browserName) {
  const exact = new Map();    // any name in any language → code
  const near = [];            // [folded name, code] in the page's language and English: for names typed halfway
  const known = new Set(codes);
  const add = (name, code, typeAhead, min = 2) => {
    const f = fold(name);
    if (f.length < min || !known.has(code)) return;
    if (!exact.has(f)) exact.set(f, code);
    if (typeAhead) near.push([f, code]);
  };
  langs.forEach((lang, i) => {
    const own = i === 0 || lang === 'en';
    for (const code of codes) {
      const n = nameOf(lang, code);
      // short names from other languages are left out: Vietnamese "Mỹ" would make "my hits" an American search
      if (n) add(n, code, own, own ? 2 : 4);
    }
  });
  for (const [code, list] of Object.entries(extra)) for (const n of [].concat(list)) add(n, code, true);
  for (const [code, list] of Object.entries(ALIASES)) for (const n of list.split(',')) add(n, code, n.trim().length >= 4);
  return { exact, near };
}

/**
 * Reads a query: { country, rest, restText } where `country` is a country named in it (or null) and `rest`
 * the other words, folded ('' when the query is only a country, give or take "radio" and "in"), with
 * `restText` the same words as typed; `suggest` lists countries whose names start like the query, for
 * half-typed names ("germ", "jap").
 */
export function readQuery(query, index) {
  const typed = String(query || '').normalize('NFC').split(/[^\p{L}\p{M}\p{N}]+/u)
    .map(w => [w, fold(w)]).filter(([, f]) => f);
  const words = typed.map(([, f]) => f);
  const none = { country: null, rest: words.join(' '), restText: typed.map(([w]) => w).join(' '), suggest: [] };
  if (!index || !words.length) return none;
  // the longest run of words that is a country's name: "united states", "bosnia herzegovina", "japan"
  for (let len = Math.min(5, words.length); len >= 1; len--) {
    for (let at = 0; at + len <= words.length; at++) {
      const code = index.exact.get(words.slice(at, at + len).join(' '));
      if (!code) continue;
      const others = [...typed.slice(0, at), ...typed.slice(at + len)].filter(([, f]) => !FILLER.has(f));
      return {
        country: code, rest: others.map(([, f]) => f).join(' '), restText: others.map(([w]) => w).join(' '), suggest: [code],
      };
    }
  }
  const q = words.join(' ');
  if (q.length < 3) return none;
  const suggest = [];
  for (const [name, code] of index.near) {
    if (suggest.includes(code)) continue;
    if (name.startsWith(q) || name.includes(' ' + q)) suggest.push(code);
  }
  return { ...none, suggest };
}
