// What is really around each city or region of PG, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach jungle", places: [
  ["port moresby|POM|national capital district|NCD|boroko|gerehu|waigani|hohola|gordons|tokarara|konedobu|hanuabada|koki|badili|6 mile|9 mile|moresby", "coast beach"],
  ["central province png|central province papua new guinea|kokoda|kokoda track|sogeri|kwikila|bereina|kupiano|abau|tapini", "coast beach jungle"],
  ["morobe|lae|bulolo|wau|finschhafen|menyamya|markham|nadzab|salamaua|madang|alexishafen|bogia|karkar|east sepik|wewak|maprik|angoram|ambunti|sepik|sepik river|west sepik|sandaun|vanimo|aitape|lumi|telefomin|manus|lorengau|momote|new ireland|kavieng|namatanai|east new britain|kokopo|rabaul|gazelle peninsula|kerevat|pomio|west new britain|kimbe|hoskins|bialla|kandrian|talasea|bougainville|autonomous region of bougainville|AROB|buka|arawa|panguna|buin|kieta|milne bay|alotau|samarai|trobriand islands|kiriwina|losuia|esa'ala|oro province|northern province png|popondetta|kokoda oro|oro bay|tufi|gulf province|kerema|kikori|ihu|malalaua", "coast beach jungle"],
  ["western province png|western province papua new guinea|fly river|daru|balimo|kiunga|tabubil|ok tedi|lake murray", "jungle coast"],
  ["eastern highlands|goroka|kainantu|henganofi|lufa|western highlands|mount hagen|mt hagen|hagen|baiyer|tambul|jiwaka|banz|minj|kudjip|chimbu|simbu|kundiawa|gumine|kerowagi|mount wilhelm|enga|wabag|laiagam|wapenamanda|porgera|kompiam|southern highlands|mendi|nipa|ialibu|kagua|hela|tari|koroba|komo|highlands region|png highlands", "jungle"],
] };
