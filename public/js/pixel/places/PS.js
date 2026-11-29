// What is really around each city or region of PS, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields", places: [
  ["ramallah|رام الله|al-bireh|al bireh|البيرة|ramallah and al-bireh|birzeit|bir zeit|بيرزيت|beitunia|بيتونيا|surda|rawabi", "fields"],
  ["nablus|nablous|نابلس|balata|huwara|sebastia|سبسطية", "fields"],
  ["jenin|جنين|qabatiya|قباطية|ya'bad|arraba jenin", "fields"],
  ["tubas|طوباس|tammun|طمون|aqqaba", "fields"],
  ["tulkarm|tulkarem|طولكرم|anabta|عنبتا|bal'a", "fields"],
  ["qalqilya|qalqilia|قلقيلية|azzun|عزون", "fields"],
  ["salfit|سلفيت|bidya|kifl haris", "fields"],
  ["jericho|ariha|أريحا|اريحا|jordan valley|الأغوار|الاغوار|al aghwar|al-auja", "desert fields"],
  ["jerusalem|al quds|al-quds|القدس|east jerusalem|القدس الشرقية|abu dis|أبو ديس|al-eizariya|al eizariya|العيزرية|bethany|al-ram|qalandia|قلنديا|anata|عناتا", "fields desert"],
  ["bethlehem|bayt lahm|بيت لحم|beit jala|بيت جالا|beit sahour|بيت ساحور|al-khader|الخضر|dheisheh|al-ubeidiya|tuqu|تقوع", "fields"],
  ["hebron|al khalil|al-khalil|الخليل|halhul|حلحول|yatta|يطا|bani na'im|bani naim|beit ummar|sa'ir|adh-dhahiriya|الظاهرية", "fields"],
  ["west bank|الضفة الغربية|al-daffah al-gharbiyah|judea and samaria", "fields"],
  ["gaza|gaza city|ghazzah|غزة|gaza strip|قطاع غزة|north gaza|شمال غزة|jabalia|jabaliya|جباليا|beit lahia|بيت لاهيا|beit hanoun|beit hanun|بيت حانون|deir al-balah|deir el-balah|deir al balah|دير البلح|nuseirat|النصيرات|bureij|maghazi|khan yunis|khan younis|khanyounis|خان يونس|خانيونس|rafah|رفح|al-mawasi|المواصي", "coast beach"],
] };
