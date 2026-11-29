// What is really around each city or region of GP, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["pointe-à-pitre|pointe a pitre|pointe-a-pitre|les abymes|abymes|le gosier|gosier|bas-du-fort|grand-camp|raizet|le raizet|pôle caraïbes|aéroport pôle caraïbes|baie-mahault|baie mahault|jarry|destrellan", "coast beach"],
  ["sainte-anne|sainte anne|saint-françois|saint francois|pointe des châteaux|le moule|morne-à-l'eau|morne a l'eau|petit-canal|petit canal|port-louis|port louis|anse-bertrand|anse bertrand|grande-terre|grande terre|la porte d'enfer|caravelle guadeloupe|bois jolan", "coast beach"],
  ["basse-terre|basse terre|gourbeyre|trois-rivières|trois rivieres|capesterre-belle-eau|capesterre belle eau|goyave|petit-bourg|petit bourg|lamentin|le lamentin|sainte-rose|sainte rose|deshaies|pointe-noire|pointe noire|bouillante|plage de malendure|malendure|réserve cousteau|vieux-habitants|vieux habitants|baillif|vieux-fort|vieux fort|grande anse deshaies|côte sous le vent|cote sous le vent", "coast beach jungle"],
  ["saint-claude|saint claude|matouba|la soufrière|soufrière guadeloupe|parc national de la guadeloupe|chutes du carbet|route de la traversée|la traversée|cascade aux écrevisses|mamelles|bains jaunes", "coast jungle"],
  ["marie-galante|marie galante|grand-bourg|grand bourg|capesterre-de-marie-galante|capesterre de marie galante|saint-louis marie-galante|saint louis marie galante", "coast beach"],
  ["les saintes|terre-de-haut|terre de haut|terre-de-bas|terre de bas|la désirade|la desirade|désirade|petite-terre|petite terre", "coast beach"],
  ["saint-barthélemy|saint barthelemy|saint-barth|st barth|st barts|st barths|gustavia|saint-jean st barth|lorient st barth|flamands|colombier st barth", "coast beach"],
] };
