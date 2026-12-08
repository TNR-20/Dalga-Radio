// Where the little radio goes next: the place picker, with no DOM, no canvas and no storage, so the same rules run
// on the pixel page (journey.js) and in the app's JavaScriptCore "brain" (app/brain.js), which picks the next place
// with the screen off.
//
//   a word in the title wins ("yağmur" → rain, "İstanbul" → the Bosphorus), if that place belongs where the station is;
//   otherwise songs take turns between places like the station's country and places for its genre, with detours.
//   `seen` (the places visited lately, oldest first) keeps it moving on: the page keeps it in the browser
//   ('dalga:px:seen'), the app in its own store; remember() adds a place the same way the page does.

import { REGIONS, belongs, fold } from './geo.js';

/** How many places `seen` keeps. */
export const SEEN_MAX = 40;
/** `seen` after arriving at `land` (a place is only added once in a row), at most SEEN_MAX long. */
export function remember(seen, land) {
  const list = seen[seen.length - 1] === land ? [...seen] : [...seen, land];
  return list.slice(-SEEN_MAX);
}

// each genre moves through a few lands, one per song (a station's own genre first, then its shelf)
const POOLS = {
  pop: ['city', 'fair', 'beach', 'highway', 'bosphorus', 'boulevard', 'island', 'clouds'], urban: ['city', 'neon', 'highway', 'rock', 'club'],
  news: ['studio', 'tower', 'studio', 'train'], turkish: ['steppe', 'halay', 'bosphorus', 'market', 'cappadocia'],
  arabesk: ['rain', 'bosphorus', 'highway', 'desert', 'cappadocia'], jazz: ['jazz', 'rain', 'boulevard', 'canal'],
  classical: ['concert', 'canal', 'boulevard', 'snow', 'fields', 'blossom'],
  rock: ['rock', 'highway', 'canyon', 'city', 'arctic'], oldies: ['oldies', 'train', 'boulevard', 'sea', 'fields'],
  chill: ['sea', 'synthwave', 'underwater', 'beach', 'space', 'forest', 'clouds', 'blossom'],
  electronic: ['club', 'synthwave', 'neon', 'space', 'city', 'clouds'], dance: ['club', 'synthwave', 'neon', 'city', 'fair'],
  worldmusic: ['market', 'savanna', 'desert', 'steppe', 'halay', 'tuktuk', 'andes', 'jungle', 'terraces'],
  latin: ['beach', 'fair', 'boulevard', 'city', 'jungle', 'andes'], roots: ['forest', 'train', 'steppe', 'fjord', 'fields', 'andes'],
  faith: ['desert', 'steppe', 'snow', 'sea', 'clouds', 'blossom'], other: ['sea', 'space', 'forest', 'fair', 'underwater', 'clouds', 'arctic'],
};
// where the station is and which places belong there: geo.js
// now and then the radio takes a detour to a place it hasn't been lately, somewhere in the same part of the world
// and now and then, at random, somewhere that fits any country at all (space, above the clouds, a synthwave road, the fair,
// a rainy street...), so a listener who stays with one country's stations still gets surprises
const GENERAL = ['space', 'clouds', 'synthwave', 'underwater', 'fair', 'city', 'highway', 'rain', 'oldies'];
// it tops up: only after three songs without one, then even odds, so about one song in five (never a station's first)
const WANDER = ['sea', 'city', 'highway', 'steppe', 'rain', 'oldies', 'snow', 'space', 'underwater', 'neon', 'canal', 'savanna', 'desert', 'canyon', 'fjord', 'boulevard', 'beach', 'forest', 'train', 'fair', 'synthwave', 'market', 'bosphorus', 'blossom', 'terraces', 'jungle', 'andes', 'tuktuk', 'cappadocia', 'clouds', 'arctic', 'island', 'fields'];
// words in a song or programme title that take the radio somewhere ('*' = the word may go on: yağmur, yağmurlar)
const KEYWORDS = [
  ['stadium', 'maç maçı maçın maçta maçlar* mac gol goal* futbol* football* soccer derbi* derby spor* sport* galatasaray* fenerbahçe* beşiktaş* trabzonspor* lig league* naklen*'],
  ['bosphorus', 'istanbul* boğaz* vapur* galata* üsküdar* kadıköy* beyoğlu* bosphorus eminönü* ortaköy*'],
  ['cappadocia', 'kapadokya* cappadocia* göreme* ürgüp* peribaca* balon* balloon*'],
  ['concert', 'symphon* senfoni* orchestr* orkestr* opera operas operası concerto* konçerto* sonata* sonat mozart* beethoven* bach chopin* vivaldi* tchaikovsk* çaykovski* brahms* haydn* schubert* verdi* puccini* debussy* requiem* nocturne* noktürn* philharmon* filarmon* overture* uvertür* adagio* allegro* andante* ballet* bale classical* classique* klassik*'],
  ['club', 'club* clubbing kulüp* disco* disko* techno* tekno* rave raver* dj deejay* remix* edm trance* dancefloor* afterparty*'],
  ['arctic', 'arctic* arktik* polar* kutup* igloo* iglo* penguen* penguin* husky* huskies inuit* iceberg* buzdağ* alaska* greenland* grönland* siberia* sibirya* lapland* laponya* eskimo*'],
  ['blossom', 'sakura* cherry* kiraz* blossom* hanami* kyoto* temple* tapınak* zen bonsai* pagoda* pagod* geisha* samurai* kimono* bahar baharı baharda spring springtime ilkbahar*'],
  ['terraces', 'rice pirinç* çeltik* paddy paddies terrace* teras* bali balinese vietnam* saigon* hanoi* mekong* buffalo* manda pho'],
  ['jungle', 'jungle* cangıl* amazon* amazonas rainforest* parrot* papağan* toucan* tukan* monkey* maymun* tarzan* congo* kongo* borneo* anaconda*'],
  ['andes', 'andes andean llama* lama lamas alpaca* alpaka* peru* inca* inka* machu* condor* kondor* cusco* cuzco* titicaca* quechua* bolivia* charango* pachamama*'],
  ['tuktuk', 'bollywood* india* hindistan* hint delhi* mumbai* bombay* chai masala* holi diwali* divali* raga ragas sitar* tabla punjab* pencap* bhangra* desi kolkata* calcutta* rickshaw* tuktuk* curry* bengal* goa'],
  ['island', 'santorini* mykonos* greece* yunan* ege aegean* sirtaki* zorba* bouzouki* buzuki* ouzo* akdeniz* mediterran* crete* girit* rodos* rhodes* bodrum* çeşme* zeytin* olive* kalimera* cyclad* kiklad* naxos*'],
  ['snow', 'kar karlı kış* snow* winter* ayaz* frozen frost* noel christmas* aralık* december'],
  ['space', 'yıldız* star stars uzay* space* galaxy* galaksi* gezegen* planet* roket* rocket* cosmic* kozmik* evren* universe* astronaut* mars'],
  ['clouds', 'cloud* bulut* gökyüz* sky skies heaven* cennet* angel* melek* dream* rüya* hayal* fly flying flight* uçuş* kanat* wing* paradise* özgür* freedom* free'],
  ['underwater', 'derin* deep okyanus* ocean* balık* fish* sualtı* underwater* mercan* coral* mavi blue'],
  ['beach', 'plaj* beach* tropi* palm* palmiye* reggae* samba* bossa* copacabana* hawai* aloha* caribbean* karayip* rio ipanema* coconut*'],
  ['sea', 'deniz* sea sahil* kumsal* ada adalar* island* martı* dalga* wave* yelken* sail* liman* harbo* kıyı* shore*'],
  ['rain', 'yağmur* rain* storm* fırtına* gözyaş* tears ağla* cry* hüzün* sonbahar* autumn*'],
  ['halay', 'düğün* halay* davul* zurna* horon* kına* gelin* kolbastı* wedding*'],
  ['synthwave', 'synth* retro* 80s 1980* outrun* vapor* cyber* laser* lazer* arcade* atari*'],
  ['neon', 'neon* tokyo* japon* japan* seoul* seul kore* korea* kpop k-pop jpop j-pop anime* osaka* shibuya* hong kong* kawaii*'],
  ['rock', 'rock* metal* ateş* fire burn* scream* çığlık* konser* concert*'],
  ['jazz', 'jazz* caz blues* swing* saksafon* saxophone* piano* piyano*'],
  ['oldies', 'eski* nostalji* hatıra* memory memories remember* yesterday* dün geçmiş* 45lik'],
  ['canal', 'canal* venedik* venice* venezia* amsterdam* gondol* gondola*'],
  ['savanna', 'safari* savan* afrika* africa* aslan* lion* lions zürafa* giraffe* fil elephant* zebra* kenya* serengeti* kilimanjaro*'],
  ['desert', 'çöl* desert* sahra* sahara* deve* camel* kum sand* vaha oasis* mısır egypt* kahire cairo dubai* arabia* bedevi* bedouin*'],
  ['canyon', 'kanyon* canyon* western* kovboy* cowboy* texas* arizona* country route vegas* nashville* desperado* outlaw*'],
  ['fjord', 'fiyort* fjord* norveç* norway* nordic* viking* buzul* glacier* aurora* iceland* izlanda*'],
  ['boulevard', 'paris* bulvar* boulevard* kafe* cafe* café* kahve* coffee* fransız* french* bonjour* bisiklet* bicycle* bike* croissant* parisien*'],
  ['market', 'kapalıçarşı* çarşı* pazar* bazaar* bazar* market* souk* baharat* spice* halı* carpet* kilim* marrakesh* marakeş* misk* lokum*'],
  ['fair', 'lunapark* funfair* fair carnival* karnaval* festival* festiv* circus* sirk* bayram* panayır*'],
  ['train', 'tren* train* trains rail* raylar* istasyon* locomotive* lokomotif* express* ekspres* vagon* garı* gar'],
  ['fields', 'lavanta* lavender* provence* toscana* tuscany* toskana* sunflower* ayçiçe* girasol* tournesol* tulip* lale* vineyard* üzüm* grape* harvest* hasat* meadow* çayır* çiçek* flower* fleur* flores flor bee bees arı honey* farm* çiftlik* tractor* traktör* poppy poppies gelincik* buğday* wheat* tarla* field*'],
  ['forest', 'orman* forest* woods tree* ağaç* yaprak* leaf leaves baykuş* owl kamp* camp* geyik* deer* tilki* fox* wild*'],
  ['highway', 'yol yollar* road* highway* drive* driving araba* otoban* otoyol* ride riding kaç* escape* hız* speed* yolculu* travel*'],
  ['city', 'şehir* city cities downtown* sokak* street* party* parti* dance* dans*'],
  ['steppe', 'dağ* mountain* köy* village* toprak* ova* yayla* rüzgar* wind* anadolu* memleket* bozkır* steppe* horse* horses atlar*'],
];
const MOODS = [
  ['love', 'aşk* love* sevda* sevgili* kalp* heart* gönül* yar yarim* canım* darling* aşkım* amor* amour* liebe* sevgi* seviyorum*'],
  ['night', 'gece* night* midnight* karanlık* dark* moonlight* mehtap*'],
  ['sun', 'güneş* sun sunny sunshine* summer* yaz gündüz* sabah* morning*'],
];
const wordRe = list => new RegExp(list.split(' ').map(w => {
  const pre = w.endsWith('*'), base = fold(pre ? w.slice(0, -1) : w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return pre ? `(?<![a-z0-9])${base}` : `(?<![a-z0-9])${base}(?![a-z0-9])`;
}).join('|'));
const KEY_RES = KEYWORDS.map(([land, w]) => [land, wordRe(w)]);
const MOOD_RES = MOODS.map(([mood, w]) => [mood, wordRe(w)]);

export const songText = info => (info.track ? [info.track.artist, info.track.title].filter(Boolean).join(' — ') : '');
/** The word as it appears in the title ("Yağmur"), for the caption that says why we're here. */
function found(low, m) {
  const end = low.indexOf(' ', m.index + m[0].length);
  const w = low.slice(m.index, end < 0 ? undefined : end).replace(/[^\p{L}\p{N}'’-]+$/u, '');
  return w ? w[0].toLocaleUpperCase('tr') + w.slice(1) : m[0];
}
/**
 * Where the next song goes. `seen` is the list of places visited lately (oldest first): among the places that fit,
 * the one not seen for longest wins, so a long listen keeps moving on instead of going round the same few.
 */
export function chooseScene(info, chapter, prev, seen = []) {
  const text = [info.track?.title, info.track?.artist, info.program?.title].filter(Boolean).join(' · ');
  const low = text.toLocaleLowerCase('tr'), f = fold(low);
  const mood = {};
  let why = null;
  for (const [k, re] of MOOD_RES) { const m = re.exec(f); if (m) { mood[k] = true; why ??= found(low, m); } }
  const st = info.station, country = st?.country || '';
  for (const [land, re] of KEY_RES) { if (!belongs(land, st)) continue; const m = re.exec(f); if (m) return { land, why: found(low, m), mood }; }
  // no word to go by: songs alternate between places that look like the station's country and places for its genre,
  // and every sixth song (every third without a home country) is a detour; all of them in the station's part of the world.
  // When the last three songs went nowhere that fits anywhere, there's an even chance this one does.
  const region = REGIONS[country];
  const pool = POOLS[info.genre] || POOLS[info.category] || POOLS.other;
  const general = chapter > 0 && !seen.slice(-3).some(l => GENERAL.includes(l)) && Math.random() < 0.5;
  let list = (general ? GENERAL : chapter % (region ? 6 : 3) === (region ? 5 : 2) ? WANDER : region && chapter % 2 === 0 ? region : pool).filter(l => belongs(l, st));
  if (list.length < 2) list = [...new Set([...(region || []), ...pool, ...WANDER])].filter(l => belongs(l, st));
  // somewhere never seen yet if there is one, else one of the few seen longest ago (so the order doesn't settle into a loop)
  const ago = land => { const i = seen.lastIndexOf(land); return i < 0 ? Infinity : seen.length - i; };
  const fits = shuffled(list).filter(l => l !== prev || list.length < 2).sort((a, b) => ago(b) - ago(a));
  const fresh = fits.filter(l => ago(l) === Infinity);
  const choice = fresh.length ? fresh : fits.slice(0, Math.max(1, Math.ceil(fits.length / 3)));
  return { land: choice[Math.floor(Math.random() * choice.length)], why, mood };
}
function shuffled(list) {
  const a = [...new Set(list)];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
