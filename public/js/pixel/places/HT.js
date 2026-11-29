// What is really around each city or region of HT, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["port-au-prince|port au prince|pòtoprens|potoprens|PAP|p aup|pétion-ville|petion-ville|petionville|delmas|carrefour|tabarre|cité soleil|cite soleil|léogâne|leogane|gressier|cabaret|arcahaie|côte des arcadins|cote des arcadins|ganthier|thomazeau|fond-parisien|grand-goâve|grand goave|petit-goâve|petit goave|la gonâve|la gonave|île de la gonâve|anse-à-galets|bel air haïti|canapé-vert|turgeau|bourdon|pacot|martissant|bizoton|lalue|champ de mars|ouest|département de l'ouest|kaliko|wahoo bay", "coast beach"],
  ["croix-des-bouquets|croix des bouquets|plaine du cul-de-sac|cul-de-sac haïti|bon repos|santo haïti", "coast fields"],
  ["kenscoff|furcy|fermathe|forêt des pins|foret des pins|seguin|parc la visite|thiotte", "forest fields"],
  ["jacmel|sud-est|sud est|bainet|marigot haïti|cayes-jacmel|cayes jacmel|belle-anse|belle anse|côtes-de-fer|cotes de fer|la vallée de jacmel|grand-gosier|raymond-les-bains|bassin bleu jacmel", "coast beach"],
  ["les cayes|cayes|sud|département du sud|aquin|port-salut|port salut|camp-perrin|camp perrin|île-à-vache|ile a vache|île à vache|torbeck|saint-louis-du-sud|saint louis du sud|chantal|tiburon|côteaux|coteaux|les anglais|chardonnières|port-à-piment|cavaillon|pointe sable", "coast beach"],
  ["jérémie|jeremie|grand'anse|grand anse|grande-anse|grande anse|dame-marie|dame marie|anse-d'hainault|corail|pestel|abricots|beaumont haïti|moron haïti|chambellan|roseaux", "coast beach"],
  ["miragoâne|miragoane|nippes|anse-à-veau|anse a veau|petit-trou-de-nippes|baradères|baraderes|fond-des-nègres|fond des negres|paillant|petite-rivière-de-nippes|l'asile", "coast beach"],
  ["gonaïves|gonaives|artibonite|saint-marc|saint marc|st-marc|st marc|montrouis|anse-rouge|gros-morne haïti|l'estère|desdunes|grande-saline|ennery", "coast beach fields"],
  ["dessalines|marchand-dessalines|marchand dessalines|petite-rivière-de-l'artibonite|petite riviere de l'artibonite|verrettes|liancourt|la chapelle haïti|saint-michel-de-l'attalaye|marmelade|pont-sondé|vallée de l'artibonite", "fields"],
  ["hinche|département du centre|centre haïti|centre haiti|plateau central|plateau centrale|mirebalais|lascahobas|belladère|belladere|cerca-la-source|thomonde|boucan-carré|saut-d'eau|saut d'eau|maïssade|cerca-carvajal|thomassique|savanette", "fields"],
  ["cap-haïtien|cap haitien|cap-haitien|cap haïtien|okap|le cap haïtien|nord|département du nord|milot|limbé|limbe|plaine-du-nord|labadee|labadie|port-margot|borgne|acul-du-nord|citadelle|citadelle laferrière|sans-souci|cormier|quartier-morin|limonade|bas-limbé", "coast beach"],
  ["grande-rivière-du-nord|grande riviere du nord|dondon|pilate|plaisance|saint-raphaël|saint raphael|ranquitte|bahon|pignon|la victoire haïti", "fields"],
  ["fort-liberté|fort liberte|nord-est|nord est|trou-du-nord|trou du nord|terrier-rouge|caracol|ferrier|mont-organisé|vallières|sainte-suzanne|capotille|carice|perches", "coast fields"],
  ["ouanaminthe|wanament", "fields"],
  ["port-de-paix|port de paix|nord-ouest|nord ouest|saint-louis-du-nord|saint louis du nord|jean-rabel|jean rabel|môle-saint-nicolas|mole saint nicolas|bombardopolis|île de la tortue|ile de la tortue|la tortue|tortuga|anse-à-foleur|bassin-bleu|baie-de-henne|chansolme|lapointe", "coast beach"],
] };
