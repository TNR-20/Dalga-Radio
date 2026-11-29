// What is really around each city or region of EC, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast andes", places: [
  ["costa ecuatoriana|región costa", "coast beach"],
  ["sierra ecuatoriana|región sierra|región interandina", "andes"],
  ["oriente ecuatoriano|amazonía ecuatoriana|región amazónica|el oriente", "jungle"],
  ["azuay|cuenca|gualaceo|paute|sígsig|girón|santa isabel azuay|chordeleg", "andes"],
  ["bolívar|bolivar|guaranda|san miguel de bolívar|chillanes|caluma|echeandía", "andes"],
  ["cañar|canar|azogues|la troncal|biblián|ingapirca", "andes"],
  ["carchi|tulcán|tulcan|san gabriel|mira carchi", "andes"],
  ["chimborazo|riobamba|alausí|colta|chunchi|guamote", "andes"],
  ["cotopaxi|latacunga|salcedo|pujilí|saquisilí|la maná|sigchos", "andes"],
  ["el oro|machala|huaquillas|puerto bolívar|zaruma|jambelí|santa rosa el oro", "coast beach"],
  ["esmeraldas|atacames|quinindé|muisne|súa|tonsupa|san lorenzo esmeraldas|rioverde esmeraldas", "coast beach jungle"],
  ["galápagos|galapagos|puerto ayora|puerto baquerizo moreno|san cristóbal galápagos|santa cruz galápagos|isabela galápagos|puerto villamil", "coast beach"],
  ["guayas|guayaquil|durán|samborondón|milagro ecuador|daule|general villamil|playas guayas|balzar|nobol|el triunfo guayas|yaguachi", "coast beach"],
  ["imbabura|ibarra|otavalo|cotacachi|atuntaqui|antonio ante|pimampiro", "andes"],
  ["loja|catamayo|cariamanga|macará|vilcabamba|saraguro|alamor", "andes"],
  ["los ríos|los rios|quevedo|babahoyo|vinces|mocache|valencia los ríos|urdaneta", "fields"],
  ["manabí|manabi|portoviejo|manta|chone|jipijapa|bahía de caráquez|montecristi|puerto lópez|jaramijó|pedernales|crucita|el carmen manabí|san vicente manabí|canoa manabí", "coast beach"],
  ["morona santiago|macas|sucúa|gualaquiza|limón indanza", "jungle"],
  ["napo|tena|archidona|misahuallí|el chaco napo", "jungle"],
  ["orellana|francisco de orellana|puerto francisco de orellana|el coca|la joya de los sachas", "jungle"],
  ["pastaza|puyo|mera pastaza|shell pastaza", "jungle"],
  ["pichincha|quito|cayambe|sangolquí|machachi|tumbaco|cumbayá|conocoto|mindo|tabacundo|distrito metropolitano de quito|valle de los chillos|calderón quito|pomasqui", "andes"],
  ["santa elena|salinas|la libertad|montañita|montanita|ballenita|ancón santa elena|olón|ayangue|punta carnero", "coast beach"],
  ["santo domingo de los tsáchilas|santo domingo de los colorados|santo domingo|tsáchilas|la concordia ecuador", "fields jungle"],
  ["sucumbíos|sucumbios|nueva loja|lago agrio|shushufindi|cuyabeno", "jungle"],
  ["tungurahua|ambato|baños de agua santa|pelileo|píllaro|patate", "andes"],
  ["zamora chinchipe|zamora|yantzaza", "jungle"],
] };
