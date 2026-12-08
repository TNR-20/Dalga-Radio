// Where a station is, and which of the pixel places belong there.
//
//   the country:  each country has its own home places (REGIONS) and belongs to a part of the world (ZONES);
//                 places tied to a culture or climate only fit their parts of the world (LAND_ZONES).
//   the city:     for the bigger countries, the station's city or region (its free-text `city`) is looked up in that
//                 country's table in places/ (loaded when one of its stations plays), which says what's really around
//                 it: the coast, palm beaches, snow, red canyons, fjords...
//                 A place that needs one of those (NEEDS) only shows up where it's there: no sea in Madrid or Ankara,
//                 no snow in Miami, the Eiffel tower only in Paris. Türkiye is mapped province by province here.

import { COUNTRIES } from './places/index.js';

/** Fold Turkish and accented letters so "Yağmur", "yagmur" and "YAĞMUR" all match. */
export const fold = s => s.replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u').normalize('NFD').replace(/\p{M}/gu, '');

// ---------------------------------------------------------------- countries

// the station's country: every other song takes the radio somewhere that looks like home for that station
const REGION_LIST = [
  ['TR', 'bosphorus market steppe cappadocia sea island halay fields train snow forest beach'], ['AZ', 'market sea city steppe'], ['GE AM', 'market snow forest city'],
  ['US', 'canyon highway city train fields'], ['MX', 'canyon fair beach jungle'], ['CA', 'forest fjord snow city arctic'],
  ['GB IE', 'train rain city canal fields'], ['FR', 'boulevard train beach fields'], ['BE NL', 'canal boulevard train fields'], ['DK', 'canal boulevard sea'],
  ['ES PT', 'boulevard beach fair fields island'], ['IT', 'canal boulevard beach fields island'], ['GR CY HR MT', 'island sea beach boulevard'],
  ['DE AT CH CZ PL SK', 'train forest snow fields'], ['HU RO BG', 'fields train forest'], ['UA', 'steppe fields train snow'],
  ['RU', 'steppe train snow arctic'], ['KZ MN', 'steppe train snow'], ['UZ KG TJ TM', 'market steppe desert snow'], ['GL', 'arctic fjord snow'],
  ['NO SE FI IS', 'fjord forest snow arctic'], ['NZ', 'fjord forest sea'], ['AU', 'canyon beach sea'],
  ['JP KR', 'neon blossom city synthwave'], ['CN TW', 'neon blossom terraces city'], ['HK SG', 'neon city sea'],
  ['TH VN LA KH MM', 'terraces beach neon jungle'], ['PH ID MY', 'terraces beach jungle neon'],
  ['IN', 'tuktuk market train desert'], ['PK BD LK', 'tuktuk market train city'], ['NP BT', 'tuktuk terraces snow'], ['EG SD', 'desert market city'], ['MA DZ TN', 'market desert beach'],
  ['AE SA QA KW OM BH', 'desert city beach'], ['LB IL JO SY IQ', 'market sea desert'], ['IR', 'market desert snow city'],
  ['KE TZ UG ET ZA ZW', 'savanna beach city'], ['NG GH SN CI', 'savanna beach city'], ['CM CD CG GA', 'jungle savanna beach'], ['ML NE TD MR', 'desert savanna city'],
  ['BR CO VE', 'beach jungle fair city'], ['CU DO PR JM', 'beach fair city'], ['PE BO EC', 'andes jungle city'],
  ['CL', 'andes fjord canyon'], ['AR', 'boulevard andes fjord'], ['UY', 'boulevard beach fields'],
];
export const REGIONS = Object.fromEntries(REGION_LIST.flatMap(([codes, lands]) => codes.split(' ').map(k => [k, lands.split(' ')])));
// which part of the world each country is in...
const ZONE_LIST = [
  ['tr', 'TR'], ['caucasus', 'AZ GE AM'], ['ru', 'RU'], ['centralasia', 'KZ KG UZ TJ TM MN AF'],
  ['nordic', 'NO SE FI IS DK GL FO AX SJ'],
  ['eu', 'GB IE FR BE NL LU DE AT CH LI PL CZ SK HU SI UA BY MD RO BG LT LV EE RS BA MK XK IM JE GG'],
  ['med', 'ES PT IT GR CY MT HR ME AL SM VA MC AD GI'],
  ['mena', 'EG MA DZ TN LY SD EH AE SA QA KW OM BH YE LB IL PS JO SY IQ IR'],
  ['subsaharan', 'NG GH SN CI CM KE TZ UG ET ZA ZW CD CG GA AO MZ RW BI ZM MW BW NA LS SZ MG MU SC KM DJ SO ER SS CF TD NE ML BF BJ TG LR SL GN GW GM CV ST GQ MR RE YT'],
  ['southasia', 'IN PK BD LK NP BT MV'], ['eastasia', 'JP KR KP CN TW HK MO'], ['seasia', 'TH VN LA KH MM PH ID MY SG BN TL'],
  ['northam', 'US CA BM PM'],
  ['latam', 'MX GT BZ SV HN NI CR PA CU DO PR JM HT BS BB TT GD LC VC AG DM KN AW CW BQ SX GP MQ GF KY AI VG VI TC MS BL MF CO VE EC PE BO CL AR UY PY BR GY SR FK'],
  ['oceania', 'AU NZ PG FJ SB VU NC PF WS TO KI TV NR PW FM MH GU MP AS CK NU'],
];
export const ZONES = Object.fromEntries(ZONE_LIST.flatMap(([zone, codes]) => codes.split(' ').map(k => [k, zone])));
// ...and where each place belongs (parts of the world, or single countries). Places not listed fit anywhere:
// the sea, the city, the highway, rain, jazz, rock, the old tram, the fair, synthwave, space, underwater, the clouds,
// the studio, the stadium, the concert hall and the club. A place in a country's own list above fits it
// (as long as its city has what that place needs).
const LAND_ZONES = {
  bosphorus: 'TR', halay: 'TR', cappadocia: 'TR', island: 'med TR',
  steppe: 'tr caucasus centralasia ru UA', market: 'tr mena southasia caucasus centralasia',
  desert: 'mena centralasia IN ML NE TD MR', savanna: 'subsaharan', jungle: 'latam subsaharan seasia southasia oceania',
  canyon: 'northam MX AU', fjord: 'nordic CA US CL AR NZ', arctic: 'nordic RU CA US',   // (in the US only Alaska has them, see places/US.js)
  canal: 'eu nordic IT', boulevard: 'eu med AR UY', fields: 'eu med nordic ru caucasus tr northam oceania southasia AR UY',
  forest: 'eu med nordic ru caucasus tr northam eastasia southasia centralasia NZ', snow: 'eu med nordic ru centralasia caucasus tr northam eastasia NP BT IR CL AR NZ',
  train: 'eu med nordic ru centralasia caucasus tr northam latam southasia eastasia oceania',
  beach: 'med mena subsaharan southasia seasia latam oceania caucasus US tr',
  neon: 'eastasia seasia', blossom: 'eastasia', terraces: 'seasia eastasia southasia MG', andes: 'PE BO EC CL AR CO', tuktuk: 'southasia',
};
const ZONED = Object.fromEntries(Object.entries(LAND_ZONES).map(([land, list]) => [land, new Set(list.split(' '))]));
// no sea, beach or island village for a country without a coast
const LANDLOCKED = new Set('AT CH CZ SK HU RS MK XK BY MD LU LI AD SM VA KZ KG UZ TJ TM AF MN AM NP BT LA ET UG RW BI SS CF TD NE ML BF ZM ZW MW BW LS SZ BO PY'.split(' '));
const COASTAL = new Set(['sea', 'beach', 'island', 'underwater', 'bosphorus']);

