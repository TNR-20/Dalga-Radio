// What is really around each city or region of MP, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["saipan|garapan|susupe|chalan kanoa|san jose saipan|san vicente saipan|koblerville|capitol hill saipan|tanapag|kagman|dandan|as lito|marpi|managaha|navy hill|china town saipan|oleai|puerto rico saipan|gualo rai|san antonio saipan|chalan laulau", "coast beach"],
  ["tinian|san jose tinian|tinian island|marpo", "coast beach"],
  ["rota|rota island|songsong|sinapalo|luta|northern islands|pagan island|agrihan|alamagan|anatahan", "coast beach"],
] };
