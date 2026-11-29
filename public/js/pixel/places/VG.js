// What is really around each city or region of VG, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["tortola|road town|roadtown|wickham's cay|wickhams cay|purcell estate|east end tortola|long look|carrot bay|cane garden bay|brewers bay|sea cows bay|nanny cay|west end tortola|soper's hole|sopers hole|fat hogs bay|beef island|trellis bay|josiah's bay|apple bay|smuggler's cove|baughers bay|huntums ghut|sage mountain|frenchman's cay|great camanoe|scrub island|lambert bay|pockwood pond|cappoons bay|terrance b lettsome airport", "coast beach"],
  ["virgin gorda|spanish town|spanish town bvi|the valley|the valley virgin gorda|the baths|north sound|gun creek|leverick bay|savannah bay|mahoe bay|little dix|biras creek|saba rock|necker island|mosquito island|prickly pear|bitter end|nail bay|copper mine", "coast beach"],
  ["jost van dyke|great harbour|white bay|white bay jost van dyke|sandy cay|little jost van dyke|diamond cay|foxy's", "coast beach"],
  ["anegada|the settlement|setting point|loblolly bay|cow wreck beach|pomato point|flash of beauty", "coast beach"],
  ["norman island|peter island|cooper island|ginger island|salt island|the indians|deadman's bay|marina cay|guana island|great thatch", "coast beach"],
] };
