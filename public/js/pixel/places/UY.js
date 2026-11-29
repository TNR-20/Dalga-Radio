// What is really around each city or region of UY, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields", places: [
  ["montevideo|montevidei|MVD|ciudad vieja|cordón|cordon|pocitos|punta carretas|carrasco|malvín|malvin|buceo|parque rodó|la blanqueada|tres cruces|piedras blancas|sayago|paso molino|la teja|cerro de montevideo|prado montevideo|barrio sur|punta de rieles|maroñas|melilla montevideo|punta gorda montevideo|parque batlle|villa española|la comercial|aguada montevideo|palermo montevideo|centro montevideo", "coast fields"],
  ["canelones|las piedras|ciudad de la costa|pando|atlántida|atlantida|la paz canelones|progreso canelones|santa lucía|santa lucia|salinas canelones|parque del plata|la floresta|solymar|lagomar|el pinar|shangrilá|shangrila|barros blancos|toledo canelones|sauce canelones|tala canelones|san ramón canelones|costa de oro|joaquín suárez|colonia nicolich|paso carrasco|san jacinto|empalme olmos|migues|santa rosa canelones|cerrillos|neptunia|pinamar canelones|marindia|la tuna|jaureguiberry|san luis canelones", "coast fields"],
  ["colonia|colonia del sacramento|carmelo|juan lacaze|juan l lacaze|nueva helvecia|colonia suiza|rosario|rosario colonia|nueva palmira|tarariras|colonia valdense|ombúes de lavalle|florencio sánchez|conchillas|riachuelo", "fields"],
  ["san josé|san jose|san josé de mayo|san jose de mayo|ciudad del plata|libertad san josé|ecilda paullier|rodríguez san josé|puntas de valdez|kiyú|delta del tigre", "fields"],
  ["soriano|mercedes|dolores|cardona|josé enrique rodó|villa soriano|santa catalina soriano|palmitas soriano", "fields"],
  ["río negro|rio negro|fray bentos|young río negro|nuevo berlín|nuevo berlin|san javier río negro|las cañas", "fields"],
  ["paysandú|paysandu|guichón|guichon|quebracho|piedras coloradas|chapicuy|nuevo paysandú|porvenir paysandú", "fields"],
  ["salto|salto uruguay|constitución salto|belén salto|termas del daymán|termas del dayman|daymán|dayman|arapey|termas del arapey|san antonio salto", "fields"],
  ["artigas|bella unión|bella union|tomás gomensoro|baltasar brum|sequeira", "fields"],
  ["rivera|tranqueras|vichadero|minas de corrales|masoller", "forest fields"],
  ["tacuarembó|tacuarembo|paso de los toros|san gregorio de polanco|ansina|tambores|curtina", "forest fields"],
  ["cerro largo|melo|río branco|rio branco|fraile muerto|isidoro noblía|aceguá|acegua", "fields"],
  ["treinta y tres|vergara|santa clara de olimar|cerro chato|charqueada|general enrique martínez", "fields"],
  ["lavalleja|minas|minas lavalleja|josé pedro varela|jose pedro varela|solís de mataojo|villa serrana|mariscala|cerro arequita|zapicán", "forest fields"],
  ["durazno|sarandí del yí|sarandi del yi|carlos reyles|la paloma durazno|centenario durazno", "fields"],
  ["flores|trinidad|trinidad flores|ismael cortinas", "fields"],
  ["florida|florida uruguay|sarandí grande|sarandi grande|casupá|casupa|fray marcos|cardal|25 de mayo florida", "fields"],
  ["maldonado|punta del este|san carlos|piriápolis|piriapolis|pan de azúcar|pan de azucar|josé ignacio|jose ignacio|la barra|manantiales|punta ballena|aiguá|aigua|portezuelo|solanas|balneario buenos aires|playa mansa|playa brava|gorlero|punta del este maldonado|garzón|garzon|cerro catedral uruguay", "coast beach"],
  ["rocha|chuy|chui|castillos|la paloma|la paloma rocha|punta del diablo|cabo polonio|lascano|la pedrera|barra de valizas|valizas|aguas dulces|la coronilla|barra del chuy|santa teresa rocha|cebollatí|velázquez rocha|la aguada rocha|punta rubia|oceania del polonio", "coast beach fields"],
] };
