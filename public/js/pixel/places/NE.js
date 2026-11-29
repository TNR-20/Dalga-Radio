// What is really around each city or region of NE, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "desert savanna", places: [
  ["niamey|niamey capital district|communauté urbaine de niamey|ville de niamey|yantala|plateau niamey|lazaret|koira kano|koïra kano|talladjé|talladje|gamkallé|gamkalle|harobanda|boukoki|bobiel|dar es salam niamey|kalley|gounti yena|banifandou|wadata|lacouroussou|kouara kano|tondibiah|saga niamey|goudel|francophonie niamey|aéroport niamey|liberté niamey|cité fayçal|bandabari|niamey 2000", "savanna desert"],
  ["tillabéri|tillaberi|tillabéry|tillabery|téra|tera|kollo|filingué|filingue|ouallam|ayorou|torodi|abala niger|banibangou|gothèye|gotheye|bankilaré|bankilare|fandou|say niger|tamou|makalondi|tagazar|balleyara|baleyara|hamdallaye niger|kokorou|dargol|méhana|sinder|kirtachi|karma niger|liboré|namaro|simiri", "savanna"],
  ["w national park|parc w|park w|parc national du w|w du niger|tapoa niger|la tapoa", "savanna"],
  ["dosso|gaya|gaya niger|doutchi|dogondoutchi|dogon doutchi|birni n'gaouré|birni ngaoure|boboye|loga|falmey|falmeye|tibiri doutchi|matankari|dioundiou|kiota|harikanassou|guéchémé|tombokoireye|koygolo|karakara|sambera|yélou|bengou|tanda niger|mokko|kargui bangou|farey|soukoukoutane", "savanna fields"],
  ["tahoua|birni n'konni|birni nkonni|konni|madaoua|illéla|illela|bouza|malbaza|tamaske|tamaské|badaguichiri|galmi|bagaroua|takanamat|kalfou|tébaram|tebaram|bambeye|tsernaoua|allela|dogueraoua|guidan ider|sabon guida|ibohamane|affala", "savanna desert"],
  ["abalak|tchintabaraden|tchin-tabaraden|tillia|tassara|azawagh|azawak|kao tahoua|akoubounou|takanamatt|tabalak", "desert savanna"],
  ["maradi|tessaoua|dakoro|madarounfa|guidan roumdji|guidan-roumdji|mayahi|aguié|aguie|gazaoua|bermo|tibiri maradi|sae saboua|chadakori|safo|djirataoua|dan issa|ourafane|kornaka|gangara|tchadoua|maiki|dan goulbi|serkin haoussa|attantané|maradi ville", "savanna fields"],
  ["zinder|damagaram|mirriah|magaria|matamèye|matameye|kantché|kantche|takeita|takiéta|dungass|tanout|gouré|goure|belbedji|damagaram takaya|droum|dogo dogo|bandé|wacha|tirmini|gouchi|olléléwa|tesker|alberkaram|sassoumbroum|kellé|kissambana|mallaoua|garagoumsa", "savanna desert"],
  ["diffa|n'guigmi|nguigmi|maïné-soroa|maine soroa|maine-soroa|mainé soroa|bosso|lake chad niger|lac tchad niger|n'gourti|ngourti|goudoumaria|chétimari|chetimari|kablewa|toumour|gueskérou|foulatari|n'guelbély|kindjandi|yébi", "desert savanna"],
  ["agadez|agadès|arlit|aïr mountains|air mountains|massif de l'aïr|massif de l'air|ténéré|tenere|désert du ténéré|iférouane|iferouane|bilma|dirkou|in-gall|ingall|in gall|tchirozérine|tchirozerine|djado|plateau du djado|kawar|assamaka|aderbissinat|dabaga|timia|séguédine|seguedine|fachi|akokan|tabelot|elmeki|gougaram|dannet|emi lulu|agadem|termit|tiguidit", "desert"],
] };
