// What is really around each city or region of AL, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast forest fields", places: [
  ["tirana|tiranë|tiranës|qarku i tiranës|qarku tiranë|tirana county|tirana district|kamëz|vorë|paskuqan|farkë|kashar|baldushk|dajti|mali i dajtit|mount dajti|mali i dajtit national park|sauk|lapraka|bathore", "forest fields"],
  ["kavajë|kavaja|golem|golemi|qerret|mali i robit|karpen|synej|rrogozhinë|rrogozhina|helmës", "coast beach fields"],
  ["durrës|durrësi|durazzo|qarku i durrësit|durrës county|shijak|sukth|manëz|ishëm|currila|plepa|shkëmbi i kavajës|porto romano", "coast beach fields"],
  ["krujë|kruja|krujës|fushë-krujë|nikël", "forest fields"],
  ["shkodër|shkodra|shkodrës|scutari|qarku i shkodrës|shkodër county|shkodra county|vau i dejës|pukë|puka|fushë-arrëz|bushat|liqeni i shkodrës|lake shkodra|rozafa|shiroka|zogaj", "forest fields"],
  ["malësi e madhe|malësia e madhe|koplik|theth|thethi|vermosh|vermoshi|razëm|boga|albanian alps|alpet shqiptare|bjeshkët e namuna|prokletije albania|kelmend|dukagjin|shalë|shala", "snow forest"],
  ["velipojë|velipoja|velipojës|baks-rrjoll|rrjoll", "coast beach"],
  ["lezhë|lezha|lezhës|alessio|qarku i lezhës|lezhë county|lezha county|shëngjin|shengjini|tale beach|rana e hedhun|ishull-lezhë|kune-vain|zejmen", "coast beach fields"],
  ["mirditë|mirdita|rrëshen|rrësheni|kurbin|kurbini|mamurras|milot|orosh|kaçinar|fushë-kuqe", "forest fields"],
  ["kukës|kukësi|qarku i kukësit|kukës county|krumë|tropojë|tropoja|bajram curri|valbonë|valbona|lugina e valbonës|valbona valley|gjalicë|gjalica|korab|mali i korabit|korabi|shishtavec|fierzë|lake fierza", "snow forest"],
  ["dibër|dibra|dibrës|qarku i dibrës|dibër county|dibra county|peshkopi|peshkopia|bulqizë|bulqiza|burrel|burreli|klos|lurë|lura|liqenet e lurës|zall-dardhë|maqellarë", "snow forest fields"],
  ["elbasan|elbasani|elbasanit|qarku i elbasanit|elbasan county|librazhd|librazhdi|cërrik|cerriku|gramsh|gramshi|peqin|peqini|belsh|belshi|përrenjas|prrenjas|shebenik|shebenik-jabllanicë|shpat|bradashesh|labinot", "forest fields"],
  ["fier|fieri|fierit|qarku i fierit|fier county|patos|patosi|roskovec|roskoveci|mallakastër|ballsh|ballshi|apollonia|apolonia|ardenica|myzeqe|myzeqeja|levan|cakran|mbrostar", "fields"],
  ["lushnjë|lushnja|lushnjës|lushnja district|bubullimë|dushk|karbunarë", "fields"],
  ["divjakë|divjaka|divjakës|karavasta|karavasta lagoon|laguna e karavastasë|divjaka-karavasta|seman|semani|plazhi i semanit|darzeza|hoxhara|pishe poro", "coast beach forest fields"],
  ["berat|berati|beratit|qarku i beratit|berat county|kuçovë|kuçova|skrapar|skrapari|çorovodë|poliçan|ura vajgurore|tomorr|mali i tomorrit|tomorri|osum|osumi|kanionet e osumit|osumi canyon|bogovë|gorica berat|mangalem", "forest fields"],
  ["vlorë|vlora|vlorës|valona|qarku i vlorës|vlorë county|vlora county|orikum|orikumi|radhimë|zvërnec|narta|nartë|uji i ftohtë|lungomare vlorë|karaburun|sazan|ishulli i sazanit|selenicë|novoselë", "coast beach"],
  ["himarë|himara|himarës|dhërmi|dhërmiu|vuno|qeparo|borsh|borshi|jalë|palasë|llamani|lukovë|piqeras|porto palermo|gjipe|llogara|qafa e llogarasë|bregu|riviera shqiptare|albanian riviera|bregdeti|bregdeti shqiptar|south coast albania", "coast beach island"],
  ["sarandë|saranda|sarandës|ksamil|ksamili|butrint|butrinti|lëkurës|lekuresi|syri i kaltër|blue eye|pasqyra|krorëz|manastiri i 40 shenjtorëve|konispol|konispoli|xarrë|mursi|qafë botë", "coast beach island"],
  ["delvinë|delvina|finiq|finiqi|mesopotam", "forest fields"],
  ["gjirokastër|gjirokastra|gjirokastrës|argirocastro|argyrokastro|qarku i gjirokastrës|gjirokastër county|gjirokastra county|tepelenë|tepelena|përmet|përmeti|libohovë|libohova|dropull|dropulli|këlcyrë|memaliaj|lunxhëri|zagori|zagoria|bënjë|benja|langarica|vjosa|lumi i vjosës|drino", "forest fields"],
  ["korçë|korca|korçës|koritsa|qarku i korçës|korçë county|korca county|bilisht|bilishti|devoll|devolli|kolonjë|kolonja|ersekë|maliq|maliqi|voskopojë|voskopoja|dardhë|dardha|leskovik|leskoviku|boboshticë|mborje|morava korçë|gramoz", "snow forest fields"],
  ["pogradec|pogradeci|pogradecit|liqeni i ohrit|lake ohrid albania|tushemisht|drilon|hudenisht|guri i kuq|proptisht|mokër", "snow forest fields"],
  ["shqipëri|shqipëria|albania|albanie|albanien|republika e shqipërisë", "coast forest fields"],
] };
