// What is really around each city or region of SK, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest fields", places: [
  ["bratislavský kraj|bratislavský|bratislava region|bratislava|pressburg|pozsony|prešporok|petržalka|ružinov|karlova ves|dúbravka|rača|vajnory|devín|devinska nova ves|lamač|jarovce|rusovce|čunovo|podunajské biskupice|vrakuňa|staré mesto bratislava|pezinok|senec|svätý jur|ivanka pri dunaji|bernolákovo|chorvátsky grob|male karpaty|little carpathians", "forest fields"],
  ["záhorie|malacky|stupava|senica|skalica|holíč|gbely|kúty|šaštín|šaštín-stráže|veľké leváre|lozorno|borský mikuláš", "forest fields"],
  ["trnavský kraj|trnavský|trnava region|trnava|tyrnau|nagyszombat|piešťany|galanta|dunajská streda|dunaszerdahely|hlohovec|sereď|šamorín|veľký meder|sládkovičovo|leopoldov|vrbové|žitný ostrov|rye island|csallóköz", "fields"],
  ["trenčiansky kraj|trenčiansky|trenčín region|trenčín|považská bystrica|prievidza|bánovce nad bebravou|nové mesto nad váhom|púchov|partizánske|myjava|ilava|bojnice|handlová|dubnica nad váhom|dubnica|nováky|stará turá|trenčianske teplice", "forest fields"],
  ["nitriansky kraj|nitriansky|nitra region|nitra|neutra|nyitra|nové zámky|érsekújvár|komárno|komárom sk|levice|léva|topoľčany|zlaté moravce|štúrovo|párkány|šurany|hurbanovo|kolárovo|želiezovce|vráble", "fields"],
  ["žilinský kraj|žilinský|žilina region|žilina|sillein|zsolna|uniza|martin|turčianske teplice|ružomberok|liptovský mikuláš|dolný kubín|čadca|kysucké nové mesto|kysuce|orava|liptov|turiec|námestovo|tvrdošín|trstená|bytča|rajec|jasná|chopok|demänovská dolina|malá fatra|veľká fatra|vrátna|terchová|oravská priehrada|zuberec|roháče|liptovská mara", "snow forest"],
  ["banskobystrický kraj|banskobystrický|banská bystrica region|banská bystrica|neusohl|besztercebánya|zvolen|lučenec|rimavská sobota|brezno|žiar nad hronom|banská štiavnica|detva|revúca|veľký krtíš|poltár|krupina|kremnica|hriňová|tisovec|novohrad|gemer|hont|podpoľanie|horehronie|pohronie|polana|štiavnické vrchy", "snow forest fields"],
  ["nízke tatry|low tatras|donovaly|tale nizke tatry|mýto pod ďumbierom|ďumbier|čertovica|telgárt|kráľova hoľa|šachtičky|krížna|kremnické vrchy", "snow forest"],
  ["prešovský kraj|prešovský|prešov region|prešov|eperjes|bardejov|bártfa|humenné|vranov nad topľou|stará ľubovňa|svidník|snina|sabinov|lipany|medzilaborce|stropkov|giraltovce|šariš|horný zemplín|pieniny|červený kláštor|vihorlat|poloniny|levoča|spišská stará ves|kežmarok", "snow forest fields"],
  ["vysoké tatry|high tatras|tatry|tatras|tatra mountains|poprad|deutschendorf|štrbské pleso|štrba|starý smokovec|smokovec|tatranská lomnica|lomnický štít|ždiar|belianske tatry|podtatranská|podtatransky|spišská belá", "snow forest"],
  ["košický kraj|košický|košice region|košice|kassa|kaschau|michalovce|rožňava|rozsnyó|trebišov|moldava nad bodvou|gelnica|sobrance|kráľovský chlmec|veľké kapušany|sečovce|čierna nad tisou|zemplín|abov|tokaj sk|slovenský tokaj|zemplínska šírava|východoslovenská nížina|east slovak lowland|krompachy|medzev", "forest fields"],
  ["spiš|spišská nová ves|slovenský raj|slovak paradise|hrabušice|čingov|dedinky|spišský hrad|spišské podhradie|smižany|krompachy spiš", "snow forest fields"],
  ["západné slovensko|western slovakia|west slovakia|považie|podunajsko|danubian lowland|podunajská nížina|pohronie dolné", "forest fields"],
  ["stredné slovensko|central slovakia|middle slovakia", "snow forest fields"],
  ["východné slovensko|eastern slovakia|east slovakia", "snow forest fields"],
] };
