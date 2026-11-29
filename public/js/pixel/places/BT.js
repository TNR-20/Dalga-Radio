// What is really around each city or region of BT, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest terraces", places: [
  ["thimphu|thimpu|ཐིམ་ཕུ|paro|སྤ་རོ|haa|haa valley|gasa|bumthang|jakar|wangdue phodrang|wangdue|wangdi|wangdiphodrang|phobjikha|lhuentse|lhuntse|trashiyangtse|tashiyangtse|trongsa|tongsa", "snow forest terraces"],
  ["punakha|སྤུ་ན་ཁ|lobesa|mongar|trashigang|tashigang|kanglung|tsirang|chirang|damphu", "forest terraces"],
  ["chhukha|chukha|phuentsholing|phuntsholing|samtse|samchi|sarpang|gelephu|gelegphu|samdrup jongkhar|samdrupjongkhar|dagana|zhemgang|shemgang|pemagatshel|pema gatshel|nganglam|royal manas", "forest terraces jungle"],
] };
