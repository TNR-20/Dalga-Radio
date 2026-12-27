// UI strings. English is built in and is the fallback for every other language (js/lang/<code>.js).
const EN = {
  sleepTimer: 'Sleep timer',
  search: 'Search stations',
  searchPh: 'Search a station, genre or country…',
  closeSearch: 'Close search',
  searchLocal: 'In your lists',
  searchWorld: 'From around the world',
  searchCountries: 'Countries',
  searchHint: 'Type a station name, a genre like jazz or rock, a city or a country.',
  searchNone: 'Nothing found.',
  seeAll: 'See all',
  stationsN: '{n} stations',
  stationsN_one: '{n} station',
  nextColon: 'Next: {title}',
  wholeDay: 'See the whole day',
  lessDay: 'Show less',
  cat_pop: 'Pop', cat_news: 'News', cat_news_long: 'News & talk', cat_turkish: 'Turkish music',
  cat_arabesk: 'Arabesk', cat_jazz: 'Jazz & classical', cat_rock: 'Rock', cat_rock_long: 'Rock & alternative',
  cat_oldies: 'Oldies', cat_chill: 'Chill', cat_chill_long: 'Chill & electronic',
  cat_urban: 'Hip-hop & R&B', cat_world: 'World music', cat_latin: 'Latin', cat_roots: 'Folk & country',
  cat_faith: 'Faith', cat_faith_long: 'Faith & spiritual', cat_other: 'Other', cat_other_long: 'More stations',
  sceneLabel: 'Pixel scene: {scene}. It moves with the music.',
  sceneHint: 'Tap the scene',
  scene_sea: 'a little radio sailing the sea', scene_city: 'a little radio skating through the city at night',
  scene_tower: 'a little radio walking past radio towers', scene_steppe: 'a little radio flying a kite over Anatolian hills',
  scene_rain: 'a little radio under an umbrella in the rain', scene_jazz: 'a little radio strolling down a jazz street',
  scene_rock: 'a little radio crowd-surfing at a festival', scene_oldies: 'a little radio riding the old tram',
  pxNew: 'The radio got {item}!',
  scene_bosphorus: 'a little radio on a Bosphorus ferry', scene_highway: 'a little radio driving down the highway', scene_space: 'a little radio flying through space',
  scene_underwater: 'a little radio in a submarine', scene_halay: 'a little radio leading the halay at a village wedding', scene_studio: 'a little radio on air in a studio',
  scene_stadium: 'a little radio dribbling in a stadium', scene_snow: 'a little radio sledding in the snow',
  capSong: 'Now playing', capShow: 'On air', capPlace: 'Broadcasting from', capUnlock: 'Unlocked', capBecause: '“{word}” in the title',
  capStory: 'Meanwhile',
  displayBtn: 'Display settings', dispTheme: 'Theme', dispLight: 'Light', dispDark: 'Dark',
  displayTitle: 'Display',
  dispText: 'Text',
  dispPixel: 'Pixel',
  dispReadable: 'Readable',
  dispSize: 'Text size',
  dispSizeM: 'Normal text',
  dispSizeL: 'Large text',
  dispSizeXL: 'Extra large text',
  dispMotion: 'Motion',
  dispFull: 'Full',
  dispCalm: 'Calm',
  dispFullHint: 'Everything moves with the music.',
  dispCalmHint: 'No shaking or flashes, and a slower scene.',
  dispFrameRate: 'Frame rate',
  dispFps60: '60 fps',
  dispFps30: '30 fps',
  dispContrast: 'High contrast',
  dispContrastSub: 'Black, white and yellow',
  dispSpeak: 'Read captions aloud',
  dispSpeakSub: 'Song changes and new items, for screen readers',
  pxNext: 'Next: {name}',
  pxPrev: 'Previous: {name}',
  scene_neon: 'a little radio on a scooter down a neon alley in the rain',
  scene_canal: 'a little radio in a boat on a canal between gabled houses',
  scene_savanna: 'a little radio on safari across the savanna',
  scene_desert: 'a little radio riding a camel over the dunes',
  scene_canyon: 'a little radio driving through red canyons',
  scene_fjord: 'a little radio paddling a kayak down a fjord',
  scene_boulevard: 'a little radio cycling down a café boulevard',
  scene_beach: 'a little radio in a straw hat on a tropical beach',
  scene_forest: 'a little radio walking through the forest with a lantern',
  scene_train: 'a little radio driving a steam train through the countryside',
  scene_fair: 'a little radio at the fair, holding a balloon',
  scene_synthwave: 'a little radio driving a neon road toward a striped sun',
  scene_market: 'a little radio strolling through a covered market',
  scene_blossom: 'a little radio with a paper parasol in a temple garden in blossom',
  scene_terraces: 'a little radio riding a water buffalo past rice terraces',
  scene_jungle: 'a little radio paddling a canoe down a rainforest river',
  scene_andes: 'a little radio riding a llama through the Andes',
  scene_tuktuk: 'a little radio driving an auto-rickshaw down a busy street',
  scene_cappadocia: 'a little radio in a hot-air balloon over the fairy chimneys of Cappadocia',
  scene_clouds: 'a little radio riding a paper plane above the clouds',
  scene_arctic: 'a little radio on a dog sled across the Arctic ice',
  scene_concert: 'a little radio conducting an orchestra in a concert hall',
  scene_club: 'a little radio playing the music as the DJ in a dance club',
  scene_island: 'a little radio riding a donkey through a white island village',
  scene_fields: 'a little radio driving a tractor past fields of flowers',
  story_storm_start: 'Dark clouds over {place}. Here comes a storm!',
  story_storm_end_day: 'The storm is over. Look, a rainbow!',
  story_storm_end_night: 'The storm is over. The stars are back.',
  story_meteors_start: 'A meteor shower! Tap a falling star to make a wish.',
  story_meteors_wish: 'Wish made. Don’t tell anyone!',
  story_lanterns_start: 'Sky lanterns are rising over {place}. Tap one to light it up.',
  story_lanterns_wish: 'Every lantern carries somebody’s wish.',
  story_balloons_start: 'A hot-air balloon festival over {place}!',
  story_friend_start: 'Another little radio is going the same way. Friends!',
  story_friend_end: 'Your new friend waves goodbye.',
  story_parade_band: 'A parade in {place}! Everyone’s out on the street.',
  story_parade_dragon: 'A dragon dance is winding down the street!',
  story_parade_samba: 'Carnival! Samba dancers are coming through.',
  story_busker_start: 'A street musician is playing on the corner. Tap the hat to leave a tip.',
  story_busker_tip: 'Thank you! The musician bows and plays even better.',
  story_snack_noodles: 'Something smells delicious. Noodle stop!',
  story_snack_tea: 'Tea break! A little glass of tea at the stall.',
  story_snack_icecream: 'An ice-cream cart! Just one scoop… or two.',
  story_snack_candy: 'Cotton candy! Pink and fluffy.',
  story_snack_crepe: 'A crêpe stand! Warm and sweet.',
  story_snack_yum: 'Yum! Back on the road.',
  story_photo_start: 'A tourist wants a photo with the radio. Say cheese!',
  story_photo_done: 'Click! That one’s going on the fridge.',
  story_puddle_start: 'A big puddle ahead! Tap to jump in.',
  story_puddle_splash: 'Splash! Totally worth it.',
  story_fishing_start: 'Time for a little fishing.',
  story_fishing_bite: 'Something’s biting! Tap to reel it in.',
  story_fishing_fish: 'Caught a fish! Back into the water it goes.',
  story_fishing_boot: 'Just an old boot. Maybe next time.',
  story_bottle_start: 'Something is floating this way… a bottle! Tap it.',
  story_bottle_open: 'The message in the bottle says: “{title}”',
  story_gondola_start: 'A gondolier glides by, singing along.',
  story_flowers_start: 'A boat full of flowers is on its way to the market.',
  story_caravan_start: 'A camel caravan is crossing the dunes.',
  story_sandstorm_start: 'A sandstorm! Hold on tight.',
  story_sandstorm_end: 'The dust settles. Clear skies again.',
  story_waterhole_start: 'Animals are gathering at the waterhole. Let’s stop and watch.',
  story_waterhole_end: 'Time to go. Bye, everyone!',
  story_migration_herd: 'The great migration! The whole savanna is on the move.',
  story_migration_horses: 'Wild horses are galloping across the plain!',
  story_sheep_start: 'A flock of sheep is crossing. Everyone waits!',
  story_sheep_end: 'All across. Thank you, sheep!',
  story_aurora_start: 'Northern lights! The sky is dancing to the music.',
  story_campfire_start: 'Forest friends gather around the fire to listen.',
  story_campfire_end: 'The fire’s out. Bye, forest friends!',
  story_snowman_start: 'Let’s build a snowman! Tap to roll the snow.',
  story_snowman_done: 'Meet the new snowman. Say hi!',
  story_roadtrip_start: 'Someone’s hitchhiking. Tap them to offer a ride.',
  story_roadtrip_in: 'A new friend hopped in. They know all the words!',
  story_roadtrip_out: 'Dropped them off. Safe travels!',
  story_race_start: 'A bike race! The radio pedals as fast as it can.',
  story_race_end: 'What a sprint! Everyone gets a medal.',
  story_station_arrive: 'Next stop: {place}. Passengers are getting on.',
  story_station_leave: 'All aboard! The train is leaving.',
  story_wedding_start: 'A wedding! The bride and groom are joining the halay.',
  story_wedding_gold: 'Gold for the happy couple!',
  story_wedding_end: 'Congratulations to the happy couple!',
  story_lighters_start: 'Lights up! The whole crowd is singing along.',
  story_swing_start: 'A couple starts dancing to the music.',
  story_caller_ring: 'A listener is calling in! Tap the phone to answer.',
  story_caller_hi: 'A listener in {place} says: this song made my day!',
  story_guest_start: 'A guest musician dropped by the studio!',
  story_guest_end: 'Thanks for coming! Same time next week?',
  story_penalty_start: 'Penalty! The radio steps up to the spot.',
  story_penalty_aim: 'Tap to shoot!',
  story_penalty_goal: 'GOAL! The crowd goes wild.',
  story_penalty_save: 'Saved! What a keeper.',
  story_planet_start: 'A tiny planet ahead!',
  story_planet_flag: 'The radio planted a flag for {place} on the tiny planet.',
  story_wreck_start: 'A sunken ship! Is that a treasure chest? Tap it.',
  story_wreck_open: 'Treasure! Golden notes for the radio.',
  story_carpet_start: 'A flying carpet! Hold on tight.',
  story_carpet_end: 'Soft landing. What a ride!',
  story_prize_start: 'Knock down the cans to win a prize! Tap to throw.',
  story_prize_win: 'You won a teddy bear!',
  story_koi_start: 'A koi pond! Tap the water to feed the fish.',
  story_koi_fed: 'The koi are full and happy. Thank you!',
  story_egrets_start: 'White egrets are following the water buffalo. Tap them!',
  story_egrets_fly: 'Up they go, over the rice terraces!',
  story_monkey_start: 'A monkey swung down and grabbed a note! Tap it to get it back.',
  story_monkey_back: 'The monkey gives it back, with a banana to say sorry.',
  story_condor_start: 'A condor is gliding over the valley. Tap it to say hello.',
  story_condor_feather: 'The condor dips its wings. A golden feather floats down!',
  story_holi_start: 'Holi! Colours are flying everywhere. Tap to throw some.',
  story_diwali_start: 'Diwali! Tap the little lamps to light them.',
  story_diwali_lit: 'Every lamp is glowing. Happy Diwali!',
  story_burner_start: 'Tap to fire the burner and take the balloon higher.',
  story_burner_top: 'Way up high! Golden notes for the brave.',
  story_geese_start: 'A flock of birds is flying alongside. Tap to lead the way!',
  story_geese_end: 'The birds head off on their own journey. Safe travels!',
  story_seals_start: 'Seals are popping up through holes in the ice! Tap one to say hello.',
  story_seals_end: 'Splash! The seals have gone fishing.',
  story_bravo_start: 'Bravo! The whole hall is on its feet. Tap to take a bow.',
  story_bravo_bow: 'Flowers are landing on the stage!',
  story_drop_start: 'The crowd is waiting for the drop. Tap to make everyone jump!',
  story_drop_jump: 'Hands in the air!',
  story_cats_start: 'Island cats are napping on the steps. Tap one for a purr.',
  story_cats_end: 'Purr… All the cats have had a cuddle.',
  story_bees_start: 'Bees are busy in the flowers. Tap the hive for a little honey.',
  story_bees_honey: 'Sweet! The bees share their honey.',
  pxOnAir: 'ON AIR', pxLive: 'LIVE', pxGoal: 'GOAL!', pxNewTag: 'NEW!',
  wardrobe: 'Wardrobe', notesBtn: 'Notes and wardrobe',
  wardrobeIntro: 'Notes float along the way while music plays. Catch them (tap the scene to jump for the high ones) to dress up the little radio. Tap anything you have unlocked to put it on or take it off.',
  notesHave: '{n} notes collected.', notesNext: 'Next: {item} at {n}.', notesAll: 'Everything is unlocked. Bravo!',
  wearing: 'Wearing', tapWear: 'Tap to wear', itemLocked: 'At {n} notes',
  item_scarf: 'a teal scarf',
  item_shades: 'sunglasses',
  item_sneakers: 'red sneakers',
  item_phones: 'headphones',
  item_cap: 'a cap',
  item_cape: 'a red cape',
  item_bow: 'a bow tie',
  item_star: 'a star antenna',
  item_sparkle: 'a sparkle trail',
  item_mint: 'a mint coat',
  item_crown: 'a crown',
  item_bird: 'a bird friend',
  item_monocle: 'a monocle',
  item_wings: 'tiny wings',
  item_notes: 'a music-note trail',
  item_heart: 'a heart antenna',
  item_navy: 'a midnight coat',
  item_tophat: 'a top hat',
  item_cat: 'a cat friend',
  item_goldshoes: 'golden shoes',
  item_rainbow: 'a rainbow trail',
  item_3d: '3D glasses',
  item_jetpack: 'a jetpack',
  item_fez: 'a fez',
  item_nazar: 'a nazar bead',
  item_pink: 'a bubblegum coat',
  item_halo: 'a halo',
  item_puppy: 'a puppy friend',
  item_comet: 'a comet trail',
  item_diamond: 'a diamond antenna',
  item_wizard: 'a wizard hat',
  item_gold: 'a golden coat',
  item_stars: 'a starry aura',
  item_rainbowcoat: 'a rainbow coat',

  placePicks: 'Dalga picks',
  placePicksHint: 'Hand-picked, with program guides and song titles',
  placeTop: 'Popular worldwide',
  shelfTop: 'Most listened',
  placeWorld: 'the world',
  allCountries: 'All countries',
  countryTitle: 'Choose a country',
  countryPh: 'Find a country…',
  nearYou: 'Near you',
  loadingStations: 'Loading stations',
  placeError: "Stations couldn't be loaded right now.",
  placeEmpty: 'No working stations listed here yet.',
  retry: 'Try again',
  moreStations: 'Load more stations',
  showingOf: 'Showing the {n} most listened of {total} stations in {where}.',
  showingAll: 'All {n} stations in {where}.',
  showingSome: 'The {n} most listened stations in {where}.',
  language: 'Language',
  theme: 'Switch day / night',
  shortcutsTitle: 'Keyboard shortcuts',

  tagOnAir: 'ON AIR NOW',
  tagConnecting: 'CONNECTING',
  tagStandby: 'STAND BY',
  tagOffline: 'OFF AIR',
  tagWelcome: 'WELCOME',
  pickRecord: 'Pick a record',
  pickHint: 'Pick any station below. It starts playing right away.',
  leftMin: '{m} min left',
  leftH: '{h} h {m} min left',
  before: 'Before this',
  play: 'Play',
  stop: 'Stop',
  playPause: 'Play / stop',
  prev: 'Previous station',
  nextStation: 'Next station',
  miniOpen: 'Show the player',
  randomStation: 'Random station',
  sleep: 'Sleep',
  sleepOff: 'Off',
  minutes: '{m} min',
  sleepSet: 'The radio will turn off in {m} minutes.',
  sleepCancel: 'Sleep timer off.',
  sleepDone: 'Good night. The radio turned off.',
  website: 'Station website',
  mute: 'Mute',
  volume: 'Volume',
  volumeButtons: 'Use your device’s volume buttons',
  recent: 'Lately',

  guide: 'Program guide',
  tabWorld: 'World',
  tabFavs: 'Favorites',
  all: 'All',
  playing: 'Playing',
  playStation: 'Play {name}',
  favAdd: 'Add {name} to favorites',
  favRemove: 'Remove {name} from favorites',
  favAdded: 'Added {name} to your favorites. Find it under the ★ Favorites tab.',
  favOff: 'Add to favorites',
  favOn: 'In favorites',
  favRemoved: 'Removed {name} from favorites.',
  share: 'Share',
  shareStation: 'Share {name}',
  linkCopied: 'Link copied! Send it to a friend.',
  favsEmpty: 'No favorites yet. Tap the star on any record to keep it here.',
  noMatch: 'No records match.',
  searching: 'Searching',

  schedule: 'Schedule',
  recentlyPlayed: 'Recently played',
  day: 'Day',
  nowTag: 'NOW',
  today: 'Today',
  tomorrow: 'Tomorrow',
  yesterday: 'Yesterday',
  noStation: 'Choose a record to see its program guide.',
  noGuideTitle: 'No published program guide',
  noGuide: "{name} doesn't publish a schedule we can read. Songs appear here when the station sends their titles.",
  noGuideNoSongs: "{name} doesn't publish a schedule or song titles. Check the station's website for programs.",
  noSongsYet: 'Songs appear here when the station sends their titles.',
  noGuideStatic: "{name} doesn't publish a program guide this site can read. The station's website has its programs.",
  guideUnavailable: "The program guide couldn't be loaded right now.",
  tzNote: 'Times in your time zone ({tz}).',

  footDir: 'Station directory for 200+ countries:',
  footData: "Program guides and song titles come from each station's public feeds.",
  footAbout: 'About Dalga', footPrivacy: 'Privacy policy', adLabel: 'Advertisements',
  // the strip for the phone app over the header: the App Store's words and key (iPhone, iPad), then Google Play's (Android)
  appApple: 'Free on the App Store', appGet: 'Get', appGoogle: 'Free on Google Play', appInstall: 'Install',
  errStation: '{name} isn’t responding right now. Try another station.',
  offAirTitle: '{name} isn’t answering',
  reconnecting: 'Signal dropped — reconnecting…',
  autoplayBlocked: 'Press play to start listening.',
  kPlay: 'Play / stop', kVol: 'Volume up / down', kMute: 'Mute', kNext: 'Next / previous station',
  kFav: 'Add to favorites', kSearch: 'Search records', close: 'Close',

  g_pop: 'Pop', g_rock: 'Rock', g_jazz: 'Jazz', g_classical: 'Classical', g_news: 'News & talk', g_talk: 'Talk',
  g_folk: 'Türkü & folk', 'g_turkish-classical': 'Türk sanat', g_arabesk: 'Arabesk', g_oldies: 'Nostalgia',
  g_electronic: 'Electronic', g_dance: 'Dance', g_chill: 'Chill', g_hiphop: 'Hip-hop', g_eclectic: 'Eclectic', g_world: 'World',
  g_lofi: 'Lo-fi', g_ambient: 'Ambient', g_metal: 'Metal', g_blues: 'Blues', g_soul: 'Soul', g_reggae: 'Reggae', g_latin: 'Latin', g_country: 'Country',
  g_roots: 'Folk & country', g_faith: 'Faith', g_other: 'Radio',
  homeChange: 'Change country',
  homeTitle: 'Choose your country',
  homeSet: 'Your first tab now shows stations from {country}.',
  languageTitle: 'Choose a language',
  // the first-visit tour (js/pixel/tour.js)
  tourLabel: 'Welcome tour',
  tourHi: 'Hi! I’m the little radio.',
  tourIntro: 'Let me show you around.',
  tourGo: 'Let’s go',
  tourCountry: 'Pick a country',
  tourCountrySub: 'Keep yours, or change it.',
  tourCat: 'Pick a category',
  tourCatSub: 'Or keep them all.',
  tourStation: 'Pick a station',
  tourStationSub: 'Tap any record to play it.',
  tourPlay: 'Tap play',
  tourTuning: 'Tuning in…',
  tourScene: 'Your playful radio',
  tourSceneSub: 'It moves with the music. Tap to interact anytime.',
  tourNext: 'Next',
  tourFav: 'Save favorites',
  tourFavSub: 'Tap ★ on any station you like.',
  tourDone: 'Done',
  tourDice: 'Feeling lucky?',
  tourDiceSub: 'Roll the die anytime for a surprise station.',
};

