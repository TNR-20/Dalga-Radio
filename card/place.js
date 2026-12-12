// Which place a share card shows: the one the pixel page would take the station to first (the brain's pick() for its
// first song: a place that looks like its country, or like its genre where the country has none), always the same one
// for the same station, since the picker's random choice is seeded with the station here.

function seeded(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => {   // mulberry32
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** brain: DalgaBrain (public/app/brain.js); station: { id, name, country, city, genres, tags } (a country card: just
 *  its country). → a place name. */
export async function placeFor(brain, station) {
  await brain.ready(station.country || '');
  const random = Math.random;
  Math.random = seeded(station.id || station.name || station.country || 'dalga');
  try {
    return brain.pick({ station, track: null, program: null }, 0, null, []).land;
  } finally {
    Math.random = random;
  }
}
