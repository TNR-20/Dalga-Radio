// What is really around each city or region of VU, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach jungle", places: [
  ["port vila|port-vila|vila|efate|shefa|shefa province|mele|erakor|pango|eton|epi|shepherd islands|tongoa|emae", "coast beach jungle"],
  ["luganville|santo|espiritu santo|sanma|sanma province|malo|champagne beach|port olry|big bay", "coast beach jungle"],
  ["tafea|tafea province|tanna|lenakel|isangel|yasur|mount yasur|erromango|dillons bay|aneityum|anatom|futuna vanuatu|aniwa", "coast beach jungle"],
  ["malampa|malampa province|malakula|malekula|lakatoro|norsup|ambrym|craig cove|paama|penama|penama province|pentecost|saratamata|ambae|aoba|maewo|loltong", "coast beach jungle"],
  ["torba|torba province|sola|vanua lava|gaua|banks islands|torres islands|mota lava|loh", "coast beach jungle"],
] };
