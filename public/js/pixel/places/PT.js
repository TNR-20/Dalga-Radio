// What is really around each city or region of PT, for the pixel page (geo.js loads it when one of its stations plays).
// `_` = traits when the station's city is unknown; `places` = [aliases, traits]. Aliases are separated by |, matched as
// whole words (UPPERCASE ones only against the same uppercase token, so "CA" is California but "ca" is nothing); the
// place named first in the station's text wins. Traits: coast beach island snow forest fields canyon arctic fjord
// jungle andes canal desert savanna steppe terraces, and the landmarks paris venice pyramids.
export default { _: "coast fields forest", places: [
  ["aveiro|ílhavo|ilhavo|costa nova|gafanha|murtosa|ria de aveiro", "coast fields canal"],
  ["ovar|espinho|esmoriz|furadouro|santa maria da feira|oliveira de azeméis|oliveira de azemeis|são joão da madeira|sao joao da madeira|águeda|agueda|albergaria-a-velha|albergaria a velha|estarreja|anadia|arouca|vale de cambra|mealhada", "fields forest"],
  ["beja|baixo alentejo|mértola|mertola|serpa|moura|castro verde|aljustrel|ourique|almodôvar|cuba alentejo|vidigueira", "fields"],
  ["odemira|vila nova de milfontes|zambujeira do mar|costa vicentina|alentejo litoral|litoral alentejano|sines|porto covo|grândola|grandola|alcácer do sal|alcacer do sal|santiago do cacém|santiago do cacem|melides|tróia|troia", "coast fields"],
  ["braga|guimarães|guimaraes|barcelos|vila nova de famalicão|famalicão|famalicao|fafe|vila verde|póvoa de lanhoso|povoa de lanhoso|vieira do minho|cabeceiras de basto|celorico de basto|terras de bouro|gerês|geres|peneda-gerês|peneda gerês|peneda geres|vizela|esposende|minho", "fields forest"],
  ["bragança|braganca|mirandela|macedo de cavaleiros|miranda do douro|mogadouro|vinhais|vimioso|torre de moncorvo|alfândega da fé|carrazeda de ansiães|trás-os-montes|trás os montes|tras-os-montes|tras os montes|terra fria|montesinho", "fields forest snow"],
  ["castelo branco|fundão|fundao|penamacor|idanha-a-nova|idanha a nova|sertã|serta|oleiros|proença-a-nova|proença a nova|vila velha de ródão|beira baixa", "fields forest"],
  ["serra da estrela|covilhã|covilha|seia|manteigas|gouveia|torre serra da estrela|penhas da saúde|penhas douradas", "snow forest fields"],
  ["coimbra|cantanhede|lousã|lousa|pampilhosa|pampilhosa da serra|oliveira do hospital|montemor-o-velho|montemor o velho|penacova|condeixa|condeixa-a-nova|condeixa a nova|miranda do corvo|arganil|góis|gois|soure|penela|beira litoral|beira interior|beiras", "fields forest"],
  ["figueira da foz|buarcos|quiaios|praia de mira", "coast fields"],
  ["évora|evora|estremoz|montemor-o-novo|montemor o novo|vendas novas|reguengos de monsaraz|reguengos|monsaraz|borba|vila viçosa|vila vicosa|arraiolos|mora alentejo|alentejo|alto alentejo|alentejo central", "fields"],
  ["faro|algarve|albufeira|portimão|portimao|lagos|tavira|olhão|olhao|loulé|loule|quarteira|vilamoura|almancil|quinta do lago|vale do lobo|silves|vila real de santo antónio|vila real de santo antonio|monte gordo|sagres|vila do bispo|aljezur|armação de pêra|armacao de pera|carvoeiro|ferragudo|alvor|praia da rocha|castro marim|cacela|fuseta|são brás de alportel|sao bras de alportel", "coast beach island"],
  ["monchique|alcoutim|serra do caldeirão", "fields forest"],
  ["guarda|sabugal|trancoso|pinhel|vilar formoso|celorico da beira|fornos de algodres|aguiar da beira|figueira de castelo rodrigo|mêda", "snow fields forest"],
  ["leiria|marinha grande|pombal|alcobaça|alcobaca|batalha leiria|porto de mós|ansião|figueiró dos vinhos|pedrógão grande|pinhal de leiria", "fields forest"],
  ["nazaré|nazare|peniche|caldas da rainha|óbidos|obidos|são martinho do porto|sao martinho do porto|foz do arelho|baleal|vieira de leiria|são pedro de moel|região oeste|lourinhã|lourinha|bombarral|cadaval|torres vedras|santa cruz torres vedras", "coast fields"],
  ["lisboa|lisbon|lisbonne|lissabon|área metropolitana de lisboa|grande lisboa|greater lisbon|amadora|sintra|cascais|estoril|oeiras|loures|odivelas|vila franca de xira|mafra|ericeira|colares|alverca|alverca do ribatejo|carcavelos|queluz|algés|alges|paço de arcos|benfica|alfama|sacavém|póvoa de santa iria|azambuja|arruda dos vinhos|sobral de monte agraço|cacém|cacem|rio de mouro|agualva|algueirão|mem martins|estremadura", "coast fields"],
  ["portalegre|elvas|ponte de sor|marvão|marvao|castelo de vide|campo maior|nisa|crato|sousel|alter do chão|gavião|serra de são mamede", "fields"],
  ["porto|oporto|grande porto|área metropolitana do porto|vila nova de gaia|gaia|matosinhos|leça da palmeira|maia|gondomar|póvoa de varzim|povoa de varzim|vila do conde|valongo|ermesinde|rio tinto|foz do douro|leixões", "coast fields"],
  ["penafiel|amarante|marco de canaveses|paços de ferreira|pacos de ferreira|santo tirso|felgueiras|trofa|lousada|baião|baiao|vale do sousa|tâmega|tamega", "fields forest"],
  ["santarém|santarem|tomar|torres novas|abrantes|entroncamento|cartaxo|rio maior|ourém|ourem|fátima|fatima|almeirim|benavente|coruche|ribatejo|chamusca|alpiarça|salvaterra de magos|constância|mação|ferreira do zêzere|sardoal|alcanena|golegã|samora correia", "fields"],
  ["setúbal|setubal|almada|seixal|barreiro|montijo|palmela|sesimbra|moita|costa da caparica|caparica|charneca da caparica|corroios|pinhal novo|alcochete|arrábida|arrabida|serra da arrábida|península de setúbal|peninsula de setubal|margem sul", "coast fields"],
  ["viana do castelo|viana|ponte de lima|valença|valenca|arcos de valdevez|melgaço|melgaco|monção|moncao|ponte da barca|paredes de coura|vila nova de cerveira|afife|vila praia de âncora|alto minho", "coast fields forest"],
  ["vila real|peso da régua|peso da regua|montalegre|valpaços|valpacos|sabrosa|alijó|alijo|murça|mondim de basto|ribeira de pena|vila pouca de aguiar|santa marta de penaguião|mesão frio|serra do marão|marão", "fields forest snow"],
  ["douro|alto douro|vale do douro|douro valley|são joão da pesqueira|tabuaço|armamar|vila nova de foz côa|foz côa", "fields"],
  ["viseu|lamego|tondela|mangualde|são pedro do sul|sao pedro do sul|castro daire|nelas|santa comba dão|carregal do sal|moimenta da beira|resende|cinfães|cinfaes|sátão|vouzela|oliveira de frades|tarouca|penalva do castelo|caramulo|beira alta", "fields forest"],
  ["madeira|ilha da madeira|região autónoma da madeira|regiao autonoma da madeira|funchal|porto santo|porto moniz|câmara de lobos|camara de lobos|machico|caniço|canico|calheta madeira|ribeira brava|são vicente madeira|santana madeira|ponta do sol|caniçal|santa cruz madeira", "coast beach"],
  ["açores|acores|azores|região autónoma dos açores|regiao autonoma dos acores|ponta delgada|são miguel|sao miguel|ilha terceira|angra do heroísmo|angra do heroismo|praia da vitória|ilha do faial|faial|ilha do pico|ilha das flores|ilha graciosa|são jorge|sao jorge|ilha de santa maria|ilha do corvo|ribeira grande|vila franca do campo|lagoa açores|nordeste açores|madalena do pico", "coast fields"],
  ["SP|são paulo|sao paulo", "fields forest"],
  ["paraná|parana|curitiba|londrina|maringá", "fields forest"],
  ["goiás|goias|goiânia|goiania|anápolis", "fields"],
] };
