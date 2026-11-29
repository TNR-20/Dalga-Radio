// What is really around each city or region of CK, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["rarotonga|avarua|muri|muri beach|arorangi|titikaveka|ngatangiia|matavera|takitumu|nikao|tupapa|te au o tonga|puaikura", "coast beach"],
  ["aitutaki|arutanga|amuri|atiu|mangaia|oneroa|mauke|mitiaro|manuae|takutea|southern group", "coast beach"],
  ["manihiki|tauhunu|penrhyn|tongareva|omoka|pukapuka|rakahanga|palmerston|nassau|suwarrow|northern group", "coast beach"],
] };
