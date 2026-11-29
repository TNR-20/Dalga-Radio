// What is really around each city or region of IM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields", places: [
  ["douglas|douglas isle of man|doolish|onchan|kione droghad|braddan|union mills|strang|middle sheading|santon|marown|glen vine|baldrine|garwick|quarterbridge|pulrose|governor's hill|willaston", "coast fields"],
  ["ramsey|rhumsaa|ayre|ayre sheading|garff|garff sheading|laxey|laxey wheel|lonan|maughold|jurby|sulby|lezayre|ballaugh|snaefell|point of ayre|bride village|andreas village|glen auldyn|dhoon|lhen", "coast fields"],
  ["peel|purt ny h-inshey|glenfaba|glenfaba sheading|michael sheading|kirk michael|german parish|patrick parish|st john's|st. john's isle of man|tynwald hill|foxdale|glen maye|dalby|niarbyl|glen helen|cronk-y-voddy|ballacraine", "coast fields"],
  ["castletown|balley chashtal|rushen|rushen sheading|port erin|purt chiarn|port st mary|purt le moirrey|ballasalla|malew|arbory|colby isle of man|cregneash|ronaldsway|calf of man|derbyhaven|langness|ballabeg", "coast fields"],
  ["isle of man|ellan vannin|mannin|manx|isle of mann|iom|insula monapia", "coast fields"],
] };
