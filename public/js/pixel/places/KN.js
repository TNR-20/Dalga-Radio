// What is really around each city or region of KN, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["st kitts|saint kitts|st christopher|saint christopher|basseterre|st george basseterre|saint george basseterre|st peter basseterre|saint peter basseterre|frigate bay|south frigate bay|cockleshell bay|south friars bay|friars bay|timothy hill|bird rock|conaree|new town basseterre|mckinnon's|ponds pasture|port zante|bayford's|buckley's|monkey hill|irish town basseterre|robert l bradshaw airport", "coast beach"],
  ["christ church nichola town|nichola town|molineux|ottley's|lodge project", "coast beach"],
  ["saint anne sandy point|st anne sandy point|sandy point|sandy point town|brimstone hill|fig tree kitts|newton ground|fort thomas", "coast beach"],
  ["saint john capisterre|st john capisterre|capisterre|dieppe bay|dieppe bay town|saddlers|parsons ground", "coast beach"],
  ["saint mary cayon|st mary cayon|cayon|spooners|lodge village|cranstoun", "coast beach"],
  ["saint paul capisterre|st paul capisterre|st pauls kitts|sadlers", "coast beach"],
  ["saint thomas middle island|st thomas middle island|middle island|old road|old road town|half way tree kitts|verchild's|challengers|lamberts|romney manor|caribelle batik", "coast beach"],
  ["mount liamuiga|liamuiga|wingfield estate|st kitts rainforest", "jungle"],
  ["trinity palmetto point|palmetto point|boyd's|west farm|stone fort|bloody point", "coast beach"],
  ["nevis|charlestown|st paul charlestown|saint paul charlestown|pinney's beach|pinneys beach|cades bay nevis|four seasons nevis|vance w amory airport", "coast beach"],
  ["st george gingerland|saint george gingerland|gingerland|zetlands|fothergills|rawlins|morning star nevis", "coast beach"],
  ["st james windward|saint james windward|newcastle nevis|butlers|brick kiln|nevis peak", "coast beach"],
  ["st john figtree|saint john figtree|figtree|fig tree nevis|brown hill|camps nevis|jessups", "coast beach"],
  ["st thomas lowland|saint thomas lowland|cotton ground|oualie|oualie beach|hamilton nevis", "coast beach"],
] };
