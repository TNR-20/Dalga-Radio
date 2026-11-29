// What is really around each city or region of KY, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["george town|georgetown cayman|grand cayman|seven mile beach|camana bay|west bay road|south sound|red bay|savannah cayman|smith cove|smith barcadere|snug harbour|crewe road|walkers road|owen roberts airport|south church street|tamarind bay|george town cayman", "coast beach"],
  ["west bay|west bay cayman|hell cayman|barkers|boatswain bay|north west point|birch tree hill|mount pleasant cayman|batabano cayman|cemetery beach", "coast beach"],
  ["bodden town|pease bay|lower valley|beach bay|newlands|pedro st james|pedro castle|spotts|belford estate|savannah", "coast beach"],
  ["north side|north side cayman|rum point|kaibo|cayman kai|old man bay|hutland|starfish point|frank sound", "coast beach"],
  ["east end|east end cayman|colliers|gun bay|high rock cayman|morritt's|wreck of the ten sails|blowholes", "coast beach"],
  ["cayman brac|the brac|brac|stake bay|west end cayman brac|spot bay|creek cayman brac|watering place|cotton tree bay", "coast beach"],
  ["little cayman|blossom village|point of sand|owen island|south hole sound|bloody bay|booby pond", "coast beach"],
] };
