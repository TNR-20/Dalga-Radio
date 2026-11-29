// What is really around each city or region of TT, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["port of spain|port-of-spain|POS|woodbrook|st clair|belmont|st james|newtown port of spain|cascade|maraval|st ann's port of spain|queen's park savannah|the savannah|downtown port of spain|east dry river|sea lots|mucurapo|cocorite", "coast beach"],
  ["diego martin|petit valley|carenage|chaguaramas|westmoorings|glencoe|goodwood park|la puerta|four roads|bayshore|crystal stream|patna|river estate|morne coco", "coast beach"],
  ["san juan trinidad|san juan|laventille|barataria|morvant|aranguez|el socorro|petit bourg|beetham|san juan-laventille|success village|santa cruz trinidad|santa cruz|maracas valley", "coast fields"],
  ["maracas bay|maracas beach|las cuevas|blanchisseuse|grande riviere|matelot|toco|paria|north coast trinidad|tyrico bay|sans souci|salybia trinidad", "coast beach jungle"],
  ["northern range|asa wright|brasso seco|lopinot|la pastora|el cerro del aripo|aripo|heights of guanapo|tamana|mount st benedict", "jungle"],
  ["tunapuna|tunapuna-piarco|piarco|st augustine|curepe|st joseph|arouca|trincity|tacarigua|el dorado trinidad|maloney|d'abadie|valsayn|macoya|five rivers|caura|maracas st joseph|bon air|dinsley", "fields jungle"],
  ["arima|arima borough|malabar|o'meara|santa rosa arima|wallerfield", "fields jungle"],
  ["sangre grande|cumuto|matura|valencia trinidad|guaico|coryal|tamana sangre grande|fishing pond|plum mitan", "fields jungle"],
  ["manzanilla|mayaro|mayaro-rio claro|guayaguayare|ortoire|cocos bay|plaisance mayaro|radix", "coast beach"],
  ["rio claro|tableland|biche|libertville|poole", "fields jungle"],
  ["chaguanas|cunupia|felicity|endeavour chaguanas|longdenville|enterprise chaguanas|montrose chaguanas|edinburgh 500|lange park|charlieville|caroni", "fields"],
  ["couva|couva-tabaquite-talparo|tabaquite|talparo|claxton bay|point lisas|preysal|gran couva|freeport trinidad|carapichaima|brasso|gasparillo|calcutta trinidad|waterloo|orange valley|chase village", "fields"],
  ["san fernando|sando|marabella|gulf view|pleasantville|la romaine|vistabella|cocoyea|tarouba|paradise pasture|naparima|bel air san fernando", "coast fields"],
  ["princes town|moruga|new grant|indian walk|lengua|barrackpore princes town|hindustan|cedar hill", "fields"],
  ["penal|penal-debe|debe|barrackpore|siparia penal|rock road|clarke rochard|la fortune", "fields"],
  ["siparia|fyzabad|santa flora|palo seco|la brea|pitch lake|erin|cedros|icacos|los iros|quinam|point fortin|guapo|vance river|bonasse|granville trinidad", "coast fields"],
  ["tobago|scarborough|crown point|plymouth tobago|roxborough|speyside|charlotteville|castara|buccoo|store bay|pigeon point|black rock|canaan|bon accord|moriah|mason hall|lowlands|main ridge|englishman's bay|parlatuvier|bloody bay|arnos vale tobago|mount irvine|carnbee|signal hill|lambeau|bethel tobago|goodwood tobago|belle garden|delaford|argyle falls|little tobago", "coast beach"],
] };
