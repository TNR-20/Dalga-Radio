// What is really around each city or region of WS, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["apia|upolu|tuamasaga|faleata|vaitele|vailima|matautu|mulinu'u|mulinuu|falealili|siumu|safata", "coast beach"],
  ["a'ana|aana|leulumoega|faleolo|faleasiu|aiga-i-le-tai|aiga i le tai|mulifanua|manono|apolima|atua|lalomanu|lufilufi|aleipata|lepa|va'a-o-fonoti|vaa o fonoti|samamea|falefa", "coast beach"],
  ["savai'i|savaii|salelologa|fa'asaleleaga|faasaleleaga|gaga'emauga|gagaemauga|gaga'ifomauga|gagaifomauga|vaisigano|asau|satupa'itea|satupaitea|palauli|safotu|manase|falealupo|puapua|tuasivi", "coast beach"],
] };
