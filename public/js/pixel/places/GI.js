// What is really around each city or region of GI, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["gibraltar|gibraltar town|town area gibraltar|rock of gibraltar|the rock of gibraltar|peñón de gibraltar|el peñón|gibilterra|casemates|casemates square|grand casemates|westside gibraltar|ocean village|queensway quay|gibraltar harbour|gibraltar port", "coast beach"],
  ["catalan bay|la caleta|eastern beach|sandy bay|sandy bay gibraltar|eastside|east side gibraltar|both worlds|camp bay|little bay|western beach", "coast beach"],
  ["europa point|punta de europa|rosia bay|south district gibraltar|upper rock|upper town gibraltar|moorish castle|st michael's cave|great siege tunnels|mediterranean steps|jews gate|windmill hill", "coast beach"],
  ["la línea|la linea de la concepcion|campo de gibraltar|san roque|algeciras", "coast beach"],
] };