// Every language Dalga speaks, by its own name. English is built in and fills any gap;
// the others live in js/lang/<code>.js and load only when someone picks them.
export const LANGS = [
  ['en', 'English'], ['tr', 'Türkçe'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português'],
  ['it', 'Italiano'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['sv', 'Svenska'], ['el', 'Ελληνικά'], ['ru', 'Русский'],
  ['uk', 'Українська'], ['az', 'Azərbaycanca'], ['ar', 'العربية'], ['fa', 'فارسی'], ['hi', 'हिन्दी'], ['id', 'Bahasa Indonesia'],
  ['vi', 'Tiếng Việt'], ['ja', '日本語'], ['ko', '한국어'], ['zh', '中文'],
];
const CODES = new Set(LANGS.map(([code]) => code));
const RTL = new Set(['ar', 'fa']);

/** The language the listener picked here before, else the first of their browser languages that Dalga speaks.
 *  (The old 'dalga:lang' key also held guesses, so it's left behind: only a real choice is kept now.) */
function pickLang() {
  let saved = null;
  try { saved = localStorage.getItem('dalga:language'); localStorage.removeItem('dalga:lang'); } catch {}
  if (CODES.has(saved)) return saved;
  const page = document.documentElement.dataset.pageLang;   // a page written in one language (tools/seo.py)
  if (CODES.has(page)) return page;
  for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language || 'en']) {
    const base = String(tag).toLowerCase().split(/[-_]/)[0];
    if (CODES.has(base)) return base;
  }
  return 'en';
}

