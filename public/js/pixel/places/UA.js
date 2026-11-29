// What is really around each city or region of UA, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest fields", places: [
  ["kyiv|kiev|kyjiw|київ|киев|kyiv city|kiev city", "snow forest fields"],
  ["kyiv oblast|kiev oblast|kyivska|kyivshchyna|київська область|київщина|киевская область|bila tserkva|біла церква|brovary|бровари|boryspil|бориспіль|irpin|ірпінь|bucha|буча|vasylkiv|vasilkov|васильків|fastiv|obukhiv|vyshhorod|vyshneve|slavutych|pereiaslav|boyarka|hostomel", "snow forest fields"],
  ["odesa|odessa|одеса|одесса|odesa oblast|odessa oblast|одеська область|одесская область|chornomorsk|illichivsk|yuzhne|pivdenne|bilhorod-dnistrovskyi|bilhorod dnistrovskyi|zatoka|karolino-buhaz", "coast fields steppe"],
  ["izmail|ізмаїл|kiliia|reni|bolhrad|podilsk|balta|budjak|bessarabia", "fields steppe"],
  ["mykolaiv|mikolaiv|nikolaev|nikolayev|миколаїв|николаев|ochakiv|очаків|koblevo", "coast fields steppe"],
  ["voznesensk|pervomaisk|yuzhnoukrainsk|novyi buh|bashtanka", "fields steppe"],
  ["kherson|херсон|kherson oblast|skadovsk|скадовськ|henichesk|генічеськ|hola prystan|kakhovka|nova kakhovka|beryslav|tsiurupynsk|oleshky|zalizny port|lazurne", "coast fields steppe"],
  ["zaporizhzhia|zaporizhia|zaporozhye|zaporizhzhya|запоріжжя|запорожье|melitopol|мелітополь|enerhodar|tokmak|polohy|vasylivka|khortytsia", "fields steppe"],
  ["berdiansk|berdyansk|бердянськ|kyrylivka|prymorsk", "coast fields steppe"],
  ["dnipro|dnepr|dnipropetrovsk|dnepropetrovsk|DP|дніпро|днепр|дніпропетровськ|днепропетровск|kryvyi rih|krivoy rog|кривий ріг|kamianske|dniprodzerzhynsk|nikopol|нікополь|pavlohrad|marhanets|novomoskovsk ukraine|samar|zhovti vody|pokrov|synelnykove", "fields steppe"],
  ["donetsk|донецьк|донецк|днр|donbas|donbass|донбас|донбасс|kramatorsk|краматорськ|sloviansk|slavyansk|слов'янськ|makiivka|makeevka|horlivka|gorlovka|bakhmut|artemivsk|pokrovsk|kostiantynivka|druzhkivka|yenakiieve|khartsyzk|avdiivka|toretsk", "fields steppe"],
  ["mariupol|маріуполь|мариуполь", "coast steppe"],
  ["luhansk|lugansk|луганськ|луганск|лнр|sievierodonetsk|severodonetsk|сєвєродонецьк|lysychansk|alchevsk|starobilsk|rubizhne|kadiivka|stakhanov|krasnyi luch|sverdlovsk luhansk|dovzhansk", "fields steppe"],
  ["kharkiv|kharkov|харків|харьков|kharkiv oblast|izium|izyum|kupiansk|lozova|chuhuiv|balakliia|krasnohrad|lyubotyn", "snow fields steppe"],
  ["poltava|полтава|kremenchuk|кременчук|myrhorod|mirgorod|lubny|horishni plavni|komsomolsk poltava|hadiach|karlivka", "fields"],
  ["sumy|суми|сумы|konotop|конотоп|shostka|okhtyrka|romny|hlukhiv|lebedyn|trostianets", "snow forest fields"],
  ["chernihiv|chernigov|чернігів|чернигов|nizhyn|ніжин|pryluky|прилуки|novhorod-siverskyi|bakhmach|koriukivka", "snow forest fields"],
  ["zhytomyr|zhitomir|житомир|berdychiv|бердичів|korosten|коростень|zviahel|novohrad-volynskyi|malyn|ovruch|radomyshl", "forest fields"],
  ["rivne|rovno|рівне|ровно|dubno|varash|kuznetsovsk|sarny|kostopil|zdolbuniv|ostroh", "forest fields"],
  ["volyn|volhynia|волинь|lutsk|луцьк|луцк|kovel|ковель|volodymyr-volynskyi|novovolynsk|kamin-kashyrskyi|shatsk|svitiaz", "forest fields"],
  ["lviv|lvov|lwów|lwow|lemberg|львів|львов|lviv oblast|lvivska|drohobych|дрогобич|stryi|стрий|chervonohrad|sheptytskyi|sambir|самбір|truskavets|трускавець|boryslav|zhydachiv|жидачів|novyi rozdil|zolochiv|yavoriv|brody|horodok lviv|morshyn|skole|zhovkva", "snow forest fields"],
  ["ivano-frankivsk|ivano frankivsk|ivano-frankovsk|stanislaviv|івано-франківськ|ивано-франковск|kolomyia|коломия|kalush|калуш|nadvirna|dolyna|burshtyn|kosiv|tysmenytsia|halych|prykarpattia", "snow forest fields"],
  ["bukovel|буковель|yaremche|яремче|verkhovyna|vorokhta|tatariv|polianytsia|hoverla|chornohora", "snow forest"],
  ["ternopil|tarnopol|тернопіль|тернополь|chortkiv|чортків|kremenets|кременець|berezhany|zbarazh|buchach|zalishchyky|terebovlia", "forest fields"],
  ["khmelnytskyi|khmelnytskyy|khmelnitsky|хмельницький|хмельницкий|kamianets-podilskyi|kamianets podilskyi|kamenets-podolsky|кам'янець-подільський|shepetivka|netishyn|starokostiantyniv|slavuta|polonne", "forest fields"],
  ["vinnytsia|vinnytsya|vinnitsa|вінниця|винница|zhmerynka|mohyliv-podilskyi|khmilnyk|haisyn|ladyzhyn|koziatyn|tulchyn|bar vinnytsia", "fields"],
  ["cherkasy|cherkassy|черкаси|черкассы|uman|умань|smila|сміла|zolotonosha|kaniv|канів|zvenyhorodka|korsun-shevchenkivskyi|vatutine", "forest fields"],
  ["kirovohrad|kirovograd|kropyvnytskyi|kropivnitskiy|кропивницький|кировоград|oleksandriia|oleksandria|олександрія|svitlovodsk|znamianka|novoukrainka|haivoron", "fields steppe"],
  ["chernivtsi|chernovtsy|czernowitz|чернівці|черновцы|bukovyna|буковина|storozhynets|novodnistrovsk|khotyn|vyzhnytsia|putyla", "snow forest fields"],
  ["zakarpattia|zakarpattya|transcarpathia|закарпаття|закарпатье|uzhhorod|uzhgorod|ужгород|mukachevo|мукачево|khust|хуст|berehove|берегове|rakhiv|рахів|vynohradiv|tiachiv|svaliava|irshava|synevyr|dragobrat|drahobrat", "snow forest fields"],
] };
