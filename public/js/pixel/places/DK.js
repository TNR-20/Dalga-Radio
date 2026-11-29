// What is really around each city or region of DK, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields forest", places: [
  ["københavn|kobenhavn|koebenhavn|copenhagen|kopenhagen|copenhague|kbh|KBH|frederiksberg|amager|amagerbro|nørrebro|norrebro|vesterbro|østerbro|osterbro|christianshavn|nyhavn|valby|vanløse|brønshøj|bispebjerg|sydhavnen|ørestad|islands brygge", "coast canal"],
  ["hovedstaden|region hovedstaden|capital region of denmark|storkøbenhavn|greater copenhagen|hovedstadsområdet", "coast fields forest"],
  ["gentofte|hellerup|charlottenlund|lyngby|kongens lyngby|lyngby-taarbæk|lyngby taarbæk|gladsaxe|søborg|herlev|ballerup|skovlunde|rødovre|hvidovre|tårnby|kastrup|dragør|brøndby|glostrup|albertslund|ishøj|vallensbæk|høje-taastrup|høje taastrup|taastrup|rudersdal|holte|birkerød|hørsholm|furesø|farum|værløse|egedal|allerød|lillerød|klampenborg|vedbæk|nærum|virum", "coast fields forest"],
  ["nordsjælland|nordsjaelland|north zealand|north sealand|helsingør|helsingor|elsinore|hillerød|hillerod|fredensborg|nivå|niva|humlebæk|espergærde|helsinge|gribskov|gilleleje|hornbæk|tisvilde|frederiksværk|frederiksvaerk|halsnæs|hundested|græsted|kokkedal|fredensborg-humlebæk|fredensborg humlebæk", "coast fields forest"],
  ["bornholm|rønne|ronne|nexø|nexo|svaneke|gudhjem|allinge|aakirkeby|hasle bornholm|christiansø", "coast fields forest"],
  ["sjælland|sjaelland|zealand|zeeland|sealand|region sjælland|region sjaelland|region zealand|roskilde|køge|koge|koege|næstved|naestved|slagelse|holbæk|holbaek|ringsted|kalundborg|vordingborg|faxe|bjæverskov|bjaeverskov|rørvig|rorvig|nykøbing sjælland|odsherred|sorø|soro|haslev|solrød|stevns|korsør|skælskør|lejre|tølløse|jyderup|møn|mon island|præstø|lolland|falster|nykøbing falster|nykobing falster|guldborgsund|maribo|nakskov|rødby|gedser|sakskøbing|lolland-falster|lolland falster", "coast fields forest"],
  ["syddanmark|region syddanmark|southern denmark|south denmark|region of southern denmark", "coast fields forest"],
  ["fyn|funen|fünen|odense|svendborg|nyborg|middelfart|faaborg|fåborg|assens|kerteminde|bogense|langeland|rudkøbing|ærø|aero|ærøskøbing|marstal|tåsinge|sydfyn|nordfyn|østfyn|vestfyn|otterup|munkebo|søndersø|fynske alper", "coast fields"],
  ["esbjerg|fanø|fano|ribe|varde|blåvand|blavand|henne strand|vejers|oksbøl|bramming|tønder|tonder|rømø|romo|vadehavet|wadden sea denmark", "coast fields"],
  ["kolding|vejle|fredericia|sønderborg|sonderborg|haderslev|aabenraa|åbenrå|abenra|gråsten|nordborg|augustenborg|christiansfeld|sønderjylland|sonderjylland|south jutland|southern jutland|trekantområdet|middelfart-fredericia|middelfart fredericia|børkop|jelling|egtved", "coast fields forest"],
  ["billund|grindsted|rødding|brørup|legoland", "fields forest"],
  ["midtjylland|region midtjylland|central jutland|central denmark|central denmark region|region midt", "coast fields forest"],
  ["aarhus|århus|arhus|aarhus jutland|østjylland|ostjylland|east jutland|eastern jutland|hinnerup|favrskov|skanderborg|hørning|lystrup|tilst|risskov|egå|viby|højbjerg|malling|hadsten|grenaa|grenå|ebeltoft|djursland|samsø|samso|horsens|juelsminde|hedensted|randers|hobro|mariager", "coast fields forest"],
  ["herning|silkeborg|viborg|ikast|bjerringbro|kjellerup|karup|gjern|søhøjlandet|hammel|vestjylland|west jutland", "fields forest"],
  ["holstebro|struer|lemvig|skive|ringkøbing|ringkobing|ringkøbing-skjern|ringkøbing skjern|skjern|hvide sande|harboøre|thyborøn|søndervig|videbæk|limfjorden|limfjord", "coast fields"],
  ["nordjylland|north jutland|northern jutland|north denmark|region nordjylland|nordjyllands|aalborg|ålborg|alborg|nørresundby|hjørring|hjorring|frederikshavn|skagen|hirtshals|thisted|brønderslev|bronderslev|nibe|løkken|lokken|blokhus|vendsyssel|nykøbing mors|læsø|laeso|sæby|saeby|hadsund|støvring|hanstholm|klitmøller|fjerritslev|pandrup|jammerbugt|rebild|rold skov|himmerland|vesthimmerland|dronninglund|sindal", "coast fields forest"],
  ["jylland|jutland|jyllands", "coast fields forest"],
  ["færøerne|faeroerne|færøer|faroe islands|faroes|faroe|føroyar|foroyar|tórshavn|torshavn|thorshavn|klaksvík|klaksvik|runavík|tvøroyri|vágar|suðuroy|eysturoy|streymoy", "coast fjord"],
  ["grønland|gronland|greenland|kalaallit nunaat|nuuk|godthåb|sisimiut|ilulissat|qaqortoq|aasiaat|maniitsoq|tasiilaq|kangerlussuaq|upernavik|uummannaq|qaanaaq|narsaq|paamiut", "coast fjord arctic snow"],
  ["baden-wuerttemberg|baden wuerttemberg|baden-württemberg|baden württemberg", "forest fields snow"],
  ["NRW|nordrhein-westfalen|nordrhein westfalen|north rhine-westphalia|north rhine westphalia|deutschland und nrw", "fields forest"],
] };
