// Icons and record artwork for the 45'lik design.
// All icons share one drawing style: 24px grid, round 2.2px strokes.

const P = {
  antenna: '<circle cx="12" cy="12" r="2"/><path class="w1" d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7"/><path class="w2" d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  arrow: '<path d="M4 12h12M12 6l6 6-6 6"/>',
  newspaper: '<path d="M4 5h12v14H6a2 2 0 0 1-2-2z"/><path d="M16 9h4v8a2 2 0 0 1-2 2h-2"/><path d="M7 9h6M7 12.5h6M7 16h3.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v7.5h14V12"/>',
  star: '<path d="M12 4.2l2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 16l-4.6 2.5.9-5.2-3.8-3.6 5.2-.7z"/>',
  starFill: '<path fill="currentColor" d="M12 4.2l2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 16l-4.6 2.5.9-5.2-3.8-3.6 5.2-.7z"/>',
  external: '<path d="M14 5h5v5M19 5l-8 8M17 14v4.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H10"/>',
  speaker: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5"/>',
  speakerMute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  prev: '<path d="M7 6v12M18 6l-8.5 6L18 18z"/>',
  next: '<path d="M17 6v12M6 6l8.5 6L6 18z"/>',
  play: '<path fill="currentColor" d="M8 5.5v13l10.5-6.5z"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  sax: '<path d="M8.5 3H14M11 3v10.5a3.5 3.5 0 0 0 7 0V11l2.2-2.2"/><path d="M13.6 7.2h.01M13.6 10.4h.01"/>',
  piano: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M7.75 12v7M12 12v7M16.25 12v7"/><path stroke-width="3.4" stroke-linecap="butt" d="M7.75 5v7M12 5v7M16.25 5v7"/>',
  baglama: '<ellipse cx="8.4" cy="15.6" rx="5.2" ry="3.7" transform="rotate(-45 8.4 15.6)"/><path d="M11.9 12.1 20 4M18.5 2.5l3 3"/><circle cx="8" cy="16" r="0.9"/>',
  ud: '<circle cx="9.5" cy="14.5" r="6"/><path d="m13.8 10.2 3.8-3.8 3.4 1.4"/><circle cx="9.5" cy="14.5" r="1.5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2"/><path d="M12 12h.01"/>',
  wave: '<path d="M3 12c1.5-4 3-4 4.5 0s3 4 4.5 0 3-4 4.5 0 3 4 4.5 0"/>',
  tea: '<path d="M8.5 4h7l-1 5c-.3 1.4.3 2.6 1.2 3.4-.9.8-1.5 2-1.2 3.4l.6 2.7H8.9l.6-2.7c.3-1.4-.3-2.6-1.2-3.4.9-.8 1.5-2 1.2-3.4z"/><path d="M5.5 20.5h13"/>',
  shuffle: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.6M9.5 2.8h5M12 2.8V6M18.2 6.6l1.5-1.5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  maracas: '<ellipse cx="8.2" cy="7.6" rx="3.4" ry="4.3" transform="rotate(-18 8.2 7.6)"/><path d="m9.6 11.7 1.9 8.8"/><ellipse cx="16.2" cy="8.6" rx="3.2" ry="4" transform="rotate(16 16.2 8.6)"/><path d="m15.2 12.6-1.5 7.9"/>',
  guitar: '<path d="M13.2 10.8a4.2 4.2 0 0 0-5.9 0 2.6 2.6 0 0 1-2.2.9 3.4 3.4 0 0 0-1.1 5.3l3 3a3.4 3.4 0 0 0 5.3-1.1 2.6 2.6 0 0 1 .9-2.2 4.2 4.2 0 0 0 0-5.9z"/><path d="m12.3 11.7 7.2-7.2M18 3l3 3"/><circle cx="9.6" cy="14.4" r="1"/>',
  candle: '<path d="M12 3c1.3 1.5 2 2.7 2 3.6a2 2 0 0 1-4 0c0-.9.7-2.1 2-3.6z"/><rect x="8.5" y="10.5" width="7" height="10.5" rx="1.2"/>',
  boombox: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M7 8V5.5h10V8"/><circle cx="8" cy="14.5" r="2.6"/><circle cx="16" cy="14.5" r="2.6"/>',
};

// An alternative skin (the pixel page) can draw icons and records its own way.
// The classic page never sets one.
let skin = null;
export function setSkin(s) { skin = s; }

