// What is really around each city or region of SM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "forest fields", places: [
  ["san marino|città di san marino|san marino città|city of san marino|repubblica di san marino|republic of san marino|serenissima repubblica|monte titano|mount titano|titano|tre torri|guaita|borgo maggiore|borgomaggiore", "forest fields"],
  ["serravalle|serravalle rsm|dogana|falciano|cailungo|ponte mellini|rovereta|lesignano|cà ragni", "forest fields"],
  ["domagnano|acquaviva rsm|acquaviva san marino|chiesanuova|faetano|fiorentino rsm|fiorentino san marino|montegiardino|gualdicciolo|galavotto|torraccia|cà berlone|valdragone|teglio|corianino|cà rigo", "forest fields"],
  ["rsm|sammarinese|san marinese", "forest fields"],
] };
