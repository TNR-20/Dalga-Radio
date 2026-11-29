// What is really around each city or region of MY, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "jungle", places: [
  ["kuala lumpur|KL|wilayah persekutuan kuala lumpur|federal territory of kuala lumpur|bukit bintang|cheras|kepong|setapak|bangsar|sentul|wangsa maju", "jungle"],
  ["putrajaya|cyberjaya", "jungle"],
  ["labuan|wilayah persekutuan labuan", "coast beach"],
  ["selangor|shah alam|petaling jaya|PJ|subang jaya|subang|kajang|sepang|rawang|bangi|puchong|ampang|gombak|seri kembangan|semenyih|selayang|batu caves|hulu selangor", "jungle"],
  ["klang|port klang|pelabuhan klang|kuala selangor|sekinchan|morib|sabak bernam|banting|tanjung karang", "coast"],
  ["johor|johore|johor bahru|johor baharu|JB|iskandar puteri|nusajaya|pasir gudang|batu pahat|muar|kluang|segamat|desaru|mersing|pontian|kulai|kota tinggi|pengerang|tangkak", "coast beach jungle"],
  ["kedah|alor setar|alor star|sungai petani|kulim|jitra|pendang|yan kedah|baling", "terraces jungle"],
  ["langkawi|kuah|pantai cenang", "coast beach jungle"],
  ["kelantan|kota bharu|kota baru kelantan|pasir mas|tumpat|bachok|tanah merah kelantan|gua musang|machang|kuala krai", "coast beach jungle"],
  ["melaka|malacca|alor gajah|jasin|ayer keroh|klebang", "coast beach"],
  ["negeri sembilan|seremban|nilai|kuala pilah|rembau|jempol|tampin", "jungle"],
  ["port dickson", "coast beach"],
  ["pahang|kuantan|cherating|tioman|pulau tioman|rompin|kemaman pahang", "coast beach jungle"],
  ["cameron highlands|tanah rata|brinchang|genting|genting highlands|fraser's hill|bukit tinggi|temerloh|bentong|raub|jerantut|taman negara|kuala lipis|mentakab", "jungle"],
  ["penang|pulau pinang|pinang|george town|georgetown|butterworth|bayan lepas|bukit mertajam|seberang perai|batu ferringhi|tanjung bungah|gelugor|balik pulau", "coast beach"],
  ["perak|ipoh|taiping|teluk intan|kuala kangsar|kampar|batu gajah|tapah|gerik|sitiawan|parit buntar|tanjung malim", "jungle"],
  ["lumut|pangkor|pulau pangkor|manjung|teluk batik", "coast beach"],
  ["perlis|kangar|arau|padang besar|kuala perlis", "terraces"],
  ["sabah|kota kinabalu|KK|sandakan|tawau|lahad datu|semporna|kudat|keningau|kinabalu|mount kinabalu|ranau|beaufort|papar|sipitang|kinabatangan|danum valley|penampang|putatan|tuaran", "coast beach jungle"],
  ["sarawak|miri|sibu|bintulu|mukah|sri aman|limbang|kapit|sarikei|betong|lawas|niah|mulu|gunung mulu|samarahan|serian|bau", "jungle coast"],
  ["kuching|kucing|santubong|bako", "jungle"],
  ["terengganu|trengganu|kuala terengganu|kemaman|chukai|dungun|redang|pulau redang|perhentian|besut|marang|kerteh|setiu|kenyir", "coast beach jungle"],
  ["malaysia|semenanjung|peninsular malaysia|malaya", "jungle"],
  ["borneo", "jungle"],
] };
