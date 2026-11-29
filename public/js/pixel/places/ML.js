// What is really around each city or region of ML, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "savanna fields", places: [
  ["bamako|district de bamako|bamako district|commune i bamako|commune ii bamako|commune iii bamako|commune iv bamako|commune v bamako|commune vi bamako|badalabougou|hamdallaye|lafiabougou|kalaban coura|kalaban-coura|sébénikoro|sebenikoro|niamakoro|magnambougou|missira bamako|bagadadji|niaréla|niarela|hippodrome bamako|faladié|faladie|sotuba|djélibougou|korofina|banconi|boulkassoumbougou|sikoroni|kalaban|baco djicoroni|djicoroni|senou|yirimadio|sabalibougou|daoudabougou|torokorobougou|quinzambougou|médina coura|dravéla|bolibana|ntomikorobougou|koulouba|kati koko|samanko|siby bamako|kalabancoro|kalabancoura|moribabougou", "savanna fields"],
  ["koulikoro|kati|kangaba|kolokani|banamba|fana|ouélessébougou|ouelessebougou|siby|baguinéda|baguineda|dioro|massigui|néguéla|negela|kassela|sanankoroba|sanankoro|tienfala|narena|kéniéroba|didiéni|nossombougou|tougouni", "savanna fields"],
  ["dioïla|dioila|région de dioïla|béléko|beleko|massigui dioila|kaladougou", "savanna fields"],
  ["nara|région de nara|cercle de nara|ballé|mourdiah|niamana nara|guiré|fallou", "savanna desert"],
  ["kayes|région de kayes|bafoulabé|bafoulabe|kéniéba|kenieba|diéma|diema|yélimané|yelimane|manantali|ambidédi|aourou|diboli|sadiola|sabouciré|sandaré|ségala kayes|marena|fégui|dialafara|sitakili|gouina|chutes de gouina|félou|felou|kayes ndi", "savanna"],
  ["kita|région de kita|cercle de kita|toukoto|sébékoro|sebekoro|kokofata|djidian|sagabari|boudofo|bendougouba|kassaro|kourounikoto", "savanna fields"],
  ["nioro du sahel|nioro sahel|région de nioro|diéma nioro|troungoumbé|simbi|kéméné tambo|gogui|youri", "savanna desert"],
  ["sikasso|région de sikasso|kadiolo|zégoua|zegoua|loulouni|niéna|niena|kignan|danderesso|missirikoro|farakala|lobougoula|kléla|klela|kafouziéla|misséni|fourou|natien", "fields savanna"],
  ["bougouni|région de bougouni|yanfolila|kolondiéba|kolondieba|kalana|garalo|manankoro|sélingué|selingue|lac de sélingué|ouroumpana|kadiana|tousséguéla|faragouaran|zantiébougou|koumantou", "fields savanna"],
  ["koutiala|région de koutiala|yorosso|m'pessoba|mpessoba|zangasso|koloningué|molobala|sincina|kouri|kifosso|zébala|n'gountjina", "fields savanna"],
  ["ségou|segou|région de ségou|markala|niono|macina|baroueli|barouéli|office du niger|tominian|siribala|dougabougou|pelengana|kalaké|souba ségou|bla mali|cinzana|sansanding|diabaly|dogofry|ké-macina|monimpébougou|sarro|sakoiba|katiéna|kolongo|sokolo", "fields savanna"],
  ["région de san|cercle de san|san mali|kassorola|kimparana|ténéni|siadougou|diéli|niasso", "savanna fields"],
  ["mopti|région de mopti|sévaré|sevare|djenné|djenne|tenenkou|ténenkou|youwarou|ténékou|inner niger delta|delta intérieur du niger|delta interieur|konna|sofara|fatoma|socoura|korientzé|kona mopti|mopti ville|toguéré koumbé|dialloubé|ouro modi|nantaka", "savanna"],
  ["bandiagara|région de bandiagara|pays dogon|dogon country|falaise de bandiagara|bandiagara escarpment|bankass|koro mali|sangha|sangha dogon|ségué|dourou|kani-bonzon|kani kombolé|tireli|banani|songo dogon|koro dogon|madougou|dinangourou|diallassagou|ogossagou|sobane", "savanna desert"],
  ["douentza|région de douentza|boni mali|hombori|gourma|gourma mali|mondoro|haïré|n'gouma|mount hombori|hombori tondo|main de fatma", "desert savanna"],
  ["tombouctou|timbuktu|tombouktou|tumbuktu|timbuctoo|région de tombouctou|goundam|dire mali|niafunké|niafunke|gourma-rharous|gourma rharous|rharous|léré|lere|tonka|bambara-maoundé|tin-aicha|tin aicha|tonka mali|essakane|soumpi|kabara|lac faguibine|faguibine|ras el ma mali|bourem inaly", "desert"],
  ["taoudénit|taoudeni|taoudenni|taoudénni|région de taoudénit|araouane|arawan|achouratt|foum elba|boujbeha|al-ourche|ouan madroin|salt mines taoudenni", "desert"],
  ["gao|région de gao|ansongo|bourem|tessit|bara gao|djebock|tilemsi|ouattagouna|labbezanga|tassiga|soni ali ber|gounzoureye|n'tillit|ntillit|haoussa foulane|téméra|bamba gao|ersane", "desert"],
  ["kidal|région de kidal|tessalit|aguelhok|aguelhoc|abeibara|abéïbara|anefis|anéfis|adrar des ifoghas|adrar des iforas|ifoghas|tin-zaouatène|tin zaouaten|takalote|essouk|in khalil|tinzaouatene|amachach", "desert"],
  ["ménaka|menaka|région de ménaka|anderamboukane|andéramboukane|tidermène|tidermene|inékar|inekar|alata|tinabaw|ikadewan", "desert"],
  ["azawad|azaouad|azawagh mali|nord du mali|northern mali", "desert"],
] };
