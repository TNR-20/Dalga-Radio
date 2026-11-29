// What is really around each city or region of BS, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["nassau|new providence|paradise island|cable beach|love beach|lyford cay|fox hill|coral harbour|grants town|bain town|over the hill|sandyport|old fort bay|elizabeth estates|yamacraw|blue hills|golden gates|nassau village|fort charlotte|delaporte|carmichael road|south beach nassau|nassau bahamas|potter's cay|arawak cay|montagu bay", "coast beach"],
  ["grand bahama|freeport|lucaya|port lucaya|west end grand bahama|eight mile rock|east grand bahama|high rock|mcleans town|holmes rock|pinder's point|hawksbill|bahamia", "coast beach"],
  ["abaco|abacos|the abacos|great abaco|marsh harbour|hope town|treasure cay|green turtle cay|man-o-war cay|elbow cay|cooper's town|sandy point abaco|moore's island|guana cay|great guana cay|spring city|dundas town|murphy town|cherokee sound|crossing rocks|fox town", "coast beach"],
  ["eleuthera|harbour island|governor's harbour|rock sound|spanish wells|gregory town|hatchet bay|palmetto point|tarpum bay|deep creek|wemyss bight|the bluff eleuthera|current eleuthera|lower bogue|upper bogue|james cistern|bannerman town|green castle", "coast beach"],
  ["exuma|great exuma|little exuma|george town exuma|georgetown exuma|staniel cay|black point exuma|farmer's cay|rolleville|williams town|barreterre|exuma cays|stocking island|big major cay|pig beach", "coast beach"],
  ["andros|north andros|central andros|south andros|mangrove cay|nicholls town|fresh creek|andros town|kemp's bay|congo town|mastic point|red bays|staniard creek|cargill creek|behring point|lowe sound", "coast beach"],
  ["long island|long island bahamas|clarence town|deadman's cay|stella maris|salt pond|simms|seymours|mangrove bush", "coast beach"],
  ["cat island|arthur's town|new bight|the bight|orange creek|port howe|devil's point|smith bay|old bight|mount alvernia|bennett's harbour|fernandez bay", "coast beach"],
  ["inagua|great inagua|little inagua|matthew town", "coast beach"],
  ["bimini|north bimini|south bimini|alice town|bailey town|porgy bay|cat cay|ocean cay", "coast beach"],
  ["berry islands|great harbour cay|chub cay|bullock's harbour", "coast beach"],
  ["acklins|crooked island|colonel hill|spring point|landrail point|long cay|mayaguana|abraham's bay|san salvador|san salvador bahamas|cockburn town|ragged island|duncan town|rum cay|port nelson", "coast beach"],
] };
