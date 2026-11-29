// What is really around each city or region of AZ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast steppe fields", places: [
  ["baku|bakı|baki|баку|bakû|absheron|abşeron|abseron|апшерон|sumgait|sumqayıt|sumqayit|sumgayit|сумгаит|сумгайыт|xırdalan|xirdalan|khirdalan|mardakan|mərdəkan|merdekan|buzovna|shikhov|şıxov|novkhani|absheron-khizi|abşeron-xızı|khizi|xızı|xizi|sabunchu|sabunçu|surakhani|suraxanı|binagadi|binəqədi|yasamal|nasimi|nəsimi|narimanov|nərimanov|khatai|xətai|nizami baku|qaradağ|garadagh|lokbatan|lökbatan", "coast steppe"],
  ["guba-khachmaz|quba-xaçmaz|quba-xacmaz|quba|guba|куба|qusar|gusar|кусар|shahdag|şahdağ|shahdagh|laza", "snow forest fields"],
  ["xaçmaz|xacmaz|khachmaz|khachmas|хачмаз|nabran|nabran beach|siyəzən|siyezen|siyazan|сиязань|şabran|sabran|shabran|davachi|devechi", "coast forest fields"],
  ["sheki-zagatala|şəki-zaqatala|seki-zaqatala|şəki|seki|sheki|shaki|шеки|zaqatala|zagatala|закатала|balakən|balaken|balakan|балакен|qax|gakh|qakh|ках|oğuz|oguz|огуз|qəbələ|qebele|gabala|qabala|габала", "snow forest fields"],
  ["mountainous shirvan|dağlıq şirvan|daglig shirvan|şamaxı|samaxi|shamakhi|shamakha|шемаха|шамахы|ismayıllı|ismayilli|исмаиллы|lahij|lahıc|ağsu|agsu|aghsu|qobustan|gobustan|qobustan rayonu", "steppe fields snow forest"],
  ["lankaran-astara|lənkəran-astara|lənkəran|lenkeran|lankaran|lenkoran|ленкорань|astara|астара|masallı|masalli|масаллы|lənkəran-astara economic region|cəlilabad|celilabad|jalilabad|джалилабад|lerik|лерик|yardımlı|yardimli|ярдымлы", "coast forest fields"],
  ["shirvan-salyan|şirvan-salyan|sirvan-salyan|şirvan|sirvan|shirvan|ширван|salyan|сальяны|neftçala|neftcala|neftchala|нефтечала|hacıqabul|haciqabul|hajigabul|biləsuvar|bilesuvar|bilasuvar", "steppe fields"],
  ["central aran|mərkəzi aran|merkezi aran|aran|mingəçevir|mingecevir|mingachevir|мингечевир|yevlax|yevlakh|евлах|ağdaş|agdas|agdash|göyçay|goycay|goychay|гёйчай|ucar|ujar|kürdəmir|kurdemir|kurdamir|zərdab|zerdab|zardab", "steppe fields"],
  ["mil-mughan|mil-muğan|mil-mugan|mil mugan|imişli|imisli|imishli|beyləqan|beyleqan|beylagan|saatlı|saatli|sabirabad", "steppe fields"],
  ["ganja-dashkasan|gəncə-daşkəsən|gence-daskesen|gəncə|gence|ganja|gyandzha|гянджа|göygöl|goygol|goygol lake|daşkəsən|daskesen|dashkasan|samux|samukh|naftalan|нафталан", "fields forest snow"],
  ["gazakh-tovuz|qazax-tovuz|qazax|gazakh|qazakh|казах|tovuz|товуз|ağstafa|agstafa|aghstafa|şəmkir|semkir|shamkir|шамкир|gədəbəy|gedebey|gadabay", "fields forest snow"],
  ["karabakh|qarabağ|qarabag|garabagh|карабах|xankəndi|xankendi|khankendi|stepanakert|ханкенди|степанакерт|şuşa|susa|shusha|шуша|xocalı|xocali|khojaly|xocavənd|xocavend|khojavend|ağdərə|agdere", "forest snow fields"],
  ["ağdam|agdam|aghdam|агдам|füzuli|fuzuli|fizuli|физули|bərdə|berde|barda|барда|tərtər|terter|tartar|ağcabədi|agcabedi|aghjabadi|goranboy", "fields steppe"],
  ["east zangezur|şərqi zəngəzur|serqi zengezur|kəlbəcər|kelbecer|kalbajar|кельбаджар|laçın|lacin|lachin|лачин|qubadlı|qubadli|gubadly|zəngilan|zengilan|zangilan|cəbrayıl|cebrayil|jabrayil", "snow forest steppe"],
  ["nakhchivan|naxçıvan|naxcivan|nakhichevan|нахчыван|нахичевань|ordubad|şərur|serur|sharur|culfa|julfa|babək|babek", "steppe snow"],
] };
