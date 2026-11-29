// What is really around each city or region of SG, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["central region|marina bay|raffles place|orchard road|tanjong pagar|chinatown singapore|bugis|outram|tiong bahru|river valley|bukit merah|queenstown|toa payoh|大巴窑|bishan|novena singapore|kallang|geylang|marine parade|holland village|buona vista|newton singapore|sentosa|圣淘沙|harbourfront", "coast beach"],
  ["bukit timah|武吉知马|central catchment|macritchie|upper thomson|mandai|bukit panjang|pulau ubin|chek jawa|kranji|lim chu kang", "coast beach jungle"],
  ["east region|bedok|勿洛|tampines|淡滨尼|pasir ris|changi|樟宜|east coast park|siglap|katong|paya lebar|simei", "coast beach"],
  ["north region|woodlands|兀兰|yishun|sembawang|admiralty singapore|marsiling", "coast beach"],
  ["north-east region|north east region|ang mo kio|宏茂桥|hougang|serangoon|sengkang|punggol|seletar", "coast beach"],
  ["west region|jurong|裕廊|jurong east|jurong west|clementi|bukit batok|choa chu kang|boon lay|tuas|pasir panjang|west coast singapore", "coast beach"],
] };
