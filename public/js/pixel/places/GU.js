// What is really around each city or region of GU, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["hagåtña|hagatna|agana|agaña|agana heights|tamuning|tumon|tumon bay|upper tumon|harmon|barrigada|mongmong-toto-maite|mongmong|sinajana|chalan pago|chalan pago-ordot|ordot|mangilao|asan-maina|asan|maina|piti|cabras island|apra harbor", "coast beach"],
  ["dededo|yigo|andersen|andersen afb|ritidian|finegayan|astumbo|machanao|tamuning-tumon-harmon", "coast beach"],
  ["yona|talofofo|inarajan|inalåhan|inalahan|merizo|malesso|umatac|humåtak|humatak|agat|hågat|hagat|santa rita|sumay|cocos island|ipan", "coast beach"],
] };
