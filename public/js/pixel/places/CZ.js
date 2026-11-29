// What is really around each city or region of CZ, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "forest fields", places: [
  ["praha|prague|prag|praga|hlavní město praha|hl. m. praha|smíchov|žižkov|vinohrady|karlín|holešovice|dejvice|nusle|libeň|vysočany|chodov|modřany|letňany|stodůlky|černý most|braník|strašnice|malá strana|staré město|nové město praha", "forest fields"],
  ["středočeský kraj|středočeský|central bohemian region|central bohemia|central bohemian|mittelböhmen|kladno|mladá boleslav|příbram|kolín|kutná hora|mělník|beroun|benešov|rakovník|nymburk|poděbrady|brandýs nad labem|říčany|slaný|neratovice|čelákovice|karlštejn|křivoklát|kralupy nad vltavou|černošice|lysá nad labem|sedlčany", "forest fields"],
  ["jihočeský kraj|jihočeský|south bohemian region|south bohemia|south bohemian|südböhmen|české budějovice|budějovice|budweis|český krumlov|krumau|tábor|písek|strakonice|jindřichův hradec|třeboň|milevsko|dačice|týn nad vltavou|blatná|vodňany", "forest fields"],
  ["šumava|bohemian forest|böhmerwald|vimperk|winterberg|prachatice|kašperské hory|železná ruda|lipno|lipno nad vltavou|frymburk|horní planá|volary|kvilda|zadov|churáňov|modrava|srní|boubín", "snow forest"],
  ["plzeňský kraj|plzeňský|plzeň region|pilsen region|plzeň|pilsen|klatovy|domažlice|rokycany|tachov|sušice|stříbro|nýřany|přeštice|horažďovice|chodsko", "forest fields"],
  ["karlovarský kraj|karlovarský|karlovy vary region|karlovy vary|carlsbad|karlsbad|cheb|sokolov|mariánské lázně|marienbad|františkovy lázně|franzensbad|chodov u karlových varů|kraslice|nejdek|jáchymov", "snow forest fields"],
  ["krušné hory|ore mountains|erzgebirge|klínovec|boží dar|keilberg|moldava v krušných horách|bouřňák", "snow forest"],
  ["ústecký kraj|ústecký|ústí nad labem region|ústí nad labem|aussig|děčín|teplice|chomutov|litoměřice|louny|žatec|bílina|kadaň|klášterec nad ohří|roudnice nad labem|rumburk|varnsdorf|šluknov|litvínov|bohemian switzerland|české švýcarsko|labské pískovce|hřensko|české středohoří", "forest fields"],
  ["liberecký kraj|liberecký|liberec region|liberec|reichenberg|jablonec nad nisou|jablonec|česká lípa|turnov|semily|frýdlant|tanvald|nový bor|jilemnice|jizerské hory|jizera mountains|isergebirge|harrachov|ještěd|bedřichov|český ráj|bohemian paradise", "snow forest fields"],
  ["královéhradecký kraj|královéhradecký|hradec králové region|náchod|trutnov|jičín|rychnov nad kněžnou|rychnov|dvůr králové|dvůr králové nad labem|jaroměř|nové město nad metují|broumov|vrchlabí|orlické hory|adršpach", "snow forest fields"],
  ["hradec králové|königgrätz", "forest fields"],
  ["krkonoše|giant mountains|riesengebirge|karkonosze|špindlerův mlýn|pec pod sněžkou|sněžka|janské lázně|rokytnice nad jizerou|černý důl|malá úpa", "snow forest"],
  ["pardubický kraj|pardubický|pardubice region|pardubice|chrudim|svitavy|ústí nad orlicí|litomyšl|česká třebová|polička|vysoké mýto|lanškroun|moravská třebová|přelouč|holice", "forest fields"],
  ["kraj vysočina|vysočina|vysočina region|highlands region|bohemian-moravian highlands|českomoravská vrchovina|jihlava|iglau|třebíč|havlíčkův brod|žďár nad sázavou|pelhřimov|nové město na moravě|telč|humpolec|velké meziříčí|chotěboř|světlá nad sázavou|moravské budějovice|pacov", "snow forest fields"],
  ["jihomoravský kraj|jihomoravský|south moravian region|south moravia|south moravian|südmähren|brno|brünn|znojmo|znaim|břeclav|hodonín|vyškov|blansko|mikulov|lednice|valtice|kyjov|boskovice|kuřim|slavkov u brna|austerlitz|moravský kras|moravian karst|pálava|hustopeče|veselí nad moravou|židlochovice|tišnov|rosice|ivančice", "forest fields"],
  ["olomoucký kraj|olomoucký|olomouc region|olomouc|olmütz|prostějov|přerov|šumperk|hranice na moravě|zábřeh|uničov|šternberk|litovel|lipník nad bečvou|konice", "forest fields"],
  ["jeseníky|jeseník|praděd|altvatergebirge|karlova studánka|ramzová|červenohorské sedlo|kouty nad desnou|loučná nad desnou|zlaté hory|javorník", "snow forest"],
  ["zlínský kraj|zlínský|zlín region|zlín|uherské hradiště|kroměříž|vsetín|valašské meziříčí|rožnov pod radhoštěm|valašsko|moravian wallachia|otrokovice|uherský brod|holešov|bystřice pod hostýnem|luhačovice|slovácko|moravian slovakia", "forest fields"],
  ["moravskoslezský kraj|moravskoslezský|moravskoslezsk|moravskoslezsko|moravian-silesian region|moravian-silesian|opava|troppau|frýdek-místek|frýdek|místek|karviná|havířov|nový jičín|třinec|kopřivnice|frenštát pod radhoštěm|frenstat|český těšín|orlová|bohumín|bruntál|krnov|kravaře|hlučín|studénka|příbor|bílovec|fulnek|odry|frýdlant nad ostravicí|beskydy|beskids|moravskoslezské beskydy|lysá hora|radhošť|pustevny", "snow forest fields"],
  ["ostrava|ostrau|moravská ostrava|poruba|vítkovice|slezská ostrava", "forest fields"],
  ["čechy|bohemia|böhmen|bohême|boemia", "forest fields"],
  ["morava|moravia|mähren|moravie", "forest fields"],
  ["slezsko|czech silesia|silesia|schlesien|české slezsko", "forest fields"],
] };
