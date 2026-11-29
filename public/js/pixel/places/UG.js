// What is really around each city or region of UG, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields savanna", places: [
  ["kampala|kampala capital city|kampala city|kcca|kawempe|makindye|nakawa|rubaga|lubaga|kololo|ntinda|nakasero|kansanga|muyenga|bugolobi|wandegeya|bwaise|kireka|kyebando|kisaasi|naguru|bukoto|kamwokya|mengo|nsambya|kibuli|kabalagala|kisenyi|katwe kampala|old kampala|makerere|mulago|naalya|kyanja|kulambiro|lungujja|ndeeba|nateete|kabowa|kibiri|munyonyo|ggaba", "fields savanna"],
  ["central region|central uganda|buganda|wakiso|mukono|buikwe|lugazi|kayunga|luweero|luwero|nakaseke|nakasongola|mityana|mubende|kassanda|kiboga|kyankwanzi|mpigi|butambala|gomba|nansana|kajjansi|njeru|bombo|wobulenzi|seeta|namugongo|gayaza|matugga|kasangati|kakiri|buloba|wakiso town|kyengera|nsangi|bweyogerere|kira municipality|kira town|namanve|mukono town|katosi|nkokonjeru|ssenge|kasana|semuto|zirobwe|kalagi|busunju|kakindu|kiwatule|nalumunye|kawuku", "fields savanna"],
  ["entebbe|entebbe municipality|kigungu|garuga|kasenyi|kitooro|abaita ababiri|lutembe|bulega|nkumba|kitende|entebbe botanical gardens|aero beach|lido beach", "beach fields"],
  ["kalangala|ssese islands|sese islands|ssese|bugala|bugala island|bukasa island|buvuma|buvuma islands|kalangala islands|banda island|koome islands|mazinga island", "beach jungle"],
  ["masaka|greater masaka|kalungu|bukomansimbi|lwengo|lyantonde|rakai|kyotera|sembabule|ssembabule|mutukula|kyazanga|lukaya|villa maria|kalisizo|kasensero|kabula|mateete|nyendo|bukakata|kakuuto|lumbugu", "fields savanna"],
  ["busoga|jinja|source of the nile|bujagali|iganga|kamuli|mayuge|bugiri|luuka|namayingo|buyende|kaliro|namutumba|bugweri|kakira|walukuba|mpumudde|bugembe|budondo|busembatia|idudi|nawanyago|kiyunga|kagulu|kaliro town|bulumba", "fields"],
  ["bukedi|tororo|busia uganda|butaleja|pallisa|budaka|kibuku|butebo|malaba uganda|nagongera|mulanda|osukuru|mukuju|busolwe|kadama|kamonkoli|tirinyi", "fields"],
  ["bugisu|elgon|mount elgon|mt elgon|mbale|sironko|manafwa|namisindwa|bududa|bulambuli|kapchorwa|kween|bukwo|sipi|sipi falls|sebei|nakaloke|bumbobi|budadiri|muyembe|bugema elgon|lwakhakha|bukalasi", "fields forest"],
  ["teso|soroti|kumi|serere|ngora|bukedea|katakwi|amuria|kaberamaido|kapelebyong|kalaki|arapai|tubur|atirir|mukongoro|kasilo|orungo|toroma|magoro|kyere", "fields savanna"],
  ["karamoja|moroto|kotido|kaabong|abim|napak|nakapiripirit|amudat|nabilatuk|karenga|kidepo|kidepo valley|kidepo valley national park|matany|lotome|iriiri|loyoro|kalapata|lorengedwat|namalu|kangole|nadunget", "savanna"],
  ["eastern region|eastern uganda|eastern region uganda", "fields"],
  ["northern region|northern uganda|northern region uganda|acholi|acholiland|gulu|kitgum|pader|agago|amuru|nwoya|lamwo|omoro|lango|lira|apac|kole|oyam|dokolo|amolatar|alebtong|otuke|kwania|anaka|patongo|kalongo|lacor|layibi|bardege|pece|atiak|palabek|padibe|aduku|aboke|amach|ogur", "savanna fields"],
  ["west nile|arua|nebbi|zombo|koboko|yumbe|moyo|obongi|adjumani|maracha|terego|madi-okollo|madi okollo|pakwach|bidibidi|bidi bidi|rhino camp|ocea|pakele|panyimur|paidha|nyapea|omugo|lodonga|midigo|logiri|ajia|manibe", "savanna fields"],
  ["bunyoro|hoima|masindi|kiryandongo|kikuube|kibaale|kagadi|kakumiro|buliisa|kigumba|bweyale|bulindi|kyangwali|butiaba|wanseko|kizirangfumbi|biiso|budongo|budongo forest|murchison|murchison falls|murchison falls national park|paraa|kabwoya|lake albert|kaiso tonya", "fields savanna"],
  ["western region|western uganda|western region uganda", "fields savanna"],
  ["toro|tooro|fort portal|kabarole|kyenjojo|kyegegwa|kamwenge|bunyangabu|kitagwenda|kibale|kibale forest|kibale national park|kibiito|rwimi|kijura|bigodi|kasenda crater lakes|ndali|kasenda|katooke|mpara|nkoma", "fields jungle"],
  ["rwenzori|rwenzururu|kasese|bundibugyo|ntoroko|queen elizabeth|queen elizabeth national park|mweya|katwe|kabatoro|semuliki|semliki|semuliki national park|bwera|mpondwe|kilembe|ibanda kasese|nyakiyumbu|ishasha|katunguru|rubirizi kasese|kanara", "savanna jungle"],
  ["rwenzori mountains|rwenzori mountains national park|mountains of the moon|margherita peak|mount stanley|mt stanley", "jungle snow"],
  ["ankole|mbarara|bushenyi|ishaka|ntungamo|isingiro|ibanda|kiruhura|kazo|sheema|kabwohe|mitooma|buhweju|rubirizi|rwampara|lake mburo|lake mburo national park|kinoni|rubindi|rwashamaire|kikagate|kabingo|bwizibwera|rushere|kitwe uganda|kyamuhunga|kitagata|bugongi|nyakashaka|kakoba|ruharo|kamukuzi", "fields savanna"],
  ["kigezi|kabale|rubanda|rukiga|rukungiri|lake bunyonyi|bunyonyi|katuna|muhanga uganda|kamwezi|hamurwa|muhabura|kebisoni|buyanja|nyakagyeme|kinkiizi|kambuga", "fields"],
  ["kisoro|kanungu|bwindi|bwindi impenetrable|bwindi impenetrable forest|bwindi impenetrable national park|buhoma|ruhija|rushaga|nkuringo|mgahinga|mgahinga gorilla national park|kihihi|butogota|bunagana|nyakabande|chahi|nyarusiza|kayonza kanungu", "jungle fields"],
] };
