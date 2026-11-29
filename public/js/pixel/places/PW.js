// What is really around each city or region of PW, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["koror|oreor|malakal|meyuns|ngerkebesang|arakabesang|rock islands|chelbacheb|ulong|jellyfish lake", "coast beach"],
  ["babeldaob|babelthuap|melekeok|ngerulmud|airai|aimeliik|ngatpang|ngchesar|ngiwal|ngaraard|ngarchelong|ngardmau|ngeremlengui|kayangel|ngcheangel", "coast beach"],
  ["peleliu|beliliou|angaur|ngeaur|sonsorol|dongosaro|hatohobei|tobi|southwest islands", "coast beach"],
] };
