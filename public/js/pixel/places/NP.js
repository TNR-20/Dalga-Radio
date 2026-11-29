// What is really around each city or region of NP, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "terraces forest snow", places: [
  ["koshi|kosi|koshi province|province 1|province no 1|pradesh 1|कोशी|कोशी प्रदेश|प्रदेश नं १|biratnagar|बिराटनगर|विराटनगर|mechi|मेची", "fields terraces forest"],
  ["madhesh|madhesh province|madhes|province 2|province no 2|pradesh 2|मधेश|मधेश प्रदेश|janakpur|janakpurdham|जनकपुर|जनकपुरधाम|janakpur zone", "fields terraces"],
  ["bagmati|bagmati province|province 3|province no 3|pradesh 3|बागमती|बागमती प्रदेश", "terraces snow forest"],
  ["gandaki|gandaki province|province 4|province no 4|gandaki pradesh|गण्डकी|गण्डकी प्रदेश|गंडकी|pokhara|पोखरा|kaski|कास्की|lekhnath|sarangkot|phewa", "terraces snow forest"],
  ["lumbini|lumbini province|province 5|province no 5|लुम्बिनी|लुम्बिनी प्रदेश|deukhuri|rapti|rapti zone|राप्ती", "fields terraces forest"],
  ["karnali|karnali province|province 6|province no 6|कर्णाली|कर्णाली प्रदेश|surkhet|सुर्खेत|birendranagar|वीरेन्द्रनगर|बीरेन्द्रनगर|dailekh|दैलेख|jajarkot|जाजरकोट|salyan|सल्यान|western rukum|rukum|रुकुम|kalikot|कालिकोट", "terraces forest snow"],
  ["sudurpashchim|sudurpaschim|sudur paschim|sudurpashchim province|far western|far-western|far west nepal|province 7|province no 7|सुदूरपश्चिम|सुदूरपश्चिम प्रदेश|seti zone|mahakali|महाकाली", "fields terraces forest"],
  ["kathmandu|kathmandu valley|KTM|काठमाडौं|काठमाडौँ|काठमान्डु|lalitpur|ललितपुर|patan|पाटन|bhaktapur|भक्तपुर|kirtipur|कीर्तिपुर|thamel|baneshwor|new baneshwor|koteshwor|kalanki|chabahil|boudha|maharajgunj|budhanilkantha|tokha|madhyapur thimi|thimi|godawari lalitpur|nagarkot", "terraces snow forest"],
  ["jhapa|झापा|damak|दमक|birtamod|बिर्तामोड|mechinagar|kakarbhitta|bhadrapur|morang|मोरङ|sunsari|सुनसरी|itahari|इटहरी|inaruwa|saptari|सप्तरी|rajbiraj|राजविराज|siraha|सिराहा|lahan|लहान|udayapur|उदयपुर|gaighat|triyuga", "fields terraces"],
  ["dhanusha|dhanusa|धनुषा|mahottari|महोत्तरी|jaleshwar|जलेश्वर|sarlahi|सर्लाही|malangwa|मलंगवा|rautahat|रौतहट|bara|बारा|kalaiya|कलैया|simara|jitpur simara|parsa|पर्सा|birgunj|birganj|वीरगञ्ज|बीरगंज|narayani|नारायणी", "fields terraces"],
  ["chitwan|chitawan|चितवन|bharatpur|भरतपुर|sauraha|narayangadh|narayangarh|ratnanagar|tandi|madi chitwan", "fields terraces jungle"],
  ["nawalparasi|नवलपरासी|nawalpur|kawasoti|parasi|ramgram|rupandehi|रुपन्देही|butwal|बुटवल|bhairahawa|भैरहवा|siddharthanagar|सिद्धार्थनगर|tilottama|kapilvastu|kapilbastu|कपिलवस्तु|taulihawa|dang|दाङ|ghorahi|घोराही|tulsipur|तुलसीपुर|banke|बाँके|nepalgunj|nepalganj|नेपालगञ्ज|नेपालगंज|kohalpur|bheri|bheri zone", "fields terraces"],
  ["bardiya|bardia|बर्दिया|gulariya|bardiya national park|chitwan national park|shuklaphanta|parsa national park", "fields terraces jungle"],
  ["kailali|कैलाली|dhangadhi|dhangadi|धनगढी|tikapur|godawari kailali|lamki|kanchanpur|कञ्चनपुर|mahendranagar|महेन्द्रनगर|bhimdatta|भीमदत्त", "fields terraces"],
  ["makwanpur|makawanpur|मकवानपुर|hetauda|हेटौंडा|हेटौडा|sindhuli|सिन्धुली|kamalamai", "terraces forest fields"],
  ["ilam|इलाम|panchthar|पाँचथर|phidim|terhathum|tehrathum|तेह्रथुम|dhankuta|धनकुटा|bhojpur|भोजपुर|khotang|खोटाङ|okhaldhunga|ओखलढुंगा|dharan|धरान", "terraces forest"],
  ["ramechhap|रामेछाप|kavrepalanchok|kavre|kabhre|काभ्रेपलाञ्चोक|dhulikhel|धुलिखेल|banepa|बनेपा|panauti|nuwakot|नुवाकोट|bidur|dhading|धादिङ|chautara", "terraces forest"],
  ["lamjung|लमजुङ|besisahar|tanahun|tanahu|तनहुँ|damauli|byas|syangja|स्याङ्जा|putalibazar|waling|parbat|kushma|baglung|बागलुङ|gulmi|गुल्मी|tamghas|arghakhanchi|अर्घाखाँची|sandhikharka|palpa|पाल्पा|tansen|तानसेन|pyuthan|प्युठान|rolpa|रोल्पा|liwang|eastern rukum", "terraces forest"],
  ["achham|अछाम|mangalsen|doti|डोटी|dipayal|silgadhi|dadeldhura|डडेलधुरा|amargadhi|baitadi|बैतडी", "terraces forest"],
  ["taplejung|ताप्लेजुङ|kanchenjunga|sankhuwasabha|संखुवासभा|khandbari|makalu|solukhumbu|सोलुखुम्बु|salleri|khumbu|everest|sagarmatha|सगरमाथा|namche|namche bazaar|lukla|dolakha|दोलखा|charikot|jiri|sindhupalchok|सिन्धुपाल्चोक|rasuwa|रसुवा|dhunche|langtang|gorkha|गोर्खा|गोरखा|myagdi|म्याग्दी|beni|dhaulagiri|धौलागिरी|annapurna|darchula|दार्चुला|bajhang|बझाङ|chainpur bajhang|bajura|बाजुरा|martadi|jumla|जुम्ला|mugu|मुगु|gamgadhi|rara", "snow forest terraces"],
  ["mustang|मुस्ताङ|jomsom|lo manthang|muktinath|manang|मनाङ|chame|dolpa|डोल्पा|dunai|humla|हुम्ला|simikot", "snow"],
] };
