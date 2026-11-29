// What is really around each city or region of BG, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "forest fields", places: [
  ["sofia|sofiya|sofia city|sofia-grad|sofia grad|софия|stolichna|столична|sofia capital|vitosha|витоша|lyulin|mladost|studentski grad", "snow forest fields"],
  ["sofia province|sofia oblast|sofiyska|софийска област|samokov|самоков|botevgrad|ботевград|borovets|боровец|ihtiman|svoge|elin pelin|kostinbrod|pravets|etropole|slivnitsa|bozhurishte", "snow forest fields"],
  ["plovdiv|пловдив|asenovgrad|асеновград|karlovo|карлово|rakovski|stamboliyski|parvomay|hisarya|sopot plovdiv|kuklen", "fields"],
  ["varna|варна|golden sands|zlatni pyasatsi|златни пясъци|aksakovo|devnya|provadia|beloslav|kamchia|byala varna", "coast fields"],
  ["burgas|bourgas|бургас|sozopol|созопол|nesebar|nessebar|несебър|pomorie|поморие|sunny beach|slanchev bryag|слънчев бряг|tsarevo|primorsko|kiten|ahtopol|chernomorets|sveti vlas|ravda|aytos|karnobat", "coast fields"],
  ["dobrich|добрич|tolbuhin|balchik|балчик|kavarna|каварна|albena|албена|shabla|kranevo|general toshevo|tervel", "coast fields"],
  ["blagoevgrad|blagoevgad|благоевград|bansko|банско|sandanski|сандански|petrich|петрич|razlog|разлог|gotse delchev|гоце делчев|melnik|simitli|yakoruda", "snow forest fields"],
  ["smolyan|смолян|pamporovo|пампорово|chepelare|чепеларе|devin|девин|madan|zlatograd|rudozem|shiroka laka", "snow forest"],
  ["kardzhali|kurdzhali|kardjali|кърджали|momchilgrad|krumovgrad|ardino|dzhebel", "forest fields"],
  ["haskovo|хасково|dimitrovgrad|димитровград|harmanli|svilengrad|свиленград|lyubimets|ivaylovgrad", "fields"],
  ["stara zagora|стара загора|kazanlak|казанлък|chirpan|radnevo|galabovo|pavel banya|valley of roses|rose valley", "fields"],
  ["sliven|сливен|nova zagora|tvarditsa", "forest fields"],
  ["yambol|ямбол|elhovo|straldzha|bolyarovo", "fields"],
  ["pazardzhik|пазарджик|velingrad|велинград|panagyurishte|peshtera|batak|bratsigovo|septemvri|rakitovo", "snow forest fields"],
  ["kyustendil|кюстендил|dupnitsa|дупница|rila|рила|bobov dol|sapareva banya|panichishte", "snow forest fields"],
  ["pernik|перник|radomir|breznik|zemen", "snow forest fields"],
  ["vratsa|враца|kozloduy|козлодуй|mezdra|byala slatina|oryahovo|roman vratsa", "forest fields"],
  ["montana|монтана|mihaylovgrad|berkovitsa|берковица|lom bulgaria|вършец|varshets|chiprovtsi", "forest fields"],
  ["vidin|видин|belogradchik|белоградчик|bregovo|dimovo", "fields"],
  ["pleven|плевен|cherven bryag|knezha|levski pleven|nikopol bulgaria|belene|gulyantsi", "fields"],
  ["lovech|ловеч|troyan|троян|teteven|тетевен|lukovit|apriltsi|ugarchin", "snow forest fields"],
  ["gabrovo|габрово|sevlievo|севлиево|tryavna|трявна|dryanovo|bozhentsi", "snow forest fields"],
  ["veliko tarnovo|veliko turnovo|велико търново|tarnovo|търново|gorna oryahovitsa|горна оряховица|svishtov|свищов|lyaskovets|pavlikeni|polski trambesh|arbanasi", "forest fields"],
  ["ruse|rousse|русе|byala ruse|ivanovo ruse|dve mogili|borovo", "fields"],
  ["razgrad|разград|isperih|kubrat|loznitsa", "fields"],
  ["silistra|силистра|tutrakan|тутракан|dulovo|glavinitsa", "fields"],
  ["shumen|шумен|novi pazar|veliki preslav|kaspichan|madara|smyadovo", "forest fields"],
  ["targovishte|търговище|popovo|omurtag|opaka|antonovo", "forest fields"],
] };
