// What is really around each city or region of TL, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["dili|díli|becora|comoro|bidau|cristo rei|metinaro", "coast beach"],
  ["baucau|vila nova baucau|venilale|laga|lautém|lautem|lospalos|los palos|tutuala|com lautem|jaco island|liquiçá|liquica|maubara|atauro|ataúro|beloi|vila maumeta|oecusse|oe-cusse|oecussi|ambeno|raeoa|pante macassar|pante makassar|manatuto|laclubar|laleia|cova lima|covalima|suai|bobonaro coast|batugade", "coast beach"],
  ["aileu|ainaro|maubisse|hatubuilico|ramelau|ermera|gleno|letefoho|manufahi|same manufahi|betano|bobonaro|maliana|viqueque|ossu|uatolari", "terraces"],
] };
