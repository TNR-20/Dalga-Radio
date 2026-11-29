// What is really around each city or region of PK, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields", places: [
  ["punjab|پنجاب|lahore|لاہور|faisalabad|lyallpur|rawalpindi|pindi|راولپنڈی|multan|ملتان|gujranwala|sialkot|sargodha|sheikhupura|jhang|gujrat|kasur|sahiwal|okara|chiniot|sadiqabad|rahim yar khan|jhelum|attock|chakwal|khanewal|vehari|mianwali|dera ghazi khan|muzaffargarh|layyah|bhakkar|hafizabad|mandi bahauddin|narowal|toba tek singh|pakpattan|kamoke|wazirabad|taxila", "fields"],
  ["bahawalpur|bahawalnagar|cholistan|derawar|fort abbas", "desert fields"],
  ["murree|مری|bhurban|patriata|nathia gali|nathiagali|galiyat|ayubia", "snow forest"],
  ["sindh|sind|سندھ", "coast desert fields"],
  ["karachi|کراچی|clifton|keamari|korangi|malir|gulshan-e-iqbal|defence karachi|manora|thatta|keti bandar|gharo", "coast desert"],
  ["hyderabad|حیدرآباد|sukkur|سکھر|larkana|لاڑکانہ|nawabshah|shaheed benazirabad|mirpur khas|jacobabad|shikarpur|khairpur|dadu|sanghar|badin|jamshoro|ghotki|kashmore|tando adam|tando allahyar|naushahro feroze|kandhkot|sehwan", "desert fields"],
  ["thar|tharparkar|mithi|umerkot|islamkot|nagarparkar", "desert"],
  ["khyber pakhtunkhwa|khyber-pakhtunkhwa|pakhtunkhwa|KPK|KP|NWFP|north-west frontier|north west frontier|frontier province|خیبر پختونخوا", "fields snow forest"],
  ["peshawar|پشاور|mardan|kohat|bannu|dera ismail khan|nowshera|charsadda|swabi|karak|lakki marwat|khyber|landi kotal|bajaur|waziristan|parachinar|kurram|tirah|darra adam khel|hangu", "fields steppe"],
  ["swat|سوات|mingora|kalam|malam jabba|chitral|چترال|abbottabad|ایبٹ آباد|mansehra|naran|kaghan|shogran|upper dir|lower dir|batagram|haripur|buner|shangla|kohistan|kalash|bumburet|garam chashma", "snow forest"],
  ["balochistan|baluchistan|بلوچستان|khuzdar|sibi|turbat|kech|panjgur|kharan|chagai|dalbandin|nushki|dera bugti|dera murad jamali|naseerabad|jaffarabad|kalat|mastung|loralai|zhob|kohlu|washuk|awaran", "desert steppe"],
  ["quetta|کوئٹہ|ziarat|زیارت|pishin|chaman|killa abdullah|killa saifullah|muslim bagh", "steppe snow"],
  ["gwadar|گوادر|pasni|ormara|jiwani|makran|lasbela|sonmiani|kund malir|hingol", "coast desert"],
  ["islamabad|اسلام آباد|ICT|margalla|margalla hills|bani gala", "forest fields"],
  ["gilgit-baltistan|gilgit baltistan|gilgit|گلگت|baltistan|skardu|سکردو|hunza|ہنزہ|karimabad|karakoram|K2|deosai|astore|ghizer|khaplu|shigar|passu|sost|fairy meadows|nanga parbat", "snow steppe"],
  ["azad kashmir|azad jammu and kashmir|AJK|آزاد کشمیر|muzaffarabad|مظفرآباد|mirpur|میرپور|kotli|bagh|rawalakot|neelum|neelum valley|bhimber|sudhnoti|hattian|arang kel", "snow forest fields"],
] };
