// What is really around each city or region of DM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach jungle", places: [
  ["roseau|st george|saint george|goodwill|newtown roseau|pottersville|bath estate|fond cole|castle comfort|loubiere|eggleston|wall house|morne bruce|bath road|kings hill|elmshall|morne daniel|roseau dominica", "coast beach jungle"],
  ["laudat|trafalgar|trafalgar falls|wotten waven|morne trois pitons|boiling lake|emerald pool|freshwater lake|titou gorge|middleham falls|morne diablotin|syndicate|pont cassé|pont casse|cochrane|bellevue chopin|giraudel|morne anglais|central forest reserve dominica", "jungle"],
  ["st paul|saint paul|canefield|massacre|mahaut|tarish pit|canefield airport", "coast beach jungle"],
  ["st joseph|saint joseph|st joseph dominica|layou|salisbury|morne raquette|warner|mero|mero beach|belles", "coast beach jungle"],
  ["st peter|saint peter|colihaut|dublanc|bioche|coulibistrie", "coast beach jungle"],
  ["st john|saint john|portsmouth|portsmouth dominica|picard|prince rupert bay|cabrits|tanetane|glanvillia|ross university|toucari|clifton dominica|capuchin|savanne paille|bornes|indian river", "coast beach jungle"],
  ["st andrew|saint andrew|marigot|wesley|calibishie|woodford hill|melville hall|douglas-charles airport|douglas charles airport|vieille case|thibaud|penville|hampstead|batibou|bense|anse de mai|paix bouche|wills strathmore", "coast beach jungle"],
  ["st david|saint david|castle bruce|rosalie|kalinago territory|kalinago|carib territory|salybia|crayfish river|good hope dominica|petite soufrière|san sauveur|sineku|atkinson|bataka|concord dominica", "coast beach jungle"],
  ["st patrick|saint patrick|grand bay|berekua|la plaine|delices|boetica|petite savanne|fond st jean|stowe|tête morne|tete morne|bagatelle|victoria falls dominica|sari sari falls|morne jaune|riviere cyrique|dubique", "coast beach jungle"],
  ["st luke|saint luke|pointe michel|gallion", "coast beach jungle"],
  ["st mark|saint mark|soufrière|soufriere|scotts head|scott's head|champagne reef|soufrière bay", "coast beach jungle"],
] };