const loaded = { en: EN };
let lang = pickLang();
let dict = EN;
let plurals = null;
let seq = 0;

export function getLang() { return lang; }
export const isRtl = () => RTL.has(lang);

async function load(code) {
  if (!loaded[code]) [loaded[code]] = await Promise.all([import(`./lang/${code}.js`).then(m => m.default), loadRegions(code)]);
  return loaded[code];
}

// Country names in a language. The browser has them (Intl.DisplayNames), except where its copy of the world's names
// leaves a language out and quietly answers in English: Chrome has none in Azerbaijani ("Azerbaijan", not
// "Azərbaycan"). For such a language the names come from js/regions/<code>.js, which the build writes from
// data/country_names.json (tools/build_static.py, write_regions), loaded with the language's strings. server.py
// serves public/ as it is, without those files: there the browser's names stay.
const PROBE = ['DE', 'JP', 'FR', 'ES', 'CN', 'GR'];   // no language Dalga speaks names all of these as English does
const browserRegions = new Map();
const ownRegions = {};

function intlRegions(code) {
  if (!browserRegions.has(code)) {
    let names = null;
    try {
      names = new Intl.DisplayNames([code], { type: 'region' });
      if (code !== 'en') {
        const en = new Intl.DisplayNames(['en'], { type: 'region' });
        if (PROBE.every(c => names.of(c) === en.of(c))) names = null;   // English standing in
      }
    } catch { names = null; }
    browserRegions.set(code, names);
  }
  return browserRegions.get(code);
}

