// What is really around each city or region of FJ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["suva|central division|rewa|rewa province|nausori|nasinu|lami|navua|pacific harbour|beqa|serua|serua province|tailevu|tailevu province|korovou|ovalau|levuka|lomaiviti|lomaiviti province", "coast beach jungle"],
  ["naitasiri|naitasiri province|vunidawa|namosi|namosi province|colo-i-suva|viti levu highlands|navosa", "jungle"],
  ["western division|lautoka|nadi|denarau|ba province|ba town|tavua|vatukoula|rakiraki|ra province|nadroga|nadroga-navosa|sigatoka|coral coast|natadola|mamanuca|mamanuca islands|yasawa|yasawa islands|malolo|mana island|momi", "coast beach"],
  ["northern division|vanua levu|labasa|savusavu|macuata|macuata province|bua|bua province|nabouwalu|cakaudrove|cakaudrove province|seaqaqa", "coast beach"],
  ["taveuni|somosomo|waiyevo|matei|bouma", "coast beach jungle"],
  ["eastern division|lau|lau islands|lau group|lakeba|vanua balavu|kadavu|kadavu province|vunisea|rotuma|ahau|moala", "coast beach"],
] };
