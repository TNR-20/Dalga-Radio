// What is really around each city or region of PY, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "fields", places: [
  ["asunción|asuncion|asunción paraguay|asuncion paraguay|gran asunción|gran asuncion|distrito capital paraguay|sajonia|villa morra|recoleta asunción|barrio obrero asunción|trinidad asunción|lambaré|lambare", "fields"],
  ["departamento central|central paraguay|depto central|fernando de la mora|san lorenzo|luque|capiatá|capiata|limpio|ñemby|nemby|mariano roque alonso|villa elisa|itauguá|itaugua|areguá|aregua|ypacaraí|ypacarai|san antonio paraguay|villeta|guarambaré|guarambare|j augusto saldívar|ypané|nueva italia", "fields"],
  ["concepción|concepcion|concepción paraguay|horqueta|loreto concepción|yby yaú|vallemí|vallemi|belén concepción", "fields"],
  ["san pedro|san pedro paraguay|san pedro del ycuamandiyú|san pedro de ycuamandiyú|san pedro del ycuamandyyú|san estanislao|santaní|santani|choré|guayaibí|tacuatí|general aquino|itacurubí del rosario|lima san pedro", "fields"],
  ["cordillera|cordillera paraguay|caacupé|caacupe|san bernardino|tobatí|tobati|piribebuy|eusebio ayala|atyrá|atyra|emboscada|arroyos y esteros|itacurubí de la cordillera|altos cordillera|isla pucú", "fields"],
  ["guairá|guaira|villarrica|villarrica paraguay|independencia guairá|colonia independencia|iturbe|mbocayaty|paso yobái|félix pérez cardozo", "fields"],
  ["caaguazú|caaguazu|coronel oviedo|cnel oviedo|j eulogio estigarribia|campo 9|repatriación|yhú|carayaó|san josé de los arroyos", "fields"],
  ["caazapá|caazapa|san juan nepomuceno|yuty|abaí|tavaí", "fields"],
  ["itapúa|itapua|encarnación|encarnacion|hohenau|obligado|bella vista itapúa|cambyretá|capitán miranda|coronel bogado|natalio|fram|trinidad itapúa|jesús de tavarangüé|carmen del paraná|edelira|tomás romero pereira|maría auxiliadora", "fields"],
  ["misiones|misiones paraguay|san juan bautista|san juan bautista de las misiones|san ignacio guazú|san ignacio misiones|ayolas|santa rosa misiones|santiago misiones|villa florida", "fields"],
  ["paraguarí|paraguari|carapeguá|carapegua|ybycuí|ybycui|yaguarón|yaguaron|quiindy|acahay|sapucai|la colmena|pirayú|ybytymí", "fields"],
  ["alto paraná|alto parana|ciudad del este|CDE|hernandarias|presidente franco|minga guazú|minga guazu|santa rita|juan e o'leary|itakyry|naranjal|los cedrales|itaipú|itaipu|saltos del monday", "fields jungle"],
  ["ñeembucú|neembucu|ñeembucu|pilar|pilar paraguay|humaitá|mayor martínez|villa oliva", "fields"],
  ["amambay|pedro juan caballero|PJC|capitán bado|capitan bado|bella vista norte|zanja pytã|cerro corá", "fields"],
  ["canindeyú|canindeyu|salto del guairá|salto del guaira|curuguaty|katueté|katuete|la paloma canindeyú|ypejhú|mbaracayú", "fields jungle"],
  ["presidente hayes|villa hayes|pozo colorado|benjamín aceval|nanawa|puerto pinasco|chaco paraguayo|teniente irala fernández", "fields"],
  ["alto paraguay|fuerte olimpo|bahía negra|puerto casado|carmelo peralta|pantanal paraguayo", "fields"],
  ["boquerón|boqueron|filadelfia|loma plata|neuland|mariscal estigarribia|chaco central|colonia fernheim", "fields"],
] };
