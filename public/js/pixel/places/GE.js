// What is really around each city or region of GE, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "forest fields snow", places: [
  ["tbilisi|tiflis|თბილისი|тбилиси|vake|saburtalo|didube|gldani|isani|samgori|nadzaladevi|chughureti|mtatsminda|krtsanisi|didi dighomi|dighomi|varketili|vazisubani", "forest fields snow"],
  ["adjara|ajara|achara|adjaria|აჭარა|аджария|batumi|batum|ბათუმი|батуми|kobuleti|ქობულეთი|кобулети|gonio|sarpi|kvariati|chakvi|makhinjauri|green cape", "coast beach forest"],
  ["khulo|ხულო|shuakhevi|keda|goderdzi|upper adjara", "forest snow"],
  ["abkhazia|abkhazeti|აფხაზეთი|абхазия|sukhumi|sokhumi|sukhum|სოხუმი|сухум|сухуми|gagra|გაგრა|гагра|pitsunda|bichvinta|пицунда|gudauta|гудаута|novy afon|new athos|новый афон|ochamchire|очамчира|gali|tkvarcheli|tkuarchal", "coast beach forest"],
  ["guria|გურია|ozurgeti|ოზურგეთი|lanchkhuti|chokhatauri", "forest fields"],
  ["ureki|ურეკი|shekvetili|grigoleti", "coast beach forest"],
  ["bakhmaro|ბახმარო", "snow forest"],
  ["samegrelo-zemo svaneti|samegrelo|mingrelia|სამეგრელო|zugdidi|ზუგდიდი|зугдиди|senaki|სენაკი|martvili|khobi|tsalenjikha|chkhorotsku|abasha", "forest fields"],
  ["poti|ფოთი|поти", "coast"],
  ["anaklia|ანაკლია", "coast beach"],
  ["svaneti|svanetia|სვანეთი|сванетия|zemo svaneti|upper svaneti|mestia|მესტია|местиа|ushguli|hatsvali|tetnuldi", "snow forest"],
  ["racha-lechkhumi and kvemo svaneti|racha-lechkhumi|racha|რაჭა|რაჭა-ლეჩხუმი|lechkhumi|kvemo svaneti|lower svaneti|ambrolauri|ამბროლაური|oni|tsageri|lentekhi|shovi", "snow forest"],
  ["imereti|imeretia|იმერეთი|имеретия|kutaisi|ქუთაისი|кутаиси|zestaponi|zestafoni|samtredia|სამტრედია|chiatura|ჭიათურა|tkibuli|tskaltubo|tsqaltubo|წყალტუბო|sachkhere|terjola|khoni|vani|baghdati|kharagauli", "forest fields"],
  ["kakheti|kakhetia|კახეთი|кахетия|telavi|თელავი|телави|sighnaghi|signagi|სიღნაღი|gurjaani|გურჯაანი|kvareli|ყვარელი|lagodekhi|ლაგოდეხი|sagarejo|akhmeta|ახმეტა|tsinandali|napareuli", "fields forest snow"],
  ["dedoplistskaro|dedoplis tskaro|vashlovani|david gareja|davit gareja|udabno|shiraki", "steppe fields"],
  ["kvemo kartli|ქვემო ქართლი|rustavi|რუსთავი|рустави|marneuli|მარნეული|bolnisi|gardabani|dmanisi", "fields steppe"],
  ["tsalka|წალკა|tetritskaro", "steppe snow"],
  ["shida kartli|შიდა ქართლი|gori|გორი|гори|khashuri|ხაშური|kaspi|kareli|uplistsikhe", "fields forest snow"],
  ["south ossetia|tskhinvali|tskhinvali region|ცხინვალი|южная осетия|цхинвал|цхинвали|samachablo", "forest fields snow"],
  ["mtskheta-mtianeti|mtskheta|მცხეთა|მცხეთა-მთიანეთი|мцхета|dusheti|tianeti|zhinvali|ananuri", "forest fields snow"],
  ["kazbegi|stepantsminda|ყაზბეგი|სტეფანწმინდა|казбеги|gudauri|გუდაური|гудаури|pasanauri|khevi|khevsureti|tusheti|omalo|juta", "snow forest"],
  ["samtskhe-javakheti|samtskhe|სამცხე-ჯავახეთი|akhaltsikhe|ახალციხე|ахалцихе|borjomi|ბორჯომი|боржоми|bakuriani|ბაკურიანი|бакуриани|aspindza|adigeni|abastumani|vardzia", "forest snow"],
  ["javakheti|akhalkalaki|ახალქალაქი|ninotsminda|ნინოწმინდა|paravani", "steppe snow"],
] };
