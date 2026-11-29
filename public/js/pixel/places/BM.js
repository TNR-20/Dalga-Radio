// What is really around each city or region of BM, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["hamilton|city of hamilton|hamilton bermuda|pembroke|pembroke parish|front street bermuda|spanish point|admiralty house|black watch pass|fairylands|point shares|marsh folly|cavendish heights|north shore bermuda", "coast beach"],
  ["hamilton parish|flatts|flatts village|bailey's bay|baileys bay|crystal caves|harrington sound|shelly bay|bermuda aquarium|blue hole park|castle harbour|walsingham", "coast beach"],
  ["st george's|st georges|st george|saint george's|town of st george|st george's bermuda|st david's|st davids|st david's island|tucker's town|tuckers town|ferry reach|l f wade airport|kindley|bermuda airport|st catherine's beach|tobacco bay|fort st catherine|cooper's island|clearwater beach|mullet bay bermuda", "coast beach"],
  ["devonshire|devonshire parish|devonshire bay|palmetto park|arboretum bermuda|brighton hill|devonshire marsh", "coast beach"],
  ["paget|paget parish|elbow beach|paget marsh|botanical gardens bermuda|harbour road|lover's lake|grape bay|hungry bay", "coast beach"],
  ["warwick|warwick parish|warwick long bay|astwood park|jobson's cove|belmont hills|riddell's bay|warwick camp|khyber pass|cobbs hill|chaplin bay", "coast beach"],
  ["southampton|southampton parish|horseshoe bay|church bay|gibbs hill|gibbs hill lighthouse|port royal bermuda|west whale bay|sinky bay|frank's bay|turtle hill", "coast beach"],
  ["sandys|sandys parish|somerset|somerset village|somerset bridge|dockyard|royal naval dockyard|kings wharf|ely's harbour|mangrove bay|ireland island|boaz island|watford bridge|somerset long bay|fort scaur|daniel's head|cambridge beaches|scaur hill", "coast beach"],
  ["smith's|smiths|smith's parish|smiths parish|john smith's bay|spittal pond|verdmont|devil's hole|harris bay|collectors hill|knapton hill", "coast beach"],
] };
