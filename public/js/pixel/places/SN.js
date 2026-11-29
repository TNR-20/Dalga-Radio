// What is really around each city or region of SN, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach savanna", places: [
  ["dakar|ndakaru|dakar plateau|plateau dakar|médina dakar|medina dakar|grand dakar|pikine|guédiawaye|guediawaye|rufisque|keur massar|parcelles assainies|ouakam|ngor|yoff|almadies|les almadies|gorée|goree|île de gorée|ile de goree|mermoz|fann|sicap|sicap liberté|grand yoff|diamniadio|bargny|sébikotane|sebikotane|sangalkam|lac rose|lac retba|cambérène|camberene|thiaroye|yeumbeul|mbao|bel-air dakar|point e dakar|sacré-coeur dakar|liberté 6|hann bel-air|ngor virage|cap manuel|corniche dakar|ouest foire|patte d'oie|dalifort|colobane|hlm dakar|guédiawaye plage|tivaouane peulh|niague|bambilor|yenne", "coast beach"],
  ["thiès|thies|thiès ville|thies city|tivaouane|khombole|mékhé|mekhe|nguékhokh|nguekhokh|notto|pambal|meouane|thiénaba|fandène|keur moussa|diender|ndande|mboro|darou khoudoss|taïba ndiaye|thilmakha|tassette|cherif lo", "savanna fields"],
  ["mbour|m'bour|saly|saly portudal|somone|la somone|ngaparou|popenguine|joal|joal-fadiouth|joal fadiouth|fadiouth|kayar|cayar|petite côte|petite cote|toubab dialaw|ndayane|nianing|warang|mbodiène|mbodiene|pointe sarène|guéréo|gueréo|sindia|malicounda|ndangane sambou", "coast beach"],
  ["diourbel|touba|tuubaa|touba mosquée|mbacké|mbacke|bambey|ndame|ndindy|darou mousty|ndoulo|baba garage|lambaye|ngoye|dendeye|touba belel", "savanna fields"],
  ["fatick|foundiougne|sokone|gossas|sine saloum|siné-saloum|sine-saloum|niakhar|diakhao|diofior|karang|colobane fatick|mbellacadiao|tattaguine|dioffior", "savanna fields"],
  ["saloum delta|delta du saloum|toubacouta|palmarin|djiffer|ndangane|mar lodj|fimela|dionewar|niodior|missirah|sangomar|îles du saloum|iles du saloum|bassoul", "coast beach"],
  ["kaolack|nioro du rip|nioro|guinguinéo|guinguineo|ndoffane|kahone|gandiaye|médina baye|medina baye|keur madiabel|paoskoto|porokhane|sibassor|latmingué|ndiédieng", "savanna fields"],
  ["kaffrine|koungheul|birkelane|malem hodar|malème hodar|nganda|maka yop|kahi|mabo|boulel|ida mouride", "savanna fields"],
  ["louga|kébémer|kebemer|potou|keur momar sarr|sakal|ndiagne|guéoul|niomré|mbediène|coki|mpal louga|nguer malal", "savanna fields"],
  ["lompoul|lompoul desert|désert de lompoul|desert de lompoul|lompoul sur mer", "desert coast"],
  ["linguère|linguere|dahra|dahra djoloff|djoloff|jolof|ferlo|barkédji|barkedji|ouarkhokh|mbeuleukhé|téssékéré", "savanna desert"],
  ["saint-louis|saint louis|st louis|st-louis|ndar|saint-louis du sénégal|langue de barbarie|guet ndar|sor saint-louis|gandiol|mpal|bango|hydrobase|ile de saint-louis|parc national de la langue de barbarie|djoudj|parc du djoudj|ross béthio|ross bethio", "coast beach"],
  ["richard-toll|richard toll|dagana|podor|rosso sénégal|rosso senegal|ndioum|gaé|ronkh|mbane|thillé boubacar|guédé|fanaye|walo|fouta|fouta toro|île à morphil|ile a morphil|aéré lao|galoya|cas-cas|demette|golléré|pété", "savanna desert"],
  ["matam|kanel|ranérou|ranerou|ourossogui|ourossoghi|thilogne|semmé|waoundé|agnam|nabadji|bokidiawé|orkadiéré|hamady ounaré|sinthiou bamambé|dembancané", "savanna desert"],
  ["tambacounda|tamba|bakel|goudiry|koumpentoum|kidira|niokolo-koba|niokolo koba|parc national du niokolo-koba|parc du niokolo koba|wassadou|dialacoto|missirah tamba|maka coulibantang|kothiary|koussanar|sinthiou malème|gouriki|bala tamba", "savanna"],
  ["kédougou|kedougou|saraya|salémata|salemata|bandafassi|dindéfélo|dindefelo|ibel|ndébou|fongolimbi|tomboronkoto|sabodala|bassari|pays bassari|dimboli|ségou kédougou|thiabedji", "savanna"],
  ["kolda|vélingara|velingara|médina yoro foulah|medina yoro foulah|haute casamance|haute-casamance|dabo kolda|salikégné|dioulacolon|mampatim|bonconto|kounkané kolda|diaobé|diaobe|saré coly sallé|médina gounass", "savanna fields"],
  ["sédhiou|sedhiou|goudomp|bounkiling|moyenne casamance|moyenne-casamance|marsassoum|tanaff|samine|diattacounda|bona sédhiou|djibabouya|diendé|bambali|karantaba", "fields jungle"],
  ["ziguinchor|ziguinchor ville|basse casamance|basse-casamance|casamance|bignona|thionck essyl|tendouck|niaguis|nyassia|adéane|boutoupa|mpack|essyl|diouloulou|baïla|sindian|tobor|djibonker|enampor", "fields jungle"],
  ["cap skirring|cap-skirring|kafountine|abéné|abene|oussouye|elinkine|carabane|karabane|diembéring|diembering|boucotte|kabrousse|cabrousse|pointe saint-georges|mlomp|niomoune|hitou|kachiouane", "coast beach jungle"],
] };
