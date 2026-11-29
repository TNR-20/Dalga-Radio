// What is really around each city or region of HR, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast forest fields", places: [
  ["grad zagreb|city of zagreb|zagreb|загреб|sesvete|dubrava|novi zagreb|sljeme|medvednica", "snow forest fields"],
  ["zagrebačka županija|zagrebacka zupanija|zagrebačka|zagreb county|velika gorica|velika mlaka|samobor|zaprešić|zapresic|dugo selo|vrbovec|jastrebarsko|sveta nedelja|ivanić-grad|ivanic grad|sveti ivan zelina", "snow forest fields"],
  ["krapinsko-zagorska|krapinsko zagorska|krapina-zagorje|zagorje|hrvatsko zagorje|krapina|zabok|oroslavje|zlatar|pregrada|donja stubica|marija bistrica", "snow forest fields"],
  ["sisačko-moslavačka|sisacko-moslavacka|sisačko moslavačka|sisak-moslavina|sisak|petrinja|kutina|novska|hrvatska kostajnica|popovača", "forest fields"],
  ["karlovačka|karlovacka|karlovac county|karlovac|slunj|ogulin|duga resa|ozalj|rakovica", "snow forest fields"],
  ["varaždinska|varazdinska|varaždin|varazdin|ivanec|ludbreg|novi marof|lepoglava", "forest fields"],
  ["koprivničko-križevačka|koprivnicko-krizevacka|koprivnica|križevci|krizevci|đurđevac|djurdjevac|durdevac|podravina", "forest fields"],
  ["bjelovarsko-bilogorska|bjelovarsko bilogorska|bjelovar-bilogora|bjelovar|daruvar|garešnica|garesnica|čazma|cazma|grubišno polje", "forest fields"],
  ["primorsko-goranska|primorsko goranska|primorje-gorski kotar|kvarner|rijeka|opatija|crikvenica|bakar|kastav|kraljevica|novi vinodolski|krk|rab|cres|lošinj|losinj|mali lošinj|mali losinj|baška|omišalj|lovran|matulji|viškovo", "coast beach island"],
  ["gorski kotar|delnice|čabar|cabar|vrbovsko|fužine|fuzine|ravna gora", "snow forest"],
  ["ličko-senjska|licko-senjska|lika-senj|lika|gospić|gospic|otočac|otocac|plitvice|plitvička jezera|korenica|udbina", "snow forest fields"],
  ["senj|novalja|karlobag|pag", "coast beach island"],
  ["virovitičko-podravska|viroviticko-podravska|virovitica|orahovica|pitomača", "forest fields"],
  ["požeško-slavonska|pozesko-slavonska|požega|pozega|pakrac|pleternica|lipik|kutjevo", "forest fields"],
  ["brodsko-posavska|brodsko posavska|brod-posavina|slavonski brod|nova gradiška|nova gradiska", "fields"],
  ["osječko-baranjska|osjecko-baranjska|osijek-baranja|osijek|осијек|đakovo|djakovo|dakovo|valpovo|našice|nasice|beli manastir|baranja|belišće|belisce|slavonija|slavonia", "fields"],
  ["vukovarsko-srijemska|vukovarsko srijemska|vukovar-srijem|vukovar|vinkovci|županja|zupanja|ilok", "fields"],
  ["zadarska|zadar county|zadar|biograd|biograd na moru|benkovac|nin|ugljan|pašman|dugi otok|obrovac|starigrad|sukošan", "coast beach island"],
  ["šibensko-kninska|sibensko-kninska|šibenik-knin|sibenik-knin|šibenik|sibenik|vodice|skradin|primošten|primosten|tisno|murter|krka|krke|rogoznica", "coast beach island"],
  ["knin|drniš|drnis", "fields"],
  ["splitsko-dalmatinska|splitsko dalmatinska|split-dalmatia|dalmacija|dalmatia|dalmatian|split|сплит|trogir|kaštela|kastela|solin|omiš|omis|makarska|brač|brac|supetar|hvar|jelsa|vis|komiža|podstrana|baška voda|tučepi", "coast beach island"],
  ["sinj|imotski|vrgorac|trilj|dalmatinska zagora", "fields"],
  ["istarska županija|istarska zupanija|istria|istra|pula|rovinj|rovigno|poreč|porec|umag|novigrad|pazin|labin|buzet|motovun|medulin|fažana|vrsar|rabac", "coast beach island"],
  ["dubrovačko-neretvanska|dubrovacko-neretvanska|dubrovnik-neretva|dubrovnik|дубровник|korčula|korcula|pelješac|peljesac|ston|cavtat|mljet|lastovo|orebić|orebic|ploče|ploce|konavle|lopud|šipan|vela luka", "coast beach island"],
  ["metković|metkovic|opuzen|neretva", "fields"],
  ["međimurska|medjimurska|medimurska|međimurje|medjimurje|medimurje|čakovec|cakovec|prelog|mursko središće", "fields"],
] };
