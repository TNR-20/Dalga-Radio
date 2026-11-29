// What is really around each city or region of LA, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "terraces", places: [
  ["vientiane|viangchan|vientiane capital|vientiane prefecture|ວຽງຈັນ|ນະຄອນຫຼວງວຽງຈັນ|nakhon luang|sikhottabong|xaysetha|chanthabouly|sisattanak|hadxayfong|thangon", "terraces"],
  ["vientiane province|ແຂວງວຽງຈັນ|phonhong|vang vieng|vangvieng|ວັງວຽງ|kasi|xaisomboun|xaysomboun|saysomboun|ໄຊສົມບູນ|anouvong|borikhamxay|bolikhamxai|bolikhamsai|ບໍລິຄຳໄຊ|paksan|pakxan", "terraces jungle"],
  ["luang prabang|louangphabang|luang phabang|ຫຼວງພະບາງ|ຫລວງພະບາງ|nong khiaw|nongkhiaw|kuang si", "terraces jungle"],
  ["phongsaly|phongsali|ຜົ້ງສາລີ|luang namtha|louang namtha|ຫຼວງນ້ຳທາ|muang sing|nam ha|oudomxay|oudomxai|udomxai|ອຸດົມໄຊ|muang xay|bokeo|ບໍ່ແກ້ວ|houay xay|huay xai|houayxay|sainyabuli|xaignabouli|xayabury|sayaboury|ໄຊຍະບູລີ|houaphanh|houaphan|huaphan|ຫົວພັນ|sam neua|xam neua|viengxay|vieng xai", "terraces jungle"],
  ["xiangkhouang|xieng khouang|xiengkhouang|ຊຽງຂວາງ|phonsavan|phonsavanh|plain of jars", "terraces forest"],
  ["khammouane|khammouan|ຄຳມ່ວນ|thakhek|tha khaek|ທ່າແຂກ|kong lor|konglor|nakai", "terraces jungle"],
  ["savannakhet|ສະຫວັນນະເຂດ|kaysone phomvihane|kaysone|xeno", "terraces"],
  ["champasak|champassak|ຈຳປາສັກ|pakse|pakxe|ປາກເຊ|si phan don|4000 islands|four thousand islands|don det|don khone|wat phou|bolaven|bolaven plateau|paksong|salavan|saravane|ສາລະວັນ|sekong|xekong|ເຊກອງ|attapeu|attapu|ອັດຕະປື|samakhixay", "terraces jungle"],
] };
