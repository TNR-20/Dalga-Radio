// What is really around each city or region of KI, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["tarawa|south tarawa|north tarawa|betio|bairiki|bikenibeu|bonriki|teaoraereke|ambo|eita|nanikai|tarawa atoll", "coast beach"],
  ["gilbert islands|gilberts|tungaru|abaiang|marakei|butaritari|makin|maiana|abemama|kuria|aranuka|nonouti|tabiteuea|beru|nikunau|onotoa|tamana|arorae|banaba|ocean island", "coast beach"],
  ["line islands|kiritimati|christmas island|tabwakea|banana kiritimati|poland kiritimati|tabuaeran|fanning island|teraina|washington island|phoenix islands|kanton|canton island|orona", "coast beach"],
] };
