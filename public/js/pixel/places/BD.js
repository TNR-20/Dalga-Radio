// What is really around each city or region of BD, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields terraces", places: [
  ["dhaka|ঢাকা|dhaka division|dacca|mirpur|uttara|gulshan|dhanmondi|motijheel|mohammadpur|badda|banani|tejgaon|old dhaka|savar|keraniganj|gazipur|গাজীপুর|tongi|narayanganj|নারায়ণগঞ্জ|narsingdi|নরসিংদী|manikganj|মানিকগঞ্জ|munshiganj|মুন্সিগঞ্জ|tangail|টাঙ্গাইল|kishoreganj|কিশোরগঞ্জ|faridpur|ফরিদপুর|gopalganj|গোপালগঞ্জ|madaripur|মাদারীপুর|rajbari|রাজবাড়ী|shariatpur|শরীয়তপুর", "fields terraces"],
  ["chittagong|chattogram|CTG|চট্টগ্রাম|chittagong division|chattogram division|patenga|agrabad|halishahar|sitakunda|anwara", "coast fields"],
  ["cox's bazar|coxs bazar|cox bazar|coxsbazar|cox's bazaar|কক্সবাজার|teknaf|টেকনাফ|inani|himchari|saint martin's island|st martin's island|saint martin|st martin|সেন্ট মার্টিন|maheshkhali|kutubdia|ukhia|ramu", "coast beach"],
  ["chittagong hill tracts|CHT|bandarban|বান্দরবান|rangamati|রাঙ্গামাটি|রাঙামাটি|khagrachari|khagrachhari|খাগড়াছড়ি|kaptai|sajek", "jungle terraces"],
  ["noakhali|নোয়াখালী|maijdee|hatiya|subarnachar|companiganj noakhali", "coast fields terraces"],
  ["feni|ফেনী|lakshmipur|laxmipur|লক্ষ্মীপুর|comilla|cumilla|কুমিল্লা|chandpur|চাঁদপুর|brahmanbaria|ব্রাহ্মণবাড়িয়া", "fields terraces"],
  ["rajshahi|রাজশাহী|rajshahi division|bogra|bogura|বগুড়া|pabna|পাবনা|natore|নাটোর|naogaon|নওগাঁ|chapai nawabganj|chapainawabganj|nawabganj|চাঁপাইনবাবগঞ্জ|joypurhat|জয়পুরহাট|sirajganj|সিরাজগঞ্জ|ishwardi", "fields terraces"],
  ["khulna|খুলনা|khulna division", "fields terraces jungle"],
  ["sundarbans|sundarban|সুন্দরবন|bagerhat|বাগেরহাট|mongla|মোংলা|satkhira|সাতক্ষীরা|shyamnagar", "jungle fields terraces"],
  ["jessore|jashore|যশোর|benapole|jhenaidah|ঝিনাইদহ|magura|মাগুরা|narail|নড়াইল|kushtia|কুষ্টিয়া|chuadanga|চুয়াডাঙ্গা|meherpur|মেহেরপুর", "fields terraces"],
  ["barisal|barishal|বরিশাল|barisal division|barishal division|bhola|ভোলা|pirojpur|পিরোজপুর|jhalokati|jhalakathi|ঝালকাঠি", "fields terraces"],
  ["patuakhali|পটুয়াখালী|kuakata|কুয়াকাটা|barguna|বরগুনা", "coast beach fields terraces"],
  ["sylhet|সিলেট|sylhet division|sunamganj|সুনামগঞ্জ|habiganj|হবিগঞ্জ|jaflong|bholaganj", "terraces fields"],
  ["moulvibazar|maulvibazar|মৌলভীবাজার|sreemangal|srimangal|শ্রীমঙ্গল|lawachara|kamalganj", "terraces jungle"],
  ["rangpur|রংপুর|rangpur division|dinajpur|দিনাজপুর|kurigram|কুড়িগ্রাম|lalmonirhat|লালমনিরহাট|nilphamari|নীলফামারী|saidpur|gaibandha|গাইবান্ধা|thakurgaon|ঠাকুরগাঁও|panchagarh|পঞ্চগড়|tetulia", "fields terraces"],
  ["mymensingh|ময়মনসিংহ|mymensingh division|jamalpur|জামালপুর|netrokona|netrakona|নেত্রকোণা|sherpur|শেরপুর", "fields terraces"],
] };
