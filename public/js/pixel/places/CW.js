// What is really around each city or region of CW, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast beach", places: [
  ["willemstad|punda|otrobanda|scharloo|pietermaai|handelskade|emmabrug|fort amsterdam curaçao|salinja|saliña|mahaai|steenrijk|brievengat|rio canario|seru fortuna|groot kwartier|julianadorp|piscadera|blue bay curaçao|marchena|rooi catootje|hato curaçao|curaçao international airport|dokweg|parera|zeelandia", "coast beach"],
  ["bandabou|banda abou|westpunt|sint willibrordus|willibrordus|lagun|tera kora|tera corá|grote knip|kenepa|playa kenepa|playa lagun|cas abao|playa jeremi|christoffelpark|christoffel park|sint christoffelberg|shete boka|playa forti|daaibooi|porto marie|grote berg|soto curaçao|barber curaçao", "coast beach"],
  ["bandariba|banda riba|jan thiel|caracasbaai|spaanse water|santa rosa curaçao|mambo beach|seaquarium|bapor kibra|brakkeput|santa barbara curaçao|fuik|tafelberg curaçao|oostpunt|jan sofat|cornelisbaai|santa catharina|sint joris|koraal specht|vredenberg", "coast beach"],
  ["sint michiel|st michiel|boca sami|klein curaçao", "coast beach"],
] };
