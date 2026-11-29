// What is really around each city or region of MA, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields", places: [
  ["casablanca-settat|casablanca settat|grand casablanca|grand-casablanca|casablanca|casa|casablanka|dar el beida|dar al baida|الدار البيضاء|الدارالبيضاء|ain diab|ain sebaa|sidi maarouf|hay hassani|anfa|bouskoura|mohammedia|المحمدية|el jadida|al jadida|الجديدة|azemmour|azemour|oualidia|sidi bouzid|dar bouazza|tamaris|benslimane", "coast beach fields"],
  ["settat|سطات|berrechid|برشيد|khouribga casablanca|ben ahmed|sidi bennour|el gara", "fields"],
  ["rabat-sale-kenitra|rabat-salé-kénitra|rabat sale kenitra|rabat|الرباط|sala al jadida|سلا|temara|تمارة|skhirat|الصخيرات|harhoura|bouznika|kenitra|kénitra|القنيطرة|mehdia|mehdya|sidi bouknadel", "coast beach fields"],
  ["khemisset|الخميسات|sidi kacem|sidi slimane|sidi yahya el gharb|tiflet|souk el arbaa", "fields"],
  ["tanger-tetouan-al hoceima|tanger-tétouan-al hoceïma|tanger tetouan|tangier|tanger|tangiers|tanja|طنجة|tetouan|tétouan|tetuan|تطوان|martil|مرتيل|m'diq|mdiq|المضيق|fnideq|الفنيدق|cabo negro|asilah|assilah|أصيلة|larache|العرائش|al hoceima|al hoceïma|alhucemas|الحسيمة|ksar sghir|tanger med", "coast beach island fields"],
  ["chefchaouen|chaouen|chefchaouene|شفشاون|ouazzane|وزان|ksar el kebir|القصر الكبير|bab taza|talassemtane", "forest fields"],
  ["oriental region|l'oriental|region de l'oriental|jihat ash-sharq|الجهة الشرقية|oujda|وجدة|berkane|بركان|taourirt|تاوريرت|jerada|جرادة|guercif|جرسيف|el aioun sidi mellouk|ain beni mathar", "fields steppe"],
  ["nador|الناظور|saidia|السعيدية|driouch|الدريوش|zeghanghane|beni ansar|selouane", "coast beach fields"],
  ["figuig|فجيج|bouarfa|بوعرفة|tendrara", "desert steppe"],
  ["fes-meknes|fès-meknès|fes meknes|fez-meknes", "snow forest fields"],
  ["fes|fès|fez|فاس|fes el bali|moulay yacoub|مولاي يعقوب|sefrou|صفرو|taounate|تاونات|taza|تازة|meknes|meknès|meknas|مكناس|el hajeb|الحاجب|moulay idriss|volubilis|ain taoujdate", "fields"],
  ["ifrane|إفران|افران|azrou|أزرو|michlifen|mischliffen|imouzzer|imouzzer kandar|boulemane|بولمان|missour|tazekka", "snow forest"],
  ["beni mellal-khenifra|béni mellal-khénifra|beni mellal khenifra|beni mellal|béni mellal|بني ملال|khenifra|خنيفرة|khouribga|خريبكة|fquih ben salah|الفقيه بن صالح|kasba tadla|azilal|أزيلال|ouzoud|bin el ouidane|demnate|ait attab|souk sebt", "snow forest fields"],
  ["marrakech-safi|marrakesh-safi|marrakech safi|marrakech|marrakesh|marrakch|marrakech medina|مراكش|marrakech menara|gueliz|palmeraie|el kelaa des sraghna|kelaat sraghna|ben guerir|benguerir|chichaoua|al haouz|el haouz|الحوز|tahannaout|ourika|amizmiz|tamesloht|youssoufia|اليوسفية", "fields steppe"],
  ["imlil|oukaimeden|oukaïmeden|toubkal|asni", "snow"],
  ["safi|آسفي|اسفي", "coast fields"],
  ["essaouira|الصويرة|mogador|sidi kaouki|ghazoua", "coast beach island"],
  ["draa-tafilalet|drâa-tafilalet|draa tafilalet|errachidia|er-rachidia|الرشيدية|ouarzazate|ورزازات|merzouga|مرزوكة|erg chebbi|erfoud|أرفود|rissani|zagora|زاكورة|tinghir|tinerhir|تنغير|todra|todgha|dades|boumalne dades|kelaat m'gouna|skoura|ait ben haddou|ait benhaddou|m'hamid|mhamid|erg chigaga|tafilalet|goulmima|tinejdad|draa valley", "desert"],
  ["midelt|ميدلت|imilchil|إملشيل", "snow steppe"],
  ["souss-massa|souss massa|sous massa|agadir|أكادير|اكادير|inezgane|إنزكان|ait melloul|أيت ملول|dcheira|taghazout|تغازوت|tamraght|aourir|imsouane|chtouka ait baha|biougra|aglou", "coast beach"],
  ["taroudant|تارودانت|ouled teima|oulad teima|ouled berhil|igherm|aoulouz|taliouine", "fields steppe"],
  ["tiznit|تيزنيت|tafraout|tafraoute|طاطا|foum zguid|tissint", "desert steppe"],
  ["guelmim-oued noun|guelmim oued noun|guelmim|goulimine|كلميم|assa-zag|bouizakarne", "desert"],
  ["tan-tan|tantan|طانطان|el ouatia|sidi ifni|سيدي إفني|plage blanche|mirleft|legzira", "coast desert"],
] };
