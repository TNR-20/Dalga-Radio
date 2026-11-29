// What is really around each city or region of SI, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest fields", places: [
  ["osrednjeslovenska|osrednjeslovenska regija|osrednja slovenija|central slovenia|central slovenian region|ljubljana|laibach|lubiana|любляна|domžale|kamnik|vrhnika|grosuplje|medvode|litija|logatec|škofljica|brezovica|velike lašče|trzin|mengeš|komenda|vodice|dol pri ljubljani|šmartno pri litiji|ivančna gorica|bežigrad|šiška|črnuče|velika planina", "snow forest fields"],
  ["gorenjska|gorenjska regija|gorenjsko|upper carniola|oberkrain|kranj|krainburg|škofja loka|radovljica|tržič|naklo|šenčur|cerklje na gorenjskem|železniki|žiri|gorenja vas", "snow forest fields"],
  ["bled|bohinj|bohinjska bistrica|jesenice|kranjska gora|planica|triglav|triglavski narodni park|triglav national park|julijske alpe|julian alps|pokljuka|vogel|krvavec|jezersko|mojstrana|rateče|bovec|kanin|trenta|log pod mangartom", "snow forest"],
  ["goriška|goriška regija|goriško|gorizia region|nova gorica|šempeter pri gorici|ajdovščina|idrija|cerkno|tolmin|kobarid|vipava|vipavska dolina|vipava valley|goriška brda|kanal ob soči|soča|soča valley|posočje|renče", "snow forest fields"],
  ["obalno-kraška|obalno-kraška regija|coastal-karst|slovenska obala|slovenian coast|slovene coast|slovenian istria|slovenska istra|koper|capodistria|piran|pirano|izola|portorož|portorose|ankaran|strunjan|fiesa|seča|sečovlje", "coast beach island"],
  ["kras|karst|kraška|sežana|divača|lipica|lipizza|komen|hrpelje|kozina|štanjel|škocjan|škocjanske jame|skocjan caves|vilenica|brkini", "forest fields"],
  ["primorska|primorje slovenia|slovensko primorje|slovenian littoral|slovene littoral|littoral|primorsko", "coast forest fields"],
  ["primorsko-notranjska|primorsko-notranjska regija|littoral-inner carniola|notranjska|notranjsko|inner carniola|innerkrain|postojna|adelsberg|cerknica|cerkniško jezero|lake cerknica|ilirska bistrica|pivka|postojnska jama|postojna cave|predjama|loška dolina|stari trg pri ložu|snežnik", "snow forest fields"],
  ["jugovzhodna slovenija|jugovzhodna|southeast slovenia|south-east slovenia|southeastern slovenia|dolenjska|dolenjsko|lower carniola|unterkrain|novo mesto|rudolfswert|kočevje|gottschee|ribnica|črnomelj|metlika|trebnje|bela krajina|white carniola|semič|dolenjske toplice|šmarješke toplice|šentjernej|žužemberk|mirna peč|kočevski rog|gorjanci", "forest fields"],
  ["posavska|posavska regija|posavje|lower sava|lower sava region|spodnjeposavska|krško|brežice|sevnica|kostanjevica na krki|bizeljsko|radeče|bistrica ob sotli|čatež|terme čatež", "forest fields"],
  ["zasavska|zasavska regija|zasavje|central sava|central sava region|trbovlje|hrastnik|zagorje ob savi|zagorje", "forest fields"],
  ["savinjska|savinjska regija|savinjsko|savinja|savinja region|savinja valley|savinjska dolina|celje|cilli|velenje|žalec|šoštanj|slovenske konjice|rogaška slatina|šentjur|laško|šmarje pri jelšah|polzela|prebold|braslovče|vojnik|štore|zreče|mozirje|nazarje|šaleška dolina", "forest fields"],
  ["logarska dolina|logar valley|solčava|luče|gornji grad|golte|rogla|zgornja savinjska dolina|upper savinja valley|raduha|okrešelj", "snow forest"],
  ["koroška|koroška regija|koroško|slovenian carinthia|slovene carinthia|carinthia|carinthian region|slovenj gradec|ravne na koroškem|dravograd|radlje ob dravi|mežica|prevalje|črna na koroškem|vuzenica|mislinja|uršlja gora", "snow forest"],
  ["podravska|podravska regija|podravje|drava region|drava statistical region|ptuj|pettau|slovenska bistrica|ormož|lenart|lenart v slovenskih goricah|kidričevo|hoče|duplek|haloze|slovenske gorice|dravsko polje|ptujsko polje|ptujska gora", "forest fields"],
  ["maribor|marburg an der drau|marburg|mariborsko pohorje|pohorje|lovrenc na pohorju|areh|tezno|tabor maribor", "snow forest fields"],
  ["pomurska|pomurska regija|pomurje|prekmurje|mura region|mura statistical region|murska sobota|lendava|ljutomer|gornja radgona|moravske toplice|radenci|prlekija|beltinci|turnišče|črenšovci|puconci|goričko|banovci|veržej|križevci pri ljutomeru", "fields"],
  ["štajerska|štajersko|slovenian styria|slovene styria|lower styria|spodnja štajerska|styria", "forest fields"],
  ["kranjska|carniola|krain|kranjsko", "snow forest fields"],
  ["slovenske alpe|slovenian alps|slovene alps|kamniško-savinjske alpe|karavanke|karawanks|karavanks", "snow forest"],
] };
