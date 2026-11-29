// What is really around each city or region of NL, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields canal", places: [
  ["noord-holland|noord holland|north holland|alkmaar|hoorn|purmerend|enkhuizen|edam|volendam|monnickendam|zaandam|zaanstad|zaanse schans|amstelveen|haarlemmermeer|hoofddorp|schiphol|west-friesland|west friesland|waterland|weesp|muiden", "canal fields"],
  ["amsterdam|mokum|amsterdam-noord|amsterdam noord|amsterdam zuidoost|jordaan|grachtengordel|de pijp", "canal fields"],
  ["haarlem|kennemerland", "canal fields coast"],
  ["zandvoort|ijmuiden|velsen|bloemendaal|bergen aan zee|egmond|egmond aan zee|castricum|heemskerk|beverwijk|den helder|texel|callantsoog|julianadorp|petten", "coast fields"],
  ["hilversum|het gooi|gooi|gooi en vechtstreek|bussum|naarden|laren|blaricum|gooise meren|wijdemeren", "forest fields"],
  ["zuid-holland|zuid holland|south holland|leiden|delft|gouda|dordrecht|schiedam|vlaardingen|alphen aan den rijn|leiderdorp|oegstgeest|maassluis|gorinchem|schoonhoven|brielle|voorschoten|leidschendam|leidschendam-voorburg|leidschendam voorburg|voorburg|rijswijk|wassenaar", "canal fields"],
  ["rotterdam|rotjeknor|capelle aan den ijssel|krimpen|barendrecht|ridderkerk|spijkenisse|nissewaard|lansingerland|zoetermeer|pijnacker|nootdorp|rijnmond|hellevoetsluis|voorne-putten|voorne putten|hoeksche waard|zwijndrecht|papendrecht|alblasserdam", "fields"],
  ["den haag|the hague|'s-gravenhage|s gravenhage|s-gravenhage|haag|la haye|scheveningen|kijkduin|westland|naaldwijk|hoek van holland|katwijk|noordwijk|lisse|hillegom|duin- en bollenstreek|duin en bollenstreek|bollenstreek|keukenhof|sassenheim", "coast fields"],
  ["utrecht|provincie utrecht|amersfoort|nieuwegein|woerden|ijsselstein|maarssen|stichtse vecht|vianen|wijk bij duurstede|bunnik|de bilt|bilthoven|leusden|baarn|soest", "canal fields forest"],
  ["zeist|veenendaal|rhenen|driebergen|utrechtse heuvelrug|amerongen", "forest fields"],
  ["flevoland|almere|lelystad|dronten|emmeloord|noordoostpolder|urk|zeewolde|biddinghuizen", "fields"],
  ["friesland|fryslân|fryslan|frisia|leeuwarden|ljouwert|sneek|snits|drachten|heerenveen|it hearrenfean|franeker|dokkum|bolsward|joure|workum|hindeloopen|stavoren|lemmer|grou|elfstedentocht", "fields canal"],
  ["harlingen|terschelling|vlieland|ameland|schiermonnikoog|waddeneilanden|wadden|wadden islands|waddenzee|wadden sea", "coast fields"],
  ["groningen|grunn|stad groningen|provincie groningen|veendam|stadskanaal|hoogezand|midden-groningen|midden groningen|winschoten|oldambt|appingedam|haren groningen|zuidhorn|westerkwartier|het hogeland|warffum", "fields canal"],
  ["delfzijl|eemshaven|eemsdelta|lauwersoog", "coast fields"],
  ["drenthe|assen|emmen|hoogeveen|meppel|coevorden|beilen|roden|westerbork|dwingeloo|borger", "fields forest"],
  ["overijssel|zwolle|enschede|deventer|hengelo|almelo|kampen|oldenzaal|raalte|rijssen|hardenberg|steenwijk|ommen|twente|salland|vechtdal|haaksbergen|losser|vriezenveen", "fields forest"],
  ["giethoorn|blokzijl|weerribben|wieden", "canal fields"],
  ["gelderland|guelders|arnhem|nijmegen|apeldoorn|ede|doetinchem|harderwijk|zutphen|tiel|wageningen|veluwe|achterhoek|betuwe|barneveld|culemborg|winterswijk|elburg|ermelo|nunspeet|epe|zevenaar|wijchen|druten|rivierenland|liemers|groesbeek|hattem|lochem|ede-wageningen|ede wageningen", "forest fields"],
  ["noord-brabant|noord brabant|north brabant|brabant|eindhoven|tilburg|breda|'s-hertogenbosch|s hertogenbosch|s-hertogenbosch|den bosch|helmond|roosendaal|bergen op zoom|waalwijk|veghel|meierijstad|uden|boxtel|oosterhout|etten-leur|etten leur|veldhoven|best noord-brabant|best noord brabant|geldrop|valkenswaard|kempen|de kempen|efteling|kaatsheuvel|loon op zand|dongen|heusden|vught|oisterwijk|cuijk|boxmeer|land van cuijk|deurne|asten|someren|zundert|drunen", "fields forest"],
  ["limburg|nederlands limburg|dutch limburg|maastricht|venlo|heerlen|sittard|geleen|sittard-geleen|sittard geleen|roermond|weert|kerkrade|valkenburg|valkenburg aan de geul|brunssum|landgraaf|venray|gennep|parkstad|zuid-limburg|zuid limburg|noord-limburg|noord limburg|midden-limburg|midden limburg|vaals", "fields forest"],
  ["zeeland|zeeuws|middelburg|vlissingen|flushing|terneuzen|zierikzee|domburg|walcheren|schouwen-duiveland|schouwen duiveland|zeeuws-vlaanderen|zeeuws vlaanderen|zeeuwsch-vlaanderen|zeeuwsch vlaanderen|veere|westkapelle|cadzand|breskens|yerseke|tholen|noord-beveland|noord beveland|zuid-beveland|zuid beveland|reimerswaal|renesse|burgh-haamstede|burgh haamstede", "coast fields"],
] };
