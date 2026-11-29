// What is really around each city or region of NI, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields", places: [
  ["managua|ciudad sandino|tipitapa|ticuantepe|mateare|el crucero|villa el carmen|san francisco libre|managua nicaragua|carretera masaya", "fields"],
  ["san rafael del sur|pochomil|masachapa|montelimar|el velero|la boquita|casares|huehuete", "coast beach"],
  ["león|leon|león nicaragua|la paz centro|nagarote|el sauce|telica|quezalguaque|larreynaga|malpaisillo|achuapa|el jicaral|santa rosa del peñón|cerro negro", "fields"],
  ["poneloya|las peñitas|las penitas|salinas grandes|puerto sandino|jiquilillo|aposentillo|padre ramos|el realejo|corinto|isla juan venado", "coast beach"],
  ["chinandega|el viejo|chichigalpa|posoltega|somotillo|villanueva chinandega|puerto morazán|cinco pinos|santo tomás del norte|san pedro del norte|san francisco del norte|cosigüina|potosí chinandega", "fields"],
  ["masaya|nindirí|nindiri|masatepe|catarina|niquinohomo|la concepción|san juan de oriente|nandasmo|tisma|monimbó|monimbo|laguna de apoyo|volcán masaya", "fields"],
  ["granada|granada nicaragua|nandaime|diriomo|diriá|diria|isletas de granada|las isletas|mombacho", "fields"],
  ["carazo|jinotepe|diriamba|san marcos|san marcos carazo|santa teresa carazo|dolores carazo|el rosario carazo|la paz de carazo|la conquista", "fields"],
  ["rivas|rivas nicaragua|tola|belén rivas|potosí rivas|buenos aires rivas|cárdenas rivas|san jorge", "coast beach fields"],
  ["san juan del sur|popoyo|playa gigante|playa maderas|playa marsella|el astillero|playa hermosa nicaragua|el gigante|guasacate|playa majagual|playa remanso", "coast beach"],
  ["ometepe|isla de ometepe|moyogalpa|altagracia|altagracia ometepe|balgüe|mérida ometepe|santo domingo ometepe", "fields jungle"],
  ["río san juan|rio san juan|san carlos|san carlos nicaragua|el castillo|san juan de nicaragua|san juan del norte|greytown|morrito|el almendro|san miguelito|indio maíz|solentiname|los guatuzos", "jungle"],
  ["chontales|juigalpa|acoyapa|santo tomás chontales|santo tomás|villa sandino|cuapa|la libertad chontales|comalapa chontales|el coral|san pedro de lóvago|santo domingo chontales", "fields"],
  ["boaco|camoapa|san lorenzo boaco|teustepe|santa lucía boaco|san josé de los remates", "fields"],
  ["matagalpa|sébaco|sebaco|ciudad darío|ciudad dario|san ramón matagalpa|río blanco|rio blanco|waslala|muy muy|matiguás|matiguas|la dalia|san isidro matagalpa|terrabona|esquipulas matagalpa|san dionisio|rancho grande|selva negra|el tuma", "forest fields"],
  ["jinotega|san rafael del norte|la concordia|san sebastián de yalí|yalí|el cuá|santa maría de pantasma|pantasma|lago de apanás", "forest fields"],
  ["bosawás|bosawas|bocay|san josé de bocay|wiwilí de jinotega", "jungle"],
  ["estelí|esteli|condega|pueblo nuevo|la trinidad|san juan de limay|san nicolás estelí|miraflor|tisey", "forest fields"],
  ["madriz|somoto|san lucas|palacagüina|palacaguina|totogalpa|yalagüina|yalaguina|telpaneca|las sabanas|san josé de cusmapa|san juan de río coco|cañón de somoto", "forest fields"],
  ["nueva segovia|ocotal|jalapa|quilalí|quilali|el jícaro|el jicaro|dipilto|mozonte|wiwilí|wiwili|ciudad antigua|murra|macuelizo|santa maría nueva segovia|las segovias", "forest fields"],
  ["raccn|raan|región autónoma de la costa caribe norte|costa caribe norte|caribe norte|atlántico norte|región autónoma del atlántico norte|bilwi|puerto cabezas|krukira|prinzapolka", "coast jungle"],
  ["waspam|waspán|siuna|rosita|bonanza|mulukukú|mulukuku|triángulo minero|río coco|rio coco", "jungle"],
  ["raccs|raas|región autónoma de la costa caribe sur|costa caribe sur|caribe sur|atlántico sur|región autónoma del atlántico sur|bluefields|pearl lagoon|laguna de perlas|kukra hill|el tortuguero|la cruz de río grande|desembocadura de río grande|tasbapauni|orinoco nicaragua|marshall point", "coast jungle"],
  ["corn island|corn islands|islas del maíz|isla del maíz|big corn|little corn|great corn island", "coast beach"],
  ["el rama|nueva guinea|muelle de los bueyes|el ayote|paiwas|bocana de paiwas", "fields jungle"],
] };
