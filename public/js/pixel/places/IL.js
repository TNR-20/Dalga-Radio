// What is really around each city or region of IL, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach fields", places: [
  ["tel aviv|tel aviv-yafo|tel aviv yafo|tel-aviv|telaviv|tel aviv district|jaffa|yafo|תל אביב|תל אביב-יפו|תל-אביב|יפו|gush dan|גוש דן|ramat gan|רמת גן|givatayim|גבעתיים|bnei brak|בני ברק|holon|חולון|bat yam|בת ים|herzliya|herzlia|הרצליה|ramat hasharon|רמת השרון|or yehuda|kiryat ono", "coast beach"],
  ["haifa|haifa district|חיפה|mount carmel|הכרמל|kiryat ata|kiryat bialik|kiryat motzkin|kiryat yam|krayot|הקריות|tirat carmel|nesher|hadera|חדרה|caesarea|קיסריה|zichron yaakov|zikhron ya'akov|zikhron yaakov|atlit|pardes hanna|or akiva|daliyat al-karmel|isfiya", "coast beach forest"],
  ["umm al-fahm|umm al fahm|אום אל-פחם|baqa al-gharbiyye|baqa al gharbiyye|wadi ara|ואדי ערה|harish", "fields"],
  ["central district|center district|center|CENTRAL|hamerkaz|מחוז המרכז|netanya|נתניה|rishon lezion|rishon letzion|ראשון לציון|yavne|יבנה|petah tikva|petach tikva|petah tiqwa|פתח תקווה|kfar saba|כפר סבא|ra'anana|raanana|רעננה|hod hasharon|הוד השרון|rehovot|רחובות|ness ziona|nes ziona|נס ציונה|even yehuda|tayibe", "coast beach fields"],
  ["modi'in|modiin|modiin-maccabim-reut|מודיעין|lod|לוד|ramla|רמלה|rosh haayin|rosh ha'ayin|ראש העין|shoham|elad|אלעד|gedera|beit dagan", "fields"],
  ["jerusalem|jerusalém|jerusalén|jérusalem|jerusalem district|yerushalayim|ירושלים|al quds|al-quds|القدس|beit shemesh|בית שמש|mevaseret zion|מבשרת ציון|abu gosh|ein karem|talpiot|givat shaul|ramot|pisgat zeev|gilo", "forest desert"],
  ["ma'ale adumim|maale adumim|מעלה אדומים|kfar adumim|dead sea|ים המלח|ein gedi|עין גדי|masada|מצדה|arad|ערד|ein bokek|judean desert|מדבר יהודה", "desert"],
  ["judea and samaria|yehuda veshomron|יהודה ושומרון|ariel|אריאל|karnei shomron|kedumim|elkana|immanuel|shilo|gush etzion|גוש עציון|efrat|אפרת|beitar illit|ביתר עילית|modiin illit|מודיעין עילית|kiryat arba|קריית ארבע", "fields"],
  ["southern district|south district|hadarom|מחוז הדרום|negev|הנגב|נגב", "desert fields"],
  ["beersheba|beer sheva|be'er sheva|beersheva|באר שבע|dimona|דימונה|mitzpe ramon|מצפה רמון|yeruham|ירוחם|rahat|רהט|meitar|lehavim|sde boker", "desert"],
  ["sderot|שדרות|netivot|נתיבות|ofakim|אופקים|kiryat gat|קריית גת|kiryat malakhi|קריית מלאכי|eshkol|sha'ar hanegev", "fields desert"],
  ["ashdod|אשדוד|ashkelon|אשקלון|nitzan|zikim", "coast beach"],
  ["eilat|elat|אילת|eilot|coral beach eilat", "coast beach desert"],
  ["arava|arabah|ערבה|yotvata|יטבתה|timna|hatzeva", "desert"],
  ["northern district|north district|hatzafon|מחוז הצפון|galilee|galil|הגליל|גליל|nazareth|נצרת|nof hagalil|nazareth illit|נוף הגליל|afula|עפולה|tiberias|טבריה|safed|tzfat|zefat|צפת|karmiel|כרמיאל|kiryat shmona|קריית שמונה|beit she'an|beit shean|בית שאן|migdal haemek|מגדל העמק|ma'alot-tarshiha|maalot|shfaram|shefa-'amr|sakhnin|yokneam|יקנעם|rosh pina|jezreel valley|emek yizrael|עמק יזרעאל|sea of galilee|kinneret|כנרת", "fields forest"],
  ["nahariya|נהריה|akko|עכו|shavei zion|rosh hanikra|ראש הנקרה|achziv", "coast beach"],
  ["golan|golan heights|רמת הגולן|גולן|katzrin|קצרין|mount hermon|hermon|חרמון|majdal shams|mas'ade|ein qiniyye|neve ativ", "snow fields"],
] };
