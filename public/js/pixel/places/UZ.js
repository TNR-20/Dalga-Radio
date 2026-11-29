// What is really around each city or region of UZ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "steppe", places: [
  ["tashkent|toshkent|тошкент|ташкент|tashkent city|toshkent shahri|chilanzar|chilonzor|yunusabad|yunusobod|mirzo ulugbek|yakkasaray|sergeli|uchtepa|shaykhantakhur|olmazor|almazar|bektemir|mirobod|yashnobod", "steppe snow"],
  ["tashkent region|toshkent viloyati|ташкентская область|nurafshon|chirchiq|chirchik|чирчик|чирчиқ|angren|ангрен|olmaliq|almalyk|алмалык|olmaliq city|bekabad|bekobod|yangiyul|yangiyo'l|chimgan|chimyon|beldersay|charvak|chorvoq|gazalkent|parkent|bostanliq|bostanlyk", "snow steppe fields"],
  ["fergana|farg'ona|fargʻona|fargona|ferghana|фергана|фарғона|fergana valley|ferghana valley|margilan|marg'ilon|margilon|маргилан|kokand|qo'qon|qoqon|коканд|қўқон|quvasoy|kuvasay|rishton|andijan|andijon|андижан|андижон|asaka|xonobod|khanabad|namangan|наманган|chust|chortoq|uchqo'rg'on", "fields steppe snow"],
  ["samarkand|samarqand|самарканд|самарқанд|urgut|kattakurgan|kattaqo'rg'on|jomboy", "steppe fields snow"],
  ["jizzakh|jizzax|djizak|джизак|жиззах|zomin|zaamin|gallaorol|aydarkul|aydar lake|forish|nurata|nurota", "steppe desert fields"],
  ["syrdarya|sirdaryo|сырдарья|сирдарё|guliston|gulistan|гулистан|yangiyer|mirzachul|hungry steppe", "fields steppe"],
  ["bukhara|buxoro|бухара|бухоро|kagan|kogon|gijduvan|g'ijduvon|gazli|qorako'l|karakul", "desert steppe"],
  ["navoiy|navoi|навои|навоий|zarafshan|zarafshon|зарафшан|uchquduq|uchkuduk|учкудук|nurota navoiy|kyzylkum|qizilqum|кызылкум", "desert"],
  ["kashkadarya|qashqadaryo|кашкадарья|қашқадарё|qarshi|karshi|карши|қарши|guzar|g'uzor|koson|kasan|muborak|mubarek", "steppe desert"],
  ["shahrisabz|shakhrisabz|шахрисабз|kitob|yakkabog", "steppe snow fields"],
  ["surkhandarya|surxondaryo|сурхандарья|сурхондарё|termez|termiz|термез|термиз|denov|denau|boysun|baysun|sherobod|sherabad|sariosiyo", "steppe desert"],
  ["khorezm|xorazm|хорезм|хоразм|urgench|urganch|ургенч|урганч|khiva|xiva|хива|pitnak|xonqa|hazorasp", "desert"],
  ["karakalpakstan|qoraqalpog'iston|qoraqalpogiston|qaraqalpaqstan|каракалпакстан|қорақалпоғистон|nukus|no'kis|нукус|muynak|mo'ynoq|moynaq|муйнак|beruniy|turtkul|to'rtko'l|khodjeyli|xo'jayli|kungrad|qo'ng'irot|chimbay", "desert"],
] };
