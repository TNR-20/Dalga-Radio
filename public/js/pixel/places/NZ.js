// What is really around each city or region of NZ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast forest fields", places: [
  ["northland|te tai tokerau|whangarei|whangārei|kerikeri|bay of islands|paihia|russell nz|kaitaia|kaitāia|waipu|dargaville|cape reinga|hokianga|mangawhai|kaikohe|doubtless bay|mangonui|tutukaka|ruakaka", "coast forest fields"],
  ["auckland|tāmaki makaurau|tamaki makaurau|north shore|manukau|waitakere|waitākere|henderson|waiuku|pukekohe|waiheke|waiheke island|orewa|papakura|howick|takapuna|devonport auckland|ponsonby|newmarket|mount albert|mt albert|onehunga|otahuhu|manurewa|botany downs|east auckland|west auckland|south auckland|albany auckland|hibiscus coast|whangaparaoa|warkworth|great barrier island|piha|muriwai|helensville|kumeu", "coast forest"],
  ["waikato|hamilton|kirikiriroa|cambridge|te awamutu|morrinsville|matamata|hobbiton|huntly|tokoroa|paeroa|waihi|otorohanga|ōtorohanga|waitomo|te kuiti|putaruru|tirau|ngaruawahia|ngāruawahia|te aroha", "fields forest"],
  ["raglan hamilton|coromandel|coromandel peninsula|whitianga|thames|waihi beach|whangamata|whangamatā|pauanui|tairua|hahei|raglan|whaingaroa|port waikato|kawhia", "coast forest"],
  ["taupo|taupō|turangi|tūrangi|tongariro|ruapehu|mount ruapehu|ohakune|waiouru|raetihi|national park village|central plateau|volcanic plateau|desert road|whakapapa", "snow forest"],
  ["bay of plenty|BOP|tauranga|mount maunganui|mt maunganui|the mount|papamoa|pāpāmoa|te puke|katikati|whakatane|whakatāne|ohope|ōhope|opotiki|ōpōtiki|kawerau|waihi beach bay of plenty", "coast forest fields"],
  ["rotorua|te arawa|ngongotaha|ngongotahā|murupara|reporoa", "forest fields"],
  ["gisborne|tairāwhiti|tairawhiti|tūranga|east cape|tolaga bay|ruatoria|ruatōria|tokomaru bay|wairoa|mahia", "coast fields forest"],
  ["hawke's bay|hawkes bay|hawke s bay|te matau-a-māui|napier|ahuriri|hastings|havelock north|waipukurau|waipawa|te mata|flaxmere", "coast fields"],
  ["taranaki|new plymouth|ngāmotu|hawera|hāwera|stratford|opunake|ōpunake|inglewood|waitara|eltham|patea|pātea|mount taranaki|mt taranaki|egmont|mount egmont|oakura", "coast snow fields forest"],
  ["manawatū-whanganui|manawatu-whanganui|manawatu|manawatū|palmerston north|palmy|te papaioea|feilding|fielding|levin|taihape|dannevirke|horowhenua|rangitikei|rangitīkei|pahiatua|woodville|ashhurst", "fields forest"],
  ["whanganui|wanganui|foxton|foxton beach|marton|castlecliff|waverley nz", "coast fields"],
  ["wellington|te whanganui-a-tara|greater wellington|wellington region|lower hutt|upper hutt|hutt valley|hutt city|petone|eastbourne|wainuiomata|porirua|tawa|johnsonville|karori|miramar|island bay|kapiti coast|kapiti|kāpiti|paraparaumu|paekakariki|paekākāriki|raumati|waikanae|otaki|ōtaki|pukerua bay|plimmerton", "coast forest"],
  ["wairarapa|masterton|whakaoriori|martinborough|carterton|greytown|featherston|castlepoint|eketahuna", "fields forest"],
  ["tasman|tasman district|richmond nz|motueka|takaka|tākaka|golden bay|mohua|abel tasman|kaiteriteri|mapua|māpua|murchison|collingwood nz|wakefield nz|st arnaud|nelson lakes", "coast forest fields"],
  ["nelson|whakatū|whakatu|nelson tasman|stoke nelson|tahunanui", "coast forest fields"],
  ["marlborough|blenheim|waiharakeke|renwick|seddon|ward nz|awatere|wairau", "coast fields forest"],
  ["picton|waitohi|marlborough sounds|queen charlotte sound|pelorus sound|havelock nz|kenepuru", "coast forest fjord"],
  ["west coast|westland|te tai poutini|greymouth|māwhera|hokitika|westport|kawatiri|franz josef|waiau franz josef|fox glacier|haast|punakaiki|reefton|buller|karamea|ross nz|ōkārito|okarito|whataroa", "coast forest snow fjord"],
  ["canterbury|waitaha|christchurch|ōtautahi|otautahi|chch|lyttelton|akaroa|banks peninsula|rangiora|kaiapoi|rolleston|lincoln nz|selwyn|ashburton|hakatere|darfield|oxford nz|amberley|cheviot|leeston|south canterbury|timaru|te tihi-o-maru|temuka|geraldine|waimate|pleasant point|kaikoura|kaikōura|hanmer springs|hanmer|culverden", "coast fields snow"],
  ["tekapo|lake tekapo|takapō|twizel|aoraki|aoraki mount cook|mount cook|mt cook|mackenzie|mackenzie country|fairlie|methven|mount hutt|mt hutt|arthur's pass|arthurs pass|springfield nz|lake ohau|omarama", "snow fields forest"],
  ["otago|ōtākou|dunedin|ōtepoti|otepoti|mosgiel|port chalmers|otago peninsula|balclutha|milton nz|oamaru|ōamaru|waitaki|palmerston otago|moeraki|catlins|kaitangata|owaka", "coast forest snow"],
  ["queenstown|tāhuna|tahuna|wanaka|wānaka|arrowtown|glenorchy|southern lakes|frankton|lake hawea|lake hāwea|cardrona|coronet peak|the remarkables|lake wakatipu|kingston nz|makarora", "snow forest fields"],
  ["central otago|alexandra|cromwell|clyde nz|roxburgh|ranfurly|naseby|ophir|omakau|bannockburn|maniototo|teviot valley|lauder|middlemarch|st bathans", "steppe snow fields"],
  ["southland|murihiku|southland region", "coast fields snow fjord forest"],
  ["invercargill|waihōpai|waihopai|bluff|riverton|aparima|stewart island|rakiura|oban|tuatapere|orepuki", "coast fields forest"],
  ["gore|mataura|winton|lumsden|mossburn|otautau|wyndham nz|edendale", "fields snow"],
  ["fiordland|te anau|manapouri|manapōuri|milford sound|piopiotahi|doubtful sound|patea sound|dusky sound|milford track|homer tunnel", "fjord snow forest"],
  ["chatham islands|wharekauri|rēkohu|rekohu|waitangi chatham", "coast fields"],
  ["south island|te waipounamu|te wai pounamu|mainland nz", "coast snow fields forest"],
  ["north island|te ika-a-māui|te ika-a-maui|te ika a maui|new zealand|aotearoa", "coast forest fields"],
] };
