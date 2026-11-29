// What is really around each city or region of AW, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["oranjestad|oranjestad west|oranjestad oost|oranjestad-west|oranjestad-oost|eagle beach|druif|tanki leendert|madiki|renaissance island|mon plaisir|companashi|sividivi|queen beatrix airport", "coast beach"],
  ["noord|noord aruba|palm beach|palm beach aruba|malmok|arashi|california lighthouse|alto vista|westpunt aruba|boca catalina|hadicurari|fisherman's huts|tanki flip|moko|bubali", "coast beach"],
  ["paradera|piedra plat|casibari|ayo|ayo rock formations|hooiberg|bushiri|paradera aruba", "coast beach"],
  ["santa cruz|santa cruz aruba|arikok|arikok national park|fontein|miralamar|boca prins|dos playa|cunucu|jamanota|urataka", "coast beach"],
  ["san nicolas|san nicolaas|sint nicolaas|baby beach|rodgers beach|seroe colorado|lago colony|boca grandi|zeppenfeldstraat|brazil aruba|cura cabai", "coast beach"],
  ["savaneta|pos chikito|mangel halto|balashi|spaans lagoen|spanish lagoon|commandeursbaai|jaburibari|frenchman's pass|brisas del mar aruba", "coast beach"],
] };
