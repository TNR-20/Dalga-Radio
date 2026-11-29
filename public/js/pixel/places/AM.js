// What is really around each city or region of AM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow steppe fields", places: [
  ["yerevan|erevan|երևան|երեւան|ереван|kentron|arabkir|davtashen|ajapnyak|malatia-sebastia|shengavit|nor nork|erebuni|kanaker-zeytun|avan|nubarashen", "steppe snow fields"],
  ["ararat|արարատ|ararat province|artashat|արտաշատ|masis|մասիս|vedi|վեդի|armavir|արմավիր|армавир|vagharshapat|վաղարշապատ|ejmiatsin|etchmiadzin|echmiadzin|էջմիածին|эчмиадзин|metsamor|aragatsotn|արագածոտն|ashtarak|աշտարակ|aparan|talin", "fields steppe snow"],
  ["kotayk|kotaik|կոտայք|abovyan|աբովյան|абовян|hrazdan|հրազդան|раздан|charentsavan|չարենցավան|byureghavan|nor hachn|yeghvard|garni|geghard", "steppe snow fields"],
  ["tsaghkadzor|ծաղկաձոր|цахкадзор", "snow forest"],
  ["gegharkunik|գեղարքունիք|gavar|գավառ|sevan|սևան|սեւան|севан|lake sevan|martuni|մարտունի|vardenis|վարդենիս|chambarak", "snow steppe fields"],
  ["shirak|շիրակ|gyumri|գյումրի|гюмри|leninakan|artik|արթիկ|maralik|amasia", "snow steppe fields"],
  ["lori|լոռի|vanadzor|վանաձոր|ванадзор|kirovakan|alaverdi|ալավերդի|stepanavan|ստեփանավան|spitak|սպիտակ|tashir|tumanyan|odzun|haghpat|sanahin", "forest snow fields"],
  ["tavush|տավուշ|ijevan|իջևան|իջեւան|иджеван|dilijan|դիլիջան|дилижан|noyemberyan|haghartsin|goshavank", "forest snow"],
  ["vayots dzor|վայոց ձոր|yeghegnadzor|եղեգնաձոր|areni|vayk|noravank", "steppe snow fields"],
  ["jermuk|ջերմուկ|джермук", "snow forest"],
  ["syunik|սյունիք|kapan|կապան|капан|goris|գորիս|горис|sisian|սիսիան|meghri|մեղրի|kajaran|քաջարան|tatev|agarak", "snow forest steppe"],
] };
