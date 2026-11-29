// What is really around each city or region of KZ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "steppe snow", places: [
  ["almaty|alma-ata|alma ata|almaty city|алматы|алма-ата|medeu|medeo|shymbulak|chimbulak|шымбулак|бостандык|alatau|bostandyk|auezov district|zhetysu district|nauryzbay", "snow forest steppe"],
  ["almaty region|almaty oblysy|almaty oblast|алматинская область|алматы облысы|konaev|qonaev|kunaev|конаев|қонаев|kapchagay|kapshagay|капчагай|talgar|талгар|issyk kazakhstan|kaskelen|каскелен|uzynagash|zhetisu|jetisu|zhetysu|жетісу|жетысу|jetisu region|taldykorgan|taldyqorgan|талдыкорган|талдықорған|zharkent|жаркент|ushtobe|tekeli|sarkand|charyn|sharyn|altyn emel|kolsay|kolsai", "steppe snow"],
  ["astana|астана|nur-sultan|nursultan|нур-султан|akmola|aqmola|ақмола|акмола|akmola region|tselinograd|целиноград|kosshy|stepnogorsk|степногорск", "steppe snow"],
  ["kokshetau|kökshetau|kokchetav|кокшетау|көкшетау|burabay|borovoe|borovoye|бурабай|боровое|shchuchinsk|щучинск|atbasar|stepnyak", "steppe snow forest fields"],
  ["north kazakhstan|soltustik qazaqstan|северо-казахстанская|солтүстік қазақстан|petropavl|petropavlovsk|петропавловск|петропавл|mamlyutka|bulaevo|bulayevo", "steppe snow forest fields"],
  ["kostanay|qostanai|qostanay|kustanai|кустанай|костанай|қостанай|rudny|rudnyy|рудный|lisakovsk|arkalyk|arqalyq|zhitikara", "steppe snow fields"],
  ["pavlodar|pawlodar|павлодар|ekibastuz|ekibastus|екибастуз|экибастуз|aksu pavlodar|bayanaul|баянаул", "steppe snow fields"],
  ["karaganda|karagandy|qaragandy|qaraghandy|караганда|қарағанды|karaganda region|temirtau|темиртау|balkhash|balqash|балхаш|shakhtinsk|saran|priozersk|karkaraly|qarqaraly", "steppe snow"],
  ["ulytau|ұлытау|улытау|zhezkazgan|jezkazgan|jezqazgan|жезказган|жезқазған|satpayev|satbayev|сатпаев", "steppe snow"],
  ["abai region|abay region|abai oblysy|abay oblysy|абай облысы|абайская область|semey|semei|semipalatinsk|семей|семипалатинск|kurchatov|курчатов|ayagoz|аягоз", "steppe snow"],
  ["east kazakhstan|east kazakhstan region|shygys qazaqstan|восточно-казахстанская|шығыс қазақстан|oskemen|öskemen|ust-kamenogorsk|ust kamenogorsk|усть-каменогорск|өскемен|ridder|leninogorsk|риддер|zyryanovsk|altai kazakhstan|altay kazakhstan|katon-karagay|markakol|zaysan|zaisan", "snow forest steppe"],
  ["aktobe|aqtobe|aktyubinsk|актобе|ақтөбе|актюбинск|khromtau|kandyagash|shalkar|emba", "steppe snow"],
  ["west kazakhstan|batys qazaqstan|западно-казахстанская|батыс қазақстан|uralsk|oral kazakhstan|уральск|орал|aksay|aqsay|aksai kazakhstan", "steppe snow fields"],
  ["atyrau|atyrau region|атырау|guryev|gurev|гурьев|kulsary|kulsarı|kulsary atyrau|tengiz", "steppe desert"],
  ["mangystau|mangistau|mangyshlak|маңғыстау|мангистау|мангышлак|aktau|aqtau|актау|ақтау|shevchenko kazakhstan|kuryk|fort-shevchenko|fort shevchenko|форт-шевченко", "coast desert steppe"],
  ["zhanaozen|janaozen|zhanaozen city|жанаозен|beyneu|beineu|бейнеу", "desert steppe"],
  ["kyzylorda|qyzylorda|кызылорда|қызылорда|baikonur|baykonur|байконур|aralsk|aral kazakhstan|аральск|kazaly|zhalagash|shieli", "desert steppe"],
  ["turkistan|turkestan|türkistan|туркестан|түркістан|turkistan region|kentau|кентау|saryagash|сарыагаш|arys|арыс|shardara|zhetisay|lenger|otrar", "steppe desert"],
  ["shymkent|chimkent|шымкент|чимкент|sayram|kazygurt", "steppe snow"],
  ["jambyl|zhambyl|жамбыл|jambyl region|zhambyl region|taraz|тараз|dzhambul|джамбул|zhanatas|karatau kazakhstan|shu kazakhstan|merke|kordai|korday", "steppe snow"],
] };
