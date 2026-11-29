// What is really around each city or region of CR, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields jungle", places: [
  ["san josé|san jose|san josé costa rica|escazú|escazu|desamparados|curridabat|santa ana|goicoechea|guadalupe goicoechea|tibás|tibas|moravia|coronado|vázquez de coronado|pavas|hatillo|alajuelita|aserrí|aserri|montes de oca|san pedro de montes de oca|rohrmoser|puriscal|santiago de puriscal|tarrazú|tarrazu|santa maría de dota|san marcos de tarrazú|león cortés|ciudad colón|turrubares|la uruca|paso ancho|barrio amón|los yoses|san francisco de dos ríos|pérez zeledón|perez zeledon|san isidro del general|san isidro de el general", "fields jungle"],
  ["alajuela|san ramón|san ramon|grecia|atenas|naranjo|palmares|poás|poas|orotina|sarchí|sarchi|valverde vega|zarcero|alfaro ruiz|río cuarto|el coyol|la garita|aeropuerto juan santamaría|san carlos|ciudad quesada|la fortuna|arenal|volcán arenal|upala|los chiles|guatuso|aguas zarcas|santa rosa de pocosol|pocosol|la tigra", "fields jungle"],
  ["heredia|santo domingo de heredia|barva|san rafael de heredia|san pablo de heredia|santa bárbara de heredia|san isidro de heredia|belén|belén heredia|san antonio de belén|flores heredia|san joaquín de flores|sarapiquí|sarapiqui|puerto viejo de sarapiquí|la virgen de sarapiquí|horquetas|braulio carrillo", "fields jungle"],
  ["cartago|paraíso de cartago|la unión de cartago|tres ríos|tres rios|oreamuno|pacayas|orosi|valle de orosi|el guarco|tejar del guarco|alvarado|tierra blanca|irazú|irazu|ujarrás|cachí|san rafael de oreamuno|prusia", "forest fields"],
  ["turrialba|la suiza|santa teresita|juan viñas|tucurrique|pejibaye|jiménez cartago", "fields jungle"],
  ["guanacaste|liberia|nicoya|santa cruz|santa cruz guanacaste|tamarindo|playas del coco|el coco|sámara|samara|nosara|cañas|tilarán|tilaran|bagaces|filadelfia|la cruz|abangares|las juntas|hojancha|nandayure|papagayo|playa hermosa|flamingo|playa flamingo|conchal|brasilito|playa grande|playa avellanas|junquillal|ostional|diriá|playa panamá|ocotal|rincón de la vieja|bahía salinas|cuajiniquil|carmona|santa cruz de guanacaste", "coast beach fields"],
  ["puntarenas|puntarenas centro|el roble|chacarita|esparza|caldera|puerto caldera|jacó|jaco|garabito|playa herradura|parrita|montezuma|santa teresa|mal país|malpais|cóbano|paquera|tambor|isla tortuga|isla chira|lepanto|jicaral|montes de oro|isla del coco", "coast beach"],
  ["quepos|manuel antonio|uvita|dominical|ojochal|bahía ballena|osa|península de osa|golfito|puerto jiménez|corcovado|bahía drake|sierpe|pavones|zancudo|palmar norte|ciudad cortés|costa ballena", "coast beach jungle"],
  ["monteverde|santa elena monteverde|san luis monteverde", "fields jungle"],
  ["coto brus|san vito|buenos aires puntarenas|ciudad neily|corredores|paso canoas|potrero grande", "fields jungle"],
  ["limón|limon|puerto limón|puerto limon|cahuita|puerto viejo|puerto viejo de talamanca|talamanca|tortuguero|matina|bribrí|bribri|sixaola|manzanillo|punta uva|playa cocles|cocles|moín|barra del colorado|limón costa rica", "coast beach jungle"],
  ["guápiles|guapiles|pococí|pococi|siquirres|guácimo|guacimo|cariari|roxana pococí|la rita", "fields jungle"],
] };