// ---------------------------------------------------------------- cities

// what a place needs to be around the station (a trait of its city or region, see places.js)
const NEEDS = {
  sea: 'coast', underwater: 'coast', beach: 'beach', island: 'island', snow: 'snow', forest: 'forest', fields: 'fields',
  canyon: 'canyon', arctic: 'arctic', fjord: 'fjord', jungle: 'jungle', andes: 'andes', canal: 'canal', desert: 'desert',
  savanna: 'savanna', steppe: 'steppe', terraces: 'terraces', bosphorus: 'istanbul', cappadocia: 'cappadocia', halay: 'halay',
};

// Türkiye, province by province: its geographical region, '+' when it's on the coast (aliases after '/'),
// and well-known districts, so a station in Bağcılar or Ardeşen still finds its province
const TR_PROVINCES = {
  marmara: 'istanbul+ tekirdag+ kocaeli/izmit+ sakarya/adapazari+ yalova+ bursa+ balikesir+ canakkale+ edirne kirklareli bilecik',
  ege: 'izmir+ aydin+ mugla+ manisa denizli usak kutahya afyonkarahisar/afyon',
  akdeniz: 'antalya+ mersin/icel+ adana+ hatay/antakya/iskenderun+ osmaniye kahramanmaras/maras isparta burdur',
  karadeniz: 'zonguldak+ bartin+ kastamonu+ sinop+ samsun+ ordu+ giresun+ trabzon+ rize+ artvin+ duzce+ karabuk bolu amasya tokat corum gumushane bayburt',
  icanadolu: 'ankara konya kayseri eskisehir sivas yozgat aksaray nevsehir nigde kirsehir kirikkale cankiri karaman',
  dogu: 'erzurum kars van malatya elazig agri erzincan tunceli bingol mus bitlis hakkari igdir ardahan',
  guneydogu: 'gaziantep/antep sanliurfa/urfa diyarbakir mardin batman siirt sirnak adiyaman kilis',
};
const TR_DISTRICTS = {
  istanbul: 'kadikoy besiktas uskudar sisli beyoglu bakirkoy fatih kartal pendik maltepe atasehir beylikduzu esenyurt bagcilar avrupa anadolu',
  ankara: 'cankaya kecioren yenimahalle etimesgut sincan', izmir: 'karsiyaka bornova konak buca cesme', mugla: 'bodrum marmaris fethiye dalaman',
  aydin: 'kusadasi didim nazilli', balikesir: 'ayvalik bandirma edremit', antalya: 'alanya manavgat kemer', rize: 'ardesen', van: 'ercis',
  sanliurfa: 'viransehir siverek', hatay: 'samandag defne', mersin: 'tarsus silifke', kocaeli: 'gebze', bursa: 'inegol mudanya gemlik', denizli: 'pamukkale',
};
/** Türkiye's provinces, written as places.js entries: the Bosphorus only in İstanbul, the sea only on the coast... */
function turkey() {
  const AEGEAN = new Set(['izmir', 'aydin', 'mugla', 'canakkale', 'balikesir']), METRO = new Set(['istanbul', 'ankara', 'izmir']), places = [];
  for (const [region, list] of Object.entries(TR_PROVINCES)) for (const item of list.split(' ')) {
    const names = item.replace('+', '').split('/'), name = names[0], coast = item.endsWith('+'), warm = coast && (region === 'akdeniz' || region === 'ege');
    const traits = METRO.has(name) ? [] : ['fields'];   // no tractor through the fields for İstanbul, Ankara or İzmir
    if (coast) traits.push('coast'); else traits.push('steppe');
    if (warm) traits.push('beach');
    if (AEGEAN.has(name)) traits.push('island');
    if (region === 'icanadolu') traits.push('cappadocia');
    if (['icanadolu', 'dogu', 'guneydogu', 'akdeniz'].includes(region) || name === 'istanbul') traits.push('halay');
    if (!['icanadolu', 'guneydogu'].includes(region)) traits.push('forest');
    if (!warm && region !== 'guneydogu') traits.push('snow');
    if (name === 'istanbul') traits.push('istanbul');
    places.push([[...names, ...(TR_DISTRICTS[name] || '').split(' ').filter(Boolean)].join('|'), traits.join(' ')]);
  }
  return { _: 'coast steppe halay forest fields snow', places };   // a Turkish station with no city: none of the places tied to one
}

