// What is really around each city or region of SY, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields steppe", places: [
  ["damascus|dimashq|دمشق|damas|damaskus|damasco|al sham|ash sham|الشام|mezzeh|al mazzeh|المزة|kafr sousa|كفرسوسة|bab touma|باب توما|jaramana|جرمانا|dummar|دمر|qudsaya|قدسيا|barzeh|برزة|midan damascus|old damascus|دمشق القديمة|rukn al din|ركن الدين|abu rummaneh|malki|qassaa|القصاع|yarmouk|اليرموك|sayyidah zaynab|السيدة زينب", "steppe fields"],
  ["rif dimashq|rif dimashq governorate|rural damascus|damascus countryside|ريف دمشق|douma|دوما|ghouta|الغوطة|eastern ghouta|darayya|daraya|داريا|qatana|قطنا|al tall|nabk|النبك|yabroud|يبرود|maaloula|ma'loula|معلولا|saydnaya|sednaya|صيدنايا|harasta|حرستا|muadamiyat al sham|al kiswah|الكسوة|al qutayfah|القطيفة|dmeir|الضمير|jdeidet artouz", "fields steppe"],
  ["zabadani|al zabadani|الزبداني|bloudan|بلودان|madaya|مضايا|serghaya|سرغايا|ain al fijeh|عين الفيجة|wadi barada|وادي بردى", "snow fields"],
  ["aleppo|halab|haleb|alep|aleppo city|حلب|manbij|منبج|al bab|azaz|a'zaz|إعزاز|اعزاز|afrin|efrîn|عفرين|jarabulus|جرابلس|safira|al safira|deir hafer|دير حافر|tal rifaat|تل رفعت|kobani|kobanî|ain al arab|عين العرب|atarib|الأتارب|nubl", "fields steppe"],
  ["homs|hims|حمص|emesa|al qusayr|qusayr|القصير|rastan|الرستن|talbiseh|تلبيسة|talkalakh|tal kalakh|تلكلخ|krak des chevaliers|qalaat al hosn|قلعة الحصن|wadi al nasara|وادي النصارى|marmarita|مرمريتا|al mukharram|shinshar|qattinah", "fields steppe"],
  ["palmyra|tadmur|tadmor|تدمر|al sukhnah|السخنة|al qaryatayn|القريتين|furqlus", "desert"],
  ["hama|hamah|حماة|salamiyah|salamieh|سلمية|masyaf|مصياف|suqaylabiyah|al suqaylabiyah|السقيلبية|muhradah|محردة|kafr zita|كفرزيتا|morek|مورك|al ghab|سهل الغاب|tell salhab|halfaya|صوران", "fields steppe"],
  ["latakia|lattakia|al ladhiqiyah|laodicea|lattaquié|اللاذقية|jableh|jebleh|جبلة|qardaha|al qardaha|القرداحة|al haffah|الحفة|shatee al azraq|blue beach latakia|ras al bassit|راس البسيط|burj islam", "coast beach"],
  ["kasab|kessab|slinfah|slunfeh|صلنفة|mashqita|مشقيتا|frontloq|al frunloq|الفرنلق|jabal al akrad|جبل الأكراد", "forest snow"],
  ["tartus|tartous|tortosa|طرطوس|baniyas|banias|بانياس|arwad|ruad|أرواد|al hamidiyah tartus|al hamidiyah|الحميدية|bayda tartus|amrit|عمريت", "coast beach"],
  ["safita|صافيتا|dreikish|الدريكيش|sheikh badr|الشيخ بدر|mashta al helu|مشتى الحلو|kafroun|كفرون|qadmus|al qadmus|القدموس", "forest fields"],
  ["idlib|idleb|إدلب|ادلب|maarat al-numan|maarat al numan|ma'arrat al-nu'man|معرة النعمان|jisr al-shughur|jisr ash-shughur|جسر الشغور|saraqib|سراقب|ariha idlib|أريحا إدلب|khan shaykhun|خان شيخون|sarmada|سرمدا|dana idlib|binnish|بنش|kafranbel|كفرنبل|حارم|salqin|سلقين", "fields"],
  ["raqqa|al raqqa|ar raqqah|al raqqah|الرقة|tabqa|al tabqa|al thawrah|tell abyad|tal abyad|تل أبيض|ain issa|عين عيسى|lake assad|بحيرة الأسد|maadan", "steppe fields desert"],
  ["deir ez-zor|deir ezzor|deir ez zor|deir al-zour|deir al zour|dayr az zawr|deir el-zor|دير الزور|mayadin|al mayadin|abu kamal|albukamal|al bukamal|البوكمال|hajin|al busayrah|al shuhayl|shuheil", "desert steppe"],
  ["hasakah|al hasakah|al-hasakah|hassakeh|hasaka|الحسكة|qamishli|qamishlo|al qamishli|القامشلي|amuda|عامودا|ras al ayn|ras al-ain|serêkaniyê|serekaniye|رأس العين|derik|al malikiyah|المالكية|al shaddadi|الشدادي|tal tamr|تل تمر|al hawl|jazira syria|al jazira syria|rojava|qahtaniyah|rmelan|tirbespiyê", "fields steppe"],
  ["daraa|deraa|dar'a|درعا|hauran|horan|حوران|bosra|busra al-sham|busra al sham|بصرى|بصرى الشام|nawa|izra|ازرع|al sanamayn|الصنمين|tafas|طفس|al hirak|da'el|inkhil", "fields steppe"],
  ["suwayda|as suwayda|al suwayda|sweida|sweyda|soueida|السويداء|jabal al druze|jebel druze|jabal al arab|جبل العرب|shahba|شهبا|salkhad|صلخد|qanawat|al qrayya|القريا|ariqa", "fields steppe"],
  ["quneitra|al qunaytirah|al quneitra|القنيطرة|khan arnabah|خان أرنبة|madinat al baath|مدينة البعث|hadar|jubata al khashab|syrian golan|الجولان", "fields snow"],
] };
