// What is really around each city or region of AG, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["st john's|st johns|saint john's|st john|saint john|st johns antigua|cedar grove|dickenson bay|runaway bay antigua|fort james|gray's farm|grays farm|clare hall|five islands|cassada gardens|golden grove antigua|fort road|hodges bay|crosbies|redcliffe quay|heritage quay|villa antigua", "coast beach"],
  ["st george|saint george|fitches creek|piggotts|osbourn|barnes hill|coolidge|v c bird airport|vc bird|paradise view|new winthorpes|cedar valley|airport antigua", "coast beach"],
  ["st mary|saint mary|jolly harbour|bolans|jennings|johnson's point|old road antigua|urlings|darkwood|ffryes|valley church|cades bay|boggy peak|mount obama|fig tree drive|crabbs", "coast beach"],
  ["st paul|saint paul|english harbour|falmouth|falmouth harbour|liberta|swetes|nelson's dockyard|shirley heights|cobbs cross|table hill|buckleys|pigeon beach", "coast beach"],
  ["st peter|saint peter|parham|pares|vernons|freemans|north sound|long island antigua|jumby bay|seatons", "coast beach"],
  ["st philip|saint philip|freetown|willikies|long bay antigua|half moon bay|harmony hall|newfield|glanvilles|bethesda", "coast beach"],
  ["barbuda|codrington|river barbuda|pink sand beach|spanish point barbuda|palmetto point barbuda|low bay|cocoa point|princess diana beach", "coast beach"],
  ["redonda", "coast"],
] };
