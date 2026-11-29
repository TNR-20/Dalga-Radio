// What is really around each city or region of BH, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach desert", places: [
  ["manama|al manamah|manamah|المنامة|capital governorate bahrain|محافظة العاصمة|juffair|al juffair|الجفير|adliya|العدلية|seef|al seef|bahrain bay|خليج البحرين|sanabis|السنابس|gudaibiya|القضيبية|hoora|الحورة|ras rumman|um al hassam|zinj|mahooz|bilad al qadeem|tubli|توبلي|sitra|nabih saleh", "coast beach desert"],
  ["muharraq|al muharraq|المحرق|amwaj|amwaj islands|جزر أمواج|busaiteen|البسيتين|hidd|al hidd|galali|qalali|قلالي|arad bahrain|عراد|diyar al muharraq|ديار المحرق|samaheej|halat bu maher", "coast beach desert"],
  ["northern governorate|northern bahrain|المحافظة الشمالية|budaiya|al budaiya|diraz|al diraz|الدراز|saar|hamad town|madinat hamad|مدينة حمد|jidhafs|جدحفص|karzakan|كرزكان|janabiya|الجنبية|barbar|باربار|bani jamra|بني جمرة|karbabad|كرباباد|al qadam|dumistan|دمستان|jasra|الجسرة|madinat salman", "coast beach desert"],
  ["southern governorate|southern bahrain|المحافظة الجنوبية|riffa|al riffa|ar rifa|الرفاع|east riffa|west riffa|الرفاع الشرقي|الرفاع الغربي|isa town|madinat isa|مدينة عيسى|awali|عوالي|zallaq|al zallaq|الزلاق|sakhir|al sakhir|الصخير|durrat al bahrain|درة البحرين|hawar islands|جزر حوار|tree of life bahrain|bahrain international circuit|aali|al hunainiyah", "coast beach desert"],
] };
