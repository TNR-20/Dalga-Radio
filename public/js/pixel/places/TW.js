// What is really around each city or region of TW, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast forest fields", places: [
  ["taiwan|台灣|台湾|臺灣|formosa", "coast forest fields"],
  ["taipei|taibei|台北|臺北|台北市|臺北市|beitou|北投|shilin|士林|yangmingshan|陽明山|neihu|xinyi|daan|wanhua|songshan taipei|maokong", "forest"],
  ["new taipei|xinbei|新北|新北市|tamsui|danshui|淡水|banqiao|板橋|jiufen|九份|yehliu|野柳|ruifang|sanchong|zhonghe|xindian|wulai|烏來|pingxi|jinshan|fulong|tucheng|xizhi|linkou|yingge", "coast forest"],
  ["keelung|jilong|基隆", "coast forest"],
  ["taoyuan|桃園|桃园|zhongli|中壢|daxi|大溪|longtan|yangmei|guishan|桃園市|桃园市", "fields forest"],
  ["hsinchu|xinzhu|新竹|zhubei|竹北|hukou|guanxi hsinchu|neiwan|jianshi", "coast fields forest"],
  ["miaoli|苗栗|toufen|頭份|zhunan|sanyi|nanzhuang|dahu", "fields forest"],
  ["taichung|taizhong|台中|臺中|fengyuan|豐原|dajia|大甲|wufeng|lishan|梨山|qingshui|shalu|dali taichung|wuri", "fields forest"],
  ["changhua|zhanghua|彰化|lukang|鹿港|yuanlin|員林|beidou", "fields"],
  ["nantou|南投|sun moon lake|日月潭|puli|埔里|qingjing|清境|hehuanshan|合歡山|xitou|溪頭|zhushan|caotun", "forest fields"],
  ["yunlin|雲林|云林|douliu|斗六|huwei|beigang|北港|xiluo", "fields"],
  ["chiayi|jiayi|嘉義|嘉义|alishan|阿里山|minxiong|budai", "fields forest"],
  ["tainan|台南|臺南|anping|安平|xinying|yongkang|madou|qigu|guanziling", "coast beach fields"],
  ["kaohsiung|gaoxiong|高雄|zuoying|左營|cijin|qijin|旗津|fengshan|鳳山|gangshan|meinong|美濃|xiaogang", "coast beach"],
  ["pingtung|pingdong|屏東|屏东|kenting|墾丁|hengchun|恆春|donggang|東港|liuqiu|小琉球|chaozhou pingtung", "coast beach fields"],
  ["yilan|ilan|宜蘭|宜兰|luodong|羅東|jiaoxi|礁溪|toucheng|頭城|su'ao|suao|taipingshan|太平山", "coast fields forest"],
  ["hualien|hualian|花蓮|花莲|taroko|太魯閣|ruisui|yuli|fenglin|shoufeng", "coast forest fields"],
  ["taitung|taidong|台東|臺東|dulan|都蘭|chishang|池上|guanshan|green island|綠島|lanyu|orchid island|蘭嶼|chenggong|zhiben", "coast beach forest fields"],
  ["penghu|pescadores|澎湖|magong|馬公", "coast beach"],
  ["kinmen|quemoy|金門|matsu|lienchiang|馬祖|連江|nangan", "coast"],
] };
