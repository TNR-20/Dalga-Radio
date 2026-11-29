// What is really around each city or region of KG, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow steppe", places: [
  ["bishkek|бишкек|frunze|фрунзе|chuy|chui|chüy|чүй|чуй|chuy region|chui valley|chuy valley|tokmok|tokmak|токмок|kara-balta|kara balta|кара-балта|sokuluk|сокулук|kemin|кемин|ala-archa|ala archa|kant kyrgyzstan", "snow steppe fields"],
  ["issyk-kul|issyk kul|issyk-köl|ysyk-kol|ysyk-köl|ysyk kol|ыссык-көл|ысык-көл|иссык-куль|cholpon-ata|cholpon ata|чолпон-ата|balykchy|balykchi|балыкчы|bosteri|tamchy|bokonbaevo|kyzyl-suu", "snow steppe"],
  ["karakol|каракол|przhevalsk|пржевальск|jeti-oguz|jety-oguz|джеты-огуз|altyn-arashan", "snow forest steppe"],
  ["naryn|нарын|naryn region|kochkor|кочкор|kochkorka|at-bashy|ат-башы|song-kol|song kul|son-kul|tash rabat|jumgal|chaek", "snow steppe"],
  ["talas|талас|talas region|kara-buura|bakai-ata|manas ordo", "snow steppe fields"],
  ["osh|ОШ|ош шаары|ош облусу|ошская область|город ош|osh city|osh region|osh oblast|uzgen|özgön|өзгөн|узген|kara-suu|kara suu|кара-суу|nookat|ноокат|alay|alai|sary-tash|gulcha|daroot-korgon", "snow steppe"],
  ["jalal-abad|jalalabad kyrgyzstan|jalal abad|djalal-abad|жалал-абад|джалал-абад|arslanbob|арсланбоб|kara-kul|kara-kol jalal-abad|tash-kumyr|tash-kömür|таш-көмүр|mailuu-suu|kerben|bazar-korgon|toktogul|токтогул|suzak|sary-chelek", "snow forest steppe"],
  ["batken|баткен|batken region|kyzyl-kiya|kyzyl-kyya|кызыл-кыя|sulukta|sülüktü|сүлүктү|isfana|исфана|kadamjay|кадамжай|aidarken|leilek", "snow steppe"],
] };
