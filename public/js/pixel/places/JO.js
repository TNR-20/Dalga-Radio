// What is really around each city or region of JO, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "steppe desert", places: [
  ["amman|ammān|amman governorate|عمان|عمّان|al asimah|العاصمة|محافظة العاصمة|sweileh|صويلح|wadi al seer|wadi as sir|وادي السير|abdoun|عبدون|jabal amman|جبل عمان|shmeisani|الشميساني|tla al ali|تلاع العلي|khalda|خلدا|marka|ماركا|sahab|naour|ناعور|jubeiha|الجبيهة|abu nseir|ابو نصير|dabouq|دابوق|abdali|العبدلي|um uthaina|sweifieh|الصويفية|al hashmi|al quwaysimah|القويسمة|al jizah amman|madinat al hussein", "steppe desert"],
  ["zarqa|az zarqa|al zarqa|الزرقاء|ruseifa|russeifa|الرصيفة|hashemiyya|al hashimiyah|الهاشمية|al dulayl|dhlail", "steppe desert"],
  ["azraq|al azraq|الأزرق|الازرق|qasr amra|qasr kharana|ruwaished|al ruwaished|الرويشد|safawi|الصفاوي|eastern desert jordan|al badia|البادية", "desert"],
  ["irbid|إربد|اربد|ramtha|ar ramtha|al ramtha|الرمثا|um qais|umm qais|أم قيس|bani kinanah|al koura jordan|deir abu said|al husn|al mazar al shamali|kufr asad|al taybeh irbid|northern jordan valley|ash shunah ash shamaliyah|الشونة الشمالية", "fields steppe"],
  ["balqa|al balqa|البلقاء|as salt|al salt|as-salt|السلط|fuheis|al fuheis|الفحيص|mahis|ماحص|ain al basha|عين الباشا|deir alla|دير علا|south shuneh|al shuna al janubiyya|الشونة الجنوبية|baqa'a", "fields steppe"],
  ["dead sea jordan|البحر الميت|sweimeh|al sweimeh|السويمة|ma'in hot springs|hammamat ma'in|wadi mujib|al mujib", "desert"],
  ["madaba|مادبا|mount nebo|جبل نيبو|ma'in|dhiban|ذيبان|libb|mukawir|مكاور", "fields steppe"],
  ["mafraq|al mafraq|المفرق|zaatari|al zaatari|الزعتري|umm al jimal|أم الجمال|al khalidiyah|sama al sirhan", "desert steppe"],
  ["jerash|جرش|gerasa|souf|sakib|burma jerash|al mastaba", "forest fields"],
  ["ajloun|ajlun|عجلون|anjara|عنجرة|kufranjah|كفرنجة|dibbeen|dibbin|دبين|ajloun forest reserve|rabadh castle|ishtafeena", "forest fields"],
  ["karak|kerak|al karak|الكرك|mutah|mu'tah|مؤتة|mazar al janubi|المزار الجنوبي|ghor al safi|ghor es safi|غور الصافي|al qasr karak|al qatraneh|القطرانة|faqou", "steppe desert fields"],
  ["tafilah|tafila|tafileh|at tafilah|al tafilah|الطفيلة|busaira|بصيرا|dana biosphere|ضانا|ain al baida tafilah|al hasa|الحسا", "steppe desert"],
  ["ma'an|maan|معان|shobak|al shoubak|ash shawbak|الشوبك|al husseiniya|al jafr|الجفر|udhruh|ras an naqab|رأس النقب", "desert steppe"],
  ["petra|البتراء|wadi musa|وادي موسى|little petra|siq al barid|al beidha", "desert canyon"],
  ["wadi rum|wadi ramm|وادي رم|rum village|disi|ad disah|الديسة", "desert canyon"],
  ["aqaba|al aqabah|akaba|العقبة|tala bay|south beach aqaba|aqaba special economic zone|ayla", "coast beach desert"],
] };