async function loadRegions(code) {
  if (code === 'en' || ownRegions[code] || intlRegions(code)) return;
  try { ownRegions[code] = (await import(`./regions/${code}.js`)).default; } catch {}
}

/** A country's name in `code` (the page's language by default); English where neither the browser nor Dalga's own
 *  list has that language, '' for a code nobody knows. */
export function regionName(country, code = lang) {
  if (!country) return '';
  const own = ownRegions[code]?.[country];
  if (own) return own;
  for (const names of [intlRegions(code), intlRegions('en')]) {
    try { const n = names?.of(country); if (n && n !== country) return n; } catch {}
  }
  return '';
}

/** The pixel page's Japanese face (css/pixel.css, :lang(ja)). Only Japanese pages ask for it: its list of
 *  character slices alone is 30 KB, too much to hold every other page's first paint up for. */
function loadJapaneseFont() {
  if (document.getElementById('font-ja')) return;
  const link = document.createElement('link');
  link.id = 'font-ja';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';
  document.head.appendChild(link);
}

/** Switch the interface language. `save` remembers an explicit choice; a guess is made again next visit. */
export async function setLang(next, { save = false } = {}) {
  if (!CODES.has(next)) next = 'en';
  const mine = ++seq;
  let strings;
  try { strings = await load(next); } catch (err) { console.warn(err); next = 'en'; strings = EN; }
  if (mine !== seq) return;   // another choice came in while this one loaded
  lang = next;
  dict = strings;
  plurals = null;
  if (save) { try { localStorage.setItem('dalga:language', next); } catch {} }
  const html = document.documentElement;
  html.lang = next;
  html.dir = RTL.has(next) ? 'rtl' : 'ltr';
  if (next === 'ja') loadJapaneseFont();
  applyI18n();
  document.dispatchEvent(new CustomEvent('dalga:lang', { detail: next }));
}

