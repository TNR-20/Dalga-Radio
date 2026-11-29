// What is really around each city or region of ME, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast snow forest", places: [
  ["podgorica|подгорица|titograd|титоград|glavni grad podgorica|tuzi|тузи|golubovci|голубовци|zeta|зета|zetska ravnica|skadarsko jezero|lake skadar|скадарско језеро|virpazar|вирпазар|rijeka crnojevića", "fields"],
  ["danilovgrad|даниловград|bjelopavlići|ostrog|острог|spuž", "forest fields"],
  ["nikšić|никшић|nikšićko polje|krstac|šavnik|шавник|plužine|плужине|пива|pivsko jezero", "snow forest fields"],
  ["cetinje|цетиње|lovćen|ловћен|njeguši|његуши|prijestonica cetinje", "snow forest"],
  ["žabljak|жабљак|durmitor|дурмитор|kolašin|колашин|bjelasica|бјеласица|mojkovac|мојковац|biogradska gora|бjelasica|tara canyon|kanjon tare|кањон таре", "snow forest"],
  ["pljevlja|пљевља|bijelo polje|бијело поље|berane|беране|rožaje|рожаје|plav|плав|gusinje|гусиње|andrijevica|андријевица|petnjica|петњица|prokletije|проклетије|hajla|sjever crne gore|northern montenegro|north montenegro|sjeverna crna gora", "snow forest fields"],
  ["herceg novi|херцег нови|igalo|игало|kumbor|zelenika|meljine|njivice|luštica", "coast beach island"],
  ["kotor|котор|cattaro|perast|пераст|risan|рисан|dobrota|доброта|prčanj|stoliv|boka kotorska|бока которска|bay of kotor|kotor bay|boka|бока|bocche di cattaro", "coast beach island"],
  ["tivat|тиват|porto montenegro|radovići|krašići|krtoli|lepetane", "coast beach"],
  ["budva|будва|budvanska rivijera|budva riviera|budva rivijera|bečići|бечићи|sveti stefan|свети стефан|petrovac na moru|петровац на мору|petrovac|rafailovići|pržno|miločer|kamenovo|buljarica", "coast beach island"],
  ["bar|бар|stari bar|стари бар|sutomore|сутоморе|čanj|šušanj|dobra voda|crmnica", "coast beach"],
  ["ulcinj|улцињ|ulqin|ulqini|dulcigno|velika plaža|велика плажа|ada bojana|ада бојана|štoj|valdanos|kruče", "coast beach island"],
  ["crnogorsko primorje|црногорско приморје|montenegrin coast|montenegrin riviera|montenegro coast|primorje crne gore|jadranska obala", "coast beach island"],
  ["crna gora|црна гора|montenegro|mali i zi", "coast snow forest"],
] };
