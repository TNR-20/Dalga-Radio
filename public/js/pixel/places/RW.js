// What is really around each city or region of RW, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields", places: [
  ["kigali|kigali city|umujyi wa kigali|ville de kigali|gasabo|kicukiro|nyarugenge|kimironko|remera|kacyiru|nyamirambo|kimihurura|gikondo|kanombe|kibagabaga|gisozi|kagugu|kinyinya|nyarutarama|kiyovu|muhima|biryogo|rwezamenyo|gatsata|jabana|ndera|rusororo|masaka kigali|nyarugunga|kagarama|gahanga|kanyinya|kigarama|niboye|rebero|kimisagara|mageragere|bumbogo|gikomero|rutunga|kicukiro centre|sonatubes|giporoso|kabeza", "fields"],
  ["northern province|amajyaruguru|intara y'amajyaruguru|province du nord|gicumbi|byumba|burera|gakenke|rulindo|base rwanda|cyanika|butaro|ruli|mukoto|kisaro|miyove|rubaya|kivuye|rugarama|gatuna|lake burera|lake ruhondo|rushaki|nemba|cyeru|kinihira", "fields"],
  ["musanze|ruhengeri|kinigi|volcanoes national park|parc national des volcans|virunga rwanda|nyange musanze|busogo|muhoza|cyuve|gataraga|musanze city|bisoke|karisimbi|sabyinyo|mount muhabura", "fields jungle"],
  ["southern province|amajyepfo|intara y'amajyepfo|province du sud|huye|butare|nyanza|nyanza rwanda|muhanga|gitarama|kamonyi|ruhango|gisagara|kabutare|tumba|nyabisindu|runda|gacurabwenge|kabgayi|shyogwe|byimana|mbuye|kinazi|ndora|save rwanda|kibilizi|mukura|rusatira|ngoma huye|mbazi|simbi", "fields"],
  ["nyamagabe|gikongoro|nyaruguru|kibeho|kitabi|uwinkingi|gasaka|munini|ruheru|ngoma nyaruguru", "fields jungle"],
  ["nyungwe|nyungwe forest|nyungwe national park|nyungwe forest national park|uwinka|gisakura|pindura|banda nyungwe", "jungle"],
  ["eastern province|iburasirazuba|intara y'iburasirazuba|province de l'est|province de l'est rwanda|rwamagana|kayonza|kirehe|ngoma|kibungo|nyagatare|gatsibo|kabarore|kiramuruzi|bugesera|nyamata|ntarama|ruhuha|mayange|gashora|rilima|rusumo rwanda|nyakarambi|rwinkwavu|kabarondo|mukarange|ryabega|matimba|karangazi|rwimiyaga|gabiro|kiziguro|ngarama|murambi gatsibo|lake muhazi|muhazi|lake mugesera|lake rweru", "fields savanna"],
  ["akagera|akagera national park|parc national de l'akagera|kagera national park|ihema|lake ihema|nyamirama", "savanna"],
  ["western province|iburengerazuba|intara y'iburengerazuba|province de l'ouest|province de l'ouest rwanda|rutsiro|ngororero|nyabihu|mukamira|kabaya|gishwati|gishwati forest|gishwati-mukura|rambura|jenda|shyira|bigogwe|congo nil|gihango|kivumu rutsiro|kageyo|mushubati", "fields"],
  ["rubavu|gisenyi|gisenyi beach|rubavu beach|lake kivu|lac kivu|kivu|karongi|kibuye|bwishyura|rubengera|nyamyumba|kinunu|gishamvu|mahoko|nkora|kayove|rubona rubavu|kivu belt|congo nile trail", "beach fields"],
  ["rusizi|cyangugu|kamembe|nyamasheke|kagano|bugarama|mushaka|nkombo|nkombo island|shangi|tyazo|kanjongo|macuba|gashonga|nyakabuye", "fields jungle"],
] };
