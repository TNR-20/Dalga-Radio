// What is really around each city or region of BN, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach jungle", places: [
  ["brunei-muara|brunei muara|bandar seri begawan|BSB|bandar|kampong ayer|gadong|kiulap|muara|serasa|jerudong|berakas|sengkurong|lambak", "coast beach jungle"],
  ["belait|kuala belait|seria|lumut|sungai liang|labi", "coast beach jungle"],
  ["tutong|pekan tutong|tasek merimbun|lamunin", "coast beach jungle"],
  ["temburong|bangar|ulu temburong|batang duri", "jungle"],
] };
