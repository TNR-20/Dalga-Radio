// What is really around each city or region of EE, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast snow forest fields", places: [
  ["tallinn|tallin|таллин|таллинн|reval|tallinna|tallinna linn|tallinn city|kesklinn|vanalinn|old town tallinn|lasnamäe|mustamäe|haabersti|kristiine|nõmme|pirita|põhja-tallinn|kalamaja|kadriorg|kopli|õismäe|kakumäe|merivälja|rocca al mare|ülemiste|telliskivi|viimsi|viimsi vald|maardu|маарду|paldiski|палдиски|keila|кейла|tabasalu|harku|harku vald|jõelähtme|loksa|prangli|aegna|naissaar|muuga|kakumäe laht", "coast snow forest"],
  ["harju|harjumaa|harju maakond|harju county|harjumaa county|harjumaal|saue|saue vald|laagri|saku|saku vald|kiili|kose|kose vald|kuusalu|kuusalu vald|anija|anija vald|kehra|lääne-harju|lääne-harju vald|rae vald|jüri|peetri|raasiku|aruküla|kernu|vasalemma|klooga|kloogaranna|kehra linn|tuhala|padise", "coast snow forest fields"],
  ["hiiumaa|hiiu maakond|hiiu county|hiiu|dagö|kärdla|kärdla linn|käina|kõrgessaare|kõpu|kõpu tuletorn|emmaste|sõru|heltermaa|tahkuna|ristna", "coast forest"],
  ["ida-viru|ida-virumaa|ida-viru maakond|ida-viru county|ida-virumaa county|east viru|ида-вирумаа|narva|нарва|narva linn|narva-jõesuu|нарва-йыэсуу|kohtla-järve|кохтла-ярве|sillamäe|силламяэ|jõhvi|йыхви|kiviõli|кивиыли|püssi|toila|тойла|kuremäe|пюхтица|alutaguse|iisaku|lüganuse|ahtme|aseri|vaivara|sinimäe|ontika|valaste|oru park", "coast snow forest"],
  ["jõgeva|jõgevamaa|jõgeva maakond|jõgeva county|põltsamaa|mustvee|мустве|palamuse|torma|kolkja|varnja|peipsi|peipus|peipsiäär|lake peipus|чудское озеро|tabivere|puurmani", "snow forest fields"],
  ["järva|järvamaa|järva maakond|järva county|paide|пайде|türi|järva-jaani|koeru|ambla|aravete|imavere|oisu|väätsa", "snow forest fields"],
  ["läänemaa|lääne maakond|lääne county|läänemaal|haapsalu|хаапсалу|hapsal|lihula|noarootsi|vormsi|nõva|nova laanemaa|matsalu|matsalu rahvuspark|ridala|lääne-nigula|taebla|palivere|rohuküla|dirhami|puise|virtsu", "coast forest fields"],
  ["lääne-viru|lääne-virumaa|lääne-viru maakond|lääne-viru county|west viru|ляэне-вирумаа|rakvere|раквере|wesenberg|tapa|тапа|kadrina|vinni|väike-maarja|tamsalu|haljala|rakke|simuna|laekvere|sõmeru|porkuni|ebavere|vinni vald", "snow forest fields"],
  ["lahemaa|lahemaa rahvuspark|lahemaa national park|võsu|käsmu|vihula|palmse|sagadi|altja|kunda|кунда|toolse|eru laht|loobu|vergi", "coast forest"],
  ["põlva|põlvamaa|põlva maakond|põlva county|räpina|kanepi|kõlleste|värska|setomaa|setumaa|seto|ahja|mooste|taevaskoja|mikitamäe|meremäe|obinitsa", "snow forest fields"],
  ["pärnu|пярну|pernau|pärnu linn|pärnumaa|pärnu maakond|pärnu county|sindi|синди|kihnu|manija|manilaid|häädemeeste|tori|kilingi-nõmme|vändra|audru|tõstamaa|lavassaare|pärnu-jaagupi|paikuse|uulu|valgerand|kabli|tahkuranna|pärnu rand|pärnu beach|rannarajoon", "coast forest fields"],
  ["soomaa|soomaa rahvuspark|soomaa national park|tootsi|kurgja|tori põrgu|halinga", "snow forest fields"],
  ["rapla|рапла|raplamaa|rapla maakond|rapla county|kohila|märjamaa|kehtna|järvakandi|kaiu|juuru|kabala rapla|keava|hagudi|kuusiku|vigala", "snow forest fields"],
  ["saaremaa|saare maakond|saare county|saare|ösel|oesel|kuressaare|курессааре|arensburg|kuressaare linn|muhu|muhumaa|ruhnu|abruka|kaali|kaali kraater|orissaare|sõrve|sõrve säär|vilsandi|vilsandi rahvuspark|kihelkonna|salme|leisi|valjala|angla|panga pank|kuivastu|mustjala|kõiguste|triigi", "coast forest fields"],
  ["tartu|тарту|dorpat|tarbatu|tartu linn|tartumaa|tartu maakond|tartu county|elva|эльва|nõo|kambja|luunja|kastre|peipsiääre|ülenurme|annelinn|supilinn|tähtvere|ihaste|karlova|raadi|tammelinn|ropka|ränilinn|tõrvandi|haaslava|rõngu|puhja|alatskivi|kallaste|emajõgi", "snow forest fields"],
  ["valga|валга|valgamaa|valga maakond|valga county|otepää|отепя|tõrva|tõlliste|helme|hummuli|pühajärve|sangaste|karula|tehvandi|kuutsemäe|väike-munamägi|palupera|hargla|taheva", "snow forest fields"],
  ["viljandi|вильянди|fellin|viljandimaa|viljandi maakond|viljandi county|viljandi linn|mulgimaa|mulgi|abja-paluoja|karksi-nuia|suure-jaani|mõisaküla|kolga-jaani|kõpu viljandi|tarvastu|paistu|holstre|pinska|võhma|olustvere|heimtali|viljandi järv", "snow forest fields"],
  ["võru|выру|võrumaa|võru maakond|võru county|werro|antsla|rõuge|haanja|suur munamägi|vastseliina|misso|mõniste|varstu|kubija|vana-võru|võrumaa county|sõmerpalu|meeksi|lasva|orava võru|vana-vastseliina", "snow forest fields"],
  ["eesti|estonia|эстония|estland|estonie|eesti vabariik|republic of estonia", "coast snow forest fields"],
] };
