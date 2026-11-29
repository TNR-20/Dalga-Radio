// What is really around each city or region of HU, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "forest fields", places: [
  ["budapest|budapesta|budapeszt|будапешт|budimpešta|budapest főváros|buda|óbuda|újpest|kőbánya|zugló|csepel|kispest|pesterzsébet|budafok|budafok-tétény|rákospalota|rákosmente|erzsébetváros|józsefváros|ferencváros|terézváros|lipótváros|belváros|angyalföld|újbuda|kelenföld|budaliget|pestszentlőrinc|pesthidegkút|budai-hegység|buda hills|margitsziget|margaret island|kerület budapest", "forest fields"],
  ["pest|pest megye|pest county|pest vármegye|érd|gödöllő|vác|cegléd|budaörs|szentendre|dunakeszi|szigetszentmiklós|gyál|monor|nagykőrös|dabas|vecsés|százhalombatta|szob|visegrád|dunaharaszti|fót|veresegyház|pilisvörösvár|budakeszi|biatorbágy|aszód|gyömrő|ócsa|ráckeve|törökbálint|pilis|börzsöny|dunakanyar|danube bend|csepel-sziget", "forest fields"],
  ["bács-kiskun|bács-kiskun megye|bács|kecskemét|baja|kiskunfélegyháza|kiskunhalas|kalocsa|kiskőrös|kunszentmiklós|lajosmizse|izsák|tiszakécske|jánoshalma|soltvadkert|bácsalmás|duna-tisza köze", "fields"],
  ["kiskunság|kiskunsági nemzeti park|bugac|bugaci puszta|bugacpuszta|hortobágy|hortobágyi nemzeti park|hortobágyi puszta|puszta|pusztaszer|nagykunság|bösztörpuszta", "fields steppe"],
  ["baranya|baranya megye|pécs|fünfkirchen|pečuh|komló|mohács|szigetvár|siklós|harkány|villány|mecsek|bóly|sásd|pécsvárad|ormánság", "forest fields"],
  ["békés|békés megye|békéscsaba|gyula|orosháza|szarvas|mezőberény|sarkad|szeghalom|battonya|mezőkovácsháza|füzesgyarmat|vésztő|dévaványa|körösvidék", "fields"],
  ["borsod-abaúj-zemplén|borsod|BAZ|baz megye|miskolc|ózd|kazincbarcika|tiszaújváros|sátoraljaújhely|sárospatak|mezőkövesd|edelény|szerencs|tokaj|tokaj-hegyalja|encs|szikszó|putnok|abaúj|zemplén|aggtelek", "forest fields"],
  ["bükk|bükki nemzeti park|bükk-fennsík|lillafüred|mátra|kékestető|mátraháza|galyatető|mátrafüred|parádsasvár|parádfürdő|eplény|zemplén hegység|zempléni-hegység", "snow forest"],
  ["csongrád-csanád|csongrád-csanád megye|csongrád|csongrád megye|szeged|szegedin|hódmezővásárhely|makó|szentes|kistelek|mórahalom|kiskundorozsma|sándorfalva|mindszent|csanád|tisza-maros", "fields"],
  ["fejér|fejér megye|székesfehérvár|fehérvár|dunaújváros|mór|bicske|sárbogárd|gárdony|velencei-tó|lake velence|enying|polgárdi|martonvásár|agárd|ercsi|adony|vértes|mezőföld", "fields"],
  ["győr-moson-sopron|győr-moson-sopron megye|győr|raab|sopron|ödenburg|mosonmagyaróvár|csorna|kapuvár|pannonhalma|fertőd|fertő-tó|lake fertő|szigetköz|jánossomorja|rábaköz|hanság", "forest fields"],
  ["hajdú-bihar|hajdú-bihar megye|debrecen|debrecín|hajdúszoboszló|hajdúböszörmény|balmazújváros|berettyóújfalu|püspökladány|hajdúnánás|nyíradony|hajdúsámson|derecske|hajdúság|bihar|nagyerdő", "fields"],
  ["heves|heves megye|heves county|eger|erlau|gyöngyös|hatvan|füzesabony|egerszalók|noszvaj|bélapátfalva|pétervására|lőrinci|kisköre|recsk", "forest fields"],
  ["jász-nagykun-szolnok|jász-nagykun-szolnok megye|jnsz|szolnok|jászberény|karcag|törökszentmiklós|mezőtúr|kisújszállás|túrkeve|tiszafüred|kunhegyes|martfű|jászapáti|jászság|tisza-tó|lake tisza", "fields"],
  ["komárom-esztergom|komárom-esztergom megye|tatabánya|esztergom|komárom|tata|oroszlány|dorog|nyergesújfalu|kisbér|lábatlan|bábolna|gerecse|vértes hegység", "forest fields"],
  ["nógrád|nógrád megye|salgótarján|balassagyarmat|pásztó|szécsény|rétság|bátonyterenye|hollókő|cserhát|karancs|medves", "forest fields"],
  ["somogy|somogy megye|kaposvár|siófok|marcali|barcs|nagyatád|fonyód|balatonboglár|balatonlelle|balatonföldvár|zamárdi|csurgó|balatonszárszó|balatonmáriafürdő|külső-somogy|zselic", "forest fields"],
  ["szabolcs-szatmár-bereg|szabolcs-szatmár-bereg megye|szabolcs|szszb|nyíregyháza|kisvárda|mátészalka|nyírbátor|fehérgyarmat|vásárosnamény|tiszavasvári|baktalórántháza|újfehértó|csenger|záhony|nyírség|szatmár|bereg|rétköz", "forest fields"],
  ["tolna|tolna megye|tolna county|szekszárd|paks|dombóvár|bonyhád|tamási|dunaföldvár|bátaszék|gemenc|sárköz|völgység", "forest fields"],
  ["vas|vas megye|vas county|vas vármegye|szombathely|steinamanger|savaria|kőszeg|güns|sárvár|körmend|celldömölk|szentgotthárd|bük|bükfürdő|őrség|vasvár|kőszegi-hegység|írottkő", "forest fields"],
  ["veszprém|veszprém megye|ajka|tapolca|várpalota|balatonfüred|balatonalmádi|zirc|sümeg|tihany|herend|devecser|balatonkenese|badacsony|bakony|balaton-felvidék|káli-medence", "forest fields"],
  ["zala|zala megye|zala county|zalaegerszeg|nagykanizsa|keszthely|hévíz|lenti|zalakaros|letenye|zalaszentgrót|göcsej|kis-balaton", "forest fields"],
  ["balaton|lake balaton|balatoni|balaton régió|balatonpart|plattensee", "forest fields"],
  ["alföld|great hungarian plain|great plain|nagyalföld|dél-alföld|észak-alföld|tiszántúl", "fields"],
  ["dunántúl|transdanubia|nyugat-dunántúl|western transdanubia|közép-dunántúl|central transdanubia|dél-dunántúl|southern transdanubia", "forest fields"],
  ["észak-magyarország|northern hungary|north hungary|felvidék|északi-középhegység", "forest fields"],
  ["közép-magyarország|central hungary", "forest fields"],
] };
