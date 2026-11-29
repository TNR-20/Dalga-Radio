// What is really around each city or region of AF, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "steppe snow", places: [
  ["kabul|kabol|kaboul|کابل|كابل|kabul province|paghman|shakardara|bagrami|char asiab|deh sabz", "snow steppe"],
  ["parwan|پروان|charikar|چاریکار|bagram|بگرام|salang|kapisa|کاپیسا|mahmud-i-raqi|mahmud raqi|panjshir|panjsher|پنجشیر|bazarak|wardak|maidan wardak|وردک|maidan shahr|logar|لوگر|pul-i-alam|pul-e alam", "snow steppe"],
  ["kandahar|qandahar|candahar|قندهار|کندهار|spin boldak|arghandab", "desert steppe"],
  ["helmand|هلمند|lashkar gah|lashkargah|لشکرگاه|gereshk|sangin|musa qala|nimruz|nimroz|نیمروز|zaranj|زرنج|farah|فراه|registan", "desert"],
  ["herat|هرات|harat|islam qala|shindand|ghoryan|badghis|بادغیس|qala-i-naw|qala-e-naw|qala i naw", "steppe"],
  ["balkh|بلخ|mazar-i-sharif|mazar-e-sharif|mazar-e sharif|mazar i sharif|mazari sharif|mazar|مزار شریف|مزارشریف|hairatan|samangan|سمنگان|aybak|aibak|ایبک|faryab|فاریاب|maymana|meymaneh|میمنه|sar-e pol|sar-i-pul|sari pul|sar e pol|سرپل|سر پل", "steppe"],
  ["jowzjan|jawzjan|جوزجان|sheberghan|shibirghan|shiberghan|شبرغان|aqcha|andkhoy", "steppe desert"],
  ["kunduz|kondoz|qunduz|کندز|قندوز|imam sahib|baghlan|بغلان|pul-i-khumri|pul-e khumri|pol-e khomri|puli khumri|پل خمری|takhar|تخار|taloqan|taluqan|تالقان", "steppe snow"],
  ["badakhshan|بدخشان|faizabad|fayzabad|feyzabad|فیض آباد|فیضآباد|wakhan|ishkashim", "snow"],
  ["bamyan|bamiyan|بامیان|band-e amir|band-i-amir|daykundi|daikundi|دایکندی|nili|ghor|غور|chaghcharan|chakhcharan|firozkoh|ghazni|غزنی|paktika|پکتیکا|sharana|zabul|زابل|qalat|uruzgan|oruzgan|urozgan|ارزگان|اروزگان|tarinkot|tarin kowt", "snow steppe"],
  ["nangarhar|ننگرهار|jalalabad|jalal abad|جلال آباد|جلالآباد|laghman|لغمان|mihtarlam|mehtarlam|khost|khowst|خوست|paktia|paktiya|پکتیا|gardez|گردیز", "steppe snow"],
  ["kunar|konar|کنر|asadabad|nuristan|nurestan|نورستان|parun", "snow forest"],
] };
