// What is really around each city or region of CF, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "savanna", places: [
  ["bangui|bangi|boy-rabe|boy rabe|miskine|pk5|pk 5|pk12|pk 12|lakouanga|gobongo|bégoua|begoua|fatima bangui|kassaï bangui|ouango bangui|galabadja|benz-vi|boeing bangui|lakouanga bangui|kpetene|gbaya-dombia|mamadou mbaiki|petevo|ngaragba|landja|yapele|sango bangui|ngoubagara|ouango sao|cattin|bangui m'poko|gbangouma|bimbo ville|bossongo|ngolo", "savanna jungle"],
  ["ombella-m'poko|ombella mpoko|ombella-mpoko|ombella m'poko|boali|bossembélé|bossembele|damara|yaloké|yaloke|boali falls|chutes de boali|bogangolo|bossele bali|gbabila|baïdou|bobangui|boda ombella|mbata|ngoumbele|bogoula", "savanna"],
  ["lobaye|mbaïki|mbaiki|boda|mongoumba|pissa|boganangone|bokanga|ngotto|forêt de ngotto|moboma|ndolobo|bossako|batalimo", "jungle"],
  ["sangha-mbaéré|sangha mbaere|sangha-mbaere|sangha mbaéré|bayanga|dzanga-sangha|dzanga sangha|dzanga-ndoki|dzanga ndoki|parc national de dzanga-ndoki|bamba sangha|lidjombo|bambio sangha|ndakan|bilolo|mossapoula|monasao", "jungle"],
  ["mambéré-kadéï|mambere-kadei|mambere kadei|mambéré kadéï|berbérati|berberati|carnot|gamboula|amada-gaza|sosso-nakombo|dédé-mokouba|nassole|nguia-bouar|bania|gadzi|yamando|sosso", "jungle savanna"],
  ["mambéré|mambere|mambéré préfecture|baoro|niem|yelewa|bohong|niem-yelewa", "savanna"],
  ["nana-mambéré|nana mambere|nana-mambere|nana mambéré|bouar|baboua|bawi|bossemptélé|bossemptele|yolé|zoukombo|bossentélé|koui|beloko|herman-brousse|doaka|bingué", "savanna"],
  ["ouham-pendé|ouham pende|ouham-pende|ouham pendé|bozoum|paoua|bocaranga|ngaoundaye|bodjomo|betoko|koui ouham|bémal|bemal|ndim|mia-pendé|nzakoundou|bégon|bekay", "savanna"],
  ["lim-pendé|lim pende|lim-pende|lim pendé|paoua lim|bodjo|taley|mia pende|bétoko|bemal lim|benguiro", "savanna"],
  ["ouham|bossangoa|bouca|batangafo|kabo|markounda|nana-bakassa|nana bakassa|bossangoa ville|ndoro|bowe|kouki|benzambe|zere|bogoro|ben zambe|ouham bac|soumbe|kambakota", "savanna"],
  ["ouham-fafa|ouham fafa|kabo ouham-fafa|batangafo ouham-fafa|bouca ouham-fafa|nana bakassa fafa|moyenne-sido|moyenne sido|ouandago", "savanna"],
  ["kémo|kemo|sibut|dekoa|ndjoukou|galafondo|kouango kemo|grevai|dissikou|bandoro kemo|kandjia", "savanna"],
  ["nana-grébizi|nana grebizi|nana-grebizi|nana grébizi|kaga-bandoro|kaga bandoro|mbrès|mbres|nana-outa|ouandago nana|botto|mbrès ville|dissikou nana|kaga bandoro ville|ndenga", "savanna"],
  ["ouaka|bambari|grimari|ippy|kouango|bakala|maloum|ndassima|kouango ouaka|seko|yetomane|wadja-wadja|lihoto|pende ouaka|ngoulinga|ndoko ouaka|bokolobo|bambari ville", "savanna"],
  ["basse-kotto|basse kotto|mobaye|alindao|kembé|kembe|zangba|mingala|satéma|satema|dimbi|pavica|bangui-ketté|ouango basse-kotto|kongbo|mbingou|lakandja|ouro-djafoun", "savanna jungle"],
  ["mbomou|bangassou|rafaï|rafai|gambo|ouango|bakouma|ouango mbomou|nzacko|dembia|niakari|yongofongo|derbissaka|bema|kana mbomou|bangassou ville", "savanna jungle"],
  ["haut-mbomou|haut mbomou|obo|zémio|zemio|djéma|djema|bambouti|mboki|derbissaka haut|ligoua|kadjema|mboki ville|ngouli", "savanna"],
  ["haute-kotto|haute kotto|bria|ouadda|yalinga|sam ouandja|sam-ouandja|irabanda|ouadda-djallé|nzako|aigbando|ngoundja", "savanna"],
  ["vakaga|birao|ouanda djallé|ouanda-djallé|ouanda djalle|tiringoulou|manovo-gounda st floris|am dafok|sikikédé|sikikede|gordil|delembé|ndah|vakaga préfecture|tissi", "savanna"],
  ["bamingui-bangoran|bamingui bangoran|bamingui-bangoran préfecture|ndélé|ndele|bamingui|manovo|akroussoulbak|miamani|kpata|koundi|parc national de bamingui-bangoran|parc national du manovo-gounda saint floris|manovo-gounda saint floris|manovo gounda", "savanna"],
] };
