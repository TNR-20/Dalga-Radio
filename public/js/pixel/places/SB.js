// What is really around each city or region of SB, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach jungle", places: [
  ["honiara|honiara city|guadalcanal|guadalcanal province|white river|kukum|point cruz|tenaru|aola|lungga|lunga|marau|avu avu", "coast beach jungle"],
  ["malaita|malaita province|auki|langa langa|lau lagoon|atori|afio|maluu|malu'u", "coast beach jungle"],
  ["western province solomon|western province solomons|western solomons|gizo|munda|new georgia|noro|seghe|ranongga|vella lavella|kolombangara|marovo|rendova|choiseul|choiseul province|taro island|sasamunga|isabel|isabel province|santa isabel|buala", "coast beach jungle"],
  ["central province solomon|central province solomons|central islands|tulagi|nggela|florida islands|savo|russell islands|yandina|makira|makira-ulawa|makira ulawa|san cristobal|kirakira|ulawa|temotu|temotu province|lata|santa cruz islands|nendo|reef islands|tikopia|anuta|rennell|bellona|rennell and bellona|tigoa", "coast beach jungle"],
] };
