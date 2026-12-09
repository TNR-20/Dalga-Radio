# Dalga Playful Radio

A playful radio website drawn in pixels, with the ease of a modern app.
Turkish stations, hand-picked world stations, 50,000+ more from 224 countries, live program guides,
the song that's playing now, and nothing you don't need.

## Run it

You need Python 3.10 or newer, which you already have. Nothing else to install.

- **Windows:** double-click `start.bat`, or run:

  ```powershell
  python server.py --open
  ```

- Then open <http://127.0.0.1:8080>.

To use another port: `$env:PORT=9000; python server.py`.
To reach it from your phone on the same Wi-Fi: `$env:HOST="0.0.0.0"; python server.py`, then open `http://<your-pc-ip>:8080`.

## What's inside

| | |
|---|---|
| **Stations** | Hand-picked Turkish and world stations (`data/stations.json`), and every working station in the open [Radio Browser](https://www.radio-browser.info/) directory: 50,000+ stations from 224 countries. |
| **Your country** | The first tab is the country of the page's language: *Türkiye* in Türkçe, *Deutschland* in Deutsch, *España* in Español, and so on. Where a language has several countries, the one the device's time zone is in wins (German in Vienna gives Austria), then the region of the browser language ("en-GB"). *Change country* picks another one, kept until the language changes. The tab shows the country's hand-picked stations first, then its most listened directory stations. |
| **World tab** | Starts on *Dalga picks* (the hand-picked stations from outside your country, with guides and song titles). Next to it: *Popular worldwide*, the biggest countries, and *All countries* for the full list with search. Countries show their flags (SVGs from the open [flag-icons](https://github.com/lipis/flag-icons) set, loaded from jsDelivr, because Windows can't draw flag emoji). A country shows its hand-picked stations first, then its most listened directory stations, 200 at a time with *Load more*. |
| **Search** | An always-visible search box beside the tabs (press `/` to jump to it) finds stations in your lists and across the whole directory, by name, genre or city, with the words in any order and with or without accents ("radio 3 bbc", "turku"). It also knows countries, by their name in any of the page's languages or a common one ("Almanya", "Deutschland", "USA", "Holland"): a country shows its stations straight away, *See all* (or Enter) opens it in the World tab, and a half-typed name ("jap") offers the country. A country with other words searches inside it: "rock germany", "Türkiye pop", "radios in Japan". The matching lives in `public/js/find.js`. |
| **Program guide** | Real schedules from the stations' own public feeds: all TRT channels (7 days ahead), NTV Radyo, BBC World Service, Radio 3 and 6 Music, NTS 1 & 2, KEXP, WNYC, WQXR, triple j, Double J, ABC Jazz, ABC Classic, France Culture, France Musique and dublab. The current program is highlighted with a progress bar and time left. |
| **Now playing** | The current song for most music stations (from the stream's own metadata, or the station's API for KEXP, SomaFM, FIP and dublab), plus a *Recently played* list. |
| **Design** | One player card, then stations sorted onto record-shop shelves by category (Pop, News & talk, Turkish music, Arabesk, Jazz & classical, Rock, Hip-hop & R&B, Oldies, Chill, World music, Latin, Folk & country, Faith, Other), with a color-coded category bar to jump between them. Empty categories are hidden. Each record's label shows its genre glyph: a bağlama for türkü, an ud for Türk sanat, maracas for Latin, and so on. The guide shows what's on now and what's next. The on-air antenna follows the real audio level. |
| **Controls** | Play/pause, previous/next station (after a roll of the die, previous goes back to the station before it, roll by roll, and next then goes forward again through those rolls, like a browser's Back and Forward; a new roll or any other pick starts over), volume with mute, favorites, a sleep timer that fades out, and a link to the station's website. |
| **Comfort** | A paper day theme and a gazino-dark night theme, 22 languages (see below), keyboard shortcuts (`?` shows them), media keys and lock-screen controls, and a layout that works on phones, upright or turned sideways. |

There are no tuning sounds, no static and no fake dial: you click a station and it plays.

## The pixel world

Dalga is drawn in pixels: the player card opens with a little pixel radio on a journey that follows what you're listening to. (Until 30 November 2026 there was also a classic look, styled after Turkish 45 rpm record labels; it was removed, and `/classic` and `/pixel` now lead to the home page.)

**It picks up where you left off.** Opening the page (or coming back to it with the Back button) plays the station from last time. Browsers only let a page start sound by itself once it has been used for listening a few times; until then the first click, tap or key on the page starts it, unless that already plays something else (a station, the play button). A page opened while another Dalga tab is playing doesn't start a second stream: it asks the other tabs first (a `BroadcastChannel` in `app.js`) and, if one answers, stays on its station, paused.

**The player is never far.** Picking a station from further down the page glides up to the player, so you see the wave roll in. On a phone, once the player scrolls away, the bar at the bottom shows a live window onto the scene with the little radio in it, and tapping it goes back up to the player.

**Every song is a new chapter.** When the song changes (or the programme, on stations that don't send song titles), the picture closes to a circle and opens somewhere new:

- **Words in the title** pick a matching place, in Turkish or English and many other names: "yağmur" or "rain" leads to a rainy street, "deniz" to the sea, "İstanbul" to a Bosphorus ferry, "maç" to the stadium, "kar" to the snow, "yıldız" to space, "düğün" to a village *halay*, "Tokyo" or "neon" to a neon alley, "Sahara" or "deve" to the desert, "safari" to the savanna, "cowboy" to the canyons, "Venezia" to the canals, "kahve" or "Paris" to a café boulevard, "çarşı" or "bazaar" to a covered market, "retro" to a synthwave road, "tren" or "train" to a steam train, "Kapadokya" or "balon" to a balloon over Cappadocia, "symphony" or "Mozart" to the concert hall, "techno" or "club" to a dance club, "sakura" or "temple" to a temple garden, "rice" or "Bali" to the rice terraces, "jungle" or "monkey" to the rainforest, "llama" or "Peru" to the Andes, "Bollywood" or "Holi" to a rickshaw street, "Santorini" or "zeytin" to an island village, "lavender" or "çiçek" to the flower fields, "penguin" or "kutup" to the Arctic, and "dream", "sky" or "bulut" above the clouds. A small card in the corner says what's playing and, when a word picked the place, which one.
- **Love songs** fill the scene with hearts. "Gece" makes it night, and "güneş" brings out the sun.
- **Otherwise, songs take turns between the station's country and its genre.** Every other song goes somewhere that looks like where the station is:
  - Japan, Korea, China, Taiwan: neon alleys in the rain, a temple garden in blossom, the city, a synthwave road.
  - Vietnam, Thailand, Indonesia, the Philippines, Malaysia: rice terraces on a water buffalo, the beach, the rainforest, a market.
  - India, Pakistan, Bangladesh, Sri Lanka, Nepal: a busy street by auto-rickshaw, the market, the steam train.
  - Kenya, Nigeria, Ghana, Senegal, South Africa: a safari, a tropical beach, a market. Cameroon and the Congo: the rainforest.
  - Egypt, Morocco and the Gulf: the desert by camel (with pyramids for Egypt), a covered market.
  - The USA and Mexico: red canyons and the open road. Australia: canyons with kangaroos, and the beach.
  - Peru, Bolivia, Ecuador, Chile: the Andes by llama, the rainforest. Brazil and Colombia: the beach, the rainforest and the fair.
  - Norway, Sweden, Finland, Iceland, Greenland, Canada, Russia: a fjord by kayak, the Arctic by dog sled, the forest, the snow.
  - France, Spain, Portugal, Italy: a café boulevard by bicycle (a lattice tower on the Paris skyline), fields of lavender or sunflowers by tractor. The Netherlands and Belgium: canals and tulip fields with windmills. Greece and Cyprus: a white island village by donkey.
  - Germany, Switzerland, the UK: the steam train, the fields, the forest.
  - Türkiye: the Bosphorus, the covered market, the Anatolian hills, a balloon over Cappadocia, the sea, an Aegean village.

  The songs in between follow the genre, each through several places: pop (city, fair, beach, highway, Bosphorus, boulevard, island, clouds), jazz (jazz street, rain, boulevard, canals), classical (the concert hall, canals, the boulevard, the fields), rock (festival, highway, canyons, city, the Arctic), chill (sea, synthwave, underwater, beach, space, forest, clouds, blossom), electronic and dance (the club, synthwave, neon, space), world music (market, savanna, desert, steppe, halay, rickshaw street, Andes, rainforest, rice terraces), oldies (the old tram, the steam train, the boulevard, the sea), news (a radio studio and radio towers), and so on.
- **It keeps moving on.** The radio remembers the last 40 places it has been (in your browser): of the places that fit, it goes somewhere it hasn't been yet, or one of those it saw longest ago, so a long listen doesn't go round the same few. Every sixth song (every third for a station with no home country) is a detour somewhere else in the same part of the world. And when three songs in a row stayed with places tied to the station's area, there's an even chance the next one goes somewhere that fits any country (space, above the clouds, a synthwave road, the fair, the city at night, the highway, a rainy street, the old tram, under the sea where there's a coast): about one song in five, so someone who only listens to one country's stations still gets surprises.
- **It stays local.** Every country belongs to a part of the world (Türkiye, the Caucasus, Central Asia, Russia, the Nordic countries, Europe, the Mediterranean, the Middle East and North Africa, Africa south of the Sahara, South Asia, East Asia, Southeast Asia, North America, Latin America, Oceania), and every place that belongs somewhere only shows up there: the Arctic for the far north, the savanna for Africa, the rickshaw street for South Asia, the temple garden for East Asia, the Andes for the Andean countries, Cappadocia and the halay for Türkiye, and so on. This applies to title words, genres and detours alike, so a song called "Holi" on a German station doesn't go to India. The sea, the city, the highway, rain, jazz, the festival, the old tram, the fair, synthwave, space, underwater, the clouds, the concert hall and the club fit anywhere, and a station with no known country only gets those. A country without a coast never gets the sea, the beach or an island village. **It goes down to the city.** For 207 countries and territories (every one with more than a couple of stations, from the USA, Germany and China to Malta, Bhutan, the Caribbean islands and the Pacific) every state, province or region, plus the cities that differ from their region, says what's really around it: the coast, warm palm beaches, white island villages, snow, forest, farmland, red canyons, the Arctic, fjords, rainforest, the Andes, city canals, desert, savanna, steppe, rice terraces. Stations write where they are in all sorts of ways ("California", "Sydney NSW", "Tacoma, Washington", "São Paulo (SP)", "Москва", "Kwangtung"); the place named first wins, in English, the local language or an abbreviation. So Madrid, Munich, Milan, Delhi, Mexico City and Denver never sail the sea, Miami never sleds in the snow, red canyons stay in the American Southwest and the Australian outback, fjords and the Arctic stay where they really are, the Eiffel tower only rises in Paris, the gondolier only sings in Venice and the pyramids only stand in Cairo and Giza. Stations in the big cities (İstanbul, Ankara, İzmir, New York, Moscow, Madrid, São Paulo, Delhi, Tokyo... about 200 of them) never drive a tractor through the fields, even where their region is farmland. When the city isn't known, the country's own default applies (only what fits the whole country). Each country's table is a few KB in `public/js/pixel/places/`, loaded when one of its stations plays; for that first moment the scene keeps to places that need nothing around them. Türkiye is mapped province by province: by its seven geographical regions and whether the province is on the coast (districts like Bağcılar or Ardeşen count for their province): the Bosphorus only for İstanbul, the sea only on the coast, palm beaches on the Mediterranean and southern Aegean coasts, the Aegean village on the Aegean coast, Cappadocia in Central Anatolia, the Anatolian hills inland, the halay in Central, Eastern and Southeastern Anatolia, the Mediterranean and İstanbul, no forest in Central or Southeastern Anatolia and no snow on the warm coasts; so an Ankara or Denizli station never shows the sea. A Turkish station with no city skips the places tied to one city (the Bosphorus, Cappadocia, the Aegean village, the palm beach). Details follow the country too: samba on Latin American beaches, a dragon dance in the neon alleys of China and Southeast Asia, northern lights only where they're seen, pyramids only in Egypt and Sudan, a Japanese torii only in Japan (a tiled gate in China and Korea), a blue-domed church in Greece and a mosque in Türkiye's island villages, toucans in the Americas and hornbills elsewhere, polar bears and reindeer where they live, and Holi and Diwali in India and Nepal.

**There are 41 places, each with its own way to travel:** a sailboat, an Istanbul ferry with gulls, a skateboard, a convertible, a paper hat, a kite, an umbrella, a fedora, crowd-surfing, the old tram, leading the halay with a red *mendil*, a microphone in the studio, a football in the stadium, a sled, a rocket, a submarine, a scooter through neon rain, a little painted canal boat, a safari jeep, a camel, a convertible past the mesas, a kayak, a bicycle with a flower basket, a straw hat on the beach, a lantern in the forest, a steam locomotive (the radio's face in the cab window), a balloon at the fair, a neon-lit car on a synthwave grid, a shopping basket in the market, a paper parasol in a temple garden, a water buffalo through the rice terraces (in a conical hat), a dugout canoe down a rainforest river, a llama in the Andes (in a knitted *chullo*), an auto-rickshaw, a hot-air balloon over Cappadocia's fairy chimneys, a paper plane above the clouds (in a flying cap), a husky sled across the Arctic, a conductor's baton in the concert hall, the DJ decks in a club, a donkey through a white island village, and a little red tractor past lavender, tulips, sunflowers or wheat. Passers-by walk the streets, beaches and markets (with umbrellas when it rains, sometimes a dog); tap one and they wave.

**Stories happen on the way.** About 20 seconds after arriving somewhere, and every half minute or so after that, something happens that fits the place and the time of day. The corner card says what's going on ("Meanwhile…"), and most stories want a tap:
- Anywhere outdoors: a storm rolls in (umbrella up, lightning, then a rainbow by day), a meteor shower (tap a falling star to make a wish), sky lanterns rising at night, a hot-air balloon festival, another little radio that walks along for a while.
- Streets and markets: a parade (a marching band carrying the station's flag; a dragon dance in the neon alley; samba dancers on the beach), a street musician (tap the hat to tip), a snack stop (noodles, tea, ice cream, cotton candy or crêpes), a tourist who takes the radio's photo, a puddle to jump in.
- On the water: fishing (tap when it bites: a fish, or an old boot), a message in a bottle (it reads the song title), a gondolier singing in Venice or a boat full of flowers.
- Deserts, savannas and plains: a camel caravan, a sandstorm, animals at a waterhole, the great migration, wild horses, a flock of sheep crossing the road.
- The north: the northern lights, forest animals gathering at a campfire, building a snowman one tap at a time.
- Roads and rails: a hitchhiker (tap to give them a ride), a bike race, the train stopping at a station named after the station's city.
- The newer places: feeding the koi in a temple pond, white egrets that follow the buffalo, a monkey that steals a note (tap it to get it back, with a banana), a condor that drops a golden feather, Holi colours by day and Diwali lamps at night, firing the balloon's burner to climb above the clouds, a flock that falls in behind the paper plane, seals popping up through the ice, a standing ovation in the concert hall, the club waiting for the drop, island cats asleep on the steps, and a beehive that shares its honey.
- Special places: a wedding joining the halay (tap to pin gold on the couple), lighters at the concert, a couple dancing to the jazz, a listener calling the studio, a guest musician, a penalty kick, planting the station's flag on a tiny planet, a shipwreck with treasure, a flying carpet over the market, and a can toss at the fair that wins a teddy bear the radio carries.

**It relates to the station:**
- Switching stations sends a big pixel wave (a *dalga*) over the screen.
- The radio then passes a road sign with the station's city and flag.
- The corner card says where it's broadcasting from.

**Your controls show up in the scene:**
- **Volume:** sound rings come out of the radio, wider the louder it plays. At full volume the picture jumps on the beat; turning it down makes the radio go "shh". A small meter shows while you change it.
- **Mute:** the colour drains out of the world.
- **Sleep timer:** the radio puts on a nightcap, and the last five minutes slowly get darker.
- **Favorites:** adding one floats a heart balloon.
- **Pause:** the radio sits down and naps.

**The world moves on:** day, dusk and night follow your clock; the moon shows its real phase; clouds and showers come and go (a rainbow after rain); the real season adds falling leaves, snow, petals or fireflies; and things happen on the way (balloons, dolphins, a whale, fireworks, lightning, a cat, a UFO, pyro, a crowd wave).

**Tap the scene:**
- Tap the radio and it reacts, a different way each time: a spin jump, a little dance, a song, a wave, a giggle, a glow, a surprised hop, or a trick that fits what it's riding (a horn, the train's whistle, the balloon's burner, a loop in the paper plane, the camel or llama calling out, the conductor's flourish, a scratch on the decks).
- Tap anywhere else to make it jump (some notes float high and can only be caught in the air), and the spot answers back: the night sky makes a shooting star or a constellation, the day sky a little cloud, a few birds or a small rainbow, water a splash or a leaping fish, grass sprouts flowers that stay a while, snow gets a snowball, sand a puff of dust (and a shell on the beach), streets pigeons or confetti; in the concert hall the audience applauds, in the club the lasers flash.
- Tap things to make them react: pop balloons, scatter birds and fish, feed a gull a *simit*, open a treasure chest, pick up the studio phone, kick the ball, and all over the scenery: shake a tree (petals, leaves or snow drift down), knock a coconut off a palm, switch on the lighthouse or a stone lantern or a cabin window, spin a windmill or the Ferris wheel faster, make an owl hoot, a kangaroo bound off, a toucan fly away, reindeer run, a jellyfish shoot up, a neon sign go rainbow, a street musician play a solo, marigolds shower down from a garland, a cloud burst into wisps, and people and animals notice you. The first tap on something now and then gives a note (a few per song at most); a note under your finger always comes first.
- **Notes** collected on the way unlock 34 things for the radio, from 10 notes to 100,000: a scarf, sneakers, a cap, a cape, a crown, wings, a top hat, a fez, a nazar bead, a wizard hat and more, plus coat colours, antenna tips, pets that come along (a bird, a cat, a puppy), trails (sparkles, notes, a rainbow, a comet) and auras. At about 20 notes a minute that's an hour for the first ten things, and many weeks for all of them. When something unlocks, it gets a moment of its own: the scene dims, the new thing appears big on a card ("NEW!") and flies onto a magnified radio, which cheers; then the real radio blinks an outline around it for a few seconds, and the corner card shows its picture. Tap to skip ahead. The counter over the scene opens the **wardrobe**, which shows every item, what's next, and lets you choose what the radio wears. Everything is saved in your browser.

**A first-visit tour** (`js/pixel/tour.js`). New visitors (nothing played, saved or collected yet) get a hello card from the little radio in the middle of the scene, then five short steps, each lighting one thing on a dimmed page with a card beside it. Getting started goes country, category, station: *Pick a country* (yours is shown: tap it or Next to keep it; Change country opens the list), *Pick a category* (tap one, or Next keeps All), *Pick a station* (the shelves are lit, any record starts it; starting a station any other way at any point also counts). Then *Your playful radio* and *Save favorites* are only shown: Next / Done, tapping it or tapping outside moves on. The die comes later, not straight away: after 90 seconds of listening, once the die is on screen, a card lights it (*Feeling lucky?*), and rolling it, Done or a tap outside ends it; someone who rolls it before then never sees it (with `?tour`, after 20 seconds). Someone who comes in on a station's own link came to listen, so they get no hello and no getting started. When the browser wants a tap before any sound, step 1 lights Play (*Tap play*, in place of the toast; a tap anywhere starts it too); once the station plays, *Your playful radio* and *Save favorites* follow (2 / 3 and 3 / 3). If it plays by itself, only those two (1 / 2 and 2 / 2). The die card comes later. It gives no notes. It can't be skipped (no Skip, and Escape doesn't end it); if the shelves can't load at all, it ends by itself rather than hold the page. The header's Aa and language buttons stay above the dimming the whole time, and a language picked during it redraws the card on screen in that language. `dalga:tour` in the browser remembers it. Add `?tour` to the address to see it again.

**Easy to read and see.** The pixel look stays in the scene, the records, the icons and the big titles; everything you read is in a readable font at 13px or more.
- **The little radio speaks:** what's going on (the song, where the station is, a story, a new item) appears in a speech bubble beside the radio, so the rest of the scene stays clear. On a narrow screen the bubble sits above the radio. Long lines stay up longer, and tapping the bubble moves on.
- **Next and previous say where they go:** the station names appear under the buttons.
- **The Aa menu** in the header sets how the page looks, and remembers it: light or dark; Readable or Pixel text (Readable, the default, uses a plain font for everything but the logo and titles; Pixel uses pixel type throughout); three text sizes; motion (Full; Calm, with no shaking or flashes and a slower scene; Still, a still picture that changes with each song; Still is also the default when the system asks for less motion); high contrast (black, white and yellow); and whether screen readers announce song changes and new items.

The page is `public/index.html`; its pixel parts live in `public/css/pixel.css` (on top of `public/css/style.css`) and `public/js/pixel/`:
- `journey.js`: the journey itself; `picker.js` chooses where it goes (title words, the station's country, the genre, detours).
- `geo.js` and `places/`: where the station is (its country's part of the world, its city or region) and which places belong there.
- `lands.js`, `lands2.js` and `lands3.js`: the places (`lands3.js` also draws its rides).
- `stories.js` and `stories2.js`: the stories, with their captions in `public/js/i18n.js` and `public/js/lang/` (`story_*`).
- `events.js`: smaller things that happen on the way.
- `taps.js`: what happens when you tap the radio, empty space, or the scenery.
- `reveal.js`: the moment a new item is unlocked.
- `overlays.js`: what shows over the scene: the speech bubble, the off-air card and the die's roulette.
- `pixkit.js`: drawing, the font, the radio character and flags; `phase.js`: dawn, day, dusk and night.

## How it works

`server.py` (Python standard library only) serves the site and does the work a browser can't:

- reads program guides and song titles from station APIs (cached so stations aren't hammered)
- reads the song title embedded in Icecast/Shoutcast streams
- relays streams that block browsers (no CORS, or plain `http://` on an `https://` site); the player tries the direct stream first and only falls back to the relay when needed
- proxies Radio Browser: search, the country list, and each country's most listened stations (cached, with stream-quality duplicates such as "128k MP3" / "AAC 192k" merged)

The front end is plain HTML, CSS and JavaScript in `public/`, with no build step. HLS streams use [hls.js](https://github.com/video-dev/hls.js), loaded from a CDN only when needed.

Directory stations carry free-text tags in every language ("noticias", "regional mexicana", "80er", "türkü"). `public/js/icons.js` maps them onto genres (`TAG_RULES`) and `public/js/shelves.js` the genres onto the shelves above; a station with no usable tags is placed by its name, and otherwise lands on *Other*.

## Languages

The page speaks English, Türkçe, Deutsch, Français, Español, Português, Italiano, Nederlands, Polski, Svenska, Ελληνικά, Русский, Українська, Azərbaycanca, العربية, فارسی, हिन्दी, Bahasa Indonesia, Tiếng Việt, 日本語, 한국어 and 中文. It starts in the first browser language it knows (else English); the globe button in the header picks another, and that choice is remembered. Arabic and Persian turn the page right-to-left. Country and language names come from the browser (`Intl.DisplayNames`), so they are always in the page's language.

English lives in `public/js/i18n.js` and fills any gap; every other language is one file in `public/js/lang/` that loads only when chosen. To add one: copy a file there, translate it, add the language to `LANGS` in `i18n.js`, and run `python tools/check_lang.py` to catch missing keys and broken placeholders. A string with `{n}` can have plural forms (`stationsN_one`, `_few`, `_many`…), picked with `Intl.PluralRules`. Hand-picked stations have an English and a Turkish tagline; other languages describe them by genre and place.

## Adding or changing stations

Edit `data/stations.json`. The server picks up changes without a restart. A station looks like this:

```json
{ "id": "my-station", "name": "My Station", "region": "tr", "country": "TR", "city": "İzmir",
  "genres": ["pop"], "tagline": "Short description", "mono": "MS",
  "stream": "https://example.com/stream.mp3", "homepage": "https://example.com" }
```

- `country`: where it shows up: on the first tab for listeners in that country, among *Dalga picks* for everyone else
- `region`: `tr` or `world`; `tr` stations come last among *Dalga picks*
- `mono`: up to 4 letters for the station badge
- `schedule` (optional): `trt:<path>`, `ntv`, `bbc:<service>`, `nts:<1|2>`, `kexp`, `wnyc:<slug>`, `abc:<service>`, `radiofrance:<id>` or `dublab`
- `track` (optional): where the song title comes from. The default reads it from the stream. Other values are `kexp`, `somafm:<channel>`, `radiofrance:<id>`, `dublab`, or `none` for talk stations.

Stream URLs change from time to time. If a station stops playing, search for it to find a current URL in the directory.

## Putting it on GitHub Pages

GitHub Pages only serves files, so there Dalga runs without `server.py`. The page notices and does the work itself:

- the station directory, countries and search come straight from Radio Browser. Only stations with https streams are listed, because browsers block `http://` audio on `https://` pages. All hand-picked stations stream over https.
- program guides for TRT, NTV, BBC and WNYC, whose sites don't let web pages read them, come live from the Dalga relay (below) if you set one up. Otherwise, and whenever the relay can't be reached, they come from `data/guides/*.json`, saved by `tools/build_static.py` (the GitHub Action can rerun it every 3 hours if you turn its triggers on).
- live guides and song titles from ABC, Radio France, dublab, NTS, KEXP and SomaFM come straight from their feeds: each listener's device reads them itself
- not available without the server: song titles sent inside streams (most other music stations), and the relay. The on-air antenna shows a steady signal instead of the live level.

Dalga itself is live at <https://dalgaradio.com> (the old `/classic` and `/pixel` addresses redirect to the home page). It is hosted on Cloudflare Pages (project `dalgaradio`, also at <https://dalgaradio.pages.dev>); the domain is registered at Hostinger and uses Cloudflare's nameservers.

The Cloudflare project is connected to this repository, so publishing is automatic: on every push to `main`, Cloudflare runs `python tools/build_static.py site --home pixel` (`--home` no longer does anything; it is still accepted so this command keeps working) and puts the `site` folder online, usually within a minute. Build logs are under **Workers & Pages → dalgaradio → Deployments**, where **Retry deployment** rebuilds the latest commit. Cloudflare's GitHub app can only see this repository (GitHub **Settings → Applications → Cloudflare Workers and Pages**).

The pixel page draws each station's real logo on its record, in pixels. Logos come from Radio Browser (its `favicon`) or the `logo` field in `data/stations.json`, and pass through `api/logo` so the page may read their pixels and http-only logos still load on https: `server.py` answers it locally, and on Cloudflare `functions/api/logo.js` does (Cloudflare picks up the `functions` folder by itself). Elsewhere, such as GitHub Pages, records keep their genre labels. Each logo is fetched once per browser and the finished pixel art is kept in the browser. To keep listeners' downloads small, the Cloudflare function asks Cloudflare to shrink each logo to 128 px first (Cloudflare Images transformations; this works on the free plan without any setting, which covers 5,000 different images a month). When that isn't possible it passes on the original only if it is under 200 KB, and bigger logos fall back to the genre label.

The saved guides refresh with every push; in between, the relay serves the live ones anyway. `.github/workflows/pages.yml` can publish to GitHub Pages instead. In this repository it only runs by hand, because GitHub Pages is off here; its comments say how to make it run on every push and every 3 hours.

To publish your own copy:

1. Put this folder in a public GitHub repository (Pages can't publish from a private one on the free plan), for example `radio`. It will be at `https://<your-name>.github.io/radio/`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and run *Publish to GitHub Pages* (**Run workflow**). It takes about a minute; then the site is live.
4. For your own domain, add these records at your domain's DNS provider: four `A` records for `@` pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`, and a `CNAME` for `www` pointing to `<your-name>.github.io`. Delete any other `A` record for `@`. Then type the domain under **Settings → Pages → Custom domain**, and tick **Enforce HTTPS** once GitHub has issued the certificate.

To rebuild on every push and refresh the guides every 3 hours, uncomment the `push` and `schedule` triggers in `.github/workflows/pages.yml`; then, to change stations, edit `data/stations.json` and push. GitHub pauses scheduled workflows in repositories with no activity for 60 days, so if guides stop updating, open **Actions** and click **Run workflow** (or push any change).

**Search engines.** On Cloudflare the build also writes pages for search engines (`tools/seo.py`; it switches on by itself there, or pass `--site-url https://dalgaradio.com`). Each one is the real pixel app with a station or country already chosen, plus a short visible section underneath with facts and links: `/radio/` (every country), `/radio/<country>/`, `/radio/<country>/<station>/` for each hand-picked station and each country's 20 most listened directory stations that play over https, and Turkish versions under `/tr/` (`/tr/radyo/…`) for every country and for Türkiye's stations, linked to each other with `hreflang`. About 4,300 pages in all, rebuilt from Radio Browser on every push (about 45 seconds; if Radio Browser can't be reached the build fails and the last good version stays online). A station page, once made, stays: "most listened" changes from day to day, so each build saves the pages it made in `data/seo-pages.json`, the next one reads that back from the live site, and a station that has dropped out of its country's top 20 keeps its page (same address) while it is still in the directory and plays, up to 40 directory pages a country. An address that does go (the station left the directory, or its country did) answers with a 301 to its country page, kept in `_redirects` for 400 days. The first build that kept pages read the live sitemap instead, plus `data/seo_lost.txt`, the pages Search Console had listed as lost before. Where the page has no station of its own (home, countries, 404) the about section's heading is the page's `<h1>` and the player's name an `<h2>`, since a first visit's player says "Pick a record"; on a station page the station's name is the `<h1>`. The build also writes `sitemap.xml`, `robots.txt`, a `404.html` (so made-up addresses answer 404 rather than the home page), canonical addresses, social-preview tags with `og-image.png` (drawn by `tools/og_card.html`), and `_headers` that keeps the `*.pages.dev` copies out of search results. Try it locally with `python tools/build_static.py site --site-url https://dalgaradio.com --seo-limit 5` and the `site` preview in `.claude/launch.json` (`/api/logo` only exists on Cloudflare). Country names come from `data/country_names.json` (English and Turkish, from the browser's own data).

**Speed.** The last step of the build, `version_assets()` in `tools/build_static.py`, gives every script and stylesheet address a `?v=<content hash>`: in the pages' tags and in the modules' imports of each other (`import()` too). `_headers` then lets browsers keep `/js/*` and `/css/*` for a year, while the pages themselves stay `max-age=0`, so a changed file always arrives under a new address and an unchanged one is never asked for again. Each app page also lists the app's 31 modules as `modulepreload` (and its two stylesheets first, as preloads), so a first visit fetches them all at once instead of three imports deep. Cloudflare Pages copies those links into each page's `Link` header, where `<base href="/">` doesn't count, so pages that use it list addresses from the root. `server.py` serves `public/` as it is, without any of this, so local edits show at once. In the page: the Japanese pixel font (DotGothic16, 30 KB of font list) is only requested for Japanese pages (`js/i18n.js`); empty icon boxes and the logo keep their drawn size until they are drawn (no jump as the page starts); each country's first 200 directory stations, the world's and the country list are saved in the site by the build (`write_directory()` in `tools/seo.py`, as `data/directory/<CC>.json`, `world.json` and `countries.json`, about 21 KB each compressed, where Radio Browser sends about 250 KB uncompressed from two other servers), and `js/backend.js` reads those while they are under two days old (older or missing ones: Radio Browser live, as before; "Load more" and search are always live); the lists, saved or live, are kept in the tab's `sessionStorage` for the next page (`kept()`); and the scene stops drawing while it is scrolled out of view, no station is playing and the phone's mini player isn't up.

**Privacy, about and ads.** The same build writes a privacy policy and an about page in English and Turkish (`/privacy/`, `/about/`, `/tr/gizlilik/`, `/tr/hakkinda/`; the text is in `DOCS` in `tools/seo.py`), linked from the footer, which opens them in a new tab so the radio keeps playing. dalgaradio.com shows Google AdSense ads (publisher `ca-pub-9236645995870114`, also in `public/ads.txt`): the app pages and the privacy pages get the AdSense script (the privacy pages' "Change your cookie choices" button reopens Google's consent message, which comes with it; the 404 and about pages, with no ads, don't load it), and the app pages get two ad boxes that `public/js/ads.js` fills. The contact address on the privacy and about pages is wrapped in `<!--email_off-->` so Cloudflare's email obfuscation leaves it a plain `mailto:` link. On screens 1400px and wider there is one tall ad in each empty margin beside the player (120, 160 or 300px wide, depending on the room). On narrower screens there is one ad inside the about text under the stations instead. Nothing goes in the player, the scene or near the phone mini player, Auto ads is off in AdSense, and an ad box Google leaves empty hides itself. Visitors from the EEA, the UK and Switzerland get Google's own consent message (set up in AdSense under Privacy & messaging). `server.py` and builds without `--site-url` have no ads; off dalgaradio.com, or with `?adtest` in the address, ads are requested as tests.

**Visitor statistics.** dalgaradio.com counts visits two ways, both set up in `public/index.html`'s `<head>` and switched on only at dalgaradio.com (local runs and `*.pages.dev` send nothing):

- **Cloudflare Web Analytics** counts every visit, with no cookies and no consent needed: page views, referrers, countries, devices and page speed. See it in the Cloudflare dashboard under **Analytics & Logs → Web Analytics → dalgaradio.com** (site set to "manual JS snippet"; the token is in `index.html`).
- **Google Analytics 4** (property *Dalga Playful Radio*, measurement ID `G-D05WQJ6D2G`, in the AdSense Google account's Analytics account) adds what listeners do on the radio, as events sent by `public/js/stats.js`: `station_play` and `station_error` (station name, country, hand-picked or directory), `tab_open`, `country_open`, `station_search` (only the number of results and a country it named, never the words), `language_change`, `favorite_add` and `sleep_timer_set`. See it at <https://analytics.google.com>: **Reports → Realtime** for who is listening now, **Reports → Engagement → Events** for the radio events, and **Reports → Acquisition** for where visitors come from. The event parameters are registered as custom dimensions (Station name, Station country, Station source, Tab, Opened country, Search country, UI language, Sleep timer minutes) plus a Search results metric, so they can be added to reports and explorations. It is linked to Search Console (search queries under **Reports → Search Console**) and to AdSense (ad earnings per page). New events show up in the standard reports a day later; Realtime is immediate. In the EEA, the UK and Switzerland, Google Analytics stores no cookies until the visitor says yes in Google's consent message: the page sets consent mode defaults to "denied" there, and the message (AdSense → Privacy & messaging → European regulations → Settings, with consent mode for advertising and analytics on) updates them. Until then Google gets only cookieless pings, which GA4 uses for modelled numbers. The privacy pages describe both services; change them together.

Other static hosts: run `python tools/build_static.py` and upload the `site` folder it makes. Without the relay, the saved guides won't refresh by themselves; run it again to update them.

## The relay for program guides

TRT, NTV Radyo, BBC and WNYC don't let web pages read their program guides, so the online version can't get them by itself. `relay/worker.js` is a small Cloudflare Worker that reads those four guides when asked, keeps them for 10 minutes, and hands them to Dalga in the same format as the saved guides. It only serves those four guides (it can't fetch anything else). The free Cloudflare plan allows 100,000 requests a day.

To set it up:

1. Make a free account at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Open **Workers & Pages** and choose **Create** → **Create Worker** (start from "Hello World"). Name it, for example `dalga-relay`, and click **Deploy**.
3. Click **Edit code**, replace everything in `worker.js` with the contents of `relay/worker.js`, and click **Deploy** again.
4. Your relay's address is shown at the top, like `https://dalga-relay.your-name.workers.dev`. To check it, open `https://dalga-relay.your-name.workers.dev/guide/bbc?arg=bbc_radio_three`: you should see BBC Radio 3's schedule.
5. Put that address in `public/js/config.js` (`RELAY_URL`), and rebuild or redeploy the site.

Dalga's own relay runs at `https://dalga-relay.h-tnr20.workers.dev` (set in `public/js/config.js`). Cloudflare doesn't read this repository: when you change `relay/worker.js`, paste it into the Worker's **Edit code** page again and click **Deploy**.

If the relay is ever down, Dalga quietly falls back to the saved guides. With `server.py` running, the relay isn't used.

## Putting it on a Python host

Any host that can run a Python process gives you everything, including song titles from the streams: a small VPS, Render, Railway or Fly.io. Run with `HOST=0.0.0.0` and the platform's `PORT`. On a public server, stream relaying uses your server's bandwidth (about 1 MB per minute per listener) for the few stations that need it.

## For the iOS app

The iOS app shows the same little world. What it takes from here is in `public/app/` (the static build leaves that folder out, so the website doesn't serve it) and in the build:

- **The scene** (`app/scene.html`, `app/scene.js`): the pixel scene on a page of its own, in one web view, driven by messages from the app instead of `app.js`. In: the station, the song, playing or paused, the volume, the audio level, favorites, the sleep timer, notes, the outfit, display settings and the language. Out: where the scene went, captions, notes, unlocks and taps. `scene.js` lists every message. The bubble, the off-air card and the roulette are the website's own (`js/pixel/overlays.js`).
- **A fake app to try it** (`app/panel.html`): run `python3 server.py` and open <http://127.0.0.1:8080/app/panel.html>. Its buttons send what the app would and show what the scene answers, including a song that changes while the scene sleeps.
- **The brain** (`app/brain.js`): the place picker (`js/pixel/picker.js`), search matching (`js/find.js`) and the shelves (`js/icons.js`, `js/shelves.js`), with no DOM, for the app to run in JavaScriptCore when the screen is off. `python3 tools/brain_bundle.py <file>` joins them into one plain script that sets `globalThis.DalgaBrain`.
- **Station data** (`/app/v1/`): written by every build (`tools/app_data.py`, called from `tools/seo.py`): every working station of every country with its shelf, the country list, a removals list and a small config. `tools/app_data.py` says how it's laid out.
- **Sprites** (`app/sprites.html`): the radio, its 34 items, the records and every place by day, dusk and night as PNG sheets, drawn by the website's own code. `python3 tools/export_sprites.py` saves them in `export/sprites/` (it needs Google Chrome).
