// What is really around each city or region of GD, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["st george's|st georges|st george|saint george|saint george's|grand anse|morne rouge|lance aux epines|true blue|point salines|maurice bishop airport|westerhall|calivigny|belmont grenada|grand mal|annandale|morne jaloux|st paul's grenada|egmont|fort jeudy|bay gardens|happy hill|beausejour|the carenage|st george's university", "coast beach"],
  ["st andrew|saint andrew|grenville|la baye|pearls|birch grove|grand bras|marquis|paradise grenada|mt horne|carriere|tivoli|soubise|pearls airport", "coast beach"],
  ["st david|saint david|st david's|la sagesse|corinth grenada|westerhall point|perdmontemps|vincennes|la tante|marlmount|requin", "coast beach"],
  ["st john|saint john|gouyave|grand roy|palmiste|maran|florida grenada|black bay grenada|dougaldston|concord grenada", "coast beach"],
  ["st mark|saint mark|victoria grenada|grenada victoria|waltham|diamond grenada|duquesne bay", "coast beach"],
  ["st patrick|saint patrick|sauteurs|river sallee|levera|bathway beach|belmont estate|morne fendue|lake antoine|rose hill grenada|hermitage grenada|leapers hill", "coast beach"],
  ["carriacou|hillsborough|tyrrel bay|harvey vale|bogles|windward carriacou|l'esterre|paradise beach carriacou|sandy island|petite martinique|petit martinique", "coast beach"],
  ["grand etang|grand étang|grand etang forest|mount qua qua|mount st catherine|annandale falls|seven sisters falls|concord falls", "jungle"],
] };
