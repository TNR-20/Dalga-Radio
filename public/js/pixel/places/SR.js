// What is really around each city or region of SR, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast jungle", places: [
  ["paramaribo|parbo|waterkant|weg naar zee|blauwgrond|pontbuiten|munder|tammenga|beekhuizen|zorg en hoop|kwatta|centrum paramaribo|frimangron|welgelegen|abrabroki|sophia's lust|paramaribo noord|paramaribo zuid|latour paramaribo|livorno paramaribo|flora paramaribo", "coast jungle"],
  ["wanica|lelydorp|domburg|houttuin|koewarasan|de nieuwe grond|saramaccapolder|santo boma|kwatta wanica", "fields jungle"],
  ["commewijne|nieuw amsterdam|nieuw-amsterdam|nieuw amsterdam suriname|meerzorg|tamanredjo|alkmaar suriname|mariënburg|marienburg|frederiksdorp|peperpot|johan en margaretha|bakkie|braamspunt|matapica|warappakreek|reynsdorp", "coast fields"],
  ["saramacca|groningen|groningen suriname|kampong baroe|tijgerkreek|jarikaba|wayamboweg|calcutta saramacca|catharina sophia|boskamp", "coast fields"],
  ["para|district para|para district|onverwacht|zanderij|johan adolf pengel|paranam|bersaba|bigi poika|hollandse kamp|carolina kreek|blakawatra|powakka|witsanti|redi doti|colakreek|jodensavanne", "jungle"],
  ["nickerie|nieuw nickerie|wageningen|wageningen suriname|groot henar|paradise nickerie|sawmillkreek|oostelijke polders|corantijn|corantijnpolder|clara polder|henar|longmay|waldeck|mattonshoop", "coast fields"],
  ["coronie|totness|friendship coronie|burnside|johanna maria|welgelegen coronie|ingikondre|hamilton coronie|mary's hope", "coast fields"],
  ["marowijne|albina|moengo|galibi|wia wia|wiawia|cottica|patamacca|wanhatti|langatabiki|moengotapoe|bigiston|erowarte|christiaankondre|langamankondre", "coast jungle"],
  ["brokopondo|brokopondo stuwmeer|brokopondomeer|brokopondo lake|afobaka|brownsberg|brownsweg|klaaskreek|marshallkreek|tapoeripa|asidonhopo|kwakoegron|ganzee|nieuw koffiekamp|sarakreek", "jungle"],
  ["sipaliwini|apoera|kwamalasamutu|pokigron|atjoni|palumeu|tepu|boven suriname|upper suriname|stoelmanseiland|drietabbetje|botopasi|godo olo|benzdorp|raleighvallen|voltzberg|centraal suriname natuurreservaat|kabalebo|bakhuis|washabo|amotopo|tapanahony|coeroeni|tafelberg suriname|puleowime|gran rio|pikin slee|nieuw aurora|laduani|semoisi|awarradam|danpaati", "jungle"],
] };
