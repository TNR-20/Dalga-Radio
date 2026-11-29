// What is really around each city or region of LT, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest fields", places: [
  ["vilnius|вильнюс|wilno|vilna|vilniaus m.|vilniaus miestas|vilniaus m. sav.|vilniaus apskritis|vilnius county|vilniaus|vilniaus rajonas|vilnius district|senamiestis vilnius|antakalnis|žirmūnai|fabijoniškės|pašilaičiai|šnipiškės|užupis|lazdynai|karoliniškės|justiniškės|pilaitė|šeškinė|baltupiai|verkiai|pavilnys|naujininkai|trakai|тракай|ukmergė|elektrėnai|širvintos|švenčionys|šalčininkai|nemenčinė|lentvaris|grigiškės|pabradė|švenčionėliai|riešė|maišiagala", "snow forest fields"],
  ["kaunas|каунас|kowno|kovno|ковно|kauno|kauno m.|kauno miestas|kauno apskritis|kaunas county|kauno rajonas|kaunas district|šilainiai|aleksotas|vilijampolė|dainava|eiguliai|žaliakalnis|šančiai|panemunė|kėdainiai|jonava|kaišiadorys|prienai|birštonas|raseiniai|garliava|ariogala|kauno marios|kaunas lagoon", "snow forest fields"],
  ["klaipėda|клайпеда|memel|kłajpeda|klajpeda|klaipėdos m.|klaipėdos miestas|klaipėdos apskritis|klaipeda county|klaipėdos|klaipėdos rajonas|smiltynė|giruliai|melnragė|palanga|паланга|polangen|šventoji|kretinga|kretingalė|gargždai|priekulė|dreverna|karklė|nemirseta|lithuanian coast|lietuvos pajūris|pajūris", "coast forest fields"],
  ["neringa|nida|нида|nidden|juodkrantė|preila|pervalka|curonian spit|kuršių nerija|kurische nehrung", "coast forest"],
  ["šilutė|šilutės rajonas|heydekrug|rusnė|nemuno delta|nemunas delta|minija|kintai|ventės ragas|skuodas|skuodo rajonas|mosėdis", "forest fields"],
  ["šiauliai|шяуляй|šiaulių|šiaulių m.|šiaulių apskritis|siauliai county|šiaulių rajonas|joniškis|kelmė|radviliškis|pakruojis|naujoji akmenė|akmenė|kuršėnai|kryžių kalnas|hill of crosses|šeduva", "snow forest fields"],
  ["panevėžys|панявежис|паневежис|panevėžio|panevėžio m.|panevėžio apskritis|panevėžys county|panevėžio rajonas|biržai|kupiškis|pasvalys|rokiškis|ramygala|krekenava", "snow forest fields"],
  ["alytus|алитус|alytaus|alytaus m.|alytaus apskritis|alytus county|alytaus rajonas|druskininkai|друскининкай|lazdijai|varėna|dzūkija|dzūkijos nacionalinis parkas|merkinė|marcinkonys|simnas|daugai|veisiejai", "snow forest fields"],
  ["marijampolė|мариямполе|marijampolės|marijampolės apskritis|marijampolė county|kalvarija|kazlų rūda|šakiai|vilkaviškis|kybartai|sūduva|suvalkija|sudovia|gelgaudiškis|kudirkos naumiestis", "snow forest fields"],
  ["tauragė|таураге|tauragės|tauragės apskritis|taurage county|jurbarkas|šilalė|pagėgiai|skaudvilė|smalininkai|viešvilė", "snow forest fields"],
  ["telšiai|тельшяй|telšių|telšių apskritis|telsiai county|mažeikiai|мажейкяй|plungė|rietavas|varniai|žemaitija|samogitia|žemaitijos nacionalinis parkas|plateliai|platelių ežeras", "snow forest fields"],
  ["utena|утена|utenos|utenos apskritis|utena county|ignalina|игналина|visaginas|висагинас|anykščiai|molėtai|zarasai|зарасай|aukštaitija|aukštaitijos nacionalinis parkas|aukštaitija national park|dūkštas|kuktiškės|daugailiai|labanoras", "snow forest fields"],
  ["lietuva|lithuania|литва|litauen|lituanie|lietuvos respublika", "snow forest fields"],
] };
