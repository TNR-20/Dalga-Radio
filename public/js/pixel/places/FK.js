// What is really around each city or region of FK, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast", places: [
  ["stanley|port stanley|stanley falklands|puerto argentino|cape pembroke|gypsy cove|moody brook|sapper hill|tumbledown|wireless ridge|stanley harbour|ross road|surf bay|yorke bay", "coast"],
  ["east falkland|isla soledad|mount pleasant|mount pleasant complex|MPA|goose green|darwin falklands|darwin|mare harbour|fitzroy|bluff cove|lively island|north arm|walker creek|johnson's harbour|san carlos falklands|san carlos water|ajax bay|teal inlet|douglas station|green patch|port san carlos|the camp|camp falklands|bleaker island|sea lion island|elephant beach|port harriet|volunteer point|kidney cove", "coast steppe"],
  ["west falkland|gran malvina|fox bay|port howard|hill cove|roy cove|port stephens|chartres|dunnose head|west point island|carcass island|saunders island|pebble island|keppel island|new island falklands|weddell island|beaver island|shallow harbour|port edgar|west lagoons", "coast steppe"],
] };
