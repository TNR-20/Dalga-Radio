// What is really around each city or region of CL, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields andes", places: [
  ["arica|ciudad de arica", "coast beach canyon"],
  ["iquique|alto hospicio|cavancha", "coast beach canyon"],
  ["calama|calama antofagasta|san pedro de atacama|ollagüe|chiu chiu|toconao|el loa|valle de la luna chile", "canyon andes"],
  ["tocopilla|mejillones|taltal", "coast canyon"],
  ["caldera|bahía inglesa|chañaral|huasco|freirina|carrizal bajo", "coast canyon"],
  ["san felipe|los andes|putaendo|llay llay|llaillay|catemu|calle larga|portillo|valle del aconcagua|santa maría aconcagua", "snow fields andes"],
  ["quillota|la calera|limache|olmué|hijuelas|nogales chile", "fields"],
  ["isla de pascua|rapa nui|easter island|hanga roa", "coast beach"],
  ["juan fernández|isla robinson crusoe", "coast"],
  ["pichilemu|bucalemu|navidad chile", "coast fields"],
  ["los ángeles|los angeles|mulchén|nacimiento chile|antuco|cabrero|yumbel|laja chile|santa bárbara chile|quilleco|tucapel|huépil", "snow forest fields"],
  ["osorno|purranque|puyehue|entre lagos|río negro osorno|san pablo osorno", "snow forest fields"],
  ["chiloé|isla de chiloé|ancud|castro|quellón|dalcahue|chonchi|achao|quemchi|curaco de vélez|queilén", "coast forest fields"],
  ["arica y parinacota|parinacota|putre|lauca|xv región|xv region", "coast beach canyon andes"],
  ["tarapacá|tarapaca|i región|primera región|pozo almonte|colchane|huara|camiña", "coast beach canyon andes"],
  ["antofagasta|ii región|segunda región", "coast canyon andes"],
  ["atacama|iii región|tercera región|copiapó|copiapo|vallenar|diego de almagro|tierra amarilla", "canyon"],
  ["coquimbo|iv región|cuarta región|la serena|ovalle|illapel|vicuña|valle del elqui|elqui|los vilos|salamanca chile|andacollo|combarbalá|tongoy|pisco elqui|monte patria", "coast beach fields"],
  ["valparaíso|valparaiso|v región|v region|quinta región|viña del mar|vina del mar|quilpué|villa alemana|concón|san antonio|cartagena|algarrobo|el quisco|el tabo|zapallar|papudo|quintero|casablanca|la ligua|puchuncaví|maitencillo|reñaca|cachagua", "coast beach fields"],
  ["santiago|santiago de chile|región metropolitana|region metropolitana|metropolitana de santiago|RM|gran santiago|maipú|maipu|puente alto|las condes|providencia|ñuñoa|vitacura|lo barnechea|san bernardo|quilicura|pudahuel|peñalolén|recoleta|estación central|la cisterna|macul|cerrillos|melipilla|talagante|buin|paine|curacaví|peñaflor|isla de maipo|pirque|san josé de maipo|cajón del maipo|farellones|valle nevado|la florida santiago|la reina santiago|independencia santiago|quinta normal|lo prado|cerro navia|renca|conchalí|huechuraba|la pintana|el bosque santiago|san ramón santiago|la granja santiago|lo espejo|pedro aguirre cerda|san joaquín|san miguel santiago", "snow fields andes"],
  ["o'higgins|ohiggins|libertador general bernardo o'higgins|vi región|sexta región|rancagua|san fernando|santa cruz|rengo|machalí|san vicente de tagua tagua|chimbarongo|colchagua|valle de colchagua|nancagua|marchigüe|requínoa|chapa verde|lolol", "snow fields andes"],
  ["maule|vii región|séptima región|talca|curicó|curico|linares|constitución maule|cauquenes|molina chile|parral chile|san javier chile|san clemente|teno|hualañé|licantén|iloca|vichuquén|longaví|retiro chile|colbún", "fields andes"],
  ["ñuble|nuble|xvi región|chillán|chillan|chillán viejo|san carlos|bulnes|quirihue|coelemu|yungay|coihueco|nevados de chillán|termas de chillán|cobquecura|san ignacio ñuble|san ignacio|el carmen ñuble|pemuco", "snow forest fields"],
  ["biobío|biobio|bío bío|bio bio|bío-bío|bio-bio|viii región|octava región|concepción|concepcion|talcahuano|chiguayante|san pedro de la paz|lota|tomé|penco|hualpén|arauco|cañete|lebu|curanilahue|santa juana|lirquén|dichato|florida biobío|hualqui|gran concepción", "coast forest fields"],
  ["araucanía|araucania|la araucanía|ix región|novena región|temuco|padre las casas|villarrica|pucón|pucon|angol|lautaro|nueva imperial|carahue|loncoche|curacautín|lonquimay|traiguén|collipulli|pitrufquén|gorbea|melipeuco|conguillío|malalcahuello|puerto saavedra|victoria araucanía", "snow forest fields"],
  ["los ríos|los rios|xiv región|valdivia|panguipulli|río bueno|lanco|paillaco|máfil|futrono|mariquina|san josé de la mariquina|la unión los ríos|lago ranco|coñaripe", "coast forest fields"],
  ["los lagos|x región|décima región|puerto montt|puerto varas|frutillar|llanquihue|calbuco|maullín|hornopirén|chaitén|futaleufú|palena|cochamó|los muermos|fresia chile|ensenada los lagos|petrohué|seno de reloncaví", "coast snow forest fields fjord"],
  ["aysén|aysen|aisén|xi región|coyhaique|coihaique|puerto aysén|puerto chacabuco|chile chico|cochrane|puerto cisnes|villa o'higgins|caleta tortel|tortel|puerto río tranquilo|carretera austral|balmaceda|puerto ibáñez", "snow forest fjord steppe"],
  ["magallanes|magallanes y la antártica chilena|xii región|duodécima región|punta arenas|puerto natales|puerto williams|torres del paine|tierra del fuego|cabo de hornos|antártica chilena|última esperanza|patagonia chilena", "coast snow fjord steppe"],
] };
