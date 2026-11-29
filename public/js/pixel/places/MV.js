// What is really around each city or region of MV, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["malé city|male city|greater male|މާލެ|kaafu|north male atoll|south male atoll|hulhumale|hulhumalé|villingili|vilimale|hulhule|maafushi|thilafushi", "coast beach"],
  ["addu|addu city|addu atoll|seenu|hithadhoo|gan|feydhoo|maradhoo|meedhoo|fuvahmulah|gnaviyani|huvadhu|gaafu alif|gaafu dhaalu|thinadhoo|vilingili gaafu|laamu|gan laamu|fonadhoo|thaa|veymandoo|dhaalu|kudahuvadhoo|meemu|muli|faafu|nilandhoo|vaavu|felidhoo", "coast beach"],
  ["haa alif|dhidhdhoo|haa dhaalu|kulhudhuffushi|shaviyani|funadhoo|noonu|manadhoo|raa|ungoofaaru|baa|eydhafushi|hanifaru|lhaviyani|naifaru|alif alif|ari atoll|rasdhoo|ukulhas|alif dhaal|mahibadhoo|dhangethi", "coast beach"],
] };
