// What is really around each city or region of LB, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach snow", places: [
  ["beirut|bayrut|beyrouth|beyrut|bairut|بيروت|achrafieh|ashrafieh|الأشرفية|hamra|ras beirut|راس بيروت|verdun|mar mikhael|gemmayzeh|الجميزة|dahieh|dahiyeh|الضاحية|الضاحية الجنوبية|haret hreik|حارة حريك|ghobeiry|الغبيري|chiyah|bourj hammoud|برج حمود|sin el fil|سن الفيل|furn el chebbak|hazmieh|الحازمية|baabda|بعبدا|mansourieh|المنصورية|jdeideh|جديدة المتن|dekwaneh|الدكوانة|antelias|انطلياس|dbayeh|ضبية|zalka|jal el dib|bourj al barajneh|khaldeh|خلدة|choueifat|الشويفات", "coast beach snow"],
  ["mount lebanon|mont liban|mont-liban|jabal lubnan|جبل لبنان|metn|el metn|matn|المتن|broummana|برمانا|beit mery|بيت مري|bikfaya|بكفيا|dhour el choueir|aley|عاليه|bhamdoun|بحمدون|sofar|chouf|shouf|الشوف|beiteddine|بيت الدين|deir el qamar|دير القمر|barouk|الباروك|baakline|بعقلين|chouf cedar reserve", "snow forest"],
  ["damour|الدامور|jiyeh|الجية|naameh|rmeileh", "coast beach"],
  ["keserwan|kesrouan|keserouan|kesrwan|كسروان|jounieh|juniyeh|jouniyeh|جونية|kaslik|الكسليك|zouk mosbeh|zouk mikael|ذوق مكايل|ذوق مصبح|harissa|حريصا|ghazir|adma|tabarja|safra", "coast beach snow"],
  ["faraya|فاريا|fakra|faqra|فقرا|kfardebian|كفرذبيان|mzaar|ajaltoun|عجلتون|raifoun|ballouneh|laqlouq|اللقلوق|aqoura|العاقورة|annaya|عنايا|tannourine|تنورين|ehmej", "snow forest"],
  ["jbeil|jbail|byblos|جبيل|amchit|عمشيت|halat|fidar", "coast beach snow"],
  ["north lebanon|north governorate|nord liban|liban-nord|ash shamal|الشمال|لبنان الشمالي|tripoli|trablous|tarabulus|trablos|طرابلس|el mina|al mina|الميناء|mina tripoli|batroun|البترون|chekka|شكا|enfeh|انفة|qalamoun|القلمون|beddawi|البداوي|minieh", "coast beach"],
  ["koura|amioun|أميون|kousba|zgharta|زغرتا|majdlaya", "fields"],
  ["ehden|إهدن|اهدن|bsharri|bcharre|bsharre|بشري|the cedars|cedars of god|أرز الرب|hasroun|diman|qadisha|wadi qadisha|وادي قاديشا|sir ed-danniyeh|sir el dinniyeh|danniyeh|الضنية", "snow forest"],
  ["akkar|عكار|halba|حلبا|cheikh taba|sheikh taba|chekh taba|الشيخ طابا|qobayat|qoubaiyat|al qoubaiyat|القبيات|bebnine|ببنين|minyara|andqet|fnaydek|fnideq akkar|qammouaa|القموعة|akkar al atika|berkayel|rahbeh", "fields forest snow"],
  ["beqaa|bekaa|bika|béqaa|bekaa valley|البقاع|zahle|zahleh|zahlé|زحلة|chtaura|chtoura|شتورة|bar elias|برالياس|joub jannine|جب جنين|western bekaa|west bekaa|البقاع الغربي|rashaya|rachaya|راشيا|kefraya|ksara|anjar|عنجر|qab elias|قب الياس|saghbine|machghara|riyaq|rayak|رياق", "fields snow"],
  ["baalbek|baalbeck|بعلبك|baalbek-hermel|baalbek hermel|بعلبك الهرمل|heliopolis lebanon|deir al ahmar|دير الأحمر|ainata|عيناتا|yammouneh", "fields snow"],
  ["hermel|الهرمل|ras baalbek|رأس بعلبك|arsal|عرسال", "fields steppe"],
  ["south lebanon|south governorate|sud liban|liban-sud|al janub|الجنوب|جنوب لبنان|jnoub|sidon|saida|saïda|صيدا|tyre|sour|soor|صور|naqoura|الناقورة|zahrani|الزهراني|ghaziyeh|الغازية|sarafand|الصرفند|abbassieh|العباسية|qasmieh|rashidieh|ain el hilweh|عين الحلوة", "coast beach"],
  ["jezzine|جزين|niha jezzine|bkassine|بكاسين|roum jezzine", "forest snow"],
  ["nabatieh|nabatiyeh|nabatiye|النبطية|bint jbeil|بنت جبيل|tebnine|تبنين|khiam|kfar kila|houla|aitaroun|qana|قانا|jouaiya|يارون", "fields"],
  ["hasbaya|حاصبيا|kawkaba|كوكبا|marjayoun|marjeyoun|مرجعيون|shebaa|شبعا|kfarchouba|kfarhamam|rashaya al fukhar", "fields snow"],
] };
