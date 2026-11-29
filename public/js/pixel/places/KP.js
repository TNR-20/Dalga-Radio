// What is really around each city or region of KP, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow terraces forest", places: [
  ["pyongyang|p'yongyang|pyeongyang|평양|평양시|sunan|mangyongdae|moranbong", "snow terraces"],
  ["nampo|namp'o|남포|남포시", "coast snow terraces"],
  ["south pyongan|south phyongan|pyongannam|평안남도|pyongsong|평성|anju|kaechon|north pyongan|north phyongan|pyonganbuk|평안북도|sinuiju|sinŭiju|신의주|chongju|jongju|kusong|myohyang|myohyangsan|north hwanghae|hwanghaebuk|황해북도|sariwon|사리원|kaesong|개성|songrim", "snow terraces forest"],
  ["south hwanghae|hwanghaenam|황해남도|haeju|해주|ongjin|sinchon", "coast terraces snow"],
  ["chagang|jagang|자강도|kanggye|강계|huichon|ryanggang|yanggang|량강도|양강도|hyesan|혜산|samjiyon|paektu|paektusan|mount paektu|백두산", "snow forest"],
  ["south hamgyong|hamgyongnam|함경남도|hamhung|hamheung|함흥|hungnam|흥남|sinpo|tanchon|north hamgyong|hamgyongbuk|함경북도|chongjin|청진|kimchaek|김책|hoeryong|rason|rajin|sonbong|라선|나선|kangwon province north korea|kangwon north korea|강원도|wonsan|원산|kalma|wonsan-kalma|kumgang|mount kumgang|kumgangsan|금강산|munchon|tongchon", "coast snow forest"],
] };
