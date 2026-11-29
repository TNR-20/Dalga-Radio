// What is really around each city or region of AI, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["the valley|the valley anguilla|valley anguilla|wallblake|clayton j lloyd airport|crocus bay|crocus hill|the quarter|quarter anguilla|stoney ground|george hill|the farrington|farrington|north hill|rey hill|lower valley|upper valley|north side|north side anguilla", "coast beach"],
  ["blowing point|south hill|sandy ground|road bay|sandy hill|rendezvous bay|cove bay|maundays bay|shoal bay west|long bay anguilla|meads bay|barnes bay|west end anguilla|west end village|west end bay|merrywing|cap juluca|south hill village", "coast beach"],
  ["island harbour|east end anguilla|east end village|shoal bay|shoal bay east|sandy hill bay|captain's bay|savannah bay anguilla|junks hole|mount fortune|little harbour anguilla|scrub island anguilla|prickly pear cays|sombrero|dog island", "coast beach"],
] };
