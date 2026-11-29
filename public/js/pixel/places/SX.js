// What is really around each city or region of SX, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["philipsburg|great bay|front street|back street|pointe blanche|point blanche|cay bay|little bay|great salt pond|madame estate|south reward|sucker garden|belvedere|over the pond|union farm|zorg en rust|mount william|guana bay|sint maarten|st maarten|saint maarten|sxm", "coast beach"],
  ["lower prince's quarter|lower princes quarter|cole bay|simpson bay|maho|maho beach|cupecoy|mullet bay|beacon hill|princess juliana airport|lowlands|pelican key|indigo bay|simpson bay lagoon", "coast beach"],
  ["upper prince's quarter|upper princes quarter|dutch quarter|st peters|cul de sac|middle region|ebenezer|hope estate|dawn beach|oyster pond", "coast beach"],
  ["saint-martin|saint martin|st martin|marigot|grand case|orient bay|baie orientale|sandy ground|baie nettlé|friar's bay|terres basses|quartier d'orléans|french quarter|anse marcel|cul-de-sac saint-martin|happy bay", "coast beach"],
] };
