// What is really around each city or region of VE, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach fields", places: [
  ["choroní|puerto colombia aragua|ocumare de la costa|cuyagua", "coast beach"],
  ["puerto cabello|morón carabobo", "coast beach"],
  ["el tigre|anaco|cantaura|san josé de guanipa|el tigrito|pariaguán", "fields"],
  ["amazonas|puerto ayacucho|san fernando de atabapo", "jungle"],
  ["anzoátegui|anzoategui|barcelona|puerto la cruz|lechería|guanta|mochima|píritu", "coast beach"],
  ["apure|san fernando de apure|guasdualito|achaguas|elorza|biruaca", "fields"],
  ["aragua|maracay|turmero|cagua|villa de cura|el limón aragua|palo negro|san mateo aragua", "fields"],
  ["barinas|barinitas|socopó|santa bárbara de barinas|ciudad bolivia", "fields"],
  ["bolívar|bolivar|estado bolívar|ciudad bolívar|ciudad guayana|puerto ordaz|san félix|upata|canaima|gran sabana|santa elena de uairén|el callao|caicara del orinoco|guasipati|tumeremo", "jungle"],
  ["carabobo|valencia|guacara|los guayos|naguanagua|san diego carabobo|tocuyito|bejuma|mariara|san joaquín carabobo", "fields"],
  ["cojedes|san carlos|tinaquillo|tinaco", "fields"],
  ["delta amacuro|tucupita", "jungle"],
  ["dependencias federales|los roques|archipiélago los roques|la orchila|la tortuga", "coast beach"],
  ["distrito capital|caracas|dtto capital|catia|el valle caracas|la candelaria caracas|altamira caracas", "coast beach"],
  ["falcón|falcon|santa ana de coro|punto fijo|paraguaná|tucacas|chichiriviche|morrocoy|adícora|la vela de coro|churuguara|médanos de coro", "coast beach desert"],
  ["guárico|guarico|san juan de los morros|calabozo|valle de la pascua|zaraza|altagracia de orituco|tucupido", "fields"],
  ["la guaira|vargas|estado vargas|maiquetía|catia la mar|macuto|caraballeda|naiguatá|caruao", "coast beach"],
  ["lara|estado lara|barquisimeto|carora|el tocuyo|quíbor|cabudare|duaca|siquisique|sanare", "fields"],
  ["mérida|merida|el vigía|tovar mérida|mucuchíes|apartaderos|timotes|jají|la azulita|santo domingo mérida", "andes"],
  ["miranda|estado miranda|los teques|petare|guarenas|guatire|chacao|baruta|el hatillo|charallave|ocumare del tuy|cúa|santa teresa del tuy|higuerote|río chico|barlovento|san antonio de los altos|carrizal miranda|valles del tuy", "coast beach"],
  ["monagas|monagaz|maturín|maturin|caripe|punta de mata|caicara de maturín", "fields"],
  ["nueva esparta|isla de margarita|porlamar|la asunción|pampatar|juan griego|isla de coche|el yaque|cubagua", "coast beach"],
  ["portuguesa|guanare|acarigua|araure|turén", "fields"],
  ["sucre|estado sucre|cumaná|cumana|carúpano|cumanacoa|río caribe|paria|península de paria|güiria|araya", "coast beach"],
  ["táchira|tachira|san cristóbal|san antonio del táchira|táriba|ureña|capacho", "fields andes"],
  ["trujillo|valera|boconó|carache|betijoque|escuque|sabana de mendoza", "fields andes"],
  ["yaracuy|san felipe|chivacoa|nirgua|yaritagua|cocorote|urachiche", "fields"],
  ["zulia|maracaibo|maraibo|cabimas|ciudad ojeda|machiques|santa bárbara del zulia|villa del rosario zulia|lagunillas zulia|san francisco zulia|la concepción zulia", "fields"],
] };
