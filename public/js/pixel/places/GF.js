// What is really around each city or region of GF, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast jungle", places: [
  ["cayenne|cayenne guyane|rémire-montjoly|remire-montjoly|rémire|montjoly|matoury|macouria|tonate|soula|île de cayenne|ile de cayenne|pointe buzaré|anse de montabo|montabo|baduel|mont-lucas|rochambeau|aéroport félix éboué|félix éboué|dégrad des cannes|mahury", "coast beach jungle"],
  ["kourou|centre spatial guyanais|CSG|guiana space centre|îles du salut|iles du salut|île royale|ile royale|île du diable|devil's island|pariacabo", "coast beach jungle"],
  ["sinnamary|iracoubo|organabo|corossony", "coast jungle"],
  ["mana|mana guyane|awala-yalimapo|awala|yalimapo|les hattes|plage des hattes|javouhey|charvein", "coast beach jungle"],
  ["saint-laurent-du-maroni|saint laurent du maroni|saint-laurent|st laurent du maroni|st-laurent-du-maroni|SLM|maroni|apatou|grand-santi|grand santi|papaïchton|papaichton|maripasoula|camp de la transportation|saint-jean-du-maroni|haut-maroni|antecume pata|twenké|taluen", "jungle"],
  ["saül|saul guyane|camopi|trois-sauts|trois sauts|saint-élie|saint elie|haut-oyapock|petit-saut|barrage de petit-saut|kaw|montagne de kaw|roura|cacao guyane|montsinéry-tonnegrande|montsinery|montsinéry|tonnegrande|régina guyane|regina guyane|ouanary|saint-georges-de-l'oyapock|saint georges de l'oyapock|saint-georges guyane|oyapock", "jungle"],
] };
