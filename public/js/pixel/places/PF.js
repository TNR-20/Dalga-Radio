// What is really around each city or region of PF, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["tahiti|papeete|pape'ete|faa'a|faaa|punaauia|pirae|arue|mahina|paea|papara|teva i uta|taiarapu|taravao|teahupoo|teahupo'o|papenoo|moorea|mo'orea|moorea-maiao|afareaitu|maharepa|windward islands|îles du vent|iles du vent", "coast beach"],
  ["bora bora|bora-bora|vaitape|raiatea|ra'iatea|uturoa|taha'a|tahaa|huahine|fare huahine|maupiti|leeward islands|îles sous-le-vent|iles sous le vent|society islands|îles de la société", "coast beach"],
  ["tuamotu|tuamotus|tuamotu-gambier|rangiroa|fakarava|tikehau|manihi|makemo|hao|gambier|mangareva|rikitea|marquesas|marquises|îles marquises|iles marquises|nuku hiva|nuku-hiva|taiohae|hiva oa|atuona|ua pou|ua huka|fatu hiva|austral islands|australes|îles australes|tubuai|rurutu|raivavae|rimatara|rapa iti", "coast beach"],
] };
