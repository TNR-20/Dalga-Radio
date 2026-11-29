// What is really around each city or region of TM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "desert steppe", places: [
  ["ashgabat|aşgabat|asgabat|ashkhabad|ashgabad|ашхабад|ашгабат|ahal|ahal province|ахал|ахалский|anau|änew|anew|gökdepe|gokdepe|geok-tepe|tejen|теджен|baharly|baharden|arkadag|аркадаг|bagyr|ruhabat|büzmeýin|buzmeyin|abadan|kopet dag|kopetdag|darvaza|derweze|darvaza crater|gates of hell", "desert steppe"],
  ["türkmenbaşy|turkmenbasy|turkmenbashi|туркменбаши|krasnovodsk|красноводск|awaza|avaza|аваза|hazar|chekelen|cheleken|хазар|garabogaz|karabogaz|kara-bogaz-gol|bekdash", "coast desert"],
  ["balkan|balkan province|балкан|балканский|balkanabat|балканабат|nebit-dag|nebitdag|небит-даг|serdar|gyzylarbat|kizil-arvat|кызыл-арват|gumdag|magtymguly|etrek|esenguly|bereket|gazanjyk", "desert"],
  ["daşoguz|dasoguz|dashoguz|dashhowuz|tashauz|дашогуз|дашховуз|ташауз|konye-urgench|köneürgenç|koneurgench|куня-ургенч|gubadag|boldumsaz|görogly|gorogly", "desert"],
  ["lebap|lebap province|лебап|лебапский|türkmenabat|turkmenabat|туркменабат|chardzhou|charjew|chardjou|чарджоу|чарджуй|kerki|atamyrat|керки|seydi|farap|garabekewül|koytendag|köýtendag|kugitang", "desert steppe"],
  ["mary|mary province|marÿ|мары|марыйский|merv|merw|мерв|baýramaly|bayramaly|байрамали|murgap|yoloten|ýolöten|sakarchaga|sakarçäge|serhetabat|kushka|gushgy", "desert"],
] };
