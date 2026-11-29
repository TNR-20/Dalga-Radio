// What is really around each city or region of SV, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields", places: [
  ["san salvador|san sala|soyapango|mejicanos|apopa|ilopango|ciudad delgado|cuscatancingo|ayutuxtepeque|tonacatepeque|san martín|panchimalco|nejapa|santiago texacuangos|santo tomás|rosario de mora|el paisnal|aguilares|guazapa|san marcos|colonia escalón|san salvador centro", "fields"],
  ["la libertad|puerto de la libertad|puerto la libertad|el tunco|el zonte|el sunzal|sunzal|playa el tunco|surf city|tamanique|chiltiupán|jicalapa|teotepeque|el majahual|playa san diego", "coast beach fields"],
  ["santa tecla|nueva san salvador|antiguo cuscatlán|antiguo cuscatlan|colón la libertad|lourdes|lourdes colón|quezaltepeque|san juan opico|opico|ciudad arce|zaragoza la libertad|comasagua|talnique|huizúcar|nuevo cuscatlán|jayaque|tepecoyo|sacacoyo|san pablo tacachico|ciudad merliot", "fields"],
  ["santa ana|santa ana el salvador|metapán|metapan|chalchuapa|coatepeque|lago de coatepeque|el congo|texistepeque|candelaria de la frontera|san sebastián salitrillo|masahuat|santa rosa guachipilín|montecristo", "forest fields"],
  ["ahuachapán|ahuachapan|apaneca|concepción de ataco|ataco|tacuba|atiquizaya|san francisco menéndez|jujutla|guaymango|san lorenzo ahuachapán|san pedro puxtla|ruta de las flores", "forest fields"],
  ["barra de santiago|cara sucia|garita palmera|bocana de san juan", "coast beach"],
  ["sonsonate|juayúa|juayua|nahuizalco|izalco|armenia|salcoatitán|san antonio del monte|nahulingo|sonzacate|caluco|cuisnahuat|santa catarina masahuat|santo domingo de guzmán", "fields"],
  ["acajutla|los cóbanos|los cobanos|metalío|salinitas|punta remedios", "coast beach"],
  ["la paz|la paz el salvador|zacatecoluca|olocuilta|san pedro masahuat|san luis talpa|santiago nonualco|san juan nonualco|san pedro nonualco|el rosario la paz|cuyultitán|tapalhuaca|san rafael obrajuelo|comalapa|aeropuerto de comalapa", "fields"],
  ["costa del sol|la herradura|san luis la herradura|playa san marcelino|la puntilla|playa los blancos|el pimental", "coast beach"],
  ["usulután|usulutan|santiago de maría|jucuapa|berlín usulután|santa elena usulután|jiquilisco|concepción batres|ereguayquín|mercedes umaña|santa maría usulután|tecapán|nueva granada|ozatlán|jucuarán|san dionisio", "fields"],
  ["puerto el triunfo|bahía de jiquilisco|isla de méndez|playa el espino|el espino|corral de mulas|la tirana", "coast beach"],
  ["san miguel|san miguel el salvador|chinameca|ciudad barrios|moncagua|quelepa|chirilagua|el tránsito|lolotique|nueva guadalupe|sesori|uluazapa|chapeltique|comacarán|san rafael oriente|chaparrastique", "fields"],
  ["el cuco|playa el cuco|las flores san miguel|el icacal|playa el icacal", "coast beach"],
  ["la unión|la union|la unión el salvador|conchagua|santa rosa de lima|pasaquina|intipucá|intipuca|el carmen la unión|meanguera del golfo|isla zacatillo|el tamarindo|playa el tamarindo|las tunas la unión|anamorós|polorós|lislique|bolívar la unión|yayantique|yucuaiquín|san alejo", "coast beach fields"],
  ["morazán|morazan|san francisco gotera|gotera|perquín|perquin|corinto|jocoro|cacaopera|arambala|joateca|el rosario morazán|guatajiagua|chilanga|osicala|delicias de concepción|sensembra|yamabal|lolotiquillo|el divisadero|torola|jocoaitique|gualococti|yoloaiquín", "forest fields"],
  ["san vicente|san vicente el salvador|apastepeque|tecoluca|san esteban catarina|tepetitán|san cayetano istepeque|san ildefonso|santo domingo san vicente|san lorenzo san vicente", "fields"],
  ["cuscatlán|cuscatlan|cojutepeque|suchitoto|san pedro perulapán|san rafael cedros|santa cruz michapa|candelaria cuscatlán|tenancingo|el carmen cuscatlán|san bartolomé perulapía|oratorio de concepción|monte san juan|san cristóbal cuscatlán|el rosario cuscatlán|santa cruz analquito|san ramón cuscatlán|lago suchitlán", "fields"],
  ["cabañas|cabanas|sensuntepeque|ilobasco|guacotecti|victoria cabañas|jutiapa cabañas|tejutepeque|dolores cabañas|san isidro cabañas|cinquera", "fields"],
  ["chalatenango|chalate|la palma|el pital|san ignacio chalatenango|nueva concepción|tejutla|dulce nombre de maría|citalá|concepción quezaltepeque|san rafael chalatenango|ojos de agua|arcatao|nombre de jesús|potonico|san josé las flores|comalapa chalatenango", "forest fields"],
] };
