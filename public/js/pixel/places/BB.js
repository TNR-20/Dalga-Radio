// What is really around each city or region of BB, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["bridgetown|st michael|saint michael|wildey|black rock|bank hall|eagle hall|belleville|warrens|the garrison|carlisle bay|brighton barbados|bay street|fontabelle|my lord's hill|haggatt hall|cave hill|deacons|brandons|pelican village|bridgetown barbados", "coast beach"],
  ["christ church|oistins|worthing|st lawrence gap|rockley|hastings|dover|maxwell|silver sands|enterprise barbados|graeme hall|sargeant village|top rock|wotton|kingsland|silver hill|accra beach|grantley adams airport|seawell|miami beach barbados", "coast beach"],
  ["st james|saint james|holetown|sandy lane|paynes bay|westmoreland barbados|sunset crest|porters|mount standfast|husbands|gibbs|lower carlton|batts rock", "coast beach"],
  ["st peter|saint peter|speightstown|six men's|six mens|mullins|gibbs bay|farley hill|boscobelle|heywoods|port st charles", "coast beach"],
  ["st lucy|saint lucy|crab hill|river bay|north point|animal flower cave|checker hall|connell town|half moon fort|archer's bay|harrison point", "coast beach"],
  ["st andrew|saint andrew|belleplaine|chalky mount|turner's hall|morgan lewis|cherry tree hill|mount hillaby|hillaby|walkers st andrew|barclays park", "coast beach"],
  ["st joseph|saint joseph|bathsheba|horse hill|cattlewash|hackleton's cliff|andromeda|soup bowl|blackmans|joe's river", "coast beach"],
  ["st john|saint john|four roads|ashford|codrington college|bath barbados|martin's bay|consetts bay|st margaret's|st john barbados|pool st john", "coast beach"],
  ["st philip|saint philip|six cross roads|crane beach|the crane|bottom bay|sam lord's castle|foul bay|bushy park|ragged point|sunbury|oughterson|east point barbados", "coast beach"],
  ["st george|saint george|gun hill|the glebe|glebe|charles rowe bridge|bulkeley|ellerton|rowans|drax hall|market hill|st george barbados|francia|bairds|boarded hall", "coast beach fields"],
  ["st thomas|saint thomas|welchman hall|harrison's cave|harrisons cave|warrens st thomas|redmans|rock hall st thomas|arch hall|sturges|clifton hall|bridgefield|hopewell st thomas|lion castle", "coast beach fields"],
] };
