// What is really around each city or region of NC, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["nouméa|noumea|nouméa ville|anse vata|baie des citrons|magenta nouméa|dumbéa|dumbea|mont-dore|mont dore|païta|paita|province sud|south province|southern province new caledonia|grand nouméa|grand noumea|la foa|boulouparis|bourail|moindou|farino|sarraméa|thio|yaté|yate|île des pins|ile des pins|isle of pines|kuto|vao", "coast beach"],
  ["province nord|north province|northern province new caledonia|koné|kone|pouembout|voh|koumac|kaala-gomen|poum|ouégoa|ouegoa|canala|houaïlou|houailou|ponérihouen|kouaoua", "coast beach"],
  ["hienghène|hienghene|poindimié|poindimie|touho|pouébo|pouebo|mont panié|mont panie", "coast beach jungle"],
  ["province des îles loyauté|province des iles loyaute|îles loyauté|iles loyaute|loyalty islands|lifou|drehu|wé lifou|we lifou|maré|mare island|tadine|ouvéa|ouvea|fayaoué|tiga", "coast beach"],
] };
