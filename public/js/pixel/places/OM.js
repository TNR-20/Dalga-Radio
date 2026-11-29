// What is really around each city or region of OM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach desert", places: [
  ["muscat|masqat|mascate|maskat|مسقط|muscat governorate|محافظة مسقط|muttrah|matrah|مطرح|ruwi|qurum|al qurum|القرم|al khuwair|الخوير|seeb|as seeb|al seeb|السيب|bawshar|bausher|بوشر|al amerat|amerat|العامرات|qurayyat|quriyat|قريات|yiti|يتي|bandar khayran|bandar al khiran|al mouj|the wave muscat|al ghubra|الغبرة|al hail|al mawaleh|الموالح|madinat sultan qaboos|azaiba|العذيبة|wadi kabir|al khoud|الخوض|ruwi high street|mutrah corniche|bandar jissah", "coast beach desert"],
  ["dhofar|zufar|dhufar|ظفار|محافظة ظفار|salalah|salala|صلالة|mirbat|marbat|مرباط|taqah|rakhyut|رخيوت|dalkut|ضلكوت|sadah dhofar|سدح|shalim|al mughsail|mughsayl|المغسيل|ain razat|wadi darbat", "coast beach desert"],
  ["thumrait|thamarit|ثمريت|muqshin|مقشن|shisr|ubar|al mazyunah|المزيونة", "desert"],
  ["musandam|مسندم|محافظة مسندم|khasab|خصب|bukha|بخا|daba al bayah|dibba oman|dibba al bayah|دبا البيعة|madha|madhah|مدحاء|kumzar|كمزار|khor sham|khor ash sham|telegraph island", "coast desert"],
  ["al buraimi|buraimi|البريمي|محافظة البريمي|mahdah|mahda|محضة|as sunaynah|al sunaynah|السنينة", "desert"],
  ["ad dakhiliyah|al dakhiliyah|dakhiliyah|dakhliya|al dakhliyah|الداخلية|محافظة الداخلية|nizwa|نزوى|bahla|bahla fort|بهلاء|izki|إزكي|ازكي|samail|sumail|سمائل|bidbid|بدبد|al hamra oman|الحمراء|misfat al abriyeen|birkat al mouz|بركة الموز|manah oman", "desert"],
  ["jabal akhdar|jebel akhdar|al jabal al akhdar|al jabal al akhdhar|الجبل الأخضر|saiq|sayq|سيق|jebel shams|jabal shams|جبل شمس|wadi ghul|wadi nakhar", "desert"],
  ["north al batinah|north batinah|al batinah north|shamal al batinah|شمال الباطنة|sohar|suhar|صحار|shinas|شناص|liwa oman|saham|صحم|al khaburah|khabourah|الخابورة|suwaiq|al suwaiq|as suwayq|السويق|batinah|al batinah|الباطنة", "coast beach desert"],
  ["south al batinah|south batinah|al batinah south|janub al batinah|جنوب الباطنة|barka|بركاء|al musanaah|musannah|wadi al maawil|وادي المعاول|nakhal fort|wadi bani kharus|al awabi|العوابي", "coast beach desert"],
  ["rustaq|ar rustaq|al rustaq|الرستاق|nakhal|wadi bani awf", "desert"],
  ["north ash sharqiyah|north sharqiyah|al sharqiyah north|shamal ash sharqiyah|شمال الشرقية|ibra|إبراء|ابراء|al mudaybi|al mudhaibi|المضيبي|bidiyah|بدية|wahiba sands|sharqiya sands|ramlat al wahiba|رمال الشرقية|رمال وهيبة|al qabil|dima wa al taiyeen|wadi bani khalid|وادي بني خالد|sinaw|سناو", "desert"],
  ["south ash sharqiyah|south sharqiyah|al sharqiyah south|janub ash sharqiyah|جنوب الشرقية|sur|sur oman|ras al hadd|رأس الحد|ras al jinz|رأس الجنز|jalan bani bu ali|جعلان بني بو علي|jalan bani bu hassan|جعلان بني بو حسن|al kamil wal wafi|al ashkharah|الأشخرة|masirah|masirah island|مصيرة|wadi shab|wadi tiwi|tiwi", "coast beach desert"],
  ["ad dhahirah|al dhahirah|adh dhahirah|dhahira|الظاهرة|محافظة الظاهرة|ibri|yanqul|dhank|bat tombs", "desert"],
  ["al wusta|wusta|الوسطى|محافظة الوسطى|haima|hayma|هيماء|mahout|mahoot|محوت|al jazer|al jazir", "desert"],
  ["duqm|ad duqm|al duqm|الدقم|ras madrakah|ras madrakah oman", "coast beach desert"],
  ["rub al khali|rub' al khali|empty quarter|الربع الخالي", "desert"],
] };
