// What is really around each city or region of LU, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "forest fields", places: [
  ["luxembourg|luxemburg|lëtzebuerg|lussemburgo|luxemburgo|luxembourg city|luxembourg-ville|ville de luxembourg|stad lëtzebuerg|stadt luxemburg|canton de luxembourg|canton luxembourg|kirchberg|bonnevoie|bouneweg|limpertsberg|belair|gasperich|cessange|cents luxembourg|grund luxembourg|pfaffenthal|clausen|neudorf|hollerich|strassen|stroossen|bertrange|bartreng|hesperange|hesper|walferdange|walfer|sandweiler|niederanven|steinsel|contern|schuttrange|weiler-la-tour|howald|findel", "forest fields"],
  ["capellen|kapellen|canton de capellen|mamer|steinfort|kehlen|koerich|garnich|kopstal|dippach|habscht|hobscheid|septfontaines", "forest fields"],
  ["esch-sur-alzette|esch-alzette|esch-uelzecht|esch an der alzette|esch|canton d'esch|differdange|déifferdeng|differdingen|dudelange|diddeleng|düdelingen|pétange|péiteng|sanem|suessem|schifflange|schëffleng|bettembourg|beetebuerg|kayl|rumelange|rëmeleng|mondercange|monnerech|käerjeng|bascharage|niederkorn|belvaux|lamadelaine|rodange|tétange|minett|terres rouges|land of the red rocks", "forest fields"],
  ["mersch|miersch|canton de mersch|lintgen|lorentzweiler|fischbach|larochette|fiels|nommern|heffingen|boevange-sur-attert|tuntange|helperknapp|colmar-berg", "forest fields"],
  ["diekirch|dikrech|canton de diekirch|ettelbruck|ettelbréck|erpeldange|erpeldange-sur-sûre|bettendorf|schieren|feulen|mertzig|reisdorf|bourscheid|vallée des sept châteaux|valley of the seven castles|nordstad", "forest fields"],
  ["clervaux|klierf|clerf|canton de clervaux|troisvierges|ëlwen|ulflingen|weiswampach|wäiswampech|wincrange|wintger|parc hosingen|hosingen|heinerscheid|eislek|oesling|ösling|luxembourg ardennes|ardennes luxembourgeoises|ardennes|ardennen", "snow forest fields"],
  ["wiltz|wolz|canton de wiltz|esch-sur-sûre|esch-sauer|lac de la haute-sûre|stauséi|upper sûre lake|boulaide|bauschelt|goesdorf|kiischpelt|winseler", "snow forest fields"],
  ["vianden|veianen|canton de vianden|putscheid|tandel|our valley|vallée de l'our", "snow forest fields"],
  ["redange|réiden|redange-sur-attert|canton de redange|useldange|grosbous|beckerich|préizerdaul|vichten|saeul|attert valley|vallée de l'attert|rambrouch", "forest fields"],
  ["echternach|iechternach|canton d'echternach|mullerthal|mëllerdall|petite suisse luxembourgeoise|little switzerland luxembourg|luxembourg's little switzerland|berdorf|consdorf|rosport|rosport-mompach|mompach|beaufort|befort|waldbillig|bech", "forest fields"],
  ["grevenmacher|gréiwemaacher|canton de grevenmacher|wormeldange|wuermer|flaxweiler|betzdorf|biwer|junglinster|manternach|mertert|wasserbillig|machtum|moselle luxembourgeoise|luxembourg moselle|musel|miselerland", "forest fields"],
  ["remich|réimech|canton de remich|mondorf-les-bains|mondorf|munneref|schengen|bous|dalheim|lenningen|stadtbredimus|wellenstein|remerschen|schwebsange|bech-kleinmacher", "fields"],
] };