// the country tables are loaded one at a time, when a station from there plays; until one arrives (a moment), its
// stations only get the places that need nothing around them, so nothing out of place shows up while it loads
const HAS = new Set(COUNTRIES.split(' ')), LOADED = {}, LOADING = {}, PENDING = new Set();
/** Load a country's city table (a few KB). Resolves when it's there. */
export function loadPlaces(country) {
  if (!HAS.has(country) || LOADED[country]) return Promise.resolve();
  return (LOADING[country] ??= import(`./places/${country}.js`).then(m => {
    LOADED[country] = m.default; delete TABLES[country];
    for (const k of placeCache.keys()) if (k.startsWith(country + '|')) placeCache.delete(k);
  }).catch(() => { HAS.delete(country); delete LOADING[country]; }));
}
/** Hand a country's table in directly (`table` is its file's default export), for a host that can't import() the
 *  file, like the app's brain in JavaScriptCore. Like loadPlaces, but at once. */
export function addPlaces(country, table) {
  HAS.add(country); LOADED[country] = table; delete TABLES[country];
  for (const k of placeCache.keys()) if (k.startsWith(country + '|')) placeCache.delete(k);
}
// the big cities: a station there doesn't drive a tractor through the fields, even if its region is farmland
// (matched as the name the station gives: "Madrid" is the city, "Comunidad de Madrid" the region with its fields)
const METRO_LIST = {
  US: 'new york|new york city|nyc|manhattan|brooklyn|bronx|queens|los angeles|chicago|houston|dallas|fort worth|philadelphia|washington dc|washington d c|miami|atlanta|boston|phoenix|san francisco|oakland|san jose|detroit|seattle|san diego|minneapolis|denver|baltimore|las vegas|tampa|orlando|st louis|saint louis|charlotte|san antonio|austin|pittsburgh|portland|sacramento|cleveland|cincinnati|kansas city|columbus|indianapolis|nashville|new orleans|salt lake city|milwaukee',
  CA: 'toronto|montreal|montréal|vancouver|calgary|ottawa|edmonton|winnipeg|quebec city|mississauga',
  MX: 'ciudad de mexico|mexico city|cdmx|distrito federal|guadalajara|monterrey|puebla|tijuana|leon|ciudad juarez',
  BR: 'sao paulo|rio de janeiro|belo horizonte|brasilia|porto alegre|recife|salvador|fortaleza|curitiba|belem|goiania|campinas|manaus',
  AR: 'buenos aires|ciudad autonoma de buenos aires|caba|capital federal|cordoba|rosario', CL: 'santiago|santiago de chile',
  CO: 'bogota|medellin|cali|barranquilla', PE: 'lima', VE: 'caracas|maracaibo', EC: 'guayaquil|quito', UY: 'montevideo', DO: 'santo domingo', CU: 'la habana|havana',
  GB: 'london|birmingham|manchester|glasgow|leeds|liverpool|newcastle|sheffield', IE: 'dublin',
  FR: 'paris|lyon|marseille|lille|toulouse|bordeaux|nice', DE: 'berlin|hamburg|munchen|munich|koln|cologne|frankfurt|stuttgart|dusseldorf|essen|dortmund',
  ES: 'madrid|barcelona|valencia|sevilla|seville', IT: 'roma|rome|milano|milan|napoli|naples|torino|turin', PT: 'lisboa|lisbon|porto',
  NL: 'amsterdam|rotterdam|den haag|the hague', BE: 'brussel|bruxelles|brussels|antwerpen|antwerp', AT: 'wien|vienna', CH: 'zurich|geneve|geneva',
  CZ: 'praha|prague', HU: 'budapest', PL: 'warszawa|warsaw|krakow|lodz|wroclaw', RO: 'bucuresti|bucharest', BG: 'sofia|софия', GR: 'athens|athina|αθηνα|thessaloniki',
  RS: 'beograd|belgrade|београд', UA: 'kyiv|kiev|київ|kharkiv|odesa|odessa', BY: 'minsk|минск', SE: 'stockholm', NO: 'oslo', DK: 'kobenhavn|copenhagen', FI: 'helsinki',
  RU: 'moscow|moskva|москва|saint petersburg|st petersburg|sankt peterburg|санкт петербург|novosibirsk|новосибирск|yekaterinburg|ekaterinburg|kazan|nizhny novgorod',
  EG: 'cairo|alexandria|giza', SA: 'riyadh|jeddah', AE: 'dubai|abu dhabi', IR: 'tehran|mashhad|isfahan', IL: 'tel aviv|jerusalem', IQ: 'baghdad', MA: 'casablanca', DZ: 'alger|algiers',
  NG: 'lagos|abuja|kano|ibadan', KE: 'nairobi', ZA: 'johannesburg|cape town|durban|pretoria', ET: 'addis ababa', GH: 'accra|kumasi',
  IN: 'delhi|new delhi|mumbai|bombay|kolkata|calcutta|chennai|madras|bengaluru|bangalore|hyderabad|ahmedabad|pune', PK: 'karachi|lahore|islamabad', BD: 'dhaka',
  CN: 'beijing|shanghai|guangzhou|shenzhen|chengdu|chongqing|tianjin|wuhan|xian|hangzhou|nanjing', JP: 'tokyo|osaka|yokohama|nagoya|kobe|sapporo|fukuoka',
  KR: 'seoul|busan|incheon', TW: 'taipei|kaohsiung|taichung', PH: 'manila|quezon city|makati|cebu city|davao city', ID: 'jakarta|surabaya|bandung|medan',
  TH: 'bangkok', VN: 'hanoi|ho chi minh|ho chi minh city|saigon', MY: 'kuala lumpur', AU: 'sydney|melbourne|brisbane|perth|adelaide', NZ: 'auckland',
};
const words = s => String(s || '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const lower = s => fold(String(s || '').toLocaleLowerCase('tr'));
const METROS = Object.fromEntries(Object.entries(METRO_LIST).map(([cc, list]) => [cc, new Set(list.split('|').map(x => words(lower(x))))]));
const TABLES = {};
function table(country) {
  if (country in TABLES) return TABLES[country];
  if (HAS.has(country) && !LOADED[country]) { loadPlaces(country); return PENDING; }
  const src = country === 'TR' ? turkey() : LOADED[country];
  if (!src) return (TABLES[country] = null);
  const entries = [], metros = METROS[country];
  for (const [aliases, traits] of src.places) {
    const set = new Set(traits.split(' ').filter(Boolean)), city = new Set([...set].filter(t => t !== 'fields'));
    for (const a of aliases.split('|')) {
      const upper = a === a.toUpperCase() && /\p{Lu}/u.test(a);
      entries.push({ key: ` ${upper ? words(a) : words(lower(a))} `, upper, set: metros?.has(words(lower(a))) ? city : set, len: a.length });
    }
  }
  entries.sort((a, b) => b.len - a.len);
  return (TABLES[country] = { entries, fallback: new Set((src._ || '').split(' ').filter(Boolean)) });
}
const placeCache = new Map();
/** What's around the station (a Set of traits), or null where we only know the country. */
export function placeTraits(st) {
  const country = st?.country || '', t = table(country);
  if (!t || t === PENDING) return t ? PENDING : null;
  const k = `${country}|${st.city || ''}`;
  if (!placeCache.has(k)) {
    // the place named first wins ("Tacoma, Washington" is Tacoma), and of two starting at the same word the longer one
    // ("West Virginia", not "Virginia"); entries are sorted longest first, so a strict < keeps the longer
    const raw = ` ${words(st.city)} `, low = ` ${words(lower(st.city))} `;
    let best = null, at = Infinity;
    for (const e of t.entries) { const i = (e.upper ? raw : low).indexOf(e.key); if (i >= 0 && i < at) { best = e; at = i; } }
    placeCache.set(k, (best || { set: t.fallback }).set);
  }
  return placeCache.get(k);
}

/**
 * Does this place belong where the station is? Its country's part of the world, no sea without a coast, and, where the
 * city is known, what's really around it. (A station with no known country only gets the places that fit anywhere.)
 */
export function belongs(land, st) {
  const country = st?.country || '';
  const need = NEEDS[land], traits = need && placeTraits(st);
  if (traits ? !traits.has(need) : COASTAL.has(land) && LANDLOCKED.has(country)) return false;   // (a city table knows better: Aktau is on the Caspian)
  const set = ZONED[land];
  if (!set || REGIONS[country]?.includes(land)) return true;
  return !!country && (set.has(country) || set.has(ZONES[country]));
}
