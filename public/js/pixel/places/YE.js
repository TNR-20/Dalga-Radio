// What is really around each city or region of YE, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "desert steppe", places: [
  ["sanaa|sana'a|san'a|sanaa city|sana city|صنعاء|amanat al asimah|amanat al-asimah|أمانة العاصمة|old city of sanaa|bab al yemen|باب اليمن|hadda|al sabeen|shu'ub|bani al harith|azal|maeen|al tahrir sanaa|sanaa governorate|محافظة صنعاء|bani matar|بني مطر|hamdan yemen|bani hushaysh|bani hushaish|sanhan|سنحان|bilad al rus|khawlan|خولان|wadi dhahr|وادي ظهر|shibam al gharas|al haymah", "steppe fields"],
  ["aden|adan|عدن|crater aden|kraiter|كريتر|al mualla|mualla|المعلا|tawahi|al tawahi|التواهي|khormaksar|خور مكسر|sheikh othman|al sheikh othman|الشيخ عثمان|al mansoura aden|المنصورة|little aden|al buraiqa|البريقة|dar saad|دار سعد|gold mohur|abyan beach aden|seera|صيرة", "coast beach desert"],
  ["taiz|ta'izz|taizz|تعز|al turbah|التربة|jabal sabir|جبل صبر|al qahirah taiz|al mudhaffar|al wazi'iyah|mawiyah|al shamayatayn|al misrakh|sharab|haifan|al taiziyah|maqbanah", "fields steppe"],
  ["mokha|al mukha|al makha|المخا|dhubab|bab al mandab|bab el-mandeb|باب المندب|al khawkhah taiz|mawza", "coast beach desert"],
  ["hodeidah|al hudaydah|hudaydah|hodeida|al hodeidah|الحديدة|tihama|tihamah|تهامة|al luhayyah|اللحية|kamaran|kamaran island|كمران|khokha|al khawkhah|الخوخة|al salif|الصليف|ras isa|راس عيسى|al durayhimi|al marawi'ah|al munirah|al zuhrah|al tuhayta", "coast beach desert"],
  ["zabid|زبيد|bayt al faqih|بيت الفقيه|bajil|باجل|al mansuriyah|al qanawis|al marawiah", "desert fields"],
  ["ibb|إب|ibb governorate|jibla|جبلة|yarim|يريم|al udayn|العدين|al sayyani|dhi al sufal|ba'dan|بعدان|al makhadir|hazm al udayn|far' al udayn|al nadirah|al sabrah", "fields"],
  ["dhamar|ذمار|anis yemen|jahran|جهران|maghrib ans|utmah|wusab|وصاب|jabal al sharq|al hada|mayfa'at ans", "steppe fields"],
  ["hadramawt|hadhramaut|hadramout|hadramaut|hadhramout|حضرموت|mukalla|al mukalla|المكلا|al shihr|ash shihr|الشحر|ghayl bawazir|غيل باوزير|al dis al sharqiyah|al rayda wa qusayar|burum|بروم|al hami", "coast beach desert"],
  ["seiyun|sayun|say'un|سيئون|tarim|تريم|shibam|shibam hadramawt|شبام|wadi hadramawt|wadi hadhramaut|وادي حضرموت|al qatn|al qatn hadramawt|thamud|ثمود|al abr|ساه|huraidhah|حريضة|wadi do'an|wadi daw'an|وادي دوعن", "desert"],
  ["al mahrah|al mahra|mahra|mahrah|المهرة|al ghaydah|al ghaidah|الغيضة|nishtun|نشطون|qishn|قشن|hawf|حوف|sayhut|سيحوت|al masilah|shahan", "coast beach desert"],
  ["shabwah|shabwa|شبوة|ataq|عتق|azzan|عزان|habban|حبان|nisab|bayhan|beihan|بيحان|markha|مرخة|al saeed|al aqlah|ayadim", "desert"],
  ["bir ali|بير علي|balhaf|بلحاف|rudum|رضوم|mayfa'a shabwah|ain ba ma'bad", "coast beach desert"],
  ["abyan|أبين|ابين|zinjibar|زنجبار|jaar|ja'ar|جعار|khanfar|خنفر|shuqrah|shoqra|ahwar|أحور|al wade'a", "coast beach desert"],
  ["lawdar|لودر|mudiyah|mudiya|مودية|al mahfad|المحفد|rasad|sarar|al wadea", "desert steppe"],
  ["lahij|lahj|لحج|al hawtah|al houta|الحوطة|tuban|al musaymir|المسيمير|radfan|ردفان|yafa|yafea|al milah|tor al baha|طور الباحة|al madaribah|ras al ara", "desert fields"],
  ["al dhale|ad dali|ad dali'|dhale|al dali|الضالع|qatabah|qa'tabah|قعطبة|damt|دمت|al husha|jahaf|al azariq", "steppe fields"],
  ["al bayda|al baydha|al bayda yemen|البيضاء|rada'a|rada|radaa|رداع|mukayras|مكيراس|al sawma'ah|dhi na'im|al zahir|al quraishiyah|walad rabi", "steppe desert"],
  ["marib|ma'rib|مأرب|مارب|sirwah|صرواح|harib|حريب|al wadi marib|raghwan|majzar|al abdiyah|barran temple|arsh bilqis|marib dam|سد مأرب", "desert"],
  ["al jawf yemen|al jawf|al-jawf|الجوف|al hazm|al ghayl|barat al anan|khab wa al sha'af|al matammah|al maslub", "desert"],
  ["saada|sa'dah|sadah|sa'da|صعدة|razih|رازح|baqim|باقم|haydan|حيدان|dahyan|ضحيان|kitaf|كتاف|majz|سحار|shada'a|al safra", "steppe desert"],
  ["hajjah|hajja|حجة|kuhlan|كحلان|al mahabishah|al miftah|washhah|qafl shamer|bani qais|aflah al yaman|kushar|mabyan", "fields steppe"],
  ["haradh|abs yemen|al zuhrah hajjah|hayran|bakil al mir", "coast desert"],
  ["al mahwit|mahwit|المحويت|shibam kawkaban|kawkaban|كوكبان|شبام كوكبان|al tawila|al tawilah|milhan|ملحان|al khabt|hufash|حفاش", "fields steppe"],
  ["raymah|reimah|rayma|ريمة|al jabin|kusmah|كسمة|al jafariyah|blad al ta'am|al salafiyah", "fields"],
  ["amran|عمران|thula|ثلا|huth|حوث|kharif|خارف|raydah|ريدة|khamir|al qaflah|harf sufyan|حرف سفيان|bani suraim|jabal iyal yazid|dhibin", "steppe fields"],
  ["socotra|soqotra|suqutra|سقطرى|hadibu|hadiboh|حديبو|qalansiyah|قلنسية|dragon blood tree|dixam plateau|homhil|detwah lagoon|abd al kuri|عبد الكوري", "coast beach desert"],
] };
