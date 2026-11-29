// What is really around each city or region of LK, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach terraces", places: [
  ["western province|basnahira|බස්නාහිර|colombo|කොළඹ|கொழும்பு|dehiwala|mount lavinia|dehiwala-mount lavinia|moratuwa|kotte|sri jayawardenepura kotte|sri jayewardenepura|maharagama|nugegoda|kollupitiya|bambalapitiya|wellawatte|borella|rajagiriya|battaramulla|kaduwela|homagama|piliyandala|kesbewa|panadura|kalutara|කළුතර|beruwala|beruwela|wadduwa|aluthgama", "coast beach"],
  ["negombo|මීගමුව|wattala|ja-ela|ja ela|kandana|katunayake|seeduwa|gampaha|ගම්පහ|kelaniya|ragama|kadawatha|minuwangoda|kiribathgoda", "coast beach terraces"],
  ["avissawella|horana|hanwella|padukka|mathugama|bulathsinhala", "terraces jungle"],
  ["southern province|ruhuna|දකුණු පළාත|galle|ගාල්ල|காலி|unawatuna|hikkaduwa|bentota|ambalangoda|koggala|ahangama|habaraduwa|matara|මාතර|mirissa|weligama|dikwella|hambantota|හම්බන්තොට|tangalle|tangalla|tissamaharama|kirinda|ambalantota", "coast beach"],
  ["sinharaja|deniyaya|kottawa forest|kanneliya", "jungle terraces"],
  ["central province|මධ්‍යම පළාත|මධ්යම පළාත|kandy|mahanuwara|මහනුවර|கண்டி|peradeniya|katugastota|gampola|kundasale|akurana|matale|මාතලේ|nuwara eliya|nuwaraeliya|නුවරඑළිය|hatton|talawakele|nanu oya|horton plains|adams peak|adam's peak|sri pada|maskeliya", "terraces forest"],
  ["dambulla|දඹුල්ල|sigiriya|සීගිරිය|habarana", "terraces jungle"],
  ["uva|uva province|ඌව|badulla|බදුල්ල|ella|bandarawela|haputale|welimada|mahiyanganaya", "terraces forest"],
  ["monaragala|moneragala|මොණරාගල|wellawaya|buttala|kataragama", "terraces"],
  ["sabaragamuwa|sabaragamuwa province|සබරගමුව|ratnapura|රත්නපුර|embilipitiya|balangoda|kegalle|kegalla|කෑගල්ල|pinnawala|mawanella|kitulgala|eheliyagoda", "jungle terraces"],
  ["north western province|north-western province|wayamba|වයඹ|kurunegala|කුරුණෑගල|kuliyapitiya|maho|nikaweratiya|polgahawela", "terraces"],
  ["puttalam|පුත්තලම|chilaw|හලාවත|kalpitiya|wennappuwa|marawila|nattandiya", "coast beach"],
  ["north central province|north-central province|rajarata|උතුරු මැද|anuradhapura|අනුරාධපුරය|mihintale|polonnaruwa|පොළොන්නරුව|minneriya|medirigiriya|kekirawa", "terraces"],
  ["northern province|வட மாகாணம்|jaffna|යාපනය|யாழ்ப்பாணம்|point pedro|chavakachcheri|kankesanthurai|nallur|mannar|මන්නාරම|மன்னார்|mullaitivu|මුලතිව්|முல்லைத்தீவு", "coast beach"],
  ["kilinochchi|කිලිනොච්චිය|கிளிநொச்சி|vavuniya|වව්නියාව|வவுனியா", "terraces"],
  ["eastern province|south east coast|south-east coast|east coast|கிழக்கு மாகாணம்|trincomalee|trinco|ත්‍රිකුණාමලය|ත්රිකුණාමලය|திருகோணமலை|nilaveli|uppuveli|kinniya|batticaloa|මඩකලපුව|மட்டக்களப்பு|pasikudah|passikudah|kalkudah|kattankudy|eravur|kalmunai|கல்முனை|arugam bay|pottuvil|akkaraipattu|sammanthurai", "coast beach"],
  ["ampara|අම්පාර|அம்பாறை", "terraces"],
] };
