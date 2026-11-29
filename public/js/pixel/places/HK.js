// What is really around each city or region of HK, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["hong kong island|hk island|香港島|香港岛|central and western|central & western|中西區|中西区|中環|中环|admiralty|金鐘|金钟|sheung wan|上環|上环|sai ying pun|kennedy town|堅尼地城|mid-levels|the peak|victoria peak|山頂|wan chai|灣仔|湾仔|causeway bay|銅鑼灣|铜锣湾|happy valley|跑馬地|eastern district|東區|东区|north point|北角|quarry bay|鰂魚涌|tai koo|太古|chai wan|柴灣|柴湾|shau kei wan|筲箕灣", "coast beach"],
  ["southern district|南區|南区|aberdeen|香港仔|repulse bay|淺水灣|浅水湾|stanley|赤柱|ap lei chau|鴨脷洲|wong chuk hang|黃竹坑|pok fu lam|薄扶林|shek o|石澳|deep water bay", "coast beach"],
  ["kowloon|九龍|九龙|yau tsim mong|油尖旺|tsim sha tsui|TST|尖沙咀|yau ma tei|油麻地|mong kok|mongkok|旺角|sham shui po|深水埗|cheung sha wan|長沙灣|kowloon city|九龍城|九龙城|kowloon tong|九龍塘|hung hom|紅磡|红磡|to kwa wan|土瓜灣|kai tak|啟德|wong tai sin|黃大仙|黄大仙|diamond hill|鑽石山|kwun tong|觀塘|观塘|ngau tau kok|牛頭角|lam tin|藍田|kowloon bay|九龍灣|west kowloon|西九龍", "coast beach"],
  ["new territories|新界|kwai tsing|葵青|kwai chung|葵涌|tsing yi|青衣|tsuen wan|荃灣|荃湾|tai mo shan|大帽山|tuen mun|屯門|屯门|yuen long|元朗|tin shui wai|天水圍|north district|北區|北区|sheung shui|上水|fanling|粉嶺|粉岭|tai po|大埔|sha tin|shatin|沙田|ma on shan|馬鞍山|tai wai|大圍|fo tan|火炭", "coast beach forest"],
  ["sai kung|西貢|西贡|tseung kwan o|TKO|將軍澳|将军澳|clear water bay|清水灣|hang hau|坑口", "coast beach forest"],
  ["islands district|離島|离岛|lantau|lantau island|大嶼山|大屿山|tung chung|東涌|东涌|cheung chau|長洲|长洲|lamma|lamma island|南丫島|南丫岛|discovery bay|愉景灣|mui wo|梅窩|tai o|大澳|peng chau|坪洲|ngong ping|昂坪", "coast beach forest"],
] };
