'use strict';
// Secciones en el orden habitual de un supermercado
const SECS = {
  fruta:['Frutería y verdura','#2E8B4A'], carne:['Carnicería','#C8323C'], charcu:['Charcutería','#A8476B'],
  pesca:['Pescadería','#1B86B0'], pan:['Panadería','#B9782A'], lacteos:['Lácteos y huevos','#5A79C9'],
  seca:['Pasta, arroz y legumbres','#A58A14'], conservas:['Conservas y caldos','#C65B1E'],
  congel:['Congelados','#3A9BB5'], dulce:['Desayuno y dulces','#96604A'], bebidas:['Bebidas','#6C55B5'],
  limpieza:['Limpieza','#208F8A'], higiene:['Higiene y papel','#7A7F8C'], otros:['Otros','#6B6F76'],
  despensa:['Aceite, especias y salsas','#7B7320']
};
// id | nombre | sección | kcal/100 g | color | forma | unidad | gramos por unidad | marcas (M = carne o pescado, L = se mide en ml)
const ING_TXT = `
aceite|Aceite de oliva|despensa|884|#D9C24A|s|||L
sal|Sal|despensa|0|#fff|-|||
pimienta|Pimienta negra|despensa|251|#444|-|||
pimenton|Pimentón dulce|despensa|282|#B8371F|-|||
comino|Comino molido|despensa|375|#8A6A35|-|||
curry|Curry en polvo|despensa|325|#D9A021|-|||
oregano|Orégano|despensa|265|#6B7B3A|-|||
laurel|Laurel|despensa|0|#5F7A45|h|hoja|0.5|
canela|Canela molida|despensa|247|#8F552B|-|||
azafran|Azafrán|despensa|310|#E08A00|-|sobre|0.2|
nuezmoscada|Nuez moscada|despensa|525|#7A5535|-|||
vinagre|Vinagre de vino|despensa|19|#A34|-|||L
soja|Salsa de soja|despensa|60|#3A2018|s|||L
mostaza|Mostaza|despensa|66|#D6A31C|s|||
miel|Miel|despensa|304|#E0A020|s|||
azucar|Azúcar|despensa|400|#fff|-|||
harina|Harina de trigo|despensa|364|#F3E9D2|-|||
maizena|Maicena|despensa|381|#fff|-|||
panrallado|Pan rallado|despensa|395|#D9B06A|-|||
levadura|Levadura química|despensa|53|#fff|-|sobre|16|
mayonesa|Mayonesa|despensa|680|#F5EBC0|s|||
cebolla|Cebolla|fruta|40|#F0E3CF|l|ud|150|
cebollamorada|Cebolla morada|fruta|40|#A8528A|l|ud|130|
cebolleta|Cebolleta|fruta|32|#A9CF7A|o|ud|40|
ajo|Ajo|fruta|149|#F4EEDC|-|diente|5|
tomate|Tomate|fruta|18|#DB3A2B|o|ud|130|
cherry|Tomate cherry|fruta|18|#E5432F|o|||
pimientorojo|Pimiento rojo|fruta|31|#D22B22|l|ud|180|
pimientoverde|Pimiento verde|fruta|20|#4F9A3A|l|ud|90|
zanahoria|Zanahoria|fruta|41|#EC7F22|o|ud|80|
patata|Patata|fruta|77|#EBCB6C|c|||
boniato|Boniato|fruta|86|#E57A33|c|||
calabacin|Calabacín|fruta|17|#8DBB55|o|ud|250|
berenjena|Berenjena|fruta|25|#6B3A6E|o|ud|280|
calabaza|Calabaza|fruta|26|#F0912B|c|||
puerro|Puerro|fruta|61|#BFD98A|o|ud|120|
brocoli|Brócoli|fruta|34|#3F8A3C|o|||
coliflor|Coliflor|fruta|25|#F2EBD3|o|||
espinaca|Espinacas frescas|fruta|23|#2F7A35|h|||
acelga|Acelgas|fruta|19|#3C8743|h|||
champi|Champiñones|fruta|22|#D6BFA0|o|||
judiaverde|Judías verdes|fruta|31|#5AA03F|l|||
repollo|Repollo|fruta|25|#CFE3A4|h|||
lechuga|Lechuga|fruta|15|#78B84A|h|ud|300|
canonigos|Canónigos o brotes tiernos|fruta|21|#4E9A44|h|||
pepino|Pepino|fruta|15|#A6D08A|o|ud|200|
aguacate|Aguacate|fruta|160|#B7CC5A|o|ud|150|
limon|Limón|fruta|29|#F5DC3A|o|ud|80|
perejil|Perejil fresco|fruta|36|#3E8F3A|h|manojo|40|
cilantro|Cilantro fresco|fruta|23|#4E9F45|h|manojo|40|
albahaca|Albahaca fresca|fruta|23|#2F8F3F|h|manojo|30|
jengibre|Jengibre fresco|fruta|80|#E3C98A|-|trozo|10|
platano|Plátano|fruta|89|#F2DD86|o|ud|110|
manzana|Manzana|fruta|52|#E8D9A0|c|ud|170|
fresa|Fresas|fruta|32|#D92A3A|o|||
naranja|Naranja|fruta|47|#F29A2E|o|ud|180|
arandano|Arándanos|fruta|57|#454E8F|o|||
esparrago|Espárragos trigueros|fruta|20|#5E9440|l|||
alcachofa|Alcachofas|fruta|47|#8FA65A|o|||
pechuga|Pechuga de pollo|carne|110|#EBC79A|c|||M
muslo|Muslos de pollo deshuesados|carne|177|#CF9254|c|||M
contramuslo|Cuartos traseros de pollo|carne|180|#C98441|f|||M
picada|Carne picada mixta|carne|220|#8F5236|c|||M
picadater|Carne picada de ternera|carne|200|#84462E|c|||M
ternera|Ternera para guisar|carne|150|#7D4430|c|||M
filete|Filetes de ternera|carne|140|#8D4C36|f|||M
solomillo|Solomillo de cerdo|carne|125|#C58C66|c|||M
lomo|Lomo de cerdo fresco|carne|143|#D3A077|f|||M
costilla|Costilla de cerdo|carne|277|#A9613A|c|||M
pavo|Pechuga de pavo fresca|carne|108|#EBCFA8|c|||M
chorizo|Chorizo|charcu|455|#B5301E|o|||M
jamon|Jamón serrano|charcu|241|#B5414A|l|||M
jamonyork|Jamón cocido|charcu|110|#EBA6A6|l|||M
bacon|Bacon o panceta|charcu|390|#C9605A|l|||M
morcilla|Morcilla|charcu|380|#3B2023|o|||M
merluza|Merluza en lomos|pesca|86|#F5EFE6|f|||M
salmon|Salmón en lomos|pesca|208|#F28C62|f|||M
bacalao|Bacalao fresco o desalado|pesca|82|#F7F2E8|f|||M
dorada|Dorada entera limpia|pesca|60|#C9CDD1|f|ud|350|M
atunfresco|Atún fresco|pesca|144|#B44A52|f|||M
gambas|Gambas o langostinos|pesca|85|#F0875F|g|||M
calamar|Calamares limpios|pesca|92|#F3E6E0|o|||M
mejillon|Mejillones|pesca|25|#E88B2C|f|||M
sepia|Sepia limpia|pesca|79|#F4ECE4|c|||M
pan|Pan de barra|pan|265|#DDA85C|c|||
panmolde|Pan de molde integral|pan|247|#C08F55|c|rebanada|30|
panhamb|Panes de hamburguesa|pan|270|#D89A4B|c|ud|60|
tortillatrigo|Tortillas de trigo|pan|300|#EFD9A7|c|ud|45|
huevo|Huevos|lacteos|143|#FBC02D|e|ud|55|
leche|Leche|lacteos|47|#fff|s|||L
nata|Nata para cocinar|lacteos|190|#FBF5E6|s|||L
mantequilla|Mantequilla|lacteos|717|#F7E08A|-|||
yogur|Yogur natural|lacteos|61|#FDFBF5|s|ud|125|
yogurgriego|Yogur griego natural|lacteos|120|#FDFBF5|s|ud|125|
parmesano|Queso parmesano|lacteos|400|#F3DE9B|-|||
mozzarella|Mozzarella fresca|lacteos|250|#FDFAF2|o|bola|125|
rallado|Queso rallado para fundir|lacteos|350|#F5C95C|s|||
feta|Queso feta|lacteos|265|#FCFAF4|c|||
quesofresco|Queso fresco|lacteos|175|#FDFCF8|c|||
quesocrema|Queso crema|lacteos|250|#FCF8EE|s|||
cheddar|Queso en lonchas|lacteos|330|#F2A93B|c|loncha|20|
cabra|Queso de cabra en rulo|lacteos|300|#FBF6EA|o|||
masahoj|Masa de empanada o de hojaldre|lacteos|380|#E0B46C|c|lámina|250|
masapizza|Masa de pizza fresca|lacteos|260|#E8C88C|s|ud|260|
arroz|Arroz redondo|seca|350|#F3D36B|r|||
basmati|Arroz basmati|seca|350|#FAF3DC|r|||
espagueti|Espaguetis|seca|355|#F0CF72|l|||
macarron|Macarrones|seca|355|#EFC765|r|||
lasana|Placas de lasaña|seca|355|#EFCB78|c|||
fideo|Fideos gordos|seca|355|#E5B64A|r|||
noodles|Noodles o tallarines chinos|seca|350|#EBC877|l|||
cuscus|Cuscús|seca|360|#EFD085|r|||
quinoa|Quinoa|seca|368|#E9DDB9|r|||
lenteja|Lentejas pardinas|seca|340|#8A6A3A|r|||
garbanzoseco|Garbanzos secos|seca|364|#E0BC74|o|||
alubiaseca|Alubias blancas secas|seca|333|#F1E6CB|o|||
avena|Copos de avena|dulce|372|#E5D2A8|r|||
nueces|Nueces|dulce|654|#A77B4E|o|||
almendra|Almendras|dulce|600|#C08A52|o|||
chocolate|Chocolate negro para postres|dulce|550|#4A2A1C|c|||
galleta|Galletas tipo María|dulce|440|#DDAF69|o|||
cacahuete|Crema de cacahuete|dulce|600|#B98245|s|||
garbanzo|Garbanzos cocidos|conservas|120|#E3BF78|o|bote|400|
alubia|Alubias blancas cocidas|conservas|100|#F3E9D0|o|bote|400|
alubiaroja|Alubias rojas cocidas|conservas|105|#8B2F2A|o|bote|400|
triturado|Tomate triturado|conservas|30|#CF3522|s|||
fritotom|Tomate frito|conservas|80|#CC3A1F|s|||
atun|Atún en lata|conservas|190|#C9A48B|c|lata|52|M
anchoa|Anchoas en aceite|conservas|210|#7A4A3A|l|lata|30|M
maiz|Maíz dulce|conservas|86|#F7CB2E|o|lata|140|
aceituna|Aceitunas|conservas|145|#5C6B2E|o|||
piquillo|Pimientos del piquillo|conservas|30|#C4281C|f|bote|150|
cococrema|Leche de coco|conservas|190|#FBF8F0|s|||L
caldopollo|Caldo de pollo|conservas|8|#EAD08A|s|||ML
caldopesc|Caldo de pescado|conservas|8|#E3B070|s|||ML
caldoverd|Caldo de verduras|conservas|6|#DDC07A|s|||L
guisante|Guisantes congelados|congel|77|#6DB33F|o|||
vinoblanco|Vino blanco|bebidas|82|#EFE3A0|s|||L
vinotinto|Vino tinto|bebidas|85|#6E1F33|s|||L
mango|Mango|fruta|130|#F5A623|c|ud|100|
lima|Lima|fruta|20|#8CC63F|o|ud|100|
ajopolvo|Ajo en polvo|despensa|330|#F4EEDC|-|||
edamame|Edamame pelado|congel|120|#7DB544|o|||
burrata|Burrata|lacteos|310|#FDFAF2|o|ud|100|
pesto|Pesto verde|conservas|450|#5E8C31|-|||
jazmin|Arroz jazmín|seca|350|#FAF5E4|r|||
pina|Piña natural|fruta|50|#F6D04D|c|||
vinagrearroz|Vinagre de arroz|despensa|20|#eee|-|||L
sesamo|Semillas de sésamo|despensa|570|#E9D9B0|-|||
salmonahumado|Salmón ahumado|pesca|180|#F0805A|l|||M
gochujang|Gochujang|despensa|200|#B3261E|-|||
cayena|Cayena molida|despensa|300|#B8371F|-|||
menta|Menta fresca|fruta|45|#3E9B57|h|||
pera|Pera|fruta|90|#D9DB7A|c|ud|100|
curryrojo|Pasta de curry rojo|despensa|110|#B8371F|-|||
maracuya|Maracuyá|fruta|20|#F0B429|o|ud|100|
`;
const CATS = {cuchara:'De cuchara',arroz:'Arroz y pasta',carne:'Carne',pescado:'Pescado',verdura:'Verduras y ensaladas',rapida:'Huevos y cenas rápidas',desayuno:'Desayunos',postre:'Postres'};
// Cantidades para 4 raciones. m: c = comida, n = cena, d = desayuno, p = postre
const REC_TXT = [
// ---- cuchara
['lentejas','Lentejas con chorizo','cuchara',55,'c','lenteja 300,chorizo 120,cebolla 1,zanahoria 2,patata 250,pimientoverde 1,ajo 2,laurel 1,pimenton 5,aceite 30,sal 5',
 'Pica la cebolla, el pimiento y el ajo. Corta la zanahoria en rodajas.|Sofríe la verdura en el aceite a fuego medio, unos 10 minutos.|Añade el chorizo en rodajas y, fuera del fuego, el pimentón. Remueve para que no se queme.|Incorpora las lentejas lavadas, la patata en trozos y el laurel. Cubre con agua fría, tres dedos por encima.|Cuece a fuego suave 35-40 minutos. Añade agua si hace falta y sala al final.'],
['cocido','Cocido de garbanzos','cuchara',150,'c','garbanzoseco 300,ternera 300,contramuslo 350,chorizo 100,morcilla 100,repollo 400,zanahoria 2,patata 400,fideo 80,sal 8',
 'Deja los garbanzos en remojo la noche anterior.|Pon la ternera y el pollo en una olla con agua fría. Cuando hierva, retira la espuma y añade los garbanzos escurridos.|Cuece a fuego suave unas 2 horas (40 minutos en olla rápida).|Añade la zanahoria y la patata en la última media hora. Cuece aparte el repollo con el chorizo y la morcilla.|Cuela parte del caldo, cuece en él los fideos y sirve la sopa primero y el resto después.'],
['fabada','Alubias con chorizo y morcilla','cuchara',130,'c','alubiaseca 320,chorizo 120,morcilla 100,bacon 80,cebolla 1,ajo 2,laurel 1,azafran 1,sal 5',
 'Deja las alubias en remojo 12 horas.|Ponlas en una olla con la cebolla entera, el ajo, el laurel, el bacon y los embutidos. Cubre con agua fría.|Al romper a hervir, retira la espuma y baja el fuego al mínimo.|Cuece unas 2 horas. Corta la cocción dos o tres veces con un chorrito de agua fría.|Añade el azafrán, sala y deja reposar 20 minutos. Retira la cebolla y sirve.'],
['potaje','Garbanzos con espinacas','cuchara',30,'cn','garbanzo 2,espinaca 400,tomate 2,cebolla 1,ajo 3,pan 50,comino 4,pimenton 5,aceite 40,sal 4',
 'Fríe el pan y los ajos en el aceite hasta que se doren. Májalos con el comino.|En el mismo aceite, pocha la cebolla picada y añade el tomate rallado.|Aparta del fuego, agrega el pimentón y remueve.|Incorpora las espinacas, los garbanzos escurridos, el majado y un vaso de agua.|Cuece 10 minutos, hasta que la salsa espese.'],
['marmitako','Marmitako de atún','cuchara',50,'c','atunfresco 500,patata 800,cebolla 1,pimientoverde 2,ajo 2,triturado 150,caldopesc 900,vinoblanco 80,pimenton 5,aceite 35,sal 5',
 'Pocha la cebolla, el pimiento y el ajo picados.|Agrega el tomate y el pimentón, y después el vino. Deja que se evapore el alcohol.|Añade la patata cascada en trozos y cubre con el caldo.|Cuece 25 minutos, hasta que la patata esté tierna y el caldo algo espeso.|Incorpora el atún en dados, apaga el fuego, tapa y deja reposar 5 minutos.'],
['cremacalabaza','Crema de calabaza','cuchara',35,'n','calabaza 900,puerro 1,patata 200,zanahoria 1,caldoverd 700,quesocrema 80,aceite 25,nuezmoscada 1,sal 4',
 'Sofríe el puerro en rodajas con el aceite, sin que coja color.|Añade la calabaza, la patata y la zanahoria en trozos.|Cubre con el caldo y cuece 20 minutos.|Tritura con el queso crema y la nuez moscada. Ajusta de sal.'],
['cremacalabacin','Crema de calabacín','cuchara',30,'n','calabacin 3,puerro 1,patata 200,caldoverd 500,quesocrema 80,aceite 25,pimienta 1,sal 4',
 'Sofríe el puerro en el aceite unos 5 minutos.|Añade el calabacín con piel y la patata, todo en trozos.|Cubre con el caldo y cuece 18 minutos.|Tritura con el queso crema hasta que quede muy fina y ajusta de sal y pimienta.'],
['sopapollo','Sopa de pollo con fideos','cuchara',40,'n','pechuga 300,fideo 160,zanahoria 2,puerro 1,caldopollo 1400,huevo 2,aceite 15,sal 3',
 'Sofríe el puerro y la zanahoria en trocitos con el aceite.|Añade el caldo y la pechuga entera. Cuece 18 minutos, hasta que el pollo esté hecho por dentro.|Saca el pollo, desmígalo y cuece los fideos en el caldo.|Cuece aparte los huevos 10 minutos y pícalos.|Devuelve el pollo a la sopa y sirve con el huevo.'],
['sopaajo','Sopa de ajo','cuchara',25,'n','pan 200,ajo 8,jamon 80,huevo 4,caldopollo 1200,pimenton 8,aceite 40,sal 2',
 'Dora los ajos laminados en el aceite a fuego suave.|Añade el jamón y el pan en rebanadas finas. Dales unas vueltas.|Aparta del fuego, echa el pimentón y vierte el caldo.|Cuece 12 minutos a fuego medio.|Casca los huevos dentro, tapa y deja que cuajen del todo.'],
['chili','Chili con carne','cuchara',50,'cn','picadater 500,alubiaroja 2,triturado 400,cebolla 1,pimientorojo 1,ajo 3,comino 5,pimenton 6,basmati 240,aceite 25,sal 5',
 'Pocha la cebolla, el pimiento y el ajo picados.|Sube el fuego, añade la carne y dórala bien.|Agrega las especias y el tomate. Cuece 20 minutos.|Incorpora las alubias escurridas y cuece 10 minutos más.|Sirve con el arroz cocido aparte.'],
['patatasriojana','Patatas a la riojana','cuchara',45,'c','patata 1000,chorizo 200,cebolla 1,pimientoverde 1,ajo 2,pimenton 6,laurel 1,aceite 25,sal 5',
 'Sofríe la cebolla, el pimiento y el ajo picados.|Añade el chorizo en rodajas y deja que suelte la grasa.|Casca las patatas para que el caldo engorde y rehógalas con el pimentón y el laurel.|Cubre con agua y cuece 30 minutos a fuego medio.|Deja reposar 5 minutos antes de servir.'],
// ---- arroz y pasta
['paella','Arroz con pollo y verduras','arroz',50,'c','arroz 340,muslo 450,judiaverde 200,alcachofa 200,triturado 120,ajo 2,caldopollo 950,azafran 1,pimenton 4,aceite 50,sal 6',
 'Dora el pollo troceado en la paellera con el aceite, hasta que esté bien tostado.|Añade las judías y las alcachofas y sofríe 5 minutos.|Agrega el ajo y el tomate. Cuando se seque, echa el pimentón.|Reparte el arroz, vierte el caldo caliente con el azafrán y no lo remuevas más.|Cuece 8 minutos a fuego fuerte y 10 a fuego suave. Reposa 5 minutos.'],
['arrozmarisco','Arroz caldoso de marisco','arroz',45,'c','arroz 320,gambas 350,calamar 250,mejillon 400,triturado 150,cebolla 1,ajo 2,caldopesc 1500,vinoblanco 80,azafran 1,aceite 45,sal 4',
 'Limpia los mejillones, desecha los rotos y los que no se cierren, y ábrelos al vapor.|Sofríe la cebolla y el ajo. Añade el calamar en trozos.|Agrega el tomate y el vino, y deja reducir.|Echa el arroz y el caldo caliente con azafrán. Cuece 15 minutos.|Añade las gambas peladas y los mejillones abiertos. Cuece 3 minutos más y sirve enseguida.'],
['arrozcubana','Arroz a la cubana','arroz',25,'cn','arroz 320,huevo 4,fritotom 320,platano 2,ajo 2,aceite 45,sal 4',
 'Cuece el arroz con un ajo y sal. Escúrrelo.|Saltéalo un momento con un poco de aceite y el otro ajo.|Fríe los plátanos partidos a lo largo.|Fríe los huevos y calienta el tomate.|Monta el plato con el arroz, el tomate, el huevo y el plátano.'],
['risotto','Risotto de champiñones','arroz',40,'cn','arroz 320,champi 400,cebolla 1,vinoblanco 100,caldoverd 1100,parmesano 70,mantequilla 30,aceite 20,pimienta 1,sal 3',
 'Saltea los champiñones laminados y resérvalos.|Pocha la cebolla muy picada en el aceite.|Añade el arroz, remueve 2 minutos y vierte el vino.|Agrega el caldo caliente cazo a cazo, removiendo, durante unos 18 minutos.|Fuera del fuego, mezcla con los champiñones, la mantequilla y el queso.'],
['arroztres','Arroz tres delicias','arroz',30,'cn','basmati 300,huevo 3,jamonyork 150,gambas 200,guisante 150,zanahoria 2,soja 30,aceite 30,sal 3',
 'Cuece el arroz, escúrrelo y déjalo enfriar extendido.|Haz una tortilla francesa con los huevos y córtala en tiras.|Saltea la zanahoria en daditos, los guisantes y las gambas.|Añade el jamón, el arroz y la soja. Saltea a fuego fuerte 3 minutos.|Mezcla con la tortilla y sirve.'],
['bolonesa','Espaguetis a la boloñesa','arroz',45,'c','espagueti 340,picada 400,triturado 400,cebolla 1,zanahoria 1,ajo 2,vinotinto 80,parmesano 40,oregano 2,aceite 25,sal 5',
 'Pica muy finas la cebolla, la zanahoria y el ajo. Póchalas en el aceite.|Añade la carne y dórala a fuego fuerte.|Vierte el vino, deja que se evapore y agrega el tomate y el orégano.|Cuece a fuego suave 25 minutos.|Cuece la pasta, mézclala con la salsa y termina con el queso.'],
['carbonara','Espaguetis a la carbonara','arroz',20,'cn','espagueti 340,bacon 140,huevo 4,parmesano 80,pimienta 3,sal 3',
 'Dora el bacon en tiras en una sartén sin aceite.|Bate los huevos con el queso y la pimienta.|Cuece la pasta y guarda un vaso del agua de cocción.|Mezcla la pasta con el bacon fuera del fuego.|Añade el huevo batido y un poco de agua caliente. Remueve rápido hasta que quede cremosa.'],
['macarrones','Macarrones gratinados con atún','arroz',35,'c','macarron 340,atun 4,fritotom 400,cebolla 1,rallado 100,oregano 2,aceite 20,sal 4',
 'Cuece los macarrones un minuto menos de lo que indique el paquete.|Pocha la cebolla picada y añade el tomate, el orégano y el atún escurrido.|Mezcla la pasta con la salsa en una fuente.|Cubre con el queso y gratina 8 minutos.'],
['lasana','Lasaña de carne','arroz',75,'c','lasana 200,picada 450,triturado 400,cebolla 1,zanahoria 1,leche 600,harina 45,mantequilla 40,rallado 100,nuezmoscada 1,aceite 20,sal 5',
 'Haz un sofrito con la cebolla y la zanahoria picadas. Añade la carne, dórala y agrega el tomate. Cuece 20 minutos.|Para la bechamel, tuesta la harina en la mantequilla y añade la leche poco a poco, sin dejar de remover.|Cuando espese, añade la nuez moscada y la sal.|Monta capas de pasta (hidratada si el paquete lo indica), carne y bechamel.|Cubre con el queso y hornea 30 minutos a 190 °C.'],
['fideua','Fideuá','arroz',40,'c','fideo 340,sepia 300,gambas 300,triturado 120,ajo 3,caldopesc 900,pimenton 4,azafran 1,mayonesa 60,aceite 45,sal 4',
 'Dora los fideos en la paellera con un poco de aceite y resérvalos.|Marca las gambas y apártalas. Sofríe la sepia en dados.|Añade el ajo, el tomate y el pimentón.|Incorpora los fideos y el caldo caliente con azafrán. Cuece 10 minutos.|Coloca las gambas encima en los últimos 3 minutos. Sirve con la mayonesa mezclada con un poco de ajo.'],
['pestopasta','Pasta al pesto con cherrys','arroz',20,'cn','macarron 340,albahaca 2,parmesano 60,almendra 40,ajo 1,cherry 250,aceite 60,sal 4',
 'Tritura la albahaca con las almendras, el queso, el ajo y el aceite.|Cuece la pasta y guarda un poco del agua.|Saltea los cherrys partidos 2 minutos.|Mezcla todo con un par de cucharadas del agua de cocción.'],
['noodles','Noodles con pollo y verduras','arroz',25,'cn','noodles 280,pechuga 400,pimientorojo 1,zanahoria 2,calabacin 1,cebolleta 3,soja 60,miel 15,jengibre 1,ajo 2,aceite 30',
 'Corta el pollo y las verduras en tiras finas.|Saltea el pollo a fuego fuerte hasta que esté bien hecho y resérvalo.|Saltea las verduras con el ajo y el jengibre, dejándolas crujientes.|Cuece los noodles según el paquete.|Junta todo en la sartén con la soja y la miel. Saltea 2 minutos.'],
['cuscus','Cuscús con verduras y garbanzos','arroz',30,'cn','cuscus 280,garbanzo 1,calabacin 1,berenjena 1,zanahoria 2,cebolla 1,comino 4,canela 1,caldoverd 400,aceite 40,sal 4',
 'Saltea la cebolla y la zanahoria. Añade el calabacín y la berenjena en dados.|Cuando estén tiernos, agrega los garbanzos, el comino y la canela.|Vierte el caldo hirviendo sobre el cuscús, tapa y espera 5 minutos.|Suelta el grano con un tenedor y sirve con las verduras por encima.'],
// ---- carne
['polloasado','Pollo asado con patatas','carne',75,'c','contramuslo 1300,patata 800,cebolla 1,limon 1,ajo 4,vinoblanco 120,oregano 3,aceite 35,sal 8,pimienta 1',
 'Precalienta el horno a 200 °C.|Coloca en la bandeja la patata y la cebolla en rodajas con la mitad del aceite y sal.|Pon encima el pollo salpimentado con el orégano, los ajos y el zumo del limón.|Riega con el vino y hornea 55-60 minutos. Dale la vuelta al pollo a mitad.|Comprueba que al pinchar el muslo el jugo sale transparente.'],
['pollocurry','Pollo al curry con arroz','carne',30,'cn','pechuga 550,basmati 280,cococrema 300,cebolla 1,manzana 1,curry 12,ajo 2,aceite 25,sal 4',
 'Dora el pollo en dados y resérvalo.|Pocha la cebolla, el ajo y la manzana picados.|Añade el curry, remueve medio minuto y vierte la leche de coco.|Devuelve el pollo y cuece 10 minutos a fuego suave.|Sirve con el arroz basmati cocido.'],
['polloajillo','Pollo al ajillo','carne',40,'cn','muslo 800,ajo 8,vinoblanco 150,perejil 0.5,patata 600,aceite 50,sal 5,pimienta 1',
 'Trocea el pollo y salpimiéntalo.|Dora los ajos en el aceite, sácalos y dora el pollo en ese mismo aceite.|Devuelve los ajos, vierte el vino y cuece 15 minutos.|Cuece o asa las patatas mientras tanto.|Espolvorea el perejil y sirve con las patatas.'],
['fajitas','Fajitas de pollo','carne',25,'n','pechuga 500,tortillatrigo 8,pimientorojo 1,pimientoverde 1,cebolla 1,aguacate 1,yogur 1,comino 3,pimenton 4,limon 0.5,aceite 25,sal 4',
 'Corta el pollo en tiras y mézclalo con las especias y la sal.|Saltea las verduras en tiras a fuego fuerte y resérvalas.|Saltea el pollo hasta que esté hecho por dentro. Júntalo con la verdura.|Machaca el aguacate con el limón y el yogur.|Calienta las tortillas y rellénalas.'],
['albondigas','Albóndigas en salsa de tomate','carne',45,'c','picada 550,huevo 1,panrallado 50,leche 40,triturado 400,cebolla 1,ajo 2,perejil 0.5,patata 600,harina 20,aceite 45,sal 5',
 'Mezcla la carne con el huevo, el pan rallado, la leche, un ajo, perejil y sal.|Forma bolas, pásalas por harina y dóralas en el aceite.|En la misma cazuela, pocha la cebolla y el otro ajo. Añade el tomate y cuece 10 minutos.|Incorpora las albóndigas y cuece 15 minutos.|Sirve con las patatas asadas o cocidas.'],
['estofado','Ternera estofada','carne',120,'c','ternera 700,patata 600,zanahoria 3,cebolla 1,guisante 120,ajo 2,vinotinto 200,laurel 1,harina 15,aceite 35,sal 6',
 'Enharina la carne y dórala por tandas. Resérvala.|Pocha la cebolla, el ajo y la zanahoria en la misma olla.|Devuelve la carne, añade el vino y el laurel, y deja reducir.|Cubre con agua y cuece tapado hora y media (35 minutos en olla rápida).|Añade la patata y, al final, los guisantes. Cuece 20 minutos más.'],
['solomillomostaza','Solomillo a la mostaza','carne',30,'cn','solomillo 650,nata 150,mostaza 35,miel 15,cebolla 1,patata 600,aceite 30,sal 5,pimienta 1',
 'Corta el solomillo en medallones y salpimiéntalos.|Márcalos por ambos lados y resérvalos.|Pocha la cebolla, añade la mostaza, la miel y la nata, y cuece 5 minutos.|Devuelve la carne a la salsa hasta que termine de hacerse.|Acompaña con las patatas cocidas o asadas.'],
['costillas','Costillas al horno con miel','carne',100,'c','costilla 1000,miel 40,soja 50,mostaza 20,ajo 3,pimenton 6,boniato 600,aceite 10,sal 3',
 'Mezcla la miel, la soja, la mostaza, el ajo picado y el pimentón.|Unta las costillas y, si puedes, déjalas reposar una hora en la nevera.|Hornéalas tapadas con papel de aluminio 60 minutos a 170 °C.|Destapa, añade el boniato en gajos con el aceite y sube a 200 °C.|Hornea 30 minutos más, regando con la salsa.'],
['hamburguesa','Hamburguesa casera completa','carne',25,'n','picadater 560,panhamb 4,cheddar 4,tomate 1,lechuga 0.3,cebollamorada 0.5,pepino 0.5,mostaza 20,aceite 15,sal 4,pimienta 1',
 'Salpimienta la carne y forma cuatro hamburguesas sin apretarlas mucho.|Cocínalas en la plancha hasta que no quede rosa en el centro.|Pon el queso encima en el último minuto.|Tuesta los panes y monta con la mostaza y las verduras.'],
['lomopimientos','Lomo con pimientos','carne',25,'cn','lomo 600,pimientorojo 2,pimientoverde 2,ajo 3,pan 160,aceite 35,sal 5',
 'Corta los pimientos en tiras y póchalos con el ajo a fuego medio 15 minutos.|Salpimienta los filetes de lomo.|Hazlos a la plancha bien caliente, unos 2-3 minutos por lado.|Sirve con los pimientos y el pan.'],
['filetesempanados','Filetes empanados con ensalada','carne',25,'cn','filete 560,huevo 2,panrallado 90,ajo 1,perejil 0.3,lechuga 0.7,tomate 2,aceite 60,sal 4',
 'Pasa los filetes por el huevo batido con ajo y perejil.|Rebózalos en el pan rallado.|Fríelos en aceite caliente y déjalos sobre papel de cocina.|Sirve con la lechuga y el tomate aliñados.'],
['pavoverduras','Pavo salteado con verduras','carne',25,'n','pavo 550,brocoli 350,pimientorojo 1,zanahoria 2,soja 40,ajo 2,jengibre 0.8,basmati 200,aceite 25',
 'Cuece el brócoli al vapor 4 minutos.|Saltea el pavo en tiras hasta que esté hecho. Resérvalo.|Saltea el pimiento y la zanahoria con el ajo y el jengibre.|Junta todo, añade la soja y saltea 2 minutos.|Sirve con el arroz cocido.'],
// ---- pescado
['merluzaverde','Merluza en salsa verde','pescado',30,'cn','merluza 700,gambas 150,guisante 120,ajo 4,perejil 1,vinoblanco 100,caldopesc 250,harina 12,patata 500,aceite 40,sal 4',
 'Cuece la patata en rodajas hasta que esté casi tierna.|Dora los ajos picados en el aceite, añade la harina y remueve.|Vierte el vino y el caldo. Agrega mucho perejil picado.|Coloca la patata, la merluza y los guisantes. Cuece 6 minutos moviendo la cazuela.|Añade las gambas y cuece 2 minutos más.'],
['salmonhorno','Salmón al horno con verduras','pescado',30,'cn','salmon 600,esparrago 300,patata 500,limon 1,aceite 30,sal 5,pimienta 1',
 'Hornea la patata en rodajas finas con la mitad del aceite, 20 minutos a 200 °C.|Añade los espárragos y el salmón salpimentado.|Riega con el resto del aceite y pon rodajas de limón.|Hornea 10-12 minutos, hasta que el salmón se separe en láminas.'],
['bacalaotomate','Bacalao con tomate','pescado',40,'c','bacalao 700,triturado 500,cebolla 1,pimientorojo 1,ajo 3,harina 25,pan 120,azucar 4,aceite 45,sal 3',
 'Enharina el bacalao y dóralo un minuto por lado. Resérvalo.|Pocha la cebolla, el pimiento y el ajo.|Añade el tomate y el azúcar, y cuece 20 minutos.|Coloca el bacalao en la salsa y cuece 6 minutos a fuego suave.|Sirve con pan.'],
['doradasal','Dorada al horno','pescado',45,'cn','dorada 4,patata 600,cebolla 1,tomate 2,limon 1,vinoblanco 100,ajo 2,aceite 35,sal 6',
 'Haz una cama con la patata, la cebolla y el tomate en rodajas. Añade sal y la mitad del aceite.|Hornea 25 minutos a 190 °C.|Coloca las doradas encima, con limón y ajo en el interior.|Riega con el vino y el resto del aceite.|Hornea 18-20 minutos, hasta que la carne se separe bien de la espina.'],
['calamaresplancha','Sepia a la plancha con ensalada','pescado',20,'n','sepia 700,ajo 3,perejil 0.5,limon 1,tomate 3,cebolleta 2,pan 160,aceite 40,sal 4',
 'Seca bien la sepia y hazle unos cortes superficiales.|Cocínala en la plancha muy caliente, 3-4 minutos por lado.|Mezcla la mitad del aceite con el ajo, el perejil y el limón.|Aliña la sepia con esa mezcla y sirve con el tomate y la cebolleta.'],
['gambasajillo','Gambas al ajillo','pescado',15,'n','gambas 700,ajo 8,perejil 0.4,pimenton 2,pan 200,lechuga 0.7,aceite 60,sal 4',
 'Pela las gambas y sécalas.|Dora los ajos laminados en el aceite a fuego suave.|Sube el fuego, añade las gambas y el pimentón. Saltea 2 minutos, hasta que estén opacas.|Espolvorea perejil y sirve con pan y ensalada.'],
['atunencebollado','Atún encebollado','pescado',30,'cn','atunfresco 600,cebolla 3,ajo 2,vinoblanco 120,laurel 1,pimenton 3,patata 500,aceite 40,sal 4',
 'Pocha la cebolla en juliana con el ajo y el laurel, 20 minutos a fuego suave.|Añade el pimentón y el vino. Deja que se reduzca.|Marca el atún en dados en una sartén aparte.|Júntalo con la cebolla y cuece 3 minutos.|Sirve con las patatas cocidas.'],
['piquillos','Piquillos rellenos de bacalao','pescado',45,'c','piquillo 2,bacalao 350,cebolla 1,leche 350,harina 35,nata 120,ajo 2,pan 120,aceite 40,sal 3',
 'Sofríe la mitad de la cebolla con el ajo y el bacalao desmigado.|Añade la harina, tuéstala y agrega la leche poco a poco hasta hacer una masa espesa.|Deja enfriar y rellena los pimientos, reservando tres.|Pocha el resto de la cebolla con los tres pimientos, añade la nata y tritura.|Cubre los piquillos con la salsa y hornea 10 minutos a 180 °C.'],
// ---- verdura
['pisto','Pisto con huevo','verdura',45,'cn','calabacin 2,berenjena 1,pimientorojo 1,pimientoverde 1,cebolla 1,triturado 400,huevo 4,pan 120,aceite 45,sal 5',
 'Pocha la cebolla y los pimientos en dados, 10 minutos.|Añade la berenjena y el calabacín, y cocina 10 minutos más.|Agrega el tomate y cuece a fuego suave 20 minutos.|Fríe o escalfa los huevos y sírvelos encima, con pan.'],
['berenjenas','Berenjenas rellenas de carne','verdura',60,'cn','berenjena 4,picada 400,cebolla 1,fritotom 200,rallado 80,ajo 2,oregano 2,aceite 30,sal 5',
 'Parte las berenjenas a lo largo, haz cortes en la pulpa y hornéalas 25 minutos a 200 °C.|Vacíalas con una cuchara y pica la pulpa.|Sofríe la cebolla y el ajo, añade la carne y dórala.|Agrega la pulpa, el tomate y el orégano. Cuece 8 minutos.|Rellena, cubre con el queso y gratina.'],
['judiasjamon','Judías verdes con jamón','verdura',30,'n','judiaverde 800,patata 400,jamon 120,ajo 4,aceite 40,sal 4',
 'Cuece las judías y la patata en trozos con sal, unos 15 minutos.|Dora los ajos laminados en el aceite.|Añade el jamón en tiras y dale una vuelta.|Incorpora la verdura escurrida y saltea 2 minutos.'],
['brocoligratinado','Coliflor y brócoli gratinados','verdura',40,'n','coliflor 500,brocoli 400,leche 500,harina 35,mantequilla 35,rallado 90,jamonyork 120,nuezmoscada 1,sal 4',
 'Cuece la coliflor y el brócoli 6 minutos. Escurre bien.|Tuesta la harina en la mantequilla y añade la leche poco a poco, removiendo hasta que espese.|Sazona con sal y nuez moscada.|Pon la verdura y el jamón en una fuente, y cubre con la salsa y el queso.|Gratina 12 minutos a 210 °C.'],
['acelgas','Acelgas con patata y ajos','verdura',35,'n','acelga 900,patata 500,ajo 4,pimenton 4,huevo 4,aceite 40,vinagre 10,sal 4',
 'Cuece las patatas en trozos 10 minutos. Añade las acelgas y cuece 10 más.|Cuece los huevos aparte durante 10 minutos.|Dora los ajos en el aceite, aparta del fuego y añade el pimentón y el vinagre.|Vierte el refrito sobre la verdura y sirve con el huevo.'],
['ensaladaillera','Ensalada césar con pollo','verdura',25,'cn','lechuga 1,pechuga 450,pan 120,parmesano 50,yogurgriego 1,anchoa 1,mostaza 10,limon 0.5,aceite 35,sal 3',
 'Haz la pechuga a la plancha hasta que esté hecha por dentro y córtala en tiras.|Tuesta el pan en dados con un poco de aceite.|Tritura el yogur con las anchoas, la mostaza, el limón y la mitad del queso.|Mezcla la lechuga con la salsa y reparte el pollo, el pan y el resto del queso.'],
['ensaladaquinoa','Ensalada de quinoa y feta','verdura',25,'cn','quinoa 260,feta 150,pepino 1,cherry 250,aguacate 1,cebollamorada 0.5,limon 1,aceituna 60,aceite 35,sal 3',
 'Lava la quinoa y cuécela 15 minutos. Escúrrela y enfríala.|Corta el pepino, los tomates, el aguacate y la cebolla.|Mezcla todo con la quinoa y las aceitunas.|Aliña con el limón, el aceite y la sal. Desmiga el queso por encima.'],
['ensaladagarbanzos','Ensalada de garbanzos y atún','verdura',15,'cn','garbanzo 2,atun 3,tomate 2,pimientoverde 1,cebolleta 2,huevo 3,aceituna 60,vinagre 20,aceite 40,sal 3',
 'Cuece los huevos 10 minutos y enfríalos.|Lava y escurre los garbanzos.|Pica el tomate, el pimiento y la cebolleta.|Mezcla todo con el atún y las aceitunas.|Aliña y sirve con el huevo en cuartos.'],
['ensaladacabra','Ensalada de queso de cabra y nueces','verdura',15,'n','canonigos 200,cabra 180,nueces 50,manzana 1,cherry 200,pan 120,miel 15,mostaza 10,vinagre 15,aceite 30,sal 2',
 'Corta el queso en rodajas y gratínalo sobre el pan 4 minutos.|Mezcla la miel, la mostaza, el vinagre y el aceite.|Reparte los brotes, la manzana en láminas, los tomates y las nueces.|Coloca encima las tostadas de queso y aliña.'],
['salmorejo','Salmorejo','verdura',15,'n','tomate 8,pan 200,ajo 1,huevo 3,jamon 80,aceite 80,vinagre 10,sal 5',
 'Tritura los tomates y cuélalos.|Añade el pan y deja que se empape 10 minutos.|Tritura con el ajo, el vinagre y la sal. Agrega el aceite en hilo sin dejar de batir.|Enfría en la nevera.|Sirve con huevo cocido y jamón picados.'],
['boniatorelleno','Boniatos rellenos','verdura',55,'n','boniato 1000,alubiaroja 1,maiz 1,feta 100,aguacate 1,cilantro 0.4,yogur 1,comino 3,limon 0.5,aceite 15,sal 3',
 'Pincha los boniatos y hornéalos 45 minutos a 200 °C.|Saltea las alubias y el maíz escurridos con el comino.|Abre los boniatos y ahuécalos con un tenedor.|Rellénalos y termina con el feta, el aguacate, el yogur con limón y el cilantro.'],
['wokverduras','Wok de verduras con huevo','verdura',20,'n','brocoli 300,zanahoria 2,pimientorojo 1,champi 250,calabacin 1,huevo 4,soja 45,jengibre 0.8,ajo 2,basmati 220,aceite 35',
 'Cuece el arroz.|Corta todas las verduras en trozos pequeños.|Saltéalas a fuego fuerte, empezando por las más duras, con el ajo y el jengibre.|Haz un hueco, cuaja los huevos revueltos y mézclalos.|Añade la soja y sirve con el arroz.'],
// ---- rápidas
['tortilla','Tortilla de patatas','rapida',40,'cn','patata 800,huevo 7,cebolla 1,aceite 70,sal 6',
 'Corta la patata en láminas y la cebolla en juliana.|Fríelas a fuego suave con abundante aceite unos 20 minutos. Escúrrelas. Las kcal cuentan solo el aceite que se queda.|Mezcla con los huevos batidos y la sal. Reposa 5 minutos.|Cuaja la tortilla a fuego medio y dale la vuelta con un plato.|Déjala al fuego hasta que cuaje a tu gusto. Para niños, embarazadas o mayores, mejor bien cuajada.'],
['revuelto','Revuelto de espárragos y gambas','rapida',15,'n','huevo 8,esparrago 300,gambas 250,ajo 2,pan 120,aceite 30,sal 4',
 'Saltea los espárragos en trozos con el ajo, 5 minutos.|Añade las gambas peladas y cocínalas 2 minutos.|Vierte los huevos batidos con sal y remueve a fuego suave.|Retira cuando estén cuajados y sirve con pan.'],
['huevosrotos','Huevos rotos con jamón','rapida',35,'cn','patata 900,huevo 6,jamon 120,pimientoverde 2,aceite 70,sal 4',
 'Corta la patata en bastones y fríela en abundante aceite. Escúrrela.|Fríe el pimiento en tiras.|Fríe los huevos.|Reparte las patatas, pon encima el pimiento, los huevos y el jamón, y rómpelos al servir.'],
['pizza','Pizza casera de jamón y champiñones','rapida',25,'n','masapizza 2,fritotom 160,mozzarella 2,jamonyork 120,champi 150,oregano 2,aceite 10',
 'Precalienta el horno a 230 °C con la bandeja dentro.|Extiende las masas y cúbrelas con el tomate.|Reparte la mozzarella escurrida, el jamón y los champiñones laminados.|Añade el orégano y el aceite. Hornea 10-12 minutos.'],
['quesadillas','Quesadillas de pollo','rapida',20,'n','tortillatrigo 8,pechuga 300,rallado 140,pimientorojo 1,cebolleta 2,tomate 2,aguacate 1,aceite 15,sal 3',
 'Saltea el pollo en trocitos con el pimiento y la cebolleta, hasta que esté hecho.|Reparte sobre cuatro tortillas, añade el queso y tapa con las otras cuatro.|Dóralas en la sartén 2 minutos por lado.|Corta en triángulos y sirve con el tomate y el aguacate picados.'],
['sandwich','Sándwich club de pollo','rapida',15,'n','panmolde 8,pechuga 350,bacon 60,huevo 2,lechuga 0.4,tomate 1,mayonesa 40,aceite 10,sal 2',
 'Haz el pollo a la plancha y dora el bacon.|Cuece los huevos 10 minutos y córtalos en rodajas.|Tuesta el pan y úntalo con la mayonesa.|Monta con la lechuga, el tomate, el pollo, el bacon y el huevo.'],
['empanada','Empanada de atún','rapida',60,'cn','masahoj 2,atun 4,fritotom 200,cebolla 2,pimientorojo 1,huevo 3,aceituna 50,aceite 20,sal 3',
 'Pocha la cebolla y el pimiento picados, 15 minutos.|Añade el tomate, el atún escurrido, las aceitunas y dos huevos cocidos picados. Deja enfriar.|Extiende una lámina de masa, reparte el relleno y tapa con la otra.|Cierra los bordes, pincha la superficie y pinta con el otro huevo batido.|Hornea 30 minutos a 190 °C.'],
['croquetas','Croquetas de jamón','rapida',60,'n','jamon 130,leche 700,harina 80,mantequilla 50,huevo 2,panrallado 90,nuezmoscada 1,lechuga 0.5,tomate 2,aceite 60,sal 2',
 'Derrite la mantequilla, añade el jamón picado y la harina. Tuéstala 2 minutos.|Agrega la leche caliente poco a poco, sin dejar de remover, hasta que la masa se despegue.|Enfría en la nevera varias horas, tapada.|Forma las croquetas y pásalas por huevo y pan rallado.|Fríelas en aceite muy caliente por tandas y sirve con ensalada.'],
['tostaaguacate','Tostas de salmón y aguacate','rapida',15,'n','pan 280,aguacate 2,salmon 300,quesocrema 80,limon 0.5,huevo 4,aceite 10,sal 2',
 'Haz el salmón a la plancha y desmígalo.|Cuece los huevos 10 minutos.|Tuesta el pan y úntalo con el queso.|Añade el aguacate machacado con limón y sal.|Termina con el salmón y el huevo.'],
// ---- desayunos
['tostadatomate','Tostada con tomate y jamón','desayuno',5,'d','pan 280,tomate 2,jamon 80,aceite 30,sal 1',
 'Tuesta el pan.|Ralla el tomate y repártelo.|Añade el aceite, una pizca de sal y el jamón.'],
['porridge','Porridge de avena y plátano','desayuno',10,'d','avena 200,leche 900,platano 2,canela 2,nueces 30',
 'Cuece la avena con la leche a fuego suave 6 minutos, removiendo.|Añade la canela.|Sirve con el plátano en rodajas y las nueces.'],
['yogurfruta','Yogur con fruta y avena','desayuno',5,'d','yogurgriego 4,avena 120,fresa 250,arandano 120,miel 30',
 'Reparte el yogur en cuatro boles.|Añade la avena y la fruta troceada.|Termina con la miel. No la uses para bebés menores de un año.'],
['tortitas','Tortitas de avena y plátano','desayuno',20,'d','avena 180,platano 2,huevo 3,leche 150,canela 2,fresa 200,aceite 10',
 'Tritura la avena, el plátano, los huevos, la leche y la canela.|Deja reposar 5 minutos.|Haz las tortitas en una sartén con unas gotas de aceite, 2 minutos por lado.|Sirve con las fresas.'],
['tostadahuevo','Tostada de aguacate y huevo','desayuno',10,'d','panmolde 4,aguacate 2,huevo 4,limon 0.3,aceite 10,sal 1',
 'Tuesta el pan.|Machaca el aguacate con el limón y la sal.|Haz los huevos a la plancha o revueltos.|Monta las tostadas.'],
['tostadacacahuete','Tostada de cacahuete y plátano','desayuno',5,'d','panmolde 8,cacahuete 80,platano 2,canela 1',
 'Tuesta el pan.|Úntalo con la crema de cacahuete.|Cubre con el plátano en rodajas y la canela.'],
// ---- postres
['arrozleche','Arroz con leche','postre',50,'p','arroz 120,leche 1200,azucar 80,canela 3,limon 0.3',
 'Calienta la leche con la piel del limón y parte de la canela.|Añade el arroz y cuece a fuego muy suave 40 minutos, removiendo a menudo.|Agrega el azúcar al final y cuece 5 minutos más.|Reparte, deja enfriar y espolvorea canela.'],
['bizcocho','Bizcocho de yogur','postre',50,'p','yogur 0.5,huevo 1.5,azucar 100,harina 180,aceite 50,levadura 0.5,limon 0.5',
 'Precalienta el horno a 180 °C.|Bate los huevos con el azúcar. Añade el yogur, el aceite y la ralladura de limón.|Incorpora la harina tamizada con la levadura.|Vierte en un molde engrasado y hornea 30-35 minutos.|Pínchalo: si el palillo sale limpio, está listo.'],
['manzanasasadas','Manzanas asadas','postre',45,'p','manzana 4,miel 40,canela 2,nueces 40,mantequilla 15',
 'Quita el corazón a las manzanas sin llegar al fondo.|Rellénalas con las nueces, la miel, la canela y la mantequilla.|Hornéalas con un poco de agua en la bandeja, 35 minutos a 180 °C.'],
['brownie','Brownie de nueces','postre',40,'p','chocolate 120,mantequilla 70,huevo 2,azucar 80,harina 50,nueces 40',
 'Derrite el chocolate con la mantequilla.|Bate los huevos con el azúcar y mézclalos con el chocolate templado.|Incorpora la harina y las nueces.|Hornea 20-22 minutos a 180 °C. Debe quedar húmedo por dentro.'],
['fresasyogur','Copa de fresas, yogur y galleta','postre',10,'p','fresa 400,yogurgriego 3,galleta 80,miel 25',
 'Trocea las fresas y mézclalas con la miel.|Desmenuza las galletas.|Monta capas de galleta, yogur y fresas. Sirve fría.'],
['macedonia','Macedonia','postre',15,'p','naranja 3,manzana 1,platano 2,fresa 200,arandano 80',
 'Exprime una de las naranjas.|Pela y trocea el resto de la fruta.|Mezcla todo con el zumo y enfría en la nevera.'],
// ---- cenas para dos
['langosmango','Tacos de langostinos con mango y aguacate','pescado',20,'n','gambas 250,tortillatrigo 5,mango 0.5,aguacate 1,zanahoria 1,lechuga 0.2,lima 0.5,yogur 1,aceite 5,pimenton 2,ajopolvo 1,sal 2,pimienta 1',
 'Mezcla el yogur con el zumo de lima, sal y pimienta. Reserva la salsa.|Corta el mango y el aguacate en dados. Ralla la zanahoria y corta la lechuga en tiras finas.|Aliña los langostinos con ajo en polvo, pimentón, sal y pimienta.|Saltéalos con el aceite 2-3 minutos, hasta que estén hechos.|Calienta las tortillas y rellénalas con la lechuga, la zanahoria, los langostinos, el mango y el aguacate.|Termina con la salsa de yogur y lima.',2],
['bowlternera','Bowl asiático de ternera con salsa de cacahuete','carne',25,'n','filete 250,basmati 120,edamame 100,zanahoria 0.5,pimientorojo 0.5,pepino 0.5,soja 30,aceite 5,cacahuete 25,lima 0.5,miel 5,jengibre 0.5',
 'Cuece el arroz según el paquete.|Cuece el edamame unos minutos en agua hirviendo.|Para la salsa, mezcla el cacahuete, la mitad de la soja, el zumo de lima, dos cucharadas de agua, la miel y el jengibre rallado.|Corta las verduras en tiras finas y la ternera en tiras.|Saltea la ternera a fuego fuerte con el aceite. Añade el resto de la soja y dórala.|Reparte el arroz en los boles, coloca encima la carne, las verduras y el edamame, y añade la salsa.',2],
['berenpizza','Berenjenas estilo pizza con burrata y pesto','verdura',30,'n','berenjena 2,burrata 1,triturado 100,cherry 120,pesto 30,oregano 1,sal 2,pimienta 1,aceite 10',
 'Precalienta el horno a 200 °C.|Corta las berenjenas a lo largo en láminas de 1,5 cm. Añade sal, pimienta y aceite.|Hornéalas 15 minutos.|Reparte por encima el tomate triturado, los cherry partidos y el orégano.|Hornea otros 8-10 minutos, hasta que estén tiernas.|Termina con la burrata desmenuzada y el pesto.',2],
['teriyaki','Pollo teriyaki con piña y arroz jazmín','carne',30,'n','pechuga 300,jazmin 120,pina 150,soja 30,miel 20,vinagrearroz 5,ajo 1,jengibre 0.5,maizena 2,sesamo 5,aceite 10',
 'Cuece el arroz según el paquete.|Corta el pollo en dados y la piña en trozos.|Mezcla la soja, la miel, el vinagre, el ajo picado, el jengibre y la maicena con dos cucharadas de agua.|Dora el pollo con un poco de aceite, hasta que esté hecho por dentro.|Añade la piña y saltea 2 minutos.|Incorpora la salsa y cocina hasta que espese.|Sirve sobre el arroz con el sésamo.',2],
['quesasalmon','Quesadillas de salmón ahumado, espinacas y queso crema','rapida',20,'n','tortillatrigo 4,salmonahumado 100,espinaca 80,quesocrema 80,rallado 40,limon 0.2,pimienta 1',
 'Saltea las espinacas hasta que reduzcan y escúrrelas bien.|Mezcla el queso crema con unas gotas de limón y pimienta, y úntalo en las tortillas.|Reparte las espinacas, el salmón y el queso rallado. Dobla las tortillas.|Dóralas en la sartén 2-3 minutos por cada lado.|Corta en triángulos y sirve calientes.',2],
['berenfeta','Berenjenas rellenas de carne, tomate y feta','verdura',30,'n','berenjena 2,picadater 200,triturado 150,feta 50,cebolla 0.5,ajo 1,yogur 0.25,oregano 1,comino 1,aceite 10,sal 2,pimienta 1',
 'Parte las berenjenas por la mitad y haz cortes en la pulpa sin romper la piel.|Cocínalas tapadas en el microondas 7-9 minutos, hasta que estén blandas. Retira parte de la pulpa y pícala.|Sofríe la cebolla y el ajo. Añade la carne y cocínala hasta que se dore.|Incorpora la pulpa, el tomate, el comino y el orégano. Cocina 5-7 minutos.|Rellena las berenjenas, añade el feta y gratina unos minutos.|Sirve con una cucharada de yogur.',2],
['pollocoreano','Pollo coreano con miel, soja y sésamo','carne',25,'n','pechuga 300,basmati 120,soja 30,miel 20,gochujang 6,ajo 1,jengibre 0.5,vinagrearroz 5,sesamo 5,cebolleta 1,aceite 10',
 'Cuece el arroz.|Mezcla la soja, la miel, el gochujang (opcional), el ajo, el jengibre y el vinagre.|Dora el pollo en dados con un poco de aceite.|Añade la salsa y cocina 3-4 minutos, removiendo, hasta que quede glaseado y hecho por dentro.|Sirve con el arroz, el sésamo y la cebolleta picada.',2],
['salmonglaseado','Salmón glaseado con miel y mostaza, boniato y brócoli','pescado',30,'n','salmon 300,boniato 250,brocoli 250,mostaza 15,miel 20,limon 0.5,aceite 5,sal 2,pimienta 1',
 'Pela el boniato, córtalo en dados y cocínalo 5 minutos en el microondas.|Hornéalo con un poco de aceite a 200 °C durante 10 minutos.|Añade el brócoli en ramilletes y hornea otros 8-10 minutos.|Mezcla la mostaza, la miel y el limón, y pincela el salmón.|Cocina el salmón en la sartén o en el horno hasta que esté hecho.|Sirve con el boniato y el brócoli.',2],
['tacosternera','Tacos mexicanos de ternera con salsa de aguacate','carne',25,'n','picadater 250,tortillatrigo 5,cebolla 0.5,pimientorojo 0.5,tomate 1,comino 2,pimenton 2,cayena 0.5,aguacate 1,yogur 0.5,lima 0.5,cilantro 0.2,sal 2,pimienta 1',
 'Sofríe la cebolla y el pimiento picados.|Añade la ternera y cocínala hasta que esté bien hecha.|Incorpora el comino, el pimentón, la cayena, la sal y la pimienta.|Tritura el aguacate con el yogur, la lima y una pizca de sal.|Calienta las tortillas y rellénalas con la carne, el tomate picado y la salsa.|Añade cilantro si te gusta.',2],
['currygambas','Curry japonés ligero de gambas y leche de coco','pescado',25,'n','gambas 250,jazmin 120,cebolla 0.5,zanahoria 1,pimientorojo 0.5,cococrema 150,curry 3,soja 5,jengibre 0.2,aceite 10',
 'Cuece el arroz.|Sofríe la cebolla, la zanahoria y el pimiento en trozos pequeños.|Añade el curry y el jengibre, y remueve unos segundos.|Incorpora la leche de coco y la soja. Cocina a fuego suave 5-7 minutos.|Añade las gambas y cocínalas hasta que estén hechas.|Sirve sobre el arroz.',2],
['solomillomanzana','Solomillo de cerdo con salsa de manzana y mostaza','carne',25,'n','solomillo 350,manzana 1,cebolla 0.5,mostaza 15,caldopollo 100,yogur 0.15,aceite 5,sal 2,pimienta 1',
 'Corta el solomillo en medallones y salpimienta.|Dóralos unos 2 minutos por cada lado y resérvalos.|En la misma sartén, sofríe la cebolla. Añade la manzana en dados y cocina 3 minutos.|Incorpora el caldo y la mostaza, cocina unos minutos y tritura si quieres una salsa fina.|Añade el yogur, devuelve el solomillo y termina la cocción hasta que esté hecho.',2],
['bowltzatziki','Bowl mediterráneo de pollo crujiente con tzatziki','carne',30,'n','pechuga 300,basmati 120,pepino 1,tomate 1,cebollamorada 0.5,feta 40,panrallado 20,huevo 1,pimenton 2,oregano 1,yogurgriego 1,ajo 1,limon 0.3,menta 5,sal 2',
 'Cuece el arroz. También puedes usar cuscús.|Corta el pollo en tiras. Pásalo por huevo batido y por el pan rallado mezclado con pimentón y orégano.|Cocínalo en la freidora de aire a 190 °C durante 10-12 minutos, dándole la vuelta a mitad, o en la sartén, hasta que esté hecho por dentro.|Ralla la mitad del pepino y escúrrelo. Mézclalo con el yogur, el ajo, el limón, la menta y la sal.|Monta el bowl con el arroz, el pollo, el tomate, el resto del pepino, la cebolla y el feta.|Añade el tzatziki por encima.',2],
['satay','Pollo satay con salsa de cacahuete y lima','carne',30,'n','pechuga 300,basmati 120,cacahuete 25,cococrema 100,soja 15,lima 0.5,miel 7,curry 2,ajo 1,jengibre 0.5,cilantro 0.2,aceite 10',
 'Cuece el arroz.|Corta el pollo en dados y dóralo con un poco de aceite.|Mezcla el cacahuete, la leche de coco, la soja, la lima, la miel, el curry, el ajo y el jengibre.|Vierte la salsa sobre el pollo y cocina a fuego suave 4-5 minutos, hasta que espese y el pollo esté hecho.|Sirve con el arroz y, si te gusta, cilantro.',2],
['merluzaazafran','Merluza en salsa de azafrán con gambas y espárragos','pescado',25,'n','merluza 300,gambas 120,esparrago 200,cebolla 0.5,ajo 1,caldopesc 100,vinoblanco 50,azafran 0.5,harina 3,aceite 10,sal 2,pimienta 1',
 'Sofríe la cebolla y el ajo picados.|Añade los espárragos troceados y saltea 3 minutos. Incorpora la harina y remueve.|Vierte el vino y deja que se evapore el alcohol.|Añade el caldo y el azafrán, y cocina 3 minutos.|Coloca la merluza y cocínala unos minutos por cada lado.|Añade las gambas y cocina hasta que estén hechas.',2],
['bulgogi','Ternera estilo coreano (bulgogi) con pera','carne',25,'n','filete 250,basmati 120,pera 0.5,soja 30,miel 7,ajo 1,jengibre 0.5,cebolla 0.5,sesamo 5,aceite 5',
 'Ralla la pera y mézclala con la soja, la miel, el ajo y el jengibre.|Corta la ternera en tiras muy finas y déjala marinar en la mezcla.|Cuece el arroz.|Saltea la cebolla en tiras a fuego fuerte.|Añade la ternera con su marinada y cocínala hasta que esté hecha y caramelizada.|Sirve con el arroz y el sésamo.',2],
['curryrojogambon','Gambones al curry rojo con leche de coco','pescado',25,'n','gambas 275,jazmin 120,cococrema 150,curryrojo 6,pimientorojo 0.5,calabacin 0.5,cebolla 0.5,soja 5,lima 0.3,cilantro 0.2,aceite 10',
 'Cuece el arroz.|Sofríe la cebolla y el pimiento en tiras. Añade el calabacín y cocina unos minutos.|Incorpora la pasta de curry y remueve 30 segundos.|Añade la leche de coco y la soja. Cocina a fuego suave 5 minutos.|Incorpora los gambones y cocínalos hasta que estén hechos.|Termina con lima y cilantro, y sirve con el arroz.',2],
['solomillonaranja','Solomillo de cerdo glaseado con naranja, soja y jengibre','carne',30,'n','solomillo 350,zanahoria 2,naranja 1,soja 15,miel 7,jengibre 0.5,ajo 1,maizena 3,aceite 15,sal 2,pimienta 1',
 'Corta las zanahorias en bastones y cocínalas con aceite y sal hasta que estén tiernas. Un chorrito de agua y una tapa lo aceleran.|Corta el solomillo en medallones, salpimienta, dóralos en otra sartén y resérvalos.|Mezcla el zumo de naranja, la soja, la miel, el ajo y el jengibre, y viértelo en la sartén del solomillo.|Añade la maicena disuelta en una cucharada de agua y cocina hasta que espese.|Devuelve el solomillo y termina la cocción hasta que esté hecho.|Sirve con las zanahorias y la salsa.',2],
['pokesalmon','Poke templado de salmón con mango y maracuyá','pescado',25,'n','salmon 300,arroz 120,mango 0.5,aguacate 1,edamame 100,maracuya 1,soja 15,lima 0.5,miel 7,sesamo 5,aceite 3',
 'Cuece el arroz y el edamame según el paquete.|Corta el salmón en dados y cocínalo con unas gotas de aceite hasta que esté hecho.|Corta el mango y el aguacate en dados.|Mezcla la pulpa del maracuyá con la soja, la lima y la miel.|Reparte el arroz en los boles con el salmón, el mango, el aguacate y el edamame.|Aliña con la salsa y termina con el sésamo.',2]
];
const ING = {};
ING_TXT.trim().split('\n').forEach(l=>{const[id,n,sec,k,c,f,u,g,m]=l.split('|');ING[id]={id,n,sec,k:+k,c,f,u:u||'',g:+g||0,ml:(m||'').includes('L'),meat:(m||'').includes('M')}});
const REC = {};
REC_TXT.forEach(([id,n,cat,t,m,ing,s,sv])=>{REC[id]={id,n,cat,t,m,sv:sv||4,ing:ing.split(',').map(x=>{const[i,q]=x.trim().split(' ');return[i,+q]}),s:s.split('|')}});
// Las 18 cenas que pasó Jaime el 20/12/2026: llevan su propia etiqueta
['langosmango','bowlternera','berenpizza','teriyaki','quesasalmon','berenfeta','pollocoreano','salmonglaseado','tacosternera','currygambas','solomillomanzana','bowltzatziki','satay','merluzaazafran','bulgogi','curryrojogambon','solomillonaranja','pokesalmon'].forEach(id=>{REC[id].tag='Cenas para dos'});
const BASICS = ['Papel higiénico','Leche','Huevos','Pan','Café','Agua','Detergente','Lavavajillas','Papel de cocina','Bolsas de basura','Gel de ducha','Champú','Pasta de dientes','Servilletas','Yogures','Fruta variada'];
// palabras clave para colocar lo que se añade a mano
const KEYS = {
 higiene:'papel higienico,gel,champu,pasta de dientes,dentifrico,cepillo,desodorante,compresa,tampon,panal,toallitas,jabon de manos,crema,servilleta,papel de cocina,panuelo,maquinilla,cuchilla,bastoncillo,hilo dental,acondicionador,kleenex,tirita',
 limpieza:'detergente,lavavajillas,suavizante,lejia,fregasuelos,bolsas de basura,bolsa de basura,estropajo,bayeta,friegaplatos,limpiacristales,limpiador,quitagrasas,amoniaco,fregona,escoba,papel de aluminio,papel film,papel de horno,insecticida,ambientador,pastillas lavavajillas,sal lavavajillas',
 bebidas:'agua,cerveza,vino,refresco,coca,fanta,zumo,tonica,gaseosa,kombucha,sidra,cava,ginebra,ron,whisky,aquarius,nestea',
 dulce:'cafe,te,infusion,manzanilla,cacao,colacao,nesquik,galleta,cereales,muesli,mermelada,chocolate,bizcocho,magdalena,turron,polvoron,mazapan,caramelo,chicle,avena,nutella,frutos secos,nueces,almendras,bombon,miel',
 lacteos:'leche,yogur,yogures,queso,mantequilla,margarina,nata,huevo,kefir,cuajada,flan,natillas,batido,bebida de avena,bebida de soja,bebida de almendra,hummus',
 pan:'pan,barra,baguette,tortitas de trigo,croissant,biscotes,tostadas,picos,regana,bollos',
 carne:'pollo,ternera,cerdo,cordero,conejo,pavo,carne,filete,hamburguesas,salchichas frescas,solomillo,lomo,costillas,higado,albondigas,pincho,chuleta,entrecot',
 charcu:'jamon,chorizo,salchichon,fuet,mortadela,salami,embutido,fiambre,bacon,panceta,pate,sobrasada,morcilla,cecina,salchichas,lomo embuchado,pavo en lonchas,pechuga de pavo',
 pesca:'pescado,merluza,salmon,bacalao,atun fresco,gamba,langostino,mejillon,almeja,calamar,sepia,pulpo,dorada,lubina,sardina,boqueron,trucha,rape,lenguado,marisco,surimi,emperador',
 fruta:'fruta,verdura,manzana,pera,platano,naranja,mandarina,limon,uva,melon,sandia,kiwi,pina,mango,melocoton,ciruela,cereza,fresa,tomate,lechuga,cebolla,ajo,patata,zanahoria,pimiento,pepino,calabacin,berenjena,brocoli,coliflor,espinaca,acelga,seta,champinon,aguacate,perejil,puerro,apio,ensalada,judias verdes,calabaza,granada,caqui',
 congel:'congelad,helado,hielo,croquetas,pizza,guisantes,varitas,empanadillas',
 seca:'pasta,arroz,macarron,espagueti,fideo,lenteja,garbanzo,alubia,quinoa,cuscus,tallarin,noodle,legumbre',
 conservas:'atun,lata,conserva,tomate frito,tomate triturado,caldo,maiz,aceituna,pepinillo,esparragos blancos,sardinas en lata,mejillones en lata,pimientos del piquillo,anchoa,berberecho,pate de aceituna,sopa de sobre',
 despensa:'aceite,vinagre,sal,azucar,harina,especia,pimienta,pimenton,oregano,ketchup,mayonesa,mostaza,salsa,soja,levadura,edulcorante,pan rallado,comino,canela',
 otros:'pilas,bombilla,comida de gato,comida de perro,pienso,arena de gato,velas,mechero'
};
if (typeof module!=='undefined') module.exports={ING,REC,SECS,CATS};
