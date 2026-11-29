// What is really around each city or region of EG, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "desert", places: [
  ["cairo|al qahirah|al-qahirah|el qahira|al qahira|qahira|القاهرة|القاهره|caire|kairo|new cairo|heliopolis|masr el gedida|nasr city|madinet nasr|maadi|el maadi|zamalek|helwan|shubra|mokattam|tagamoa|fifth settlement|el rehab|madinaty|el shorouk|new administrative capital|downtown cairo|wust el balad", "desert pyramids"],
  ["giza|gizeh|al jizah|el giza|el-giza|الجيزة|الجيزه|6th of october|6 october|sixth of october|october city|sheikh zayed|el sheikh zayed|el haram|al haram|dokki|mohandessin|imbaba|saqqara|dahshur|hadayek el ahram", "desert pyramids"],
  ["qalyubia|qalyubiyya|kalyubia|القليوبية|shubra el kheima|shubra al khaimah|banha|benha|بنها|qalyub|el obour|obour city|khanka|toukh", "fields"],
  ["alexandria|alexandrie|alexandrien|al iskandariyah|iskandariya|eskendereya|alex|الإسكندرية|الاسكندرية|اسكندرية|borg el arab|agami|montaza|sidi bishr|smouha|mandara|miami alexandria|stanley alexandria|abu qir|aboukir|mamoura", "coast beach"],
  ["matrouh|matruh|marsa matrouh|marsa matruh|mersa matruh|مطروح|مرسى مطروح|el alamein|alamein|العلمين|new alamein|el dabaa|sidi abdel rahman|sallum|salloum|marina el alamein|sahel north coast|north coast egypt|الساحل الشمالي", "coast beach desert"],
  ["siwa|سيوة|siwa oasis", "desert"],
  ["red sea governorate|red sea|al bahr al ahmar|البحر الأحمر|البحر الاحمر|hurghada|al ghardaqah|ghardaqa|الغردقة|el gouna|gouna|الجونة|safaga|soma bay|makadi|makadi bay|sahl hasheesh|marsa alam|مرسى علم|el quseir|quseir|qusair|القصير|shalateen|berenice", "coast beach desert"],
  ["south sinai|janub sina|جنوب سيناء|sharm el sheikh|sharm el-sheikh|sharm elsheikh|sharm|شرم الشيخ|naama bay|dahab|دهب|nuweiba|نويبع|taba|طابا|el tor|al tur|ras sudr|ras sidr|sinai|سيناء", "coast beach desert"],
  ["saint catherine|st catherine|santa katarina|سانت كاترين|mount sinai", "desert"],
  ["north sinai|shamal sina|شمال سيناء|arish|el arish|al arish|العريش|rafah|رفح|sheikh zuweid|bir al abd", "coast beach desert"],
  ["suez|as suways|el suweis|السويس|attaka", "coast desert"],
  ["ain sokhna|ain el sokhna|ain al sokhna|العين السخنة|sokhna|galala", "coast beach desert"],
  ["ismailia|ismailiya|al ismailiyah|الإسماعيلية|الاسماعيلية|fayed|qantara|el qantara|abu sultan", "fields desert"],
  ["port said|bur said|bur saeed|بورسعيد|بور سعيد|port fuad|port fouad|بورفؤاد", "coast beach"],
  ["damietta|dumyat|domyat|دمياط|ras el bar|ras al bar|رأس البر|new damietta|faraskur|kafr saad", "coast beach fields"],
  ["kafr el sheikh|kafr el-sheikh|kafrelsheikh|كفر الشيخ|desouk|dessouk|baltim|بلطيم|sidi salem|burullus|metoubes", "fields"],
  ["beheira|buhayra|al buhayrah|البحيرة|damanhour|damanhur|دمنهور|kafr el dawwar|kafr al dawwar|rashid|rosetta|رشيد|edku|idku|kom hamada|abu hummus|wadi el natrun|wadi natrun", "fields"],
  ["gharbia|gharbiya|al gharbiyah|الغربية|tanta|طنطا|mahalla|el mahalla|el mahalla el kubra|al mahallah al kubra|المحلة|kafr el zayat|zefta|samanoud", "fields"],
  ["monufia|menoufia|minufiya|المنوفية|shebin el kom|shibin el kom|شبين الكوم|sadat city|menouf|ashmoun|quesna|el bagour", "fields"],
  ["dakahlia|daqahliya|ad daqahliyah|الدقهلية|mansoura|el mansoura|al mansurah|المنصورة|mit ghamr|talkha|el manzala|belqas|sherbin|dikirnis", "fields"],
  ["sharqia|sharkia|ash sharqiyah egypt|الشرقية|zagazig|el zagazig|الزقازيق|10th of ramadan|tenth of ramadan|العاشر من رمضان|belbeis|bilbeis|abu kabir|minya al qamh|faqous|husseiniya", "fields"],
  ["faiyum|fayoum|fayum|el fayoum|al fayyum|الفيوم|wadi el rayan|wadi el hitan|tunis village|lake qarun|ibshaway|sinnuris|tamiya", "fields desert"],
  ["beni suef|bani suwayf|beni sweif|بني سويف|el wasta|ihnasya|nasser beni suef", "fields desert"],
  ["minya|minia|el minya|al minya|المنيا|mallawi|samalut|maghagha|beni mazar|abu qurqas|deir mawas|tell el amarna|amarna|beni hassan", "fields desert"],
  ["asyut|assiut|asyout|assiout|أسيوط|اسيوط|dairut|manfalut|abnub|el qusiya|abu tig", "fields desert"],
  ["sohag|sohaj|suhag|سوهاج|akhmim|girga|tahta|el maragha|abydos|el balyana", "fields desert"],
  ["qena|qina|kena|قنا|nag hammadi|naga hammadi|dendera|qus|deshna|farshut|abu tesht", "fields desert"],
  ["luxor|al uqsur|el uqsur|الأقصر|الاقصر|karnak|valley of the kings|thebes egypt|esna|armant|west bank luxor", "fields desert"],
  ["aswan|assuan|أسوان|اسوان|abu simbel|أبو سمبل|kom ombo|edfu|idfu|daraw|nasr el nuba|nubia|philae|elephantine", "fields desert"],
  ["new valley|al wadi al jadid|el wadi el gedid|الوادي الجديد|kharga|el kharga|الخارجة|dakhla oasis|mut dakhla|farafra|الفرافرة|white desert|الصحراء البيضاء|western desert|bahariya|bawiti", "desert"],
] };
