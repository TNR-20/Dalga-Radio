// What is really around each city or region of MM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "terraces", places: [
  ["yangon|rangoon|ရန်ကုန်|yangon region|bahan|kamayut|hlaing|insein|mingaladon|sanchaung|dagon|south dagon|north dagon|thingangyun|tamwe|botataung|hlaingthaya|thanlyin|twante|dala", "terraces"],
  ["mandalay|မန္တလေး|mandalay region|amarapura|sagaing|စစ်ကိုင်း|sagaing region|monywa|shwebo|kalay|kalemyo|katha|bagan|pagan|ပုဂံ|nyaung-u|nyaung u|myingyan|meiktila|kyaukse|magway|magwe|မကွေး|magway region|pakokku|minbu|yenangyaung|chauk|naypyidaw|nay pyi taw|naypyitaw|နေပြည်တော်|pyinmana|bago|pegu|ပဲခူး|bago region|taungoo|toungoo|pyay|prome|tharrawaddy", "terraces"],
  ["pyin oo lwin|pyin u lwin|maymyo|mogok", "terraces forest"],
  ["ayeyarwady|ayeyarwaddy|irrawaddy|ayeyarwady region|irrawaddy delta|ဧရာဝတီ|pathein|bassein|ပုသိမ်|hinthada|henzada|myaungmya|maubin|pyapon|labutta", "terraces"],
  ["ngwe saung|ngwesaung|chaung tha|chaungtha", "coast beach"],
  ["rakhine|rakhine state|arakan|ရခိုင်|sittwe|akyab|စစ်တွေ|ngapali|thandwe|sandoway|kyaukphyu|mrauk u|mrauk-u", "coast beach terraces"],
  ["tanintharyi|tenasserim|တနင်္သာရီ|tanintharyi region|dawei|tavoy|ထားဝယ်|myeik|mergui|မြိတ်|mergui archipelago|kawthaung|victoria point", "coast beach jungle"],
  ["mon state|mawlamyine|moulmein|မော်လမြိုင်|thaton|kyaikto|kyaiktiyo|golden rock|mudon|ye mon|setse|kyaikkami", "coast terraces"],
  ["kayin|kayin state|karen state|ကရင်|hpa-an|hpa an|pa-an|myawaddy|kawkareik|hlaingbwe", "terraces"],
  ["shan|shan state|ရှမ်း|taunggyi|တောင်ကြီး|inle|inle lake|nyaungshwe|kalaw|pindaya|lashio|kengtung|kyaingtong|tachileik|hsipaw|kayah|kayah state|karenni|ကယား|loikaw", "terraces forest"],
  ["chin state|hakha|haka|falam|tedim|tiddim|mindat|kanpetlet|mount victoria", "terraces forest"],
  ["kachin|kachin state|ကချင်|myitkyina|မြစ်ကြီးနား|bhamo|mohnyin|hpakant|indawgyi", "terraces jungle"],
  ["putao|hkakabo razi|hkakabo|machanbaw", "snow jungle"],
] };
