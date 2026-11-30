// What listeners do with the radio, as Google Analytics 4 events (property "Dalga Playful Radio", G-D05WQJ6D2G,
// on the owner's AdSense Google account). index.html's <head> loads the tags on dalgaradio.com only, so
// everywhere else (server.py, *.pages.dev) window.gtag doesn't exist and these calls do nothing.
// In the EEA, the UK and Switzerland the events wait for consent like the page views do (consent mode).
//
// The events, and their parameters (registered as custom dimensions in GA4 → Admin → Custom definitions):
//   station_play     a station started playing: station_name, station_country (ISO code), station_source
//                    ("hand_picked" from data/stations.json, or "directory" from Radio Browser)
//   station_error    a station couldn't be played: the same parameters
//   tab_open         the Country / World / Favorites tabs: tab_name ("home", "world", "favs")
//   country_open     a country's stations were opened: place (ISO code, "picks" or "world"), tab_name
//   station_search   a search, once the typing stops: search_country (a country it named, or "none"),
//                    search_results. Never the words typed: they could be anything.
//   language_change  ui_language (the page's language code)
//   favorite_add     the station parameters
//   sleep_timer_set  minutes
//
// Sending is a push onto gtag's queue: nothing here waits for the network or gets in the way of playback.

const MAX = 100;   // GA4 cuts parameter values at 100 characters

export function track(name, params = {}) {
  if (typeof window.gtag !== 'function') return;
  const clean = {};
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === '') continue;
    clean[k] = typeof v === 'string' ? v.slice(0, MAX) : v;
  }
  try { window.gtag('event', name, clean); } catch {}
}

const waiting = new Map();
/** Sends an event once it has stopped changing for `ms` (a search typed letter by letter counts once). */
export function trackSettled(name, params, ms = 2000) {
  clearTimeout(waiting.get(name));
  waiting.set(name, setTimeout(() => { waiting.delete(name); track(name, params); }, ms));
}
