// What is really around each city or region of MD, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields", places: [
  ["chișinău|kishinev|kishinyov|кишинёв|кишинэу|municipiul chișinău|mun. chișinău|botanica|buiucani|ciocana|durlești|codru|sîngera|vadul lui vodă|stăuceni|cricova|крикова|ialoveni|яловены|ialoveni raion|bubuieci|ghidighici|trușeni|colonița|grătiești", "forest fields"],
  ["bălți|бельцы|бэлць|municipiul bălți|mun. bălți", "fields"],
  ["briceni|бричаны|lipcani|ocnița|окница|otaci|edineț|единцы|cupcini|dondușeni|дондюшаны|drochia|дрокия|rîșcani|рышканы|costești|glodeni|глодяны|fălești|фалешты|sîngerei|сынжерей|florești|флорешты|mărculești|ghindești|soroca|сороки|сорока|nordul moldovei|northern moldova|north moldova|nord moldova", "fields"],
  ["orhei|оргеев|orheiul vechi|old orhei|telenești|теленешты|rezina|резина|șoldănești|шолданешты|ungheni|унгены|cornești|nisporeni|ниспорены|călărași|кэлэрашь|калараш|strășeni|стрэшень|страшены|bucovăț|hîncești|hâncești|хынчешты|criuleni|криуляны|anenii noi|анений ной|бульбоака|codrii|codri|codrii moldovei|moldovan codri|capriana|hîrjauca|центр молдовы|centrul moldovei|central moldova", "forest fields"],
  ["cahul|кагул|cimișlia|чимишлия|basarabeasca|басарабяска|căușeni|каушаны|ștefan vodă|штефан водэ|taraclia|тараклия|bugeac|budjak|буджак|sudul moldovei|southern moldova|south moldova|giurgiulești|purcari|olănești", "fields steppe"],
  ["leova|леова|cantemir|кантемир|tigheci|iargara", "forest fields"],
  ["găgăuzia|gagauziya|găgăuzia uta|uta găgăuzia|gagauz yeri|gagauz|гагаузия|гагаузия ато|comrat|komrat|комрат|ceadîr-lunga|чадыр-лунга|vulcănești|вулканешты|congaz|конгаз|avdarma|besalma", "fields steppe"],
  ["transnistria|pridnestrovie|pridnestrovye|приднестровье|приднестровская молдавская республика|приднестровская|пмр|PMR|transnistrie|stînga nistrului|transnistrian|tiraspol|тирасполь|tighina|bender|bendery|бендеры|rîbnița|rybnitsa|рыбница|dubăsari|дубоссары|grigoriopol|григориополь|slobozia|слободзея|camenca|kamenka|каменка|dnestrovsk|днестровск|parcani|суклея", "fields"],
  ["moldova|молдова|молдавия|moldavia|republica moldova|republic of moldova|rm moldova", "fields"],
] };
