// What is really around each city or region of XK, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest fields", places: [
  ["prishtinë|prishtina|prishtinës|pristina|приштина|prishtinë district|rajoni i prishtinës|fushë kosovë|fushë kosova|kosovo polje|косово поље|obiliq|obilić|обилић|podujevë|podujeva|podujevo|подујево|lipjan|lipljan|липљан|drenas|gllogoc|glogovac|глоговац|graçanicë|gračanica|грачаница|gërmia|bregu i diellit|dardania", "snow forest fields"],
  ["prizren|призрен|prizreni|prizrenit|rajoni i prizrenit|prizren district|suharekë|suhareka|suva reka|сува река|dragash|dragaš|драгаш|mamushë|mamuša|opoja|gora kosovo|lumbardh|sharr kosovo|sharri|šar planina kosovo", "snow forest fields"],
  ["brezovicë|brezovica|брезовица|shtërpcë|štrpce|штрпце|ski center brezovica", "snow forest"],
  ["pejë|peja|pejës|peć|пећ|rajoni i pejës|peja district|istog|istogu|istok|исток|klinë|klina|клина|deçan|deçani|дечани|rugovë|rugova|grykat e rugovës|rugova canyon|bjeshkët e nemuna kosovo|zhleb", "snow forest fields"],
  ["mitrovicë|mitrovica|mitrovicës|kosovska mitrovica|косовска митровица|severna mitrovica|north mitrovica|mitrovica e veriut|vushtrri|vushtrria|vučitrn|вучитрн|skenderaj|srbica|србица|zubin potok|зубин поток|zveçan|звечан|leposaviq|leposavić|лепосавић|ibar kosovo|ujman|gazivoda|north kosovo|kosovo sever|severno kosovo", "snow forest fields"],
  ["gjakovë|gjakova|gjakovës|đakovica|djakovica|dakovica|ђаковица|rajoni i gjakovës|gjakova district|rahovec|rahoveci|orahovac|ораховац|malishevë|malisheva|mališevo|junik|juniku|радоњићко језеро|liqeni i radoniqit", "forest fields"],
  ["ferizaj|ferizajt|uroševac|урошевац|rajoni i ferizajt|ferizaj district|kaçanik|kaçaniku|качаник|shtime|shtimje|štimlje|штимље|hani i elezit|elez han|đeneral janković|djeneral janković|deneral janković", "snow forest fields"],
  ["gjilan|gjilani|gjilanit|gnjilane|гњилане|rajoni i gjilanit|gjilan district|kamenicë|kamenica kosovo|dardana|novobërdë|novo brdo|ново брдо|ranillug|ranilug|kllokot|klokot|клокот|partesh|parteš|партеш|vitina|витина|anamoravë|anamorava|izmornik", "forest fields"],
  ["kosova|kosovo|kosovë|косово|republika e kosovës|republic of kosovo|kosovo i metohija|косово и метохија|dukagjin|rrafshi i dukagjinit|metohija|метохија|kosovo plain", "snow forest fields"],
] };
