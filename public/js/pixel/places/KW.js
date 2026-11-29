// What is really around each city or region of KW, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach desert", places: [
  ["kuwait city|kuwait|al kuwayt|al kuwait|الكويت|madinat al kuwayt|مدينة الكويت|capital governorate|al asimah|العاصمة|محافظة العاصمة|dasman|shuwaikh|الشويخ|kaifan|كيفان|shamiya|al shamiya|nuzha|surra|yarmouk kuwait|qadsiya|mansouriya|abdullah al salem|doha kuwait|sulaibikhat|الصليبيخات|granada kuwait", "coast beach desert"],
  ["hawalli|حولي|salmiya|al salmiya|السالمية|jabriya|al jabriya|الجابرية|rumaithiya|الرميثية|mishref|bayan|salwa|سلوى|al shaab|maidan hawalli|al bida'a|al bidaa|hittin|al siddiq|al salam kuwait", "coast beach desert"],
  ["farwaniya|farwaniyah|al farwaniyah|الفروانية|jleeb al shuyoukh|jleeb|جليب الشيوخ|khaitan|ardiya|العارضية|abdullah al mubarak|abraq khaitan|al rabia|rabiya|ishbiliya|al andalus kuwait|al rai|rehab kuwait|omariya|sabah al nasser", "coast desert"],
  ["mubarak al-kabeer|mubarak al kabeer|mubarak al-kabir|مبارك الكبير|sabah al salem|صباح السالم|adan kuwait|al qurain|messila|al masayel|abu fatira|al funaitees|al qusour", "coast beach desert"],
  ["ahmadi|al ahmadi|الأحمدي|الاحمدي|fahaheel|al fahaheel|الفحيحيل|mangaf|al mangaf|المنقف|abu halifa|أبو حليفة|fintas|الفنطاس|mahboula|المهبولة|sabah al ahmad|صباح الأحمد|khiran|al khiran|الخيران|al zour|riqqa|al riqqa|hadiya|egaila|al egaila|bnaider|بنيدر|julaia|dhaher", "coast beach desert"],
  ["wafra|al wafrah|al wafra|abdali|al abdali|العبدلي|mutla|al mutla|المطلاع|kabd|sulaibiya|الصليبية|al salmi|السالمي|subiya|al subiya", "desert"],
  ["jahra|al jahra|al jahrah|الجهراء|qasr jahra|al naeem|taima kuwait|al oyoun|saad al abdullah|sulaibiya jahra|kuwait bay|جون الكويت", "coast desert"],
  ["failaka|failaka island|فيلكا|bubiyan|bubiyan island|بوبيان|kubbar|kubbar island", "coast beach desert"],
] };
