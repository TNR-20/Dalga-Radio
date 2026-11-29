// What is really around each city or region of MQ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["fort-de-france|fort de france|FDF|schoelcher|schœlcher|le lamentin|lamentin|aéroport aimé césaire|aimé césaire|bellevue fort-de-france|terres-sainville|cluny|châteauboeuf|anse madame|la savane|fort saint-louis|case-navire", "coast beach"],
  ["les trois-îlets|trois-îlets|trois ilets|les trois ilets|anse mitan|pointe du bout|anse à l'âne|le diamant|rocher du diamant|les anses-d'arlet|anses d'arlet|grande anse d'arlet|sainte-luce|sainte luce|rivière-pilote|riviere pilote|le marin|sainte-anne|sainte anne|les salines|grande anse des salines|cap chevalier|le vauclin|vauclin|rivière-salée|riviere salee|ducos|petit-bourg martinique", "coast beach"],
  ["le françois|le francois|le robert|la trinité|la trinite|trinité martinique|presqu'île de la caravelle|caravelle|tartane|sainte-marie|sainte marie|le marigot|marigot martinique", "coast beach"],
  ["saint-pierre|saint pierre|le carbet|carbet|le prêcheur|le precheur|prêcheur|precheur|grand'rivière|grand riviere|basse-pointe|basse pointe|macouba|le lorrain|lorrain|bellefontaine|case-pilote|case pilote|anse céron|anse couleuvre", "coast beach jungle"],
  ["le morne-rouge|morne-rouge|morne rouge|l'ajoupa-bouillon|ajoupa-bouillon|ajoupa bouillon|fonds-saint-denis|fonds saint denis|le morne-vert|morne-vert|morne vert|montagne pelée|mont pelée|la pelée|balata|jardin de balata|route de la trace|la trace|pitons du carbet", "jungle"],
  ["gros-morne|gros morne|saint-joseph|saint joseph|saint-esprit|saint esprit", "fields jungle"],
] };
