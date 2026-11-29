// What is really around each city or region of MO, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast", places: [
  ["macau peninsula|macao peninsula|澳門半島|澳门半岛|macau|macao|澳門|澳门|são lourenço|sao lourenco|風順堂區|风顺堂区|santo antónio macau|santo antonio macau|花王堂區|são lázaro|sao lazaro|望德堂區|nossa senhora de fátima|nossa senhora de fatima|花地瑪堂區|花地玛堂区|大堂區|大堂区|新口岸|senado square|議事亭前地", "coast"],
  ["taipa|氹仔|nossa senhora do carmo|嘉模堂區|嘉模堂区|cotai|路氹|路氹城|cotai strip", "coast"],
  ["coloane|路環|路环|são francisco xavier|sao francisco xavier|聖方濟各堂區|圣方济各堂区|hac sa|黑沙|cheoc van|竹灣|竹湾|ka-ho|九澳", "coast beach"],
] };
