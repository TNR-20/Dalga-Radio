// What is really around each city or region of LC, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["castries|castries quarter|vigie|morne fortune|la clery|bois d'orange|babonneau|sunny acres|la toc|entrepot|bocage|ciceron|vide bouteille|grand riviere castries|marchand|george f l charles airport|choc bay|the morne", "coast beach"],
  ["gros islet|gros-islet|rodney bay|cap estate|pigeon island|monchy|corinth|grande riviere gros islet|reduit|reduit beach|marisule|bonne terre|cas en bas|bois d'orange gros islet", "coast beach"],
  ["anse la raye|anse-la-raye|canaries|marigot bay|marigot|millet|roseau valley|anse cochon|anse galet", "coast beach"],
  ["soufrière|soufriere|soufrière saint lucia|pitons|the pitons|gros piton|petit piton|sulphur springs|anse chastanet|jalousie|fond doux|diamond falls|anse mamin|sugar beach saint lucia|fond st jacques|enbas saut", "coast beach jungle"],
  ["choiseul|la fargue|saltibus|piaye|river doree|anse l'ivrogne|debreuil", "coast beach"],
  ["laborie|banse|balembouche|augier|morne le blanc|laborie bay", "coast beach"],
  ["vieux fort|vieux-fort|hewanorra|hewanorra airport|beanfield|la ressource|moule a chique|pointe sable|black bay|sandy beach vieux fort|anse de sables|bruceville", "coast beach"],
  ["micoud|desruisseaux|praslin|mon repos|patience|la pointe micoud|des cartiers|quilesse|ti rocher micoud|anse ger|savannes bay", "coast beach"],
  ["dennery|dennery quarter|grande anse saint lucia|errard|mabouya valley|fond d'or|au leon|riche fond|aux lyons|la caye|dauphin", "coast beach"],
  ["barre de l'isle|forestiere|edmund forest|edmund forest reserve|quilesse forest|central forest reserve|mount gimie|morne gimie|des cartiers rainforest|millet bird sanctuary", "jungle"],
] };