export function icon(name, size = 18, cls = '') {
  if (skin) return skin.icon(name, size, cls);
  return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.note}</svg>`;
}

// ---------------------------------------------------------------- genres → label colours

const INK = '#1F1A16', CREAM = '#F6ECD8';
export const LABELS = {
  pop: { bg: '#E0A630', fg: INK, icon: 'note' },
  rock: { bg: '#2A2420', fg: '#E0A630', ring: '#E0A630', icon: 'bolt' },
  jazz: { bg: '#1E6A65', fg: CREAM, icon: 'sax' },
  classical: { bg: '#2F4A6B', fg: CREAM, icon: 'piano' },
  news: { bg: CREAM, fg: '#D2442A', ring: '#D2442A', icon: 'newspaper' },
  talk: { bg: CREAM, fg: '#D2442A', ring: '#D2442A', icon: 'mic' },
  folk: { bg: '#D2442A', fg: CREAM, icon: 'baglama' },
  'turkish-classical': { bg: '#5A3550', fg: CREAM, icon: 'ud' },
  arabesk: { bg: '#7A2E22', fg: CREAM, icon: 'heart' },
  oldies: { bg: '#E07B39', fg: INK, icon: 'record' },
  electronic: { bg: CREAM, fg: '#B23A22', ring: '#B23A22', icon: 'wave' },
  dance: { bg: CREAM, fg: '#B23A22', ring: '#B23A22', icon: 'wave' },
  chill: { bg: '#9DB394', fg: INK, icon: 'tea' },
  world: { bg: '#9DB394', fg: INK, icon: 'globe' },
  hiphop: { bg: INK, fg: CREAM, ring: CREAM, icon: 'boombox' },
  eclectic: { bg: CREAM, fg: '#5A3550', ring: '#5A3550', icon: 'shuffle' },
  latin: { bg: '#C9542E', fg: '#F6ECD8', ring: '#E0A630', icon: 'maracas' },
  roots: { bg: '#8A6A3B', fg: CREAM, icon: 'guitar' },
  faith: { bg: '#DCCDA8', fg: '#2F4A6B', ring: '#2F4A6B', icon: 'candle' },
  other: { bg: CREAM, fg: INK, ring: INK, icon: 'antenna' },
};

// ---------------------------------------------------------------- directory tags → genres
// Stations from the open directory carry free-text tags in every language
// ("noticias", "regional mexicana", "80er", "türkü"...). Each tag is matched against
// these rules in order; the genre most of a station's tags agree on wins.

// Note: \b only knows ASCII letters, so never end a short word with \b where an
// accented letter can follow ("spa\b" would match "español").
const TAG_RULES = [
  ['pop', /christmas|xmas|weihnacht|navidad|natale|no[eë]l\b|holiday/],   // seasonal hits, not church
  ['faith', /christ(?!mas)|gospel|worship|church|catholi|bible|biblical|islam|quran|qur'an|koran|coran|sufi|tasavvuf|ilahi|\bdini\b|devotion|bhajan|bhakti|kirtan|mantra|religio|spiritual|praise|kirche|evangel|adventist|sermon|hindu|buddhis|jewish|torah|cristã|cristiana|crist[aã]o|radio maria/],
  ['news', /news|haber|noticia|nachrichten|notizie|nieuws|actualit|journal|politic|current affairs|information|\binfos?\b|informa[tc]/],
  ['talk', /talk|sohbet|speech|spoken|podcast|comedy|humor|hablada|cultur|kultur|sport|deport|esporte|football|futbol|f[uú]tbol|soccer|drama|old time radio|\botr\b|audiobook|storytell|entrevista|debate/],
  ['arabesk', /arabesk|fantezi/],
  ['turkish-classical', /t[uü]rk sanat|sanat m[uü]zi|\bsanat\b|makam|fas[ıi]l/],
  ['folk', /t[uü]rk[uü]|halk m[uü]zi|\bhalk\b|folk|country|bluegrass|americana|celtic|irish trad|traditional|volksmusik|blasmusik|heimat|folklor|polka|fado|flamenco|rebetiko|carnatic|bhangra|highlife|soukous|chaabi|gnawa|mugham|meyxana/],
  ['latin', /latin|salsa|cumbia|bachata|merengue|regg?aet[oó]n|tango|\bmpb\b|samba|bossa|sertanej|forr[oó]|pagode|\bax[eé]|\bbanda\b|ranchera|grupera|grupero|norte[nñ]|mariachi|vallenato|tropical|regional mexican|m[uú]sica (regional|mexicana|popular mexicana|tradicional mexicana)|corrido|duranguense|bolero|son cubano|timba|kizomba|zouk|brega/],
  ['hiphop', /hip.?hop|\brap\b|urban|r&b|\brnb\b|r ?n ?b\b|\bsoul|funk|afrobeat|afro.?pop|afro.?fusion|amapiano|\btrap\b|grime|\bdrill\b|dancehall|motown/],
  ['classical', /classical|klassik|klasik|cl[aá]sica\b|classique|classica|musica antica|opera\b|baroque|barock|symphon|orchest|chamber music|choral|early music/],
  ['jazz', /jazz|\bcaz\b|swing|blues|bebop|big band/],
  ['oldies', /oldies|old school|oldschool|old hits|retro|nostal|goldies|classic hits|cl[aá]sicos|recuerdo|evergreen|throwback|flashback|\b[5-9]0'?s\b|\b19[5-9]0'?s\b|\b[5-9]0s[5-9]0s|[5-9]0er\b|anni [5-9]0|\bschlager|\bgold\b/],
  ['rock', /rock|metal|punk|indie|alternativ|grunge|\bemo\b|psychedel|shoegaze|post-punk/],
  ['electronic', /house|techno|electr|\bedm\b|trance|dance|club|disco|dubstep|drum.?(and|n|&).?bass|\bdnb\b|breakbeat|hardstyle|hardcore|garage|progressive|\bdj\b|remix|mashup|synthwave|minimal|psytrance/],
  ['chill', /chill|lounge|ambient|lofi|lo-fi|relax|downtempo|easy listening|smooth|new age|meditat|sleep|instrumental|\bstudy\b|\bcalm\b/],
  ['world', /world ?music|world ?beat|weltmusik|musique du monde|ethnic|reggae|\bska\b|\bafro\b|african|arabic music|oriental|balkan/],
  ['eclectic', /eclectic|freeform|free form|college radio|student radio|campus/],
  ['pop', /\bpop|hits|\bhit ?radio|top ?40|top ?100|top ?hits|\bcharts?\b|adult contemporary|contemporary hit|\bchr\b|\bac\b|mainstream|ballad|balada|rom[aá]nti|love songs|bollywood|filmi|j-?pop|k-?pop|c-?pop|mandopop|cantopop|t[uü]rk[cç]e pop|chanson|canzon|variet[eé]s|musica italiana|dangdut|\bopm\b/],
];

/** Our genre for one free-text tag (or a station name), or null. */
export function tagGenre(tag) {
  const s = String(tag).toLowerCase();
  for (const [genre, re] of TAG_RULES) if (re.test(s)) return genre;
  return null;
}

const genreCache = new WeakMap();
/** A station's main genre (one of LABELS), or null when nothing about it says. */
export function genreOf(st) {
  if (!st) return null;
  if (genreCache.has(st)) return genreCache.get(st);
  let result = null;
  const own = (st.genres || []).find(g => LABELS[g] && g !== 'other');
  if (own && !String(st.id || '').startsWith('rb-')) {
    result = own;                                   // curated: genres are already ours
  } else {
    const tags = st.tags?.length ? st.tags : st.genres || [];
    const score = new Map();
    tags.forEach((tag, i) => {
      const g = tagGenre(tag);
      // earlier tags weigh a little more; religious tags a little more still, so a
      // gospel station with one "pop" tag stays on the Faith shelf
      if (g) score.set(g, (score.get(g) || 0) + (g === 'faith' ? 1.5 : 1) + (tags.length - i) / (tags.length * 10));
    });
    if (score.size) result = [...score].sort((a, b) => b[1] - a[1])[0][0];
    else result = tagGenre(st.name);              // untagged: "Jazz24", "Bollywood Hits", "Nigeria Info"
  }
  // folk outside Türkiye is folk & country, with a guitar instead of a bağlama
  if (result === 'folk' && st.country && st.country !== 'TR') result = 'roots';
  genreCache.set(st, result);
  return result;
}

function hash(str) {
  let h = 0;
  for (const c of str || '') h = (h * 31 + c.codePointAt(0)) >>> 0;
  return h;
}
const PLAIN = ['#E0A630', '#1E6A65', '#D2442A', '#2F4A6B', '#9DB394', '#E07B39', '#5A3550', '#8A6A3B'];

/** Kept for older callers: a genre key that always has a label. */
export function genreKey(st) {
  return genreOf(st) || 'other';
}

/** Label colours for a record. Stations of unknown genre get the plain antenna label in a colour of their own. */
export function labelOf(st) {
  const g = genreOf(st);
  if (g) return LABELS[g];
  const bg = PLAIN[hash(st.id || st.name) % PLAIN.length];
  const dark = !['#E0A630', '#9DB394', '#E07B39'].includes(bg);
  return { bg, fg: dark ? CREAM : INK, icon: 'antenna' };
}

/** A record: black vinyl, coloured centre label with the genre glyph. No text on it. */
export function discSVG(st, cls = 'disc-svg') {
  const s = st ? labelOf(st) : { bg: '#D2442A', fg: CREAM, icon: 'antenna' };
  if (skin) return skin.disc(s, cls, st?.id || '', st);
  return `<svg class="${cls}" viewBox="0 0 160 160" aria-hidden="true">
<circle cx="80" cy="80" r="78" class="vinyl"/>
<circle cx="80" cy="80" r="64" class="groove"/><circle cx="80" cy="80" r="56" class="groove"/>
<path d="M 30 58 A 54 54 0 0 1 56 28" class="sheen"/>
<g class="disc-label">
<circle cx="80" cy="80" r="44" fill="${s.bg}"/>
${s.ring ? `<circle cx="80" cy="80" r="38" fill="none" stroke="${s.ring}" stroke-width="1.5"/>` : ''}
<g transform="translate(67 46) scale(1.08)" fill="none" stroke="${s.fg}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${P[s.icon]}</g>
</g>
<circle cx="80" cy="80" r="3.5" class="hole"/>
</svg>`;
}

/** Tiny record used in the category bar: a black ring around a coloured label with a glyph. */
export function catDisc(labelKey, glyph = true) {
  const s = LABELS[labelKey] || LABELS.pop;
  if (skin) return skin.catDisc(s);
  return `<span class="cat-disc"><span class="cat-label" style="--lb:${s.bg};--lf:${s.fg}${s.ring ? `;--lr:${s.ring}` : ''}">${glyph ? icon(s.icon, 13) : ''}</span></span>`;
}
