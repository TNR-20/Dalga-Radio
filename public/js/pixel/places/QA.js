// What is really around each city or region of QA, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach desert", places: [
  ["doha|ad dawhah|al dawha|ad-dawhah|الدوحة|doha city|west bay|the pearl|pearl qatar|the pearl-qatar|lusail|لوسيل|msheireb|مشيرب|al sadd|السد|al dafna|katara|كتارا|madinat khalifa|old airport doha|al matar al qadeem|al mansoura doha|bin mahmoud|al waab|al hilal doha|fereej bin omran|corniche doha|souq waqif|سوق واقف|al bidda", "coast beach desert"],
  ["al rayyan|ar rayyan|rayyan|الريان|education city|المدينة التعليمية|aspire zone|اسباير|al gharafa|الغرافة|muaither|معيذر|abu hamour|أبو هامور|al aziziya qatar|al waab rayyan|baaya|al luqta|ain khaled|عين خالد|al sailiya|mehairja|industrial area doha|al wajba", "coast desert"],
  ["dukhan|al jemailiya|al jumayliyah|zekreet|zikreet|زكريت|film city qatar|bir zekreet|umm bab|أم باب|al shahaniya|ash shahaniyah|shahaniya|الشحانية|al sheehaniya|camel racetrack qatar", "desert"],
  ["al wakrah|wakrah|al wakra|الوكرة|al wukair|al wakair|الوكير|mesaieed|messaieed|umm said|مسيعيد|sealine|sealine beach|سيلين|khor al udaid|khor al adaid|inland sea|خور العديد|al mashaf|barwa city", "coast beach desert"],
  ["al khor|al khawr|al thakhira|al dhakhira|ras laffan|رأس لفان|راس لفان|al khor community|simaisma|سميسمة|al farkiya|bin ghannam island|purple island", "coast beach desert"],
  ["al shamal|madinat ash shamal|madinat al shamal|الشمال|مدينة الشمال|al ruwais qatar|ruwais qatar|الرويس|al zubarah|zubarah|الزبارة|fuwairit|فويرط|al ghariya|الغارية|al arish qatar|abu dhalouf|al jumail", "coast beach desert"],
  ["umm salal|أم صلال|ام صلال|umm salal mohammed|umm salal ali|أم صلال محمد|al kharaitiyat|الخريطيات|izghawa|ازغوى|umm al amad|garrafat al rayyan|barzan towers", "desert"],
  ["al daayen|daayen|al da'ayen|الضعاين|leabaib|lebday|al ebb|umm qarn|أم قرن|al sakhama|jeryan jenaihat|rawdat al hamama", "coast desert"],
] };
