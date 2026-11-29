// What is really around each city or region of MN, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "steppe snow", places: [
  ["ulaanbaatar|ulan bator|ulaanbaatar city|ulan-bator|UB|улаанбаатар|улан-батор|bayanzurkh|bayanzürkh|баянзүрх|bayangol|баянгол|chingeltei|чингэлтэй|khan-uul|khan uul|хан-уул|songinokhairkhan|songino khairkhan|сонгинохайрхан|sukhbaatar district|sükhbaatar district|сүхбаатар дүүрэг|nalaikh|налайх|baganuur|багануур|tuv|töv|tov aimag|töv aimag|төв аймаг|zuunmod|зуунмод|terelj|тэрэлж|gorkhi-terelj", "steppe snow forest"],
  ["selenge|сэлэнгэ|sukhbaatar city|darkhan|дархан|darkhan-uul|darkhan uul|дархан-уул|bulgan|булган|orkhon|орхон|erdenet|эрдэнэт", "steppe snow forest fields"],
  ["khövsgöl|khovsgol|khuvsgul|hovsgol|huvsgul|хөвсгөл|mörön|moron|murun|мөрөн|khatgal|хатгал|arkhangai|arhangai|архангай|tsetserleg|цэцэрлэг|khentii|khentiy|hentii|хэнтий|chinggis city|chinggis khot|чингис хот|öndörkhaan|ondorkhaan|undurkhaan|өндөрхаан", "steppe snow forest"],
  ["övörkhangai|ovorkhangai|uvurkhangai|өвөрхангай|arvaikheer|арвайхээр|kharkhorin|karakorum|kharkhorum|хархорин", "steppe snow"],
  ["dornod|дорнод|choibalsan|чойбалсан|sükhbaatar|sukhbaatar|сүхбаатар|sukhbaatar aimag|sükhbaatar aimag|baruun-urt|baruun urt|баруун-урт|govisümber|govisumber|gobisumber|говьсүмбэр|choir city|чойр", "steppe"],
  ["ömnögovi|omnogovi|umnugovi|south gobi|өмнөговь|dalanzadgad|даланзадгад|khongoryn els|khongor sand dunes|oyu tolgoi|dornogovi|east gobi|дорноговь|sainshand|сайншанд|zamyn-uud|zamiin-uud|замын-үүд|dundgovi|middle gobi|дундговь|mandalgovi|мандалговь|gobi|gobi desert|говь", "desert steppe"],
  ["govi-altai|gobi-altai|govi altai|говь-алтай|altai city|bayankhongor|баянхонгор", "desert steppe snow"],
  ["bayan-ölgii|bayan-olgii|bayan olgii|bayan-ulgii|баян-өлгий|ölgii|olgii|ulgii|өлгий|zavkhan|завхан|uliastai|uliastay|улиастай", "steppe snow"],
  ["khovd|hovd|ховд|uvs|увс|ulaangom|улаангом", "steppe snow desert"],
] };
