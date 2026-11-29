// What is really around each city or region of GY, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields jungle", places: [
  ["georgetown|georgetown guyana|demerara-mahaica|demerara mahaica|region 4|region four|east coast demerara|east bank demerara|EBD|ECD|campbellville|bel air park|stabroek|lacytown|alberttown|queenstown georgetown|turkeyen|lusignan|enmore|buxton guyana|mahaica|ogle|timehri|cheddi jagan|soesdyke|liliendaal|plaisance guyana|providence guyana|diamond ebd|grove ebd|herstelling|kitty georgetown|sophia georgetown|bourda georgetown|east coast", "coast fields"],
  ["barima-waini|barima waini|region 1|region one|mabaruma|port kaituma|moruca|santa rosa moruca|shell beach|morawhanna|kumaka|hosororo|matthews ridge|arakaka|waini", "coast jungle"],
  ["pomeroon-supenaam|pomeroon supenaam|region 2|region two|anna regina|supenaam|essequibo coast|essequibo|cotton field|queenstown essequibo|pomeroon|henrietta|dartmouth guyana|suddie|onderneeming|lake mainstay|charity guyana", "coast fields"],
  ["essequibo islands-west demerara|essequibo islands west demerara|essequibo islands|region 3|region three|west demerara|west coast demerara|west bank demerara|WCD|WBD|vreed en hoop|vreed-en-hoop|parika|leguan|wakenaam|hogg island|uitvlugt|leonora|tuschen|zeeburg|den amstel|stewartville|patentia|canal no 1|canals polder|meten-meer-zorg|de kinderen|anna catherina|blankenburg", "coast fields"],
  ["mahaica-berbice|mahaica berbice|region 5|region five|fort wellington|mahaicony|rosignol|blairmont|bush lot|west coast berbice|weldaad|number 5 village|bath settlement|onverwagt|abary|perth guyana", "coast fields"],
  ["east berbice-corentyne|east berbice corentyne|region 6|region six|new amsterdam|new amsterdam guyana|berbice|corentyne|corriverton|springlands|skeldon|rose hall|port mourant|no 63 beach|number 63 beach|black bush polder|canje|crabwood creek|bloomfield guyana|kildonan|fyrish|ankerville|orealla", "coast fields"],
  ["cuyuni-mazaruni|cuyuni mazaruni|region 7|region seven|bartica|kamarang|mazaruni|cuyuni|issano|kurupung|imbaimadai|kaikan|paruima|waramadong|isseneru|eteringbang|puruni", "jungle"],
  ["potaro-siparuni|potaro siparuni|region 8|region eight|mahdia|kaieteur|kaieteur falls|iwokrama|paramakatoi|surama|chenapau|kurupukari|orinduik|potaro|siparuni|monkey mountain|kopinang", "jungle"],
  ["upper takutu-upper essequibo|upper takutu upper essequibo|region 9|region nine|lethem|rupununi|north rupununi|south rupununi|annai|aishalton|karasabai|sand creek|st ignatius|kanuku mountains|kanuku|dadanawa|karanambu|yupukari|moco moco|bon success|wowetta", "jungle"],
  ["upper demerara-berbice|upper demerara berbice|region 10|region ten|linden|mackenzie|wismar|amelia's ward|kwakwani|ituni|rockstone|aroaima|hururu|kimbia|coomacka|wiruni|great falls guyana|upper demerara|berbice river", "jungle"],
] };
