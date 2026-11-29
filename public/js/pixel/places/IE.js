// What is really around each city or region of IE, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields", places: [
  ["dublin|baile átha cliath|baile atha cliath|county dublin|co dublin|dublin city|dún laoghaire|dun laoghaire|fingal|swords|tallaght|blanchardstown|howth|malahide|skerries|balbriggan|lucan|clondalkin|dundrum|south dublin|rathmines", "coast fields"],
  ["leinster", "coast fields"],
  ["wicklow|county wicklow|co wicklow|bray|greystones|arklow|glendalough|blessington", "coast forest fields"],
  ["kildare|county kildare|co kildare|naas|newbridge|maynooth|celbridge|athy|leixlip|kilcock|the curragh|curragh", "fields"],
  ["meath|county meath|co meath|navan|ashbourne|kells|ratoath|dunboyne|laytown", "fields"],
  ["louth|county louth|co louth|dundalk|drogheda|ardee|carlingford", "coast fields"],
  ["wexford|county wexford|co wexford|enniscorthy|gorey|new ross|rosslare|courtown", "coast fields"],
  ["carlow|county carlow|co carlow|tullow|bagenalstown", "fields"],
  ["kilkenny|county kilkenny|co kilkenny|castlecomer|thomastown", "fields"],
  ["laois|county laois|co laois|portlaoise|portarlington|mountmellick", "fields"],
  ["offaly|county offaly|co offaly|tullamore|birr|edenderry|banagher", "fields"],
  ["westmeath|county westmeath|co westmeath|athlone|mullingar|moate", "fields"],
  ["longford|county longford|co longford|granard", "fields"],
  ["munster", "coast fields"],
  ["cork|county cork|co cork|corcaigh|cork city|mallow|cobh|youghal|bantry|kinsale|clonakilty|skibbereen|midleton|west cork|fermoy|macroom|bandon|charleville", "coast fields"],
  ["kerry|county kerry|co kerry|tralee|killarney|dingle|kenmare|listowel|cahersiveen|ring of kerry|castleisland|ciarraí", "coast fields forest"],
  ["limerick|county limerick|co limerick|luimneach|newcastle west|abbeyfeale|kilmallock", "fields"],
  ["clare|county clare|co clare|co. clare|ennis|kilrush|kilkee|lahinch|cliffs of moher|burren|shannon clare|ennistymon|doolin", "coast fields"],
  ["tipperary|county tipperary|co tipperary|clonmel|nenagh|thurles|cashel|carrick-on-suir|carrick on suir|roscrea|templemore|cahir", "fields"],
  ["waterford|county waterford|co waterford|dungarvan|tramore|lismore|portlaw", "coast fields"],
  ["connacht|connaught", "coast fields"],
  ["galway|county galway|co galway|gaillimh|connemara|clifden|tuam|ballinasloe|loughrea|aran islands|salthill|oranmore|athenry|gort", "coast fields"],
  ["mayo|county mayo|co mayo|castlebar|ballina|westport|ballyhaunis|achill|claremorris|belmullet|swinford", "coast fields"],
  ["sligo|county sligo|co sligo|strandhill|tubbercurry|enniscrone", "coast fields"],
  ["roscommon|county roscommon|co roscommon|boyle|castlerea|ballaghaderreen", "fields"],
  ["leitrim|county leitrim|co leitrim|carrick-on-shannon|carrick on shannon|manorhamilton|mohill", "fields forest"],
  ["ulster", "coast fields"],
  ["donegal|county donegal|co donegal|letterkenny|buncrana|bundoran|donegal town|ballyshannon|dungloe|inishowen|gweedore|killybegs|tír chonaill", "coast fields"],
  ["cavan|county cavan|co cavan|bailieborough|cootehill|virginia county cavan", "fields"],
  ["monaghan|county monaghan|co monaghan|carrickmacross|castleblayney|clones", "fields"],
  ["belfast|northern ireland|antrim|county antrim|derry|londonderry|coleraine|portrush|newry|county down|co down|bangor county down|larne", "coast fields"],
  ["armagh|county armagh|tyrone|county tyrone|fermanagh|county fermanagh|enniskillen|omagh|dungannon|lisburn|craigavon", "fields forest"],
] };
