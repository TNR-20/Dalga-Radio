// What is really around each city or region of VC, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["kingstown|st george|saint george|st vincent|saint vincent|arnos vale|calliaqua|villa beach|indian bay|ratho mill|mesopotamia|marriaqua|belair|cane garden|edinboro|fair hall|argyle|argyle airport|argyle international airport|campden park|lowmans|sion hill|richmond hill|kingstown hill|young island|fort charlotte vincent|blue lagoon vincent", "coast beach"],
  ["st andrew|saint andrew|layou|buccament|buccament bay|questelles|clare valley|penniston|vermont nature trail|pembroke st vincent", "coast beach"],
  ["st patrick|saint patrick|barrouallie|keartons|spring village|cumberland bay|wallilabou|wallilabou bay", "coast beach"],
  ["st david|saint david|chateaubelair|fitz hughes|richmond vincent|petit bordel|troumaca|rose hall vincent|dark view falls|trinity falls", "coast beach"],
  ["charlotte|charlotte parish|georgetown vincent|georgetown st vincent|colonarie|byera|biabou|sandy bay vincent|owia|owia salt pond|south rivers|la soufrière|la soufriere|soufrière volcano|soufriere volcano|orange hill|rabacca|park hill|stubbs|peruvian vale|langley park|mount young", "coast beach jungle"],
  ["grenadines|the grenadines|bequia|port elizabeth|mustique|canouan|union island|clifton|ashton|mayreau|tobago cays|palm island|petit st vincent|lower bay bequia|friendship bay|admiralty bay|salt whistle bay|chatham bay|petit nevis", "coast beach"],
] };
