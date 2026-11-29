// What is really around each city or region of BQ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["bonaire|kralendijk|playa bonaire|antriol|nikiboko|hato bonaire|belnem|sorobon|lac bay|lac cai|klein bonaire|washington slagbaai|washington-slagbaai|lagun bonaire|sabadeco|nort di saliña|pink beach bonaire|te amo beach|willemstoren|flamingo airport", "coast beach"],
  ["rincon|rincón bonaire|rincon bonaire|brandaris|gotomeer|goto meer|karpata|dos pos|cadushy", "coast beach"],
  ["sint eustatius|st eustatius|statia|oranjestad|oranjestad statia|oranjestad sint eustatius|the quill|zeelandia statia|lower town statia|upper town statia", "coast beach"],
  ["saba|the bottom|windwardside|hell's gate|st johns saba|zion's hill|mount scenery|fort bay|booby hill|the level saba|english quarter", "coast jungle"],
] };
