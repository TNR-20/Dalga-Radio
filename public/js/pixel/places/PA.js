// What is really around each city or region of PA, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["panamá|panama|ciudad de panamá|ciudad de panama|panama city|panamá city|san miguelito|tocumen|juan díaz|betania|bethania|bella vista panamá|costa del este|casco viejo|casco antiguo|san felipe panamá|el cangrejo|obarrio|punta pacífica|punta paitilla|paitilla|clayton|albrook|ancón|balboa|amador|calzada de amador|las cumbres|pacora|chepo|isla taboga|taboga|islas de las perlas|archipiélago de las perlas|contadora|isla del rey|chimán|curundú|el chorrillo|parque lefevre|villa lucre|condado del rey|brisas del golf|nuevo tocumen|alcalde díaz|cinta costera", "coast beach"],
  ["gamboa|soberanía|parque nacional soberanía|chagres|parque nacional chagres|cerro azul|chilibre|lago gatún|lago alajuela|canal de panamá|camino de cruces|parque metropolitano|pipeline road", "jungle"],
  ["panamá oeste|panama oeste|la chorrera|chorrera|arraiján|arraijan|vista alegre|nuevo arraiján|capira|chame|san carlos|san carlos panamá|coronado|playa coronado|punta chame|nueva gorgona|gorgona|playa serena|bejuco|sorá|altos del maría|playa malibú|vacamonte|burunga|cerro silvestre|costa verde|playa bonita|howard|panamá pacífico", "coast beach fields"],
  ["colón|colon|ciudad de colón|zona libre de colón|portobelo|sabanitas|cativá|nombre de dios|isla grande|maría chiquita|gatún|gatun|costa arriba|costa abajo|miguel de la borda|santa rita colón|buena vista colón|puerto pilón|escobal|achiote|palenque colón|viento frío|cuango|santa isabel colón", "coast beach jungle"],
  ["bocas del toro|bocas|isla colón|isla colon|changuinola|almirante|chiriquí grande|isla bastimentos|bastimentos|isla carenero|isla solarte|red frog|guabito|punta peña|teribe", "coast beach jungle"],
  ["naso|naso tjër di|comarca naso", "jungle"],
  ["chiriquí|chiriqui|david|david chiriquí|bugaba|la concepción|concepción chiriquí|dolega|alanje|boquerón chiriquí|gualaca|san félix|tolé|san lorenzo chiriquí|horconcitos|pedregal|el porvenir chiriquí|bijagual|potrerillos chiriquí", "fields"],
  ["boquete|alto boquete|bajo boquete|volcán|volcán chiriquí|volcán barú|cerro punta|tierras altas|guadalupe chiriquí|bambito|caldera chiriquí|río sereno|renacimiento", "fields jungle"],
  ["puerto armuelles|barú chiriquí|boca chica|boca chica chiriquí|las lajas|las lajas chiriquí|playa las lajas|isla boca brava|golfo de chiriquí|islas secas|isla parida", "coast beach"],
  ["coclé|cocle|penonomé|penonome|aguadulce|antón coclé|la pintada|el valle de antón|el copé|el caño|toabré|río grande coclé|juan díaz coclé|cañaveral", "fields"],
  ["santa clara|santa clara coclé|farallón|farallon|río hato|rio hato|playa blanca|playa blanca coclé|buenaventura|juan hombrón|playa juan hombrón|playa farallón", "coast beach"],
  ["herrera|chitré|chitre|parita|los pozos|monagrillo|las minas herrera|santa maría herrera|el agallito|llano bonito", "coast fields"],
  ["los santos|la villa de los santos|villa de los santos|las tablas|guararé|guarare|pedasí|pedasi|tonosí|tonosi|playa venao|venao|macaracas|pocrí|pocri|isla iguana|el uverito|la enea|azuero|península de azuero|cambutal|playa el toro|los asientos", "coast beach fields"],
  ["veraguas|santiago de veraguas|santiago|soná|atalaya|las palmas veraguas|río de jesús|calobre|cañazas|montijo|la mesa veraguas|san francisco veraguas|canto del llano|la colorada|el carmen veraguas", "fields"],
  ["santa catalina|santa catalina veraguas|isla coiba|coiba|parque nacional coiba|mariato|torio|morrillo|playa santa catalina|malena|playa reina|puerto mutis", "coast beach jungle"],
  ["santa fe de veraguas|santa fe veraguas|calovébora|parque nacional santa fe", "fields jungle"],
  ["darién|darien|el darién|tapón del darién|la palma darién|yaviza|metetí|meteti|el real de santa maría|garachiné|sambú|puerto quimba|santa fe darién|pinogana|chepigana|bahía piña|madugandí|wargandí|emberá|embera|emberá-wounaan|embera wounaan|comarca emberá|cémaco", "jungle"],
  ["guna yala|kuna yala|san blas|islas de san blas|archipiélago de san blas|comarca guna yala|el porvenir guna yala|cartí|carti|narganá|nargana|ustupu|achutupu|playón chico|isla tigre|gardi sugdub|mulatupu|puerto obaldía|obaldía|cayos holandeses|chichime|isla perro", "coast beach"],
  ["ngäbe-buglé|ngäbe buglé|ngabe bugle|ngobe bugle|ngöbe-buglé|ngobe-bugle|comarca ngäbe|comarca ngöbe|llano tugrí|buabidi|kankintú|kusapín|kusapin|besiko|mironó|nole duima|müna|ñürüm|soloy|hato chamí", "fields jungle"],
] };
