// What is really around each city or region of FO, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fjord", places: [
  ["tórshavn|tórshavnar kommuna|thorshavn|tórshavn kommuna|streymoy|streymoyar sýsla|kollafjørður|kollafjørdur|kollafjorður|kollafjordur|vestmanna|kvívík|hoyvík|argir|hvítanes|saksun|tjørnuvík|tjornuvík|hvalvík|nólsoy|koltur|kirkjubøur|kirkjubour|hósvík|haldarsvík|velbastaður|velbastadur|norðradalur|nordradalur|kaldbak", "coast fjord"],
  ["eysturoy|eysturoyar sýsla|runavík|runavíkar kommuna|fuglafjørður|fuglafjørdur|fuglafjorður|fuglafjordur|eiði|eidi|gøta|gota|norðragøta|nordragøta|norðragota|syðrugøta|sydrugøta|syðrugota|gøtugjógv|gotugjógv|leirvík|sjóvar|sjóvar kommuna|skali|toftir|gjógv|funningur|søldarfjørður|søldarfjørdur|soldarfjorður|soldarfjordur|elduvík|oyndarfjørður|oyndarfjørdur|oyndarfjorður|oyndarfjordur|æðuvík|æduvík|aeðuvík|selatrað|selatrad|innan glyvur|glyvrar|rituvík", "coast fjord"],
  ["norðoyar|nordoyar|norðoyar sýsla|nordoyar sýsla|northern isles faroe|klaksvík|klaksvíkar kommuna|borðoy|bordoy|viðoy|vidoy|kunoy|kalsoy|fugloy|svínoy|hvannasund|viðareiði|vidareidi|trøllanes|trollanes|mikladalur|árnafjørður|árnafjørdur|árnafjorður|norðdepil|norddepil", "coast fjord"],
  ["vágar|vágoy|vága sýsla|sørvágur|sorvágur|miðvágur|midvágur|sandavágur|mykines|gásadalur|vága floghavn|vagar airport|leitisvatn|sørvágsvatn|sorvágsvatn|múlafossur|bøsdalafossur|bosdalafossur", "coast fjord"],
  ["sandoy|sandoyar sýsla|sandur faroe|skopun|skúvoy|stóra dímun|skálavík|húsavík faroe|sandsvatn", "coast fjord"],
  ["suðuroy|suduroy|suðuroyar sýsla|suduroyar sýsla|tvøroyri|tvoroyri|vágur|vágs kommuna|hvalba|sumba|porkeri|fámjin|lítla dímun|froðba|frodba|trongisvágur|øravík|oravík|lopra|sandvík", "coast fjord"],
  ["føroyar|foroyar|faroe islands|faroe|faroes|faeroe islands|færøerne|faerøerne|færoerne|faeroerne|færøyene|faerøyene|færoyene|färöer|färöarna|fareyjar", "coast fjord"],
] };
