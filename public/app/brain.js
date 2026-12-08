// The app's brain: the website's own rules for places, search and shelves, with no DOM, so the iOS app can run them
// in JavaScriptCore (with the screen off too). One source: these are the modules the pixel page itself uses.
//
//   places:  pick() is where the scene goes for a song (picker.js): the app calls it when the song changes while the
//            scene sleeps, shows that place on the Lock Screen, and hands the same pick to the scene when it wakes.
//   shelves: genreOf() and categoryOf() put a station on a record-shop shelf (icons.js, shelves.js).
//   search:  matches(), countryIndex() and readQuery() read what someone typed (find.js).
//
// In a browser, import this file. For JavaScriptCore, tools/brain_bundle.py turns it into one plain script that sets
// globalThis.DalgaBrain (same names). Not part of the website: tools/build_static.py leaves public/app/ out.

import { chooseScene, remember, songText, SEEN_MAX } from '../js/pixel/picker.js';
import { loadPlaces, addPlaces, belongs, placeTraits, REGIONS, ZONES } from '../js/pixel/geo.js';
import { phaseOf, sceneHour } from '../js/pixel/phase.js';
import { fold, matches, countryIndex, readQuery } from '../js/find.js';
import { genreOf, tagGenre, LABELS } from '../js/icons.js';
import { CATS, categoryOf } from '../js/shelves.js';

export { chooseScene, remember, songText, SEEN_MAX, loadPlaces, addPlaces, belongs, placeTraits, REGIONS, ZONES, phaseOf, sceneHour };
export { fold, matches, countryIndex, readQuery, genreOf, tagGenre, LABELS, CATS, categoryOf };

/**
 * Where the scene goes for a song, as the pixel page would choose it.
 *   info:    { station: { id, name, country, city, genres, tags }, track: { artist, title } | null, program: { title } | null }
 *            (genre and category are worked out from the station when they're missing)
 *   chapter: 0 for a station's first place, then 1, 2, 3… for each new song or show on it (the scene counts the same way)
 *   prev:    the place before (or null); seen: the places visited lately, oldest first (remember() keeps it)
 *   date:    the clock (default: now)
 * → { land, why, mood, hour, phase }: `why` is the title word that picked the place (or null), `mood` { love, night,
 *   sun }, and `phase` the sky the scene draws (dawn, day, dusk, night) for the matching picture.
 * Call ready(country) first: until the station's city table is in, only places that need nothing around them fit.
 */
export function pick(info, chapter = 0, prev = null, seen = [], date = new Date()) {
  const st = info?.station || null;
  const full = { ...info, station: st, genre: info?.genre ?? genreOf(st), category: info?.category ?? (st ? categoryOf(st) : null) };
  const choice = chooseScene(full, chapter, prev, seen);
  const hour = sceneHour(choice.mood, date);
  return { ...choice, hour, phase: phaseOf(hour) };
}

/** A promise that settles once the country's city table is in (no country, or none to load: at once). */
export const ready = country => loadPlaces(country || '');
