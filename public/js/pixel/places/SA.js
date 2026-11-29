// What is really around each city or region of SA, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "desert", places: [
  ["riyadh|riyad|ar riyad|ar-riyad|al riyadh|الرياض|ryadh|al kharj|الخرج|diriyah|ad diriyah|الدرعية|majmaah|al majmaah|al zulfi|zulfi|dawadmi|ad dawadmi|wadi ad-dawasir|wadi al dawasir|shaqra|al aflaj|hotat bani tamim|qiddiya", "desert"],
  ["makkah region|makkah province|mecca region|mecca province|منطقة مكة المكرمة|منطقة مكة", "coast beach desert"],
  ["makkah|mecca|mekkah|makka|mekka|makkah al mukarramah|mecca al mukarramah|مكة|مكة المكرمة|مكه|al taif|taif|at taif|الطائف|al hada|al shafa|al jumum|khulais", "desert"],
  ["jeddah|jedda|jiddah|jidda|jeddha|جدة|جده|rabigh|رابغ|king abdullah economic city|kaec|al qunfudhah|qunfudhah|القنفذة|al lith|al-lith|obhur|abhur|thuwal|kaust", "coast beach desert"],
  ["medina|madinah|al madinah|al-madinah|madina|madinah al munawwarah|المدينة المنورة|المدينه المنوره|al ula|alula|al-ula|العلا|khaybar|khaibar|al henakiyah|mahd adh dhahab", "desert"],
  ["yanbu|yanbu al bahr|ينبع|yanbu industrial city|umluj|al wajh|amlaj|أملج|الوجه", "coast beach desert"],
  ["eastern province|eastern region saudi|ash sharqiyah|ash sharqiyyah|al sharqiyah|المنطقة الشرقية|الشرقية|dammam|ad dammam|الدمام|khobar|al khobar|al-khobar|الخبر|dhahran|ad dhahran|الظهران|jubail|al jubail|الجبيل|qatif|al qatif|القطيف|ras tanura|رأس تنورة|saihat|tarout|khafji|al khafji|الخفجي|half moon bay", "coast desert"],
  ["hofuf|al hofuf|al hufuf|الهفوف|al ahsa|al-ahsa|al hasa|alahsa|الأحساء|الاحساء|mubarraz|al mubarraz|hafr al batin|hafar al batin|حفر الباطن|abqaiq|buqayq|nairyah|al nuayriyah", "desert"],
  ["qassim|al qassim|al-qassim|qaseem|القصيم|buraidah|buraydah|buraida|بريدة|unaizah|unayzah|onaizah|عنيزة|ar rass|al rass|الرس|al bukayriyah|al mithnab", "desert"],
  ["hail|ha'il|hayil|حائل|baqaa|al ghazalah|jubbah", "desert"],
  ["tabuk|tabouk|تبوك|tayma|taima|تيماء|jabal al lawz", "desert"],
  ["neom|نيوم|duba|dhuba|ضباء|haql|حقل|sharma|sindalah", "coast beach desert"],
  ["northern borders|northern borders region|al hudud ash shamaliyah|al hudud al shamaliyah|الحدود الشمالية|arar|عرعر|rafha|رفحاء|turaif|طريف|al uwayqilah", "desert"],
  ["al jawf|al-jawf|jouf|al jouf|الجوف|sakaka|سكاكا|dumat al jandal|دومة الجندل|qurayyat|al qurayyat|القريات|tabarjal", "desert"],
  ["jazan|jizan|gizan|jazan region|جازان|جيزان|sabya|صبيا|abu arish|أبو عريش|samtah|farasan|farasan islands|فرسان|baish|ahad al masarihah", "coast beach desert"],
  ["asir|aseer|عسير|abha|ابها|أبها|khamis mushait|khamis mushayt|خميس مشيط|an namas|al namas|النماص|sarat abidah|al soudah|soudah|السودة|rijal almaa|rijal alma|tanomah|muhayil", "forest desert"],
  ["bisha|بيشة|tathlith|bareq", "desert"],
  ["al birk|البرك|al qahma", "coast beach desert"],
  ["najran|نجران|sharurah|sharorah|شرورة|habuna|badr al janub", "desert"],
  ["al bahah|al baha|al-baha|baha|الباحة|baljurashi|بلجرشي|al mandaq|al aqiq|qilwah|al makhwah", "forest desert"],
  ["empty quarter|rub al khali|rub' al khali|الربع الخالي", "desert"],
] };
