// What is really around each city or region of KR, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "forest snow fields", places: [
  ["seoul|서울|gangnam|강남|hongdae|itaewon|jongno|mapo|songpa|yeouido", "snow forest"],
  ["gyeonggi|kyonggi|gyeonggi-do|경기도|suwon|수원|seongnam|성남|goyang|고양|yongin|용인|bucheon|부천|ansan|안산|anyang|안양|namyangju|hwaseong|화성|paju|파주|uijeongbu|의정부|gimpo|김포|pyeongtaek|평택|siheung|gwangmyeong|hanam|guri|osan|icheon|yangpyeong|gapyeong|pocheon|ilsan", "snow forest fields"],
  ["incheon|inchon|인천|songdo|ganghwa|강화|yeongjong|bupyeong", "coast snow fields"],
  ["gangwon|kangwon|강원|강원도|chuncheon|춘천|wonju|원주|pyeongchang|평창|hongcheon|cheorwon|inje|jeongseon|taebaek|yanggu|hwacheon|seorak|seoraksan|설악산", "snow forest fields"],
  ["gangneung|kangnung|강릉|sokcho|속초|donghae|동해|samcheok|삼척|yangyang|goseong gangwon", "coast snow forest"],
  ["chungcheongbuk|chungbuk|north chungcheong|충청북도|충북|cheongju|청주|chungju|충주|jecheon|제천|danyang|boeun|okcheon|eumseong|jincheon|goesan", "snow forest fields"],
  ["chungcheongnam|chungnam|south chungcheong|충청남도|충남|cheonan|천안|asan|아산|gongju|공주|nonsan|hongseong|buyeo|부여|gyeryong|yesan|cheongyang|geumsan", "fields forest snow"],
  ["boryeong|보령|taean|태안|seosan|서산|dangjin|당진|seocheon", "coast fields"],
  ["daejeon|taejon|대전|yuseong", "forest fields snow"],
  ["sejong|세종", "fields forest"],
  ["jeollabuk|jeonbuk|north jeolla|chollabuk|전라북도|전북|jeonju|chonju|전주|iksan|익산|jeongeup|정읍|namwon|남원|gimje|wanju|muju|무주|jinan jeonbuk|imsil|sunchang|gochang", "fields forest snow"],
  ["gunsan|kunsan|군산|buan|부안", "coast fields"],
  ["gwangju|kwangju|광주", "fields forest snow"],
  ["jeollanam|jeonnam|south jeolla|chollanam|전라남도|전남|mokpo|목포|yeosu|여수|suncheon|순천|gwangyang|광양|naju|나주|muan|무안|damyang|담양|boseong|보성|haenam|해남|wando|완도|jindo|진도|goheung|gangjin|yeongam", "coast fields forest"],
  ["gyeongsangbuk|gyeongbuk|north gyeongsang|kyongsangbuk|경상북도|경북|andong|안동|gyeongju|kyongju|경주|gumi|구미|gimcheon|김천|yeongju|영주|sangju|상주|mungyeong|문경|gyeongsan|yeongcheon|cheongdo|seongju|chilgok|bonghwa", "fields forest snow"],
  ["pohang|포항|ulleung|ulleungdo|울릉도|uljin|울진|yeongdeok|영덕", "coast forest"],
  ["daegu|taegu|대구|suseong|dalseong", "fields forest"],
  ["gyeongsangnam|gyeongnam|south gyeongsang|kyongsangnam|경상남도|경남|changwon|창원|masan|마산|jinhae|진해|gimhae|김해|jinju|진주|tongyeong|통영|geoje|거제|yangsan|양산|sacheon|miryang|밀양|namhae|남해|hadong|geochang|hamyang", "coast forest fields"],
  ["busan|pusan|부산|haeundae|해운대|gwangalli|seomyeon|nampo|gijang", "coast"],
  ["ulsan|울산|ulju", "coast"],
  ["jeju|cheju|제주|jejudo|제주도|seogwipo|서귀포|hallasan|한라산|aewol|udo", "coast beach forest fields snow"],
] };
