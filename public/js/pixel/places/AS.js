// What is really around each city or region of AS, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["pago pago|pago-pago|fagatogo|utulei|aua|satala|atu'u|atuu|leloaloa|eastern district|ma'oputasi|maoputasi|sa'ole|saole|sua county|vaifanua|alofau|aunu'u|aunuu|fagaitua|masefau|onenoa|tula", "coast beach"],
  ["tafuna|nu'uuli|nuuuli|ili'ili|iliili|vaitogi|leone|faleniu|malaeimi|mesepa|pava'ia'i|pavaiai|western district|tualauta|tualatai|leala'ilua|amanave|fagamalo|poloa|aoloau|futiga", "coast beach"],
  ["manu'a|manua|manu'a islands|ta'u|tau island|ofu|olosega|fitiuta|faleasao|swains island|swains|rose atoll", "coast beach"],
] };
