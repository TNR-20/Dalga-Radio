// What is really around each city or region of MC, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["monaco|principauté de monaco|principality of monaco|principato di monaco|fürstentum monaco|munegu|monaco-ville|le rocher|rocher de monaco|rock of monaco|monaco city", "coast beach"],
  ["monte carlo|montecarlo|carré d'or|casino de monte-carlo|larvotto|plage du larvotto|saint-roman|la rousse|saint-michel monaco|les moneghetti|moneghetti|jardin exotique|les révoires|ravin de sainte-dévote|sainte-dévote|monte carlo beach", "coast beach"],
  ["la condamine|condamine|port hercule|port hercules|port de monaco|fontvieille|port de fontvieille|beausoleil|cap-d'ail|roquebrune-cap-martin|cap martin", "coast beach"],
] };
