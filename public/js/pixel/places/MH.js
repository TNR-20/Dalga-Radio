// What is really around each city or region of MH, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["majuro|majuro atoll|delap|uliga|djarrit|rita|laura majuro|delap-uliga-djarrit|DUD|ajeltake|long island majuro|arrak", "coast beach"],
  ["kwajalein|kwajalein atoll|ebeye|roi-namur|roi namur|ebadon|carlson", "coast beach"],
  ["arno|arno atoll|jaluit|jabor|jaluit atoll|wotje|ailinglaplap|ailinglapalap|jeh|mili atoll|likiep|enewetak|eniwetok|ujelang|bikini|bikini atoll|kili|rongelap|utirik|utrik|aur atoll|maloelap|taroa|namu atoll|ebon atoll|namdrik|namorik|lib island|ujae|wotho|lae atoll|mejit|ailuk|lekin", "coast beach"],
] };
