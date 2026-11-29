// What is really around each city or region of AT, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest fields", places: [
  ["wien|vienna|vienne|viena|vídeň|bécs|beč|innere stadt|leopoldstadt|landstraße|landstrasse|wieden|margareten|mariahilf|neubau|josefstadt|alsergrund|favoriten|simmering|meidling|hietzing|penzing|rudolfsheim-fünfhaus|ottakring|hernals|währing|döbling|brigittenau|floridsdorf|donaustadt|liesing|wienerwald|vienna woods", "forest fields"],
  ["niederösterreich|niederoesterreich|nieder-österreich|lower austria|basse-autriche|bassa austria|NÖ|NOE|sankt pölten|st. pölten|st. poelten|wiener neustadt|baden bei wien|baden|krems|krems an der donau|amstetten|mödling|klosterneuburg|tulln|schwechat|wachau|weinviertel|industrieviertel|mostviertel|melk|neunkirchen|bruck an der leitha|hollabrunn|mistelbach|korneuburg|stockerau|perchtoldsdorf|traiskirchen|gänserndorf|ybbs|scheibbs|marchfeld", "forest fields"],
  ["waldviertel|zwettl|gmünd|waidhofen an der thaya|allentsteig", "snow forest fields"],
  ["semmering|schneeberg|rax|ötscher|lackenhof|lilienfeld|annaberg|hochkar|mönichkirchen", "snow forest"],
  ["oberösterreich|oberoesterreich|ober-österreich|upper austria|haute-autriche|alta austria|OÖ|OOE|wels|steyr|leonding|traun|braunau|braunau am inn|ried im innkreis|vöcklabruck|freistadt|enns|perg|kirchdorf an der krems|schärding|attnang-puchheim|ansfelden|marchtrenk|eferding|grieskirchen|rohrbach|mühlviertel|innviertel|hausruckviertel|traunviertel|windischgarsten|hinterstoder|pyhrn-priel", "snow forest fields"],
  ["linz|linz an der donau|urfahr", "forest fields"],
  ["salzkammergut|hallstatt|bad ischl|gmunden|traunsee|attersee|mondsee|wolfgangsee|st. wolfgang|bad goisern|ebensee|altaussee|bad aussee|ausseerland|dachstein|gosau|obertraun|fuschl", "snow forest"],
  ["salzburg|land salzburg|salzburger land|salzburgerland|salzbourg|salisburgo|stadt salzburg|hallein|saalfelden|zell am see|bischofshofen|st. johann im pongau|pongau|pinzgau|lungau|tennengau|flachgau|bad gastein|gastein|gasteinertal|bad hofgastein|kaprun|obertauern|wals-siezenheim|seekirchen|radstadt|tamsweg|saalbach|saalbach-hinterglemm|wagrain|flachau|mittersill|grossarl|untersberg|sbg", "snow forest"],
  ["tirol|tyrol|tirolo|nordtirol|north tyrol|osttirol|east tyrol|innsbruck|innsbruck-land|kufstein|lienz|schwaz|hall in tirol|telfs|wörgl|kitzbühel|kitzbuehel|st. johann in tirol|imst|landeck|reutte|mayrhofen|zillertal|ötztal|oetztal|sölden|ischgl|paznaun|st. anton am arlberg|st. anton|arlberg|seefeld|seefeld in tirol|stubaital|stubai|achensee|wattens|matrei|axams|zirl|söll|ellmau|wilder kaiser|serfaus|fiss|obergurgl|hintertux", "snow forest"],
  ["südtirol|suedtirol|south tyrol|alto adige|bozen|bolzano|meran|merano", "snow forest"],
  ["vorarlberg|ländle|bregenz|dornbirn|feldkirch|bludenz|hohenems|lustenau|götzis|rankweil|bregenzerwald|bregenz forest|montafon|lech|lech am arlberg|zürs|kleinwalsertal|walsertal|schruns|bodensee vorarlberg|vbg", "snow forest"],
  ["kärnten|kaernten|carinthia|carinzia|carinthie|koroška|klagenfurt|klagenfurt am wörthersee|celovec|villach|beljak|wolfsberg|spittal an der drau|st. veit an der glan|sankt veit an der glan|feldkirchen in kärnten|völkermarkt|hermagor|wörthersee|woerthersee|velden|velden am wörther see|pörtschach|ossiacher see|millstätter see|millstatt|weissensee|faaker see|bad kleinkirchheim|nassfeld|heiligenblut|gerlitzen|nockberge|lavanttal|gailtal|mölltal|ktn", "snow forest"],
  ["steiermark|styria|stiria|styrie|štajerska|grüne mark|leoben|kapfenberg|bruck an der mur|feldbach|leibnitz|weiz|gleisdorf|knittelfeld|judenburg|deutschlandsberg|hartberg|voitsberg|köflach|fürstenfeld|bad radkersburg|südsteiermark|south styria|weststeiermark|oststeiermark|steirisches vulkanland|stmk", "snow forest fields"],
  ["graz|graz-umgebung|gratz", "forest fields"],
  ["obersteiermark|upper styria|liezen|schladming|ramsau|ramsau am dachstein|planai|mariazell|murau|murtal|ennstal|admont|gesäuse|präbichl|eisenerz|turracher höhe|kreischberg|lachtal", "snow forest"],
  ["burgenland|eisenstadt|neusiedl am see|neusiedler see|lake neusiedl|mattersburg|oberpullendorf|podersdorf|podersdorf am see|frauenkirchen|parndorf|seewinkel|purbach|mörbisch|bgld", "fields"],
  ["südburgenland|south burgenland|oberwart|güssing|jennersdorf|pinkafeld|stegersbach|bad tatzmannsdorf", "forest fields"],
  ["ostösterreich|eastern austria|ostregion", "forest fields"],
  ["westösterreich|western austria|austrian alps|österreichische alpen|alpen", "snow forest"],
] };