// A page the browser kept in memory (Back to it) or another open tab still shows the language from before a choice
// made elsewhere on the site; coming back to it, it takes the language that was picked.
function followSaved() {
  let saved = null;
  try { saved = localStorage.getItem('dalga:language'); } catch {}
  if (CODES.has(saved) && saved !== lang) setLang(saved);
}
addEventListener('pageshow', e => { if (e.persisted) followSaved(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) followSaved(); });

// "{n} stations": a language may give each plural form its own string (stationsN_one, _few, _many…).
// Numbers often arrive already formatted ("1.234", "١٢"), so read the digits back out of them.
function countOf(n) {
  if (typeof n === 'number') return n;
  const digits = String(n ?? '')
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x6F0))
    .replace(/[^0-9]/g, '');
  return digits ? Number(digits) : NaN;
}

export function t(key, vars) {
  if (vars && 'n' in vars) {
    const n = countOf(vars.n);
    if (Number.isFinite(n)) {
      try { plurals ??= new Intl.PluralRules(lang); } catch { plurals = new Intl.PluralRules('en'); }
      const form = key + '_' + plurals.select(n);
      if (dict[form] != null) key = form;
    }
  }
  let s = dict[key] ?? EN[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

export const has = key => key in EN;

export function applyI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll('[data-i18n-aria]').forEach(el => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
    el.title = t(el.dataset.i18nAria);
  });
}
