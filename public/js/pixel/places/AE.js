// What is really around each city or region of AE, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach desert", places: [
  ["abu dhabi|abudhabi|abu zabi|abu dhabi city|أبوظبي|ابوظبي|أبو ظبي|ابو ظبي|AUH|mussafah|musaffah|khalifa city|saadiyat|saadiyat island|yas island|reem island|al reem|al raha|corniche abu dhabi|ruwais|al ruwais|dalma|sir bani yas|ghayathi|mirfa|al mirfa", "coast beach desert"],
  ["al ain|al-ain|alain|el ain|العين|al ain city|jebel hafeet|al hili|al jimi|al yahar|sweihan", "desert"],
  ["liwa|liwa oasis|ليوا|madinat zayed|al dhafra|al dhafrah|الظفرة|moreeb dune|tal moreeb|qasr al sarab|mezaira'a", "desert"],
  ["dubai|dubayy|dubai city|دبي|DXB|jumeirah|jumeira|جميرا|deira|bur dubai|dubai marina|jebel ali|jbr|jlt|downtown dubai|business bay|al barsha|al qusais|karama|satwa|mirdif|al quoz|palm jumeirah|dubai silicon oasis|international city dubai|hatta|حتا", "coast beach desert"],
  ["sharjah|al sharjah|ash shariqah|الشارقة|الشارقه|khor fakkan|khorfakkan|خورفكان|kalba|كلباء|dibba al hisn|al dhaid|mleiha|al madam", "coast beach desert"],
  ["ajman|عجمان|masfout|manama ajman", "coast beach desert"],
  ["umm al quwain|umm al-quwain|umm al qaiwain|umm al qiwain|أم القيوين|ام القيوين|UAQ", "coast beach desert"],
  ["ras al khaimah|ras al-khaimah|ras al khaima|rasalkhaimah|رأس الخيمة|راس الخيمة|RAK|jebel jais|jabal jais|al hamra|al marjan island|khatt|digdaga", "coast beach desert"],
  ["fujairah|al fujairah|fujeirah|الفجيرة|dibba|dibba al fujairah|dibba al-fujairah|dibba fujairah|masafi|mirbah|al aqah|qidfa|bidiyah", "coast beach desert"],
  ["northern emirates|الإمارات الشمالية", "coast beach desert"],
] };
