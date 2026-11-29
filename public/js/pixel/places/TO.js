// What is really around each city or region of TO, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["tongatapu|nuku'alofa|nukualofa|kolofo'ou|kolofoou|kolomotu'a|kolomotua|ma'ufanga|maufanga|mu'a|mua tonga|vaini|hihifo|nukunuku|houma|fua'amotu|fuaamotu|haveluloto|tofoa|ha'ateiho|lapaha", "coast beach"],
  ["vava'u|vavau|neiafu|pangaimotu|ha'apai|haapai|pangai|lifuka|foa|nomuka|lofanga|ha'ano", "coast beach"],
  ["'eua|eua|ohonua|niuas|niuafo'ou|niuafoou|niuatoputapu|hihifo niuatoputapu|tafahi|ongo niua", "coast beach"],
] };
