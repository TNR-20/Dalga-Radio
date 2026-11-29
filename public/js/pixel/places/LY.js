// What is really around each city or region of LY, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach desert", places: [
  ["tripoli|tripoli libya|tripoli libia|tarabulus|trablus|tarablus al gharb|طرابلس|طرابلس الغرب|tripolitania|tajura|tajoura|تاجوراء|janzour|جنزور|souq al juma|souk al jumaa|سوق الجمعة|ain zara|عين زارة|abu salim|ابوسليم|أبو سليم|hay al andalus|حي الأندلس|gargaresh|قرقارش|ben ashour|بن عاشور|dahra tripoli|al dahra|zawiyat al dahmani|fashloum|al hadba|siyahiya|gurji|qurji|al najila|ghot al shaal|al fornaj|الفرناج|mitiga|معيتيقة|souq al thulatha", "coast beach"],
  ["jafara|al jifarah|al jafara|الجفارة|aziziya|al aziziyah|al-aziziya|العزيزية|qasr bin ghashir|qasr ben gashir|قصر بن غشير|swani|al swani|السواني|al maya|al zahra libya|al amiriya|al nasiria|bir al ghanam|بئر الغنم|tarhuna road|wadi al rabie", "fields desert"],
  ["misrata|misurata|misratah|misrata city|مصراتة|zliten|zlitan|زليتن|tawergha|tawarga|تاورغاء|qasr ahmed|قصر أحمد|al ghiran|zarouq|al dafniya|الدافنية|al gheiran|kerzaz misrata|sukt", "coast beach"],
  ["bani walid|bani waled|بني وليد|al shmikh|wadi souf al jin", "desert"],
  ["zawiya|az zawiyah|al zawiya|zawia|الزاوية|sabratha|sabrata|صبراتة|surman|sorman|صرمان|al ajaylat|ajaylat|العجيلات|zuwara|zuwarah|zwara|زوارة|ras ajdir|ras jedir libya|رأس اجدير|راس اجدير|abu kammash|ابوكماش|al jmail|regdalin|رقدالين|zaltan|زلطن|al mutrad|nuqat al khams|النقاط الخمس|bir al ghanam zawiya", "coast beach"],
  ["murqub|al murqub|al marqab|المرقب|khoms|al khums|al khoms|الخمس|homs libya|leptis magna|lepcis magna|لبدة|لبدة الكبرى|msallata|مسلاتة|qasr al akhyar|قصر الأخيار|garabulli|al qarabulli|القره بوللي|ka'am|wadi ka'am|souq al khamis|al khums port", "coast beach"],
  ["tarhuna|tarhunah|ترهونة|al rabta|sidi al sid|qasr khiyar inland", "fields"],
  ["jabal al gharbi|jebel al gharbi|western mountains|western mountain libya|nafusa mountains|jebel nafusa|jabal nafusa|الجبل الغربي|جبل نفوسة|gharyan|gharian|ghiryan|غريان|yafran|yefren|ifrane libya|يفرن|zintan|al zintan|الزنتان|jadu|jado|جادو|kabaw|kabao|كاباو|al rujban|الرجبان|al asabaa|الأصابعة|mizda|مزدة|wazin|kikla|ككلة|al qala'a libya|rhebat|al rayayna|tiji|تيجي|badr libya|al haraba|al hawamid", "steppe fields"],
  ["nalut|نالوت|nalut district|tiji nalut|al hawamid nalut|kabaw nalut", "steppe desert"],
  ["ghadames|ghadamis|غدامس|derj|sinawen|sinaun|سيناون", "desert"],
  ["sirte|surt|sirt|syrte|سرت|ben jawad|bin jawad|بن جواد|harawa|al wadi al ahmar|ras lanuf|راس لانوف|رأس لانوف|brega|marsa al brega|marsa brega|البريقة|al uqaylah|el agheila|sultan sirte|abu hadi|qasr abu hadi|al nawfaliya|النوفلية", "coast beach desert"],
  ["ajdabiya|ajdabia|agedabia|أجدابيا|اجدابيا|al wahat|wahat|الواحات|zuwaytina|الزويتينة", "coast desert"],
  ["jalu|jalo|جالو|awjila|aujila|أوجلة|jikharra|jakharrah|جخرة|marada|مرادة|al wahat oases", "desert"],
  ["jufra|al jufrah|al jufra|الجفرة|waddan|ودان|sokna|socna|سوكنة|al fuqaha|zillah|zella", "desert"],
  ["kufra|al kufrah|al kufra|الكفرة|tazirbu|tazerbo|تازربو|rebiana|ربيانة|al jawf kufra|al taj kufra|uweinat|jebel uweinat|العوينات", "desert"],
  ["benghazi|bengasi|banghazi|benghasi|bengazi|بنغازي|garyounis|qar yunis|قاريونس|al kuwayfiyah|al kuwaifiya|الكويفية|bu atni|بوعطني|suluq|سلوق|al berka|al sabri|الصابري|al majouri|al lithi|الليثي|sidi hussein|سيدي حسين|al hawari|الهواري|ganfouda|قنفودة|bu hadi|al fuwayhat|الفويهات|keish|al slawi|benina|بنينا|al rajma|الرجمة|daryanah|dariana", "coast beach"],
  ["cyrenaica|barqa|برقة|eastern libya|شرق ليبيا", "coast beach desert"],
  ["marj|al marj|el marj|المرج|barce|al abyar|tocra|tukrah|توكرة|tolmeita|tulmaythah|ptolemais|طلميثة|al bayadah|jardas al abeed", "fields"],
  ["jabal al akhdar|jebel akhdar|al jabal al akhdar|green mountain|green mountain libya|الجبل الأخضر|al bayda|bayda|el beida|beida|البيضاء|shahat|shahhat|cyrene|qurinah|كيرينا|massah|al abraq|الأبرق|slonta|qandula|al qayqab|wardama|ain mara", "forest fields"],
  ["susa libya|susah|apollonia|marsa susa|سوسة الليبية|ras al hilal|رأس الهلال|al hamama|al haniya", "coast beach forest"],
  ["derna|darnah|درنة|al qubbah|kirsah|karsa|كرسة|umm al rizam|ain mara derna|martuba|مرتوبة|al fattaih|wadi derna|wadi al naga", "coast beach forest"],
  ["butnan|al butnan|البطنان|tobruk|tobrouk|tubruq|tobruch|طبرق|bardia|al bardiyah|kambut|كمبوت|umm al rizam butnan|sidi rezegh|ain al ghazala|عين الغزالة|ras al tin|bumba|بومبا|musaid|امساعد|إمساعد", "coast beach desert"],
  ["jaghbub|al jaghbub|giarabub|الجغبوب", "desert"],
  ["sabha|sebha|سبها|samnu|samnou|سمنو|tamanhint|تمنهنت|al ghuraifa|الغريفة|al mahdia sabha|al qurdha|al shati sabha|zuwila|zawila|زويلة|tamassah|تمسة|al bawanis|البوانيس", "desert"],
  ["wadi al shatii|wadi ash shati|wadi al shati|وادي الشاطئ|brak|brak al shati|براك|براك الشاطئ|idri|إدري|ادري|al qurdha al shati|tamzawa|adri|ashkada", "desert"],
  ["wadi al hayaa|wadi al hayat|wadi al haya|وادي الحياة|ubari|awbari|obari|أوباري|اوباري|germa|garama|jarma|جرمة|al ghrayfa|bint bayya|tarut|um al aranib ubari|ubari lakes|mandara lakes|gaberoun|ubari sand sea|idehan ubari", "desert"],
  ["ghat|غات|al awaynat|al awainat libya|العوينات غات|tahala|tin alkoum|acacus|akakus|tadrart akakus|أكاكوس", "desert"],
  ["murzuq|murzuk|marzuq|مرزق|qatrun|al qatrun|القطرون|umm al aranib|ام الارانب|tmassah|traghen|tragen|تراغن|majdoul|al wigh|tummo|murzuq sand sea", "desert"],
  ["fezzan|fazzan|فزان|libyan desert|libyan sahara|الصحراء الليبية", "desert"],
] };
