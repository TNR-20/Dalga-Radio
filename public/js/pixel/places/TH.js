// What is really around each city or region of TH, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "terraces", places: [
  ["bangkok|krung thep|krung thep maha nakhon|BKK|กรุงเทพ|กรุงเทพมหานคร|กทม|sukhumvit|silom|chatuchak|bang kapi|lat phrao|thonburi|ratchada|sathorn|siam|nonthaburi|นนทบุรี|pathum thani|ปทุมธานี|rangsit|nakhon pathom|นครปฐม|salaya", "terraces"],
  ["samut prakan|samutprakan|สมุทรปราการ|bang phli|phra pradaeng|bang pu|samut sakhon|สมุทรสาคร|mahachai|samut songkhram|สมุทรสงคราม|amphawa|mae klong|chachoengsao|ฉะเชิงเทรา", "coast terraces"],
  ["chonburi|chon buri|ชลบุรี|pattaya|พัทยา|bang saen|si racha|sriracha|sattahip|jomtien|bang lamung|laem chabang|koh larn|rayong|ระยอง|koh samet|ko samet|ban phe|map ta phut|chanthaburi|จันทบุรี|trat|ตราด|koh chang|ko chang|koh kood|koh mak|prachuap khiri khan|ประจวบคีรีขันธ์|hua hin|หัวหิน|pranburi|bang saphan|phetchaburi|เพชรบุรี|cha-am|cha am", "coast beach"],
  ["chumphon|ชุมพร|surat thani|สุราษฎร์ธานี|koh samui|ko samui|samui|เกาะสมุย|koh phangan|ko pha ngan|koh tao|ko tao|khao sok|nakhon si thammarat|นครศรีธรรมราช|songkhla|สงขลา|hat yai|หาดใหญ่|pattani|ปัตตานี|narathiwat|นราธิวาส|phuket|ภูเก็ต|patong|karon|phang nga|phangnga|พังงา|khao lak|krabi|กระบี่|ao nang|railay|koh lanta|ko lanta|phi phi|koh phi phi|trang|ตรัง|satun|สตูล|koh lipe|ranong|ระนอง", "coast beach jungle"],
  ["yala|ยะลา|betong|bannang sata", "jungle"],
  ["phatthalung|พัทลุง|thale noi", "terraces jungle"],
  ["chiang mai|chiangmai|เชียงใหม่|doi suthep|doi inthanon|chiang dao|mae rim|san kamphaeng|hang dong|mae chaem|chiang rai|chiangrai|เชียงราย|mae sai|chiang saen|golden triangle|mae hong son|แม่ฮ่องสอน|pai mae hong son|mae sariang|lamphun|ลำพูน|lampang|ลำปาง|phrae|แพร่|nan province|mueang nan|น่าน|phayao|พะเยา|uttaradit|อุตรดิตถ์|lanna", "terraces forest"],
  ["tak|ตาก|mae sot|umphang", "forest terraces"],
  ["kanchanaburi|กาญจนบุรี|river kwai|sangkhla buri|erawan|ratchaburi|ราชบุรี|damnoen saduak|suan phueng", "terraces jungle"],
  ["khao yai|pak chong|nakhon nayok|นครนายก|prachinburi|prachin buri|ปราจีนบุรี|sa kaeo|สระแก้ว|aranyaprathet", "terraces jungle"],
  ["kamphaeng phet|กำแพงเพชร|sukhothai|สุโขทัย|si satchanalai|phitsanulok|พิษณุโลก|phichit|พิจิตร|phetchabun|เพชรบูรณ์|khao kho|nakhon sawan|นครสวรรค์|uthai thani|อุทัยธานี|chai nat|chainat|ชัยนาท|sing buri|singburi|สิงห์บุรี|ang thong|อ่างทอง|lopburi|lop buri|ลพบุรี|saraburi|สระบุรี|ayutthaya|phra nakhon si ayutthaya|อยุธยา|suphan buri|suphanburi|สุพรรณบุรี", "terraces"],
  ["isan|isaan|อีสาน|nakhon ratchasima|korat|โคราช|นครราชสีมา|khon kaen|ขอนแก่น|udon thani|udonthani|อุดรธานี|ubon ratchathani|ubon|อุบลราชธานี|buriram|buri ram|บุรีรัมย์|surin|สุรินทร์|sisaket|si sa ket|ศรีสะเกษ|roi et|ร้อยเอ็ด|maha sarakham|มหาสารคาม|kalasin|กาฬสินธุ์|yasothon|ยโสธร|amnat charoen|อำนาจเจริญ|mukdahan|มุกดาหาร|nakhon phanom|นครพนม|sakon nakhon|สกลนคร|nong khai|หนองคาย|bueng kan|บึงกาฬ|nong bua lamphu|หนองบัวลำภู|chaiyaphum|ชัยภูมิ", "terraces"],
  ["loei|เลย|chiang khan|phu kradueng|phu ruea|dan sai", "terraces forest"],
  ["thailand|prathet thai|ประเทศไทย", "terraces"],
] };
