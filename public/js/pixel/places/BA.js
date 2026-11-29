// What is really around each city or region of BA, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "snow forest fields", places: [
  ["bosna i hercegovina|bosnia and herzegovina|bosnia & herzegovina|босна и херцеговина|bosna|bosnia|bih", "snow forest fields"],
  ["federacija bosne i hercegovine|federation of bosnia and herzegovina|federacija bih|fbih|федерација босне и херцеговине|federacija", "snow forest fields"],
  ["republika srpska|republic of srpska|република српска|srpska|српска|serpska|republika srbska|RS", "snow forest fields"],
  ["unsko-sanski kanton|una-sana canton|una-sana|unsko-sanski|usk|bihać|бихаћ|cazin|цазин|velika kladuša|sanski most|bosanska krupa|ključ|bosanski petrovac|bužim|nacionalni park una|una national park|štrbački buk", "forest fields"],
  ["posavski kanton|posavina canton|kanton posavina|županija posavska|orašje|odžak|domaljevac|posavina|посавина", "fields"],
  ["tuzlanski kanton|tuzla canton|tuzlanski|TK|tuzla|тузла|gradačac|gračanica|lukavac|živinice|srebrenik|kalesija|banovići|kladanj|čelić|teočak|doboj istok|sapna", "forest fields"],
  ["zeničko-dobojski kanton|zenica-doboj canton|zenica-doboj|zdk|zenica|зеница|maglaj|tešanj|zavidovići|visoko|kakanj|žepče|vareš|doboj jug|usora|begov han|nemila", "snow forest fields"],
  ["bosansko-podrinjski kanton|bosnian podrinje canton|bpk|goražde|горажде|pale-prača|foča-ustikolina|ustikolina", "snow forest"],
  ["srednjobosanski kanton|srednjobosanski|central bosnia canton|central bosnia|sbk|travnik|травник|vitez|bugojno|novi travnik|jajce|јајце|donji vakuf|gornji vakuf|uskoplje|gornji vakuf-uskoplje|kiseljak|busovača|fojnica|kreševo|vlašić|dobretići", "snow forest fields"],
  ["hercegovačko-neretvanski kanton|herzegovina-neretva canton|herzegovina-neretva|hnk|HNK|mostar|мостар|čapljina|stolac|čitluk|međugorje|medjugorje|medugorje|međjugorje|medjjugorje|blagaj|počitelj|neretva|неретва|hercegovina|herzegovina|херцеговина", "forest fields"],
  ["konjic|коњиц|jablanica|prozor|prozor-rama|prenj|boračko jezero|visočica", "snow forest"],
  ["neum|неум|bosnian coast|bih coast|klek", "coast beach"],
  ["zapadnohercegovački kanton|west herzegovina canton|west herzegovina|zhk|široki brijeg|ljubuški|grude|posušje|zapadna hercegovina", "fields"],
  ["kanton sarajevo|sarajevski kanton|sarajevo canton|canton sarajevo|KS|sarajevo|сарајево|sarajevu|ilidža|илиџа|vogošća|hadžići|ilijaš|trnovo|novo sarajevo|novi grad sarajevo|stari grad sarajevo|centar sarajevo|baščaršija|bjelašnica|igman|treskavica", "snow forest"],
  ["kanton 10|canton 10|livanjski kanton|hercegbosanska županija|hercegbosanski kanton|herzeg-bosnia canton|livno|ливно|tomislavgrad|duvno|drvar|дрвар|glamoč|kupres|купрес|bosansko grahovo|livanjsko polje", "snow forest fields"],
  ["istočno sarajevo|источно сарајево|east sarajevo|lukavica|istočna ilidža|јахорина|jahorina|пале|sokolac|соколац|han pijesak|хан пијесак|romanija|романија|rogatica|рогатица|trnovo rs", "snow forest"],
  ["banja luka|banjaluka|бања лука|бањалука|banjalučka regija|prijedor|приједор|gradiška|градишка|laktaši|лакташи|mrkonjić grad|мркоњић град|kotor varoš|котор варош|čelinac|kozarska dubica|козарска дубица|prnjavor|прњавор|srbac|србац|kneževo|ribnik|kozara|козара|bosanska krajina|босанска крајина|krajina bih|novi grad rs|нови град|kostajnica|oštra luka|šipovo", "forest fields"],
  ["doboj|добој|teslić|теслић|derventa|дервента|modriča|модрича|šamac|шамац|petrovo|stanari|станари|bosanski brod|brod rs|vukosavlje|pelagićevo|donji žabar", "forest fields"],
  ["bijeljina|бијељина|semberija|семберија|zvornik|зворник|ugljevik|угљевик|lopare|лопаре|šekovići|bratunac|братунац|srebrenica|сребреница|vlasenica|власеница|milići|милићи|osmaci|podrinje", "forest fields"],
  ["trebinje|требиње|bileća|билећа|ljubinje|љубиње|berkovići|istočna hercegovina|eastern herzegovina|источна херцеговина|popovo polje", "fields"],
  ["gacko|гацко|nevesinje|невесиње|kalinovik|калиновик", "snow forest fields"],
  ["foča|фоча|višegrad|вишеград|rudo|рудо|čajniče|чајниче|novo goražde|sutjeska|сутјеска|zelengora|зеленгора|maglić|tjentište|тјентиште|drina|дрина", "snow forest"],
  ["brčko|брчко|brčko distrikt|brčko district|distrikt brčko", "fields"],
] };
