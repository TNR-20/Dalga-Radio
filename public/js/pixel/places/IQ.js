// What is really around each city or region of IQ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "desert fields", places: [
  ["baghdad|bagdad|baghdād|بغداد|sadr city|madinat al sadr|مدينة الصدر|kadhimiya|al kadhimiya|الكاظمية|adhamiyah|al adhamiyah|الأعظمية|karrada|al karrada|الكرادة|mansour baghdad|al mansour|abu ghraib|أبو غريب|taji|التاجي|al jadriya|الجادرية|zayouna|زيونة|al dora|rusafa|الرصافة|karkh|الكرخ|al shaab baghdad|ghazaliya|الغزالية|al amil|al yarmouk baghdad|palestine street|al mahmudiyah|المحمودية|tarmiyah|الطارمية|al madain|المدائن|salman pak", "desert fields"],
  ["basra|basrah|al basrah|al-basrah|البصرة|bassora|bassorah|zubair|al zubair|الزبير|abu al khaseeb|abu al-khasib|أبو الخصيب|qurna|al qurnah|القرنة|shatt al arab|shatt al-arab|شط العرب|al hartha|الهارثة|al madina basra|ashar|العشار", "desert fields"],
  ["faw|al faw|al-faw|الفاو|umm qasr|umm qasr port|أم قصر|ام قصر|khor al zubair|خور الزبير|ras al bisha", "coast desert"],
  ["nineveh|ninawa|ninewa|نينوى|mosul|al mawsil|al-mawsil|mossul|الموصل|tal afar|tel afar|تلعفر|sinjar|shingal|سنجار|bartella|بعشيقة|bashiqa|qaraqosh|bakhdida|qaraqush|قرقوش|بخديدا|hamdaniya|al hamdaniya|الحمدانية|tel keppe|tel kaif|تلكيف|al qayyarah|القيارة|hammam al alil|makhmur|al shikhan|شيخان|alqosh|ألقوش", "fields steppe"],
  ["erbil|arbil|irbil|hewler|hawler|hewlêr|أربيل|اربيل|هەولێر|ankawa|ainkawa|عنكاوا|koya|koysinjaq|كويسنجق|كۆیە|bnaslawa|بنصلاوة|dashti hawler|khabat|daratu|gwer", "fields steppe"],
  ["soran|سوران|سۆران|rawanduz|rawandiz|راوندوز|ڕەواندز|shaqlawa|شقلاوة|شەقڵاوە|choman|جومان|چۆمان|haji omaran|حاج عمران|mergasur|bekhal|gali ali beg|korek|korek mountain|salahaddin resort|pirmam|سەلاحەدین", "snow forest"],
  ["sulaymaniyah|sulaimaniyah|sulaymaniya|sulaimani|slemani|silêmanî|sulaimaniya|as sulaymaniyah|as sulaymānīyah|السليمانية|سليمانية|سلێمانی|ranya|rania|رانية|ڕانیە|qaladze|qala diza|قلعة دزة|chamchamal|جمجمال|چەمچەماڵ|kalar|كلار|کەلار|darbandikhan|دربندخان|said sadiq|saidsadiq|goyzha|azmar|sharbazher|mawat", "snow fields"],
  ["penjwen|بنجوين|پێنجوێن|halabja|halabjah|حلبجة|هەڵەبجە|hawraman|hewraman|هورامان|tawella|biyara|khurmal|sirwan", "snow forest fields"],
  ["duhok|dohuk|dahuk|dihok|دهوك|دهۆک|zakho|zaxo|زاخو|amedi|amadiya|amadiyah|العمادية|ئامێدی|sarsing|sarsink|سرسنك|akre|aqrah|akrê|عقرة|semel|sumel|سميل|deraluk|bamarni|enishke|sulav|kani masi|batifa|lalish|لالش", "snow forest fields"],
  ["kurdistan region|iraqi kurdistan|kurdistan|krg|herêmî kurdistan|herema kurdistanê|إقليم كوردستان|إقليم كردستان|اقليم كردستان|كردستان العراق|هەرێمی کوردستان|کوردستان", "fields snow"],
  ["kirkuk|kerkuk|karkuk|كركوك|کەرکووک|hawija|al hawija|الحويجة|tuz khurmatu|tuz khurmatoo|طوز خورماتو|daquq|داقوق|dibis|altun kupri|التون كوبري", "fields steppe"],
  ["anbar|al anbar|al-anbar|الأنبار|الانبار|ramadi|ar ramadi|al ramadi|fallujah|falluja|al fallujah|الفلوجة|هيت|haditha|rutba|ar rutbah|al rutba|الرطبة|al qaim|al-qaim|anah|rawa|راوة|habbaniyah|al habbaniyah|الحبانية|amiriyat al fallujah|al baghdadi|al karmah|trebil|طريبيل|akashat", "desert"],
  ["babil|babylon|بابل|hillah|hilla|al hillah|al-hillah|الحلة|musayyib|al musayyib|المسيب|mahawil|al mahawil|المحاويل|al hashimiyah babil|jurf al sakhar|جرف الصخر|al qasim babil|kifl|al kifl|الكفل", "fields desert"],
  ["karbala|kerbala|karbalā'|karbala'|كربلاء|ain al tamr|ayn al tamr|عين التمر|al hindiya|al hindiyah|tuwairij|al husseiniya karbala", "desert fields"],
  ["najaf|al najaf|an najaf|al-najaf|النجف|kufa|al kufa|al kufah|الكوفة|manathera|al manathera|المناذرة|al mishkhab|المشخاب|al haidariya|bahr al najaf", "desert fields"],
  ["diyala|ديالى|baqubah|baquba|ba'qubah|بعقوبة|khanaqin|خانقين|muqdadiya|al muqdadiyah|المقدادية|balad ruz|بلدروز|jalawla|جلولاء|khalis|al khalis|mandali|مندلي|kifri|كفري|saadiya|al saadiya", "fields desert"],
  ["saladin|salah ad din|salahuddin|salah al-din|salaheddine|صلاح الدين|tikrit|تكريت|samarra|سامراء|baiji|bayji|بيجي|al dujail|الدجيل|al shirqat|الشرقاط|al dour|الدور|ishaqi|yathrib|يثرب|aziz balad", "fields desert"],
  ["wasit|واسط|kut|al kut|al-kut|الكوت|kut al amara|al aziziyah|العزيزية|suwaira|al suwaira|الصويرة|numaniyah|al numaniyah|النعمانية|badra|بدرة|al hai|zurbatiyah", "fields desert"],
  ["maysan|misan|ميسان|amarah|al amarah|al-amarah|majar al kabir|al majar al kabir|المجر الكبير|ali al gharbi|علي الغربي|qal'at saleh|قلعة صالح|al kahla|الكحلاء|al maimouna", "fields desert"],
  ["dhi qar|thi qar|dhiqar|thiqar|ذي قار|ذيقار|nasiriyah|nasiriya|an nasiriyah|al nasiriyah|الناصرية|shatrah|al shatrah|الشطرة|suq al shuyukh|souk al shuyukh|سوق الشيوخ|chibayish|al chibayish|الجبايش|rifai|al rifai|الرفاعي|qalat sukkar|ziggurat of ur|ancient ur|mesopotamian marshes|ahwar|الأهوار", "desert fields"],
  ["muthanna|al muthanna|المثنى|samawah|samawa|as samawah|al samawa|السماوة|rumaitha|al rumaitha|الرميثة|al khidr|الخضر|al salman|السلمان|busayya", "desert"],
  ["qadisiyyah|al qadisiyah|al-qādisiyyah|qadisiya|al qadisiyyah|القادسية|diwaniyah|diwaniya|ad diwaniyah|al diwaniyah|الديوانية|afak|عفك|al shamiya|الشامية|al hamza|الحمزة|ghammas|غماس", "fields desert"],
] };
