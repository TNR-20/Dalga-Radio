// What is really around each city or region of FM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["pohnpei|ponape|kolonia|palikir|sokehs|madolenihmw|kitti|uh pohnpei|nan madol|pingelap|mokil|mwoakilloa|kapingamarangi|nukuoro|sapwuahfik", "coast beach"],
  ["chuuk|truk|weno|moen|chuuk lagoon|truk lagoon|tonoas|dublon|fefan|uman|tol|mortlock islands|namonuito|hall islands|faichuk|pattiw", "coast beach"],
  ["kosrae|kusaie|tofol|lelu|malem|utwe|tafunsak|okat", "coast beach"],
  ["yap|yap state|colonia yap|colonia|wa'ab|waab|rumung|maap|tomil|ulithi|woleai|fais|satawal|eauripik|ifalik|lamotrek", "coast beach"],
] };
