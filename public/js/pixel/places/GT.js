// What is really around each city or region of GT, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "forest fields", places: [
  ["guatemala|ciudad de guatemala|guatemala city|ciudad guatemala|guate|mixco|villa nueva|santa catarina pinula|san miguel petapa|amatitlán|amatitlan|villa canales|chinautla|san josé pinula|fraijanes|san juan sacatepéquez|san pedro ayampuc|chuarrancho|san raymundo|carretera a el salvador", "forest fields"],
  ["sacatepéquez|sacatepequez|antigua guatemala|antigua|la antigua|sumpango|ciudad vieja|jocotenango|san lucas sacatepéquez|santiago sacatepéquez|alotenango|san antonio aguas calientes|santa maría de jesús|santo domingo xenacoj|magdalena milpas altas|san bartolomé milpas altas", "forest fields"],
  ["chimaltenango|chimal|tecpán|tecpan|patzún|patzun|patzicía|patzicia|comalapa|san juan comalapa|el tejar|san martín jilotepeque|acatenango|yepocapa|parramos|itzapa|san andrés itzapa|santa apolonia|pochuta", "forest fields"],
  ["sololá|solola|panajachel|atitlán|atitlan|lago de atitlán|santiago atitlán|san pedro la laguna|san lucas tolimán|san marcos la laguna|santa catarina palopó|san juan la laguna|nahualá|santa lucía utatlán|santa clara la laguna", "forest fields"],
  ["totonicapán|totonicapan|momostenango|san cristóbal totonicapán|san francisco el alto|santa maría chiquimula|san andrés xecul", "forest fields"],
  ["quetzaltenango|xela|xelajú|xelaju|coatepeque|salcajá|salcaja|cantel|almolonga|zunil|olintepeque|san juan ostuncalco|la esperanza quetzaltenango|san mateo quetzaltenango|colomba|flores costa cuca|cabricán|huitán|concepción chiquirichapa", "forest fields"],
  ["quiché|quiche|el quiché|santa cruz del quiché|santa cruz|chichicastenango|joyabaj|nebaj|santa maría nebaj|sacapulas|uspantán|uspantan|chajul|cotzal|zacualpa|cunén|chiché|chinique|pachalum|canillá|san andrés sajcabajá|chicamán", "forest fields"],
  ["ixcán|ixcan|playa grande ixcán", "jungle"],
  ["huehuetenango|huehue|barillas|santa cruz barillas|la democracia huehuetenango|jacaltenango|san pedro necta|todos santos cuchumatán|chiantla|cuchumatanes|soloma|san pedro soloma|nentón|san antonio huista|cuilco|la libertad huehuetenango|aguacatán|malacatancito|colotenango|san mateo ixtatán|santa eulalia|ixtahuacán", "forest fields"],
  ["san marcos|san marcos guatemala|malacatán|malacatan|tecún umán|tecun uman|ocós|tacaná|tajumulco|san rafael pie de la cuesta|comitancillo|ixchiguán|san miguel ixtahuacán|el tumbador|ayutla|pajapita|esquipulas palo gordo|tejutla|sibinal|concepción tutuapa|sipacapa", "forest fields"],
  ["retalhuleu|reu|san sebastián retalhuleu|el asintal|nuevo san carlos|santa cruz muluá|san felipe retalhuleu|xetulul|xocomil", "fields"],
  ["champerico|tulate", "coast beach fields"],
  ["suchitepéquez|suchitepequez|mazatenango|mazate|chicacao|patulul|cuyotenango|san antonio suchitepéquez|san pablo jocopilas|santo domingo suchitepéquez|samayac|san lorenzo suchitepéquez|zunilito|pueblo nuevo suchitepéquez|san juan bautista suchitepéquez|santa bárbara suchitepéquez", "fields"],
  ["escuintla|santa lucía cotzumalguapa|cotzumalguapa|tiquisate|la gomera|palín|palin|masagua|siquinalá|nueva concepción|la democracia escuintla|guanagazapa|san vicente pacaya|volcán de pacaya", "fields"],
  ["puerto san josé|puerto de san josé|san josé escuintla|iztapa|puerto quetzal|likín|el paredón|sipacate|chulamar|juan gaviota|monterrico|las lisas|el hawaii|puerto viejo iztapa", "coast beach"],
  ["santa rosa guatemala|santa rosa|cuilapa|chiquimulilla|barberena|taxisco|nueva santa rosa|guazacapán|santa cruz naranjo|pueblo nuevo viñas|san rafael las flores|santa maría ixhuatán", "fields"],
  ["jutiapa|asunción mita|asuncion mita|el progreso jutiapa|jalpatagua|moyuta|comapa|yupiltepeque|atescatempa|santa catarina mita|zapotitlán|conguaco|pasaco|san josé acatempa", "fields"],
  ["jalapa|monjas|san pedro pinula|mataquescuintla|san luis jilotepeque|san manuel chaparrón|san carlos alzatate", "forest fields"],
  ["chiquimula|esquipulas|jocotán|jocotan|camotán|camotan|quezaltepeque|ipala|olopa|concepción las minas|san juan ermita|san jacinto chiquimula", "forest fields"],
  ["zacapa|gualán|gualan|teculután|teculutan|estanzuela|río hondo|rio hondo|la unión zacapa|huité|cabañas zacapa|usumatlán|san diego zacapa", "fields"],
  ["el progreso|el progreso guatemala|guastatoya|sanarate|sansare|san agustín acasaguastlán|morazán el progreso|san cristóbal acasaguastlán|el jícaro", "fields"],
  ["baja verapaz|salamá|salama|rabinal|cubulco|purulhá|purulha|san jerónimo baja verapaz|granados|el chol|san miguel chicaj", "forest fields"],
  ["alta verapaz|verapaz|cobán|coban|san pedro carchá|carchá|carcha|tactic|chisec|fray bartolomé de las casas|raxruhá|raxruha|lanquín|lanquin|semuc champey|san cristóbal verapaz|senahú|cahabón|panzós|santa cruz verapaz|tamahú|tucurú|chahal|santa catalina la tinta|la tinta", "fields jungle"],
  ["izabal|puerto barrios|livingston|el estor|los amates|río dulce|rio dulce|santo tomás de castilla|lago de izabal|quiriguá|quirigua|playa blanca livingston|tres puntas|punta de manabique", "coast beach jungle"],
  ["petén|peten|el petén|flores|flores petén|santa elena petén|santa elena|san benito|san benito petén|tikal|poptún|poptun|sayaxché|sayaxche|la libertad petén|melchor de mencos|san andrés petén|san josé petén|santa ana petén|dolores petén|san francisco petén|las cruces petén|el chal|yaxhá|el mirador|uaxactún|mundo maya", "jungle"],
] };
