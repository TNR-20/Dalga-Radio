// What is really around each city or region of PH, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["metro manila|metropolitan manila|NCR|national capital region|kamaynilaan|manila|maynila|intramuros|ermita|malate|tondo|binondo|pasay|pasay city|parañaque|paranaque|las piñas|las pinas|navotas|malabon|caloocan|manila bay", "coast"],
  ["quezon city|QC|lungsod quezon|diliman|cubao|novaliches|pasig|pasig city|marikina|mandaluyong|makati|makati city|muntinlupa|alabang|valenzuela|taguig|bonifacio global city|BGC|pateros|ortigas", ""],
  ["cordillera|cordillera administrative region|CAR|baguio|baguio city|benguet|la trinidad|ifugao|banaue|batad|mountain province|bontoc|sagada|kalinga|tabuk|abra|bangued|apayao|kiangan", "terraces forest"],
  ["ilocos|ilocos region|ilocos norte|ilocos sur|laoag|vigan|candon|pagudpud|la union|san juan la union|bauang|pangasinan|dagupan|alaminos|hundred islands|lingayen|urdaneta", "coast beach fields"],
  ["cagayan valley|cagayan|tuguegarao|isabela|ilagan|cauayan|santiago isabela|nueva vizcaya|bayombong|solano|quirino", "fields terraces"],
  ["batanes|basco|itbayat", "coast fields"],
  ["central luzon|pampanga|angeles|angeles city|clark|san fernando pampanga|mabalacat|bulacan|malolos|meycauayan|san jose del monte|tarlac|tarlac city|nueva ecija|cabanatuan|gapan|muñoz", "terraces"],
  ["zambales|olongapo|subic|iba zambales|bataan|balanga|mariveles|aurora|baler", "coast beach"],
  ["calabarzon|batangas|batangas city|lipa|tanauan|nasugbu|anilao|cavite|bacoor|imus|dasmariñas|dasmarinas|general trias|kawit|quezon province|quezon|lucena|tayabas", "coast beach"],
  ["laguna|calamba|san pablo|los baños|los banos|biñan|binan|cabuyao|rizal|antipolo|cainta|taytay|tagaytay", "terraces"],
  ["mimaropa|mindoro|oriental mindoro|occidental mindoro|calapan|puerto galera|san jose occidental mindoro|marinduque|boac|romblon", "coast beach"],
  ["palawan|puerto princesa|el nido|coron|busuanga|san vicente palawan", "coast beach jungle"],
  ["bicol|bicol region|albay|legazpi|legaspi|daraga|mayon|sorsogon|catanduanes|virac|masbate|camarines norte|daet|caramoan", "coast beach terraces"],
  ["camarines sur|naga|naga city|iriga|pili", "terraces"],
  ["western visayas|iloilo|iloilo city|aklan|kalibo|boracay|caticlan|antique|san jose de buenavista|capiz|roxas city|guimaras", "coast beach"],
  ["negros island region|negros|negros occidental|bacolod|bacolod city|silay|talisay negros|negros oriental|dumaguete|siquijor", "coast beach"],
  ["central visayas|cebu|cebu city|sugbo|mandaue|lapu-lapu|lapulapu|mactan|talisay cebu|toledo city|danao|moalboal|oslob|bohol|tagbilaran|panglao|chocolate hills", "coast beach"],
  ["eastern visayas|leyte|tacloban|ormoc|samar|northern samar|eastern samar|catbalogan|calbayog|borongan|catarman|biliran|southern leyte|maasin", "coast beach"],
  ["zamboanga peninsula|zamboanga|zamboanga city|zamboanga del norte|zamboanga del sur|zamboanga sibugay|dipolog|dapitan|pagadian|ipil", "coast beach"],
  ["northern mindanao|misamis oriental|cagayan de oro|CDO|gingoog|misamis occidental|ozamiz|oroquieta|camiguin|lanao del norte|iligan", "coast beach"],
  ["bukidnon|malaybalay|valencia bukidnon|manolo fortich|kitanglad", "fields jungle"],
  ["davao|davao region|davao city|dabaw|davao del norte|tagum|davao del sur|digos|davao oriental|mati|davao de oro|compostela valley|davao occidental|samal|island garden city of samal|mount apo|mt apo", "coast beach jungle"],
  ["general santos|gensan|sarangani|alabel|glan", "coast beach"],
  ["soccsksargen|south cotabato|koronadal|marbel|lake sebu|cotabato|north cotabato|kidapawan|sultan kudarat|tacurong|isulan", "jungle"],
  ["caraga|agusan|agusan del norte|agusan del sur|butuan|surigao|surigao del norte|surigao del sur|surigao city|siargao|general luna|tandag|bislig|dinagat|dinagat islands|bayugan", "coast beach jungle"],
  ["bangsamoro|BARMM|ARMM|maguindanao|cotabato city|basilan|isabela de basilan|lamitan|sulu|jolo|tawi-tawi|tawi tawi|bongao", "coast beach jungle"],
  ["lanao del sur|marawi|lake lanao", "jungle"],
  ["luzon|visayas|philippines|pilipinas", "coast beach"],
  ["mindanao", "coast beach jungle"],
] };
