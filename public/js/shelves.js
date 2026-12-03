// The shelves: station genres folded into the categories people actually think in (Pop, News & talk, Turkish music…),
// one record-shop shelf each. Empty categories are hidden, so Arabesk only shows up where there is arabesk.
// No DOM: the page (app.js) and the app's brain (app/brain.js, in JavaScriptCore) both sort stations with it.
// A station's genre comes from its tags (TAG_RULES in icons.js); `label` and `title` are i18n keys, `disc` a LABELS key.

import { genreOf } from './icons.js';

export const CATS = [
  { id: 'pop', genres: ['pop'], label: 'cat_pop', title: 'cat_pop', disc: 'pop' },
  { id: 'news', genres: ['news', 'talk'], label: 'cat_news', title: 'cat_news_long', disc: 'news' },
  { id: 'turkish', genres: ['folk', 'turkish-classical'], label: 'cat_turkish', title: 'cat_turkish', disc: 'folk' },
  { id: 'arabesk', genres: ['arabesk'], label: 'cat_arabesk', title: 'cat_arabesk', disc: 'arabesk' },
  { id: 'jazz', genres: ['jazz', 'classical'], label: 'cat_jazz', title: 'cat_jazz', disc: 'jazz' },
  { id: 'rock', genres: ['rock', 'eclectic'], label: 'cat_rock', title: 'cat_rock_long', disc: 'rock' },
  { id: 'urban', genres: ['hiphop'], label: 'cat_urban', title: 'cat_urban', disc: 'hiphop' },
  { id: 'oldies', genres: ['oldies'], label: 'cat_oldies', title: 'cat_oldies', disc: 'oldies' },
  { id: 'chill', genres: ['chill', 'electronic', 'dance'], label: 'cat_chill', title: 'cat_chill_long', disc: 'chill' },
  { id: 'worldmusic', genres: ['world'], label: 'cat_world', title: 'cat_world', disc: 'world' },
  { id: 'latin', genres: ['latin'], label: 'cat_latin', title: 'cat_latin', disc: 'latin' },
  { id: 'roots', genres: ['roots'], label: 'cat_roots', title: 'cat_roots', disc: 'roots' },
  { id: 'faith', genres: ['faith'], label: 'cat_faith', title: 'cat_faith_long', disc: 'faith' },
  { id: 'other', genres: [], label: 'cat_other', title: 'cat_other_long', disc: 'other' },
];
export const CAT_OF_GENRE = Object.fromEntries(CATS.flatMap(c => c.genres.map(g => [g, c.id])));
/** The shelf a station goes on (a CATS id). */
export const categoryOf = st => CAT_OF_GENRE[genreOf(st)] || 'other';
