// What is really around each city or region of BO, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields andes", places: [
  ["la paz|nuestra señora de la paz|la paz bolivia|el alto|viacha|achacachi|copacabana|lago titicaca|titicaca|tiahuanacu|tiwanaku|tiahuanaco|patacamaya|sorata|pucarani|achocalla|mecapaca|palca|chacaltaya|illimani|huatajata|calamarca|desaguadero|sica sica|corocoro|zona sur la paz|sopocachi|miraflores la paz|obrajes|calacoto|villa fátima|altiplano", "snow andes"],
  ["yungas|coroico|caranavi|chulumani|irupana|coripata|nor yungas|sud yungas|la asunta|palos blancos", "jungle andes"],
  ["rurrenabaque|apolo|ixiamas|san buenaventura|madidi|guanay|mapiri|teoponte", "jungle"],
  ["oruro|huanuni|challapata|caracollo|sajama|curahuara de carangas|machacamarca|poopó|salinas de garci mendoza", "snow andes"],
  ["potosí|potosi|uyuni|salar de uyuni|villazón|villazon|llallagua|uncía|uncia|betanzos|colquechaca|cotagaita|san cristóbal potosí|siglo xx|catavi|ocurí|chayanta|cerro rico", "snow andes"],
  ["tupiza|sud chichas|atocha potosí", "canyon andes"],
  ["cochabamba|cbba|quillacollo|sacaba|tiquipaya|colcapirhua|vinto|cliza|punata|tarata|aiquile|capinota|arani|tolata|sipe sipe|totora|mizque|independencia cochabamba|tapacarí|morochata|valle alto|cercado cochabamba", "fields andes"],
  ["chapare|villa tunari|shinahota|ivirgarzama|puerto villarroel|chimoré|chimore|entre ríos cochabamba|bulo bulo|trópico de cochabamba", "jungle"],
  ["chuquisaca|sucre|tarabuco|monteagudo|camargo|villa serrano|zudáñez|yotala|muyupampa|culpina|incahuasi|azurduy|tomina", "fields andes"],
  ["tarija|san lorenzo tarija|padcaya|el puente tarija|uriondo|concepción tarija|valle de concepción|iscayachi|cercado tarija|entre ríos tarija", "fields andes"],
  ["yacuiba|villamontes|bermejo|caraparí|carapari|gran chaco|chaco tarijeño|chaco boliviano", "fields"],
  ["santa cruz|santa cruz de la sierra|santa cruz bolivia|montero|warnes|la guardia|cotoca|el torno|portachuelo|mineros|buena vista|yapacaní|yapacani|okinawa bolivia|san julián|plan 3000|plan tres mil|pailón|san carlos santa cruz|saavedra|puerto suárez|puerto quijarro|san matías|chiquitanía|chiquitania|san ignacio de velasco|concepción santa cruz|san josé de chiquitos|roboré|robore|san javier santa cruz|san rafael de velasco|ascensión de guarayos|guarayos|san miguel de velasco|santa ana de velasco|noel kempff|amboró|amboro|equipetrol", "fields jungle"],
  ["samaipata|vallegrande|comarapa|mairana|la higuera|valles cruceños", "fields andes"],
  ["camiri|charagua|boyuibe|lagunillas santa cruz", "fields"],
  ["beni|el beni|trinidad|santísima trinidad|riberalta|guayaramerín|guayaramerin|san borja|santa ana del yacuma|san ignacio de moxos|moxos|san joaquín beni|baures|santa rosa del yacuma|loreto beni", "jungle"],
  ["pando|cobija|porvenir pando|filadelfia pando|puerto rico pando|bella flor|san lorenzo pando", "jungle"],
] };
