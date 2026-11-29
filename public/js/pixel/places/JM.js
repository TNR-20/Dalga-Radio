// What is really around each city or region of JM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["kingston|kingston jamaica|new kingston|half way tree|halfway tree|port royal|downtown kingston|liguanea|cross roads|harbour view|constant spring|norbrook|barbican|mona|papine|august town|hope road|molynes road|lyndhurst road|surrey|surrey county|palisadoes|norman manley airport|waterhouse|trench town|rockfort|catherine's peak|catherines peak|cooper's hill|coopers hill", "coast beach"],
  ["st andrew|saint andrew|st andrew jamaica|stony hill|red hills|gordon town|manor park|meadowbrook|duhaney park|havendale|jacks hill|golden spring|lawrence tavern", "coast beach"],
  ["blue mountains|blue mountain|blue mountain peak|newcastle jamaica|newcastle|holywell|hardwar gap|irish town|mavis bank|hagley gap|strawberry hill|clydesdale", "forest"],
  ["st thomas|saint thomas|st thomas jamaica|morant bay|yallahs|bath st thomas|seaforth|port morant|golden grove|lyssons|white horses|morant point|bull bay", "coast beach"],
  ["portland|portland jamaica|port antonio|buff bay|boston bay|long bay portland|manchioneal|hope bay|frenchman's cove|blue lagoon|reach falls|rio grande jamaica|navy island|winnifred beach|fairy hill|moore town|john crow mountains|millbank", "coast beach jungle"],
  ["st mary|saint mary|st mary jamaica|port maria|annotto bay|oracabessa|highgate|galina|robin's bay|robins bay|islington|richmond st mary|boscobel|james bond beach|gayle|retreat st mary", "coast beach"],
  ["st ann|saint ann|st ann jamaica|st ann's bay|ocho rios|runaway bay|discovery bay|brown's town|browns town|moneague|claremont st ann|nine mile|dunn's river|dunns river|mammee bay|priory|lime hall|cave valley", "coast beach"],
  ["trelawny|falmouth|falmouth jamaica|duncans|clark's town|wakefield|rock trelawny|martha brae|glistening waters|salt marsh|stewart town|wait-a-bit", "coast beach"],
  ["cockpit country|albert town|ulster spring|windsor trelawny|troy jamaica|accompong", "jungle"],
  ["st james|saint james|st james jamaica|montego bay|mobay|mo bay|rose hall|ironshore|anchovy|montpelier|adelphi|cambridge st james|reading|doctor's cave|hip strip|sangster airport|catadupa|cornwall county|cornwall jamaica", "coast beach"],
  ["hanover|hanover jamaica|lucea|green island|hopewell|sandy bay|tryall|negril hanover|mosquito cove|cascade hanover", "coast beach"],
  ["westmoreland|savanna-la-mar|savanna la mar|sav-la-mar|sav la mar|negril|seven mile beach negril|bluefields|bluefields jamaica|whitehouse|grange hill|frome|little london|white house|belmont westmoreland|ferris cross|bethel town|darliston", "coast beach"],
  ["st elizabeth|saint elizabeth|st elizabeth jamaica|black river|treasure beach|lacovia|middle quarters|ys falls|y s falls|balaclava|malvern|bull savanna|pedro plains|southfield|appleton|siloah|great bay st elizabeth|parottee", "coast beach fields"],
  ["santa cruz|santa cruz jamaica|santa cruz st elizabeth", "fields"],
  ["manchester|manchester jamaica|mandeville|christiana|porus|spaldings|williamsfield|mile gully|newport manchester|alligator pond|cross keys|knockpatrick|middlesex|middlesex county", "fields"],
  ["clarendon|may pen|chapelton|frankfield|lionel town|hayes|four paths|rocky point clarendon|salt river|york town|kellits|denbigh|milk river|osbourne store", "fields"],
  ["st catherine|saint catherine|st catherine jamaica|portmore|greater portmore|old harbour|old harbour bay|spanish town|hellshire|braeton|gregory park|sligoville|point hill|caymanas|naggo head|waterford|independence city|bridgeport|edgewater|innswood|fort clarence", "coast beach fields"],
  ["linstead|bog walk|ewarton|guanaboa vale|riversdale|lluidas vale|st thomas ye vale", "fields"],
] };
