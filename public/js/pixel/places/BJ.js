// What is really around each city or region of BJ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields savanna", places: [
  ["cotonou|kutonu|littoral bénin|littoral benin|département du littoral|akpakpa|cadjehoun|fidjrossè|fidjrosse|haie vive|gbégamey|gbegamey|ganhi|zogbo|vedoko|agla|sainte rita|jéricho cotonou|dantokpa|placodji|zongo cotonou|houéyiho|menontin|aïdjèdo|gbèdjromèdé|fifadji|kouhounou|vossa|ladji|tokpa|sikècodji|missèbo|akogbato|cocotomey", "coast beach"],
  ["littoral", "coast beach"],
  ["atlantique|département de l'atlantique|abomey-calavi|abomey calavi|calavi|godomey|ouidah|so-ava|so ava|ganvié|ganvie|kpomassè|kpomasse|togbin|cococodji|pahou|avlékété|djègbadji|hêvié|hevie|akassato|zinvié|ouèdo|ouedo|tankpè|glo-djigbé|togba|route des pêches|porte du non-retour", "coast beach"],
  ["allada|toffo|tori-bossito|tori bossito|ze bénin|attogon|lissègazoun|houègbo|azohouè|avakpa|tori-cada|hinvi|sedje|dodji-bata", "fields"],
  ["ouémé|oueme|département de l'ouémé|porto-novo|porto novo|hogbonou|adjarra|sèmè-kpodji|seme-kpodji|sèmè|seme podji|akpro-missérété|akpro misserete|avrankou|dangbo|adjohoun|bonou|aguégués|aguegues|ekpè|ekpe|djèrègbé|tohouè|kraké|agblangandan|ouando|houinmè|tokpota|djassin|adjina|kandévié", "coast beach fields"],
  ["plateau bénin|plateau benin|département du plateau|pobè|pobe|kétou|ketou|sakété|sakete|ifangni|adja-ouèrè|adja ouere|onigbolo|issaba|takon|idigny|okpomèta|ikpinlè|igolo|ita-djèbou", "fields jungle"],
  ["département du mono|mono bénin|mono benin|lokossa|athiémé|athieme|bopa|houéyogbé|houeyogbe|dévé|agamè|tchikpé|possotomè|lac ahémé|lac aheme|dogbo lokossa|ouèdèmè", "fields"],
  ["grand-popo|grand popo|agoué|agoue|avlo|ouidah plage|bouche du roy|hilacondji|sazué|gbéhoué|comè bénin|come benin|ville de comè|akodéha|ouèdèmè-pédah", "coast beach"],
  ["couffo|département du couffo|aplahoué|aplahoue|dogbo|dogbo-tota|djakotomey|klouékanmè|klouekanme|lalo bénin|toviklin|azovè|azove|tchito|houédogli|kissamey|adjintimey|tannou-gola|lanta", "fields"],
  ["zou|département du zou|abomey|bohicon|zagnanado|djidja|ouinhi|za-kpota|za kpota|agbangnizoun|zogbodomey|covè bénin|cove benin|ville de covè|sèhouè|setto|houawé|lissazounmè|kpota|agonlin|ouassaho|banamè|dan bénin|goho|dahomey|danxomè", "fields"],
  ["collines|département des collines|savalou|dassa-zoumè|dassa-zoume|dassa zoume|dassa|savè bénin|save benin|ville de savè|glazoué|glazoue|bantè|bante|ouèssè|ouesse|kpataba|logozohè|paouignan|kilibo|tchetti|aklankpa|gbanlin|doumè|ottola|lahotan|djalloukou|monkpa|kéré|gobada|okouta-ossé|dassa collines", "savanna fields"],
  ["borgou|département du borgou|parakou|nikki|tchaourou|bembèrèkè|bembereke|kalalé|kalale|n'dali|ndali|sinendé|sinende|pèrèrè|perere|gamia|gbégourou|kika|sonsoro|ouénou|alafiarou|kpébié|ouroumon|komiguéa|guinagourou|tourou|guéma|derassi|gninsy|dunkassa", "savanna fields"],
  ["alibori|département de l'alibori|kandi|malanville|banikoara|ségbana|segbana|gogounou|karimama|parc w bénin|parc w benin|w national park benin|parc national du w bénin|guéné|kassakou|angaradébou|kokey|founougo|bagou|libantè|monsey|birni lafia|madécali|garou|toumboutou|liboussou", "savanna"],
  ["atakora|atacora|département de l'atacora|natitingou|tanguiéta|tanguieta|kouandé|kouande|boukoumbé|boukoumbe|pendjari|pendjari national park|parc de la pendjari|parc national de la pendjari|matéri|materi|kérou|kerou|péhunco|pehunco|toucountouna|cobly|tata somba|koussoukoingou|tanéka|taneka|kotopounga|dassari|batia|tanougou|cascades de tanougou|kotaponga|brignamaro|gnemasson", "savanna"],
  ["donga|département de la donga|djougou|bassila|copargo|ouaké|ouake|pélébina|kolokondé|bariénou|partago|manigri|alédjo|penessoulou|anandana|sérou|onklou|pabégou|singré|badjoudè|kpaouya|bougou", "savanna fields"],
] };
