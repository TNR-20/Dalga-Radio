// What is really around each city or region of VA, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields", places: [
  ["vatican|vatican city|vatican city state|città del vaticano|stato della città del vaticano|vaticano|vatikan|vatikanstadt|cité du vatican|ciudad del vaticano|civitas vaticana|status civitatis vaticanae|holy see|santa sede|saint-siège|heiliger stuhl|st. peter's square|saint peter's square|piazza san pietro|basilica di san pietro|st. peter's basilica|sistine chapel|cappella sistina|musei vaticani|vatican museums|radio vaticana|vatican radio", "coast fields"],
  ["rome|roma|città eterna|eternal city|roma capitale|borgo pio|trastevere|città di roma|lazio", "coast fields"],
  ["castel gandolfo|castelgandolfo|lago albano|lake albano|colli albani|alban hills|castelli romani|santa maria di galeria", "forest fields"],
] };
