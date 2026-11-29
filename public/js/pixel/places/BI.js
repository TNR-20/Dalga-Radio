// What is really around each city or region of BI, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields", places: [
  ["bujumbura|bujumbura mairie|bujumbura city|bujumbura rural|bujumbura province|buja|usumbura|rohero|kinindo|kinama|kamenge|ngagara|bwiza|nyakabiga|musaga|kanyosha|kinanira|buyenzi|buterere|gihosha|mutakura|cibitoke bujumbura|jabe|kigobe|kiriri|mutanga|gasenyi|carama|mutimbuzi|isale|kabezi|mubimbi|mugongomanga|mukike|mutambu|nyabiraba|kanyosha rural|gatumba|saga plage|saga beach|plage des cocotiers|lake tanganyika burundi|lac tanganyika", "beach fields"],
  ["rumonge|rumonge province|nyanza-lac|nyanza lac|magara|bugarama burundi|muhuta|minago|kigwena|kizuka|gatete|buhonga", "beach fields"],
  ["gitega|kitega|gitega province|gitega city|mwaro|muramvya|karuzi|karusi|bugendana|giheta|makebuko|itaba|mutaho|ryansoro|nyarusange|bukirasazi|buraza|gishubi|kibuye burundi|mushasha|magarama gitega|kayokwe|ndava|gisozi burundi|nyabihanga|bisoro|rusaka|kiganda|rutegama|bukeye|mbuye burundi|buhiga|gihogazi|shombo|nyabikere|mutumba|kirimiro", "fields"],
  ["ngozi|kayanza|kirundo|muyinga|butanyerera|butanyerera province|gashikanwa|kiremba|marangara|mwumba|nyamurenza|ruhororo|tangara|busiga|kabarore burundi|matongo|muhanga burundi|rango kayanza|gahombo|gatara|butaganzwa|bugabira|busoni|bwambarangwe|gitobe|ntega|vumbi|gashoho|gasorwe|giteranyi|mwakiro|butihinda|buhinyuza|lac rweru|lac cohoha|cohoha", "fields"],
  ["kibira|kibira national park|parc national de la kibira|rwegura|teza|teza tea", "jungle fields"],
  ["cankuzo|ruyigi|rutana|buhumuza|buhumuza province|ruvubu|ruvubu national park|parc national de la ruvubu|butezi|bweru|gisuru|kinyinya burundi|nyabitsinda|cendajuru|gisagara burundi|kigamba|mishiha|bukemba|giharo|gitanga|mpinga-kayove|musongati|karusi ruvubu|chutes de la karera|karera falls|kagera falls", "fields savanna"],
  ["bururi|makamba|burunga|burunga province|matana|mugamba|vyanda|buyengero|rutovu|bururi forest|kibago|mabanda|vugizo|kayogoro|mutambara", "fields forest"],
  ["bubanza|cibitoke|mpanda burundi|gihanga|musigati|rugazi|buganda burundi|bukinanyana|mabayi|mugina|murwi|rugombo|rusizi national park|parc national de la rusizi|rukoko|ruziba", "fields"],
] };
