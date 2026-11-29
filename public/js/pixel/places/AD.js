// What is really around each city or region of AD, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest", places: [
  ["andorra la vella|andorre-la-vieille|andorra la vieja|santa coloma andorra|la margineda|escaldes-engordany|les escaldes|escaldes|engordany|caldea|vall del madriu|madriu-perafita-claror", "snow forest"],
  ["canillo|soldeu|el tarter|ransol|meritxell|encamp|pas de la casa|grau roig|grandvalira|vall d'incles|engolasters|lake engolasters|estany d'engolasters|el vilar", "snow forest"],
  ["ordino|arcalís|ordino-arcalís|la cortinada|llorts|el serrat|la massana|arinsal|vallnord|pal-arinsal|anyós|sispony|sornàs", "snow forest"],
  ["sant julià de lòria|sant julià|naturland|aixovall|bixessarri|fontaneda|auvinyà|nagol", "snow forest"],
  ["andorra|principat d'andorra|principality of andorra|principado de andorra|principauté d'andorre|andorre|pirineus|pyrenees andorra|andorran pyrenees", "snow forest"],
] };
