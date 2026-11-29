// What is really around each city or region of VN, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "terraces", places: [
  ["hanoi|ha noi|hà nội|ha noi city|thang long|hoan kiem|ba dinh|dong da|cau giay|long bien|ha dong|soc son|son tay", "terraces"],
  ["ho chi minh city|ho chi minh|thành phố hồ chí minh|tp hcm|tp. hcm|tphcm|TPHCM|HCMC|HCM|saigon|sai gon|sài gòn|thu duc|thủ đức|cholon|cho lon|district 1|binh thanh|tan binh|go vap|cu chi", "terraces"],
  ["can gio|cần giờ", "coast"],
  ["ha giang|hà giang|dong van|meo vac|lao cai|lào cai|sapa|sa pa|bat xat|bac ha|yen bai|yên bái|mu cang chai|mù cang chải|nghia lo|lai chau|lai châu|dien bien|điện biên|dien bien phu|điện biên phủ|son la|sơn la|moc chau|mộc châu|cao bang|cao bằng|ban gioc|bac kan|bắc kạn|ba be|lang son|lạng sơn|tuyen quang|tuyên quang|hoa binh|hòa bình|hoà bình|mai chau|mai châu|thai nguyen|thái nguyên|phu tho|phú thọ|viet tri|việt trì", "terraces forest"],
  ["bac ninh|bắc ninh|bac giang|bắc giang|vinh phuc|vĩnh phúc|vinh yen|tam dao|hung yen|hưng yên|ha nam|hà nam|phu ly|hai duong|hải dương|thai binh|thái bình|nam dinh|nam định|ninh binh|ninh bình|tam coc|trang an|tràng an|hoa lu", "terraces"],
  ["hai phong|hải phòng|haiphong|do son|đồ sơn|cat ba|cát bà|quang ninh|quảng ninh|ha long|hạ long|halong|ha long bay|mong cai|móng cái|cam pha|uong bi|van don|co to", "coast terraces"],
  ["thanh hoa|thanh hóa|thanh hoá|sam son|sầm sơn|nghe an|nghệ an|vinh|cua lo|cửa lò|ha tinh|hà tĩnh|thien cam|quang tri|quảng trị|dong ha|đông hà|thua thien hue|thừa thiên huế|hue|huế|lang co|lăng cô", "coast beach terraces"],
  ["quang binh|quảng bình|dong hoi|đồng hới|phong nha|phong nha-ke bang|son doong", "coast beach jungle"],
  ["da nang|đà nẵng|danang|my khe|son tra|ngu hanh son|khanh hoa|khánh hòa|khánh hoà|nha trang|cam ranh|ninh hoa|ninh thuan|ninh thuận|phan rang|binh thuan|bình thuận|phan thiet|phan thiết|mui ne|mũi né", "coast beach"],
  ["quang nam|quảng nam|hoi an|hội an|tam ky|tam kỳ|quang ngai|quảng ngãi|ly son|lý sơn|binh dinh|bình định|quy nhon|quy nhơn|phu yen|phú yên|tuy hoa|tuy hòa", "coast beach terraces"],
  ["kon tum|kontum|gia lai|pleiku|dak lak|đắk lắk|daklak|dac lac|buon ma thuot|buôn ma thuột|ban me thuot|dak nong|đắk nông|gia nghia|tay nguyen|tây nguyên|central highlands", "forest jungle"],
  ["lam dong|lâm đồng|da lat|đà lạt|dalat|bao loc|bảo lộc|duc trong", "forest fields"],
  ["ba ria|bà rịa|vung tau|vũng tàu|ba ria-vung tau|bà rịa–vũng tàu|con dao|côn đảo|long hai|ho tram", "coast beach"],
  ["dong nai|đồng nai|bien hoa|biên hòa|long khanh|cat tien|cát tiên", "terraces jungle"],
  ["binh duong|bình dương|thu dau mot|thủ dầu một|di an|thuan an|binh phuoc|bình phước|dong xoai|tay ninh|tây ninh|long an|tan an", "terraces"],
  ["mekong|mekong delta|đồng bằng sông cửu long|tien giang|tiền giang|my tho|mỹ tho|ben tre|bến tre|vinh long|vĩnh long|tra vinh|trà vinh|dong thap|đồng tháp|cao lanh|sa dec|an giang|chau doc|châu đốc|long xuyen|long xuyên|can tho|cần thơ|cai rang|hau giang|hậu giang|vi thanh|soc trang|sóc trăng", "terraces"],
  ["kien giang|kiên giang|rach gia|rạch giá|ha tien|hà tiên|bac lieu|bạc liêu|ca mau|cà mau|nam can", "coast terraces"],
  ["phu quoc|phú quốc|duong dong", "coast beach jungle"],
  ["vietnam|viet nam|việt nam", "terraces"],
] };
