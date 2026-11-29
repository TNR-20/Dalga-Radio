// What is really around each city or region of VI, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["st thomas|saint thomas|charlotte amalie|red hook|frenchtown|bolongo|bolongo bay|magens bay|sapphire beach|coki point|bovoni|anna's retreat|smith bay|water island|hassel island|east end st thomas|crown bay|havensight|lindbergh bay|hull bay|mandahl|frydenhoj|altona|secret harbor|cyril e king airport|honeymoon beach", "coast beach"],
  ["st croix|saint croix|sainte croix|christiansted|frederiksted|kingshill|sion farm|sunny isle|la grande princesse|gallows bay|cane bay|buck island|point udall|east end st croix|estate la reine|mount pellier|salt river|teague bay|cramer park|rainbow beach|sandy point st croix|william's delight|estate profit|grove place|whim|green cay|judith's fancy|annaly|caledonia|henry e rohlsen airport", "coast beach"],
  ["st john|saint john|cruz bay|coral bay|trunk bay|cinnamon bay|maho bay|hawksnest|caneel bay|annaberg|salt pond bay|virgin islands national park|chocolate hole|fish bay|great cruz bay|calabash boom|bordeaux mountain", "coast beach"],
] };
