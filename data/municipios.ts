/** Los 60 municipios de Tlaxcala: lugar destacado, feria y mejor época para visitarlos. */

export interface Municipio {
  id: number;
  municipio: string;
  lugarUnico: string;
  feriaFecha: string;
  mejorEpoca: string;
  descripcion: string;
  imagen?: string;
}

export const MUNICIPIOS: Municipio[] = [
  { id: 1, municipio: 'Amaxac de Guerrero', lugarUnico: 'Capilla de la Villita y mascaritas de carnaval', feriaFecha: 'Último domingo de mayo', mejorEpoca: 'Mayo', descripcion: 'Cuna de tradicionales artesanos de la madera y danzantes de carnaval.' },
  { id: 2, municipio: 'Apetatitlán de Antonio Carvajal', lugarUnico: 'Ex-Fábrica de San Manuel y riberas del río Zahuapan', feriaFecha: '29 de septiembre', mejorEpoca: 'Septiembre', descripcion: 'Zona con hermosos paisajes de ribera e importante historia textil.' },
  { id: 3, municipio: 'Atlangatepec', lugarUnico: 'Laguna de Atlangatepec (Paseos en lancha y pesca)', feriaFecha: '24 de junio', mejorEpoca: 'Verano', descripcion: 'Cuerpo de agua ideal para el ecoturismo, paseos y degustación de mariscos locales.' },
  { id: 4, municipio: 'Altzayanca', lugarUnico: 'Haciendas pulqueras y cañones naturales', feriaFecha: '25 de julio', mejorEpoca: 'Julio', descripcion: 'Famoso por su arraigada producción pulquera y paisajes montañosos.' },
  { id: 5, municipio: 'Apizaco', lugarUnico: 'Maquinaria de la Locomotora y Basílica de la Misericordia', feriaFecha: 'Del 1 al 15 de marzo', mejorEpoca: 'Marzo', descripcion: 'Ciudad rielera por excelencia, centro comercial e industrial del estado.' },
  { id: 6, municipio: 'Calpulalpan', lugarUnico: 'Zona Arqueológica de Tecoaque y Templo de San Antonio', feriaFecha: 'Del 5 al 13 de junio', mejorEpoca: 'Junio', descripcion: 'Importante paso histórico del Camino Real de Tierra Adentro y vestigios arqueológicos.' },
  { id: 7, municipio: 'El Carmen Tequexquitla', lugarUnico: 'Ex-Hacienda de Soltepec y llanos salineros', feriaFecha: '16 de julio', mejorEpoca: 'Julio', descripcion: 'Paisajes semiáridos e historia ligada a las antiguas rutas comerciales del oriente.' },
  { id: 8, municipio: 'Cuapiaxtla', lugarUnico: 'Parroquia de San Antonio y haciendas circundantes', feriaFecha: '13 de junio', mejorEpoca: 'Junio', descripcion: 'Zona de planicies y tradición agrícola al oriente del territorio estatal.' },
  { id: 9, municipio: 'Cuaxomulco', lugarUnico: 'Cerro del Tecajete y miradores naturales', feriaFecha: '24 de junio', mejorEpoca: 'Todo el año', descripcion: 'Destino predilecto para el senderismo con vistas panorámicas hacia los volcanes.' },
  { id: 10, municipio: 'Chiautempan', lugarUnico: 'Mercado de Artesanías de Lana y sarapes tradicionales', feriaFecha: 'Del 24 de julio al 2 de agosto', mejorEpoca: 'Julio - Agosto', descripcion: 'Famoso internacionalmente por sus textiles de lana, cobijas y pan de fiesta.' },
  { id: 11, municipio: 'Muñoz de Domingo Arenas', lugarUnico: 'Ex-Hacienda de San Ildefonso', feriaFecha: '23 de enero', mejorEpoca: 'Enero', descripcion: 'Riqueza arquitectónica en cascos de haciendas e historia agrícola regional.' },
  { id: 12, municipio: 'Españita', lugarUnico: 'Bosques y templos coloniales rurales', feriaFecha: '24 de junio', mejorEpoca: 'Junio', descripcion: 'Rodeado de áreas naturales y campos de cultivo tradicionales de temporal.' },
  { id: 13, municipio: 'Huamantla', lugarUnico: 'Museo Nacional del Títere y La Noche que Nadie Duerme', feriaFecha: 'Del 31 de julio al 31 de agosto', mejorEpoca: 'Agosto', descripcion: 'Pueblo Mágico mundialmente reconocido por sus alfombras de aserrín y la Huamantlada.', imagen: '/huamantla.jpg' },
  { id: 14, municipio: 'Hueyotlipan', lugarUnico: 'Acueducto colonial y ruinas históricas', feriaFecha: '19 de marzo', mejorEpoca: 'Marzo', descripcion: 'Destaca por su patrimonio virreinal y vestigios arquitectónicos antiguos.' },
  { id: 15, municipio: 'Ixtacuixtla de Mariano Matamoros', lugarUnico: 'Templo de San Felipe y haciendas pulqueras', feriaFecha: '5 de febrero', mejorEpoca: 'Febrero', descripcion: 'Fuerte tradición pulquera e historia ligada al movimiento independentista.' },
  { id: 16, municipio: 'Ixtenco', lugarUnico: 'Museo Comunitario del Maíz y Cuadros de Semillas', feriaFecha: 'Del 12 al 25 de junio', mejorEpoca: 'Junio', descripcion: 'Último bastión cultural otomí con gran variedad de maíces nativos de colores.', imagen: '/ixtenco.jpg' },
  { id: 17, municipio: 'Mazatecochco de José María Morelos', lugarUnico: 'Talleres de pan tradicional y bordados', feriaFecha: '28 de octubre', mejorEpoca: 'Octubre', descripcion: 'Comunidad caracterizada por su labor panadera artesanal y comercio.' },
  { id: 18, municipio: 'Contla de Juan Cuamatzi', lugarUnico: 'Centro Artesanal del Sarape y Confección Textil', feriaFecha: 'Del 20 al 28 de mayo', mejorEpoca: 'Mayo', descripcion: 'Reconocido corazón de tejedores y artesanos textiles de valor mundial.' },
  { id: 19, municipio: 'Tepetitla de Lardizábal', lugarUnico: 'Parroquia de San Mateo y zonas ribereñas', feriaFecha: '21 de septiembre', mejorEpoca: 'Septiembre', descripcion: 'Zona de rica actividad agrícola e histórica al poniente del estado.' },
  { id: 20, municipio: 'Sanctórum de Lázaro Cárdenas', lugarUnico: 'Santuarios boscosos y zonas de cultivo de aguamiel', feriaFecha: 'Última semana de junio', mejorEpoca: 'Junio - Julio', descripcion: 'Paisajes agrícolas de altura y cercanía con la ruta de luciérnagas.' },
  { id: 21, municipio: 'Nanacamilpa de Mariano Arista', lugarUnico: 'Santuario de las Luciérnagas (Bosques de Ciénega)', feriaFecha: 'Marzo', mejorEpoca: 'Junio a Agosto', descripcion: 'Puntos boscosos que se transforman en un espectáculo natural único en verano.', imagen: '/luciernagas.jpg' },
  { id: 22, municipio: 'Acuamanala de Miguel Hidalgo', lugarUnico: 'Templo de San Andrés y tradiciones comunitarias', feriaFecha: '30 de noviembre', mejorEpoca: 'Noviembre', descripcion: 'Destaca por su arraigada cultura textil y festividades patronales de barrio.' },
  { id: 23, municipio: 'Natívitas', lugarUnico: 'Zona Arqueológica de Cacaxtla y Xochitécatl', feriaFecha: '15 de mayo', mejorEpoca: 'Primavera', descripcion: 'Impresionantes basamentos piramidales con murales originales de culturas prehispánicas.', imagen: '/cacaxtla.jpg' },
  { id: 24, municipio: 'Panotla', lugarUnico: 'Puente de Piedra colonial y riberas', feriaFecha: '4 de octubre', mejorEpoca: 'Octubre', descripcion: 'Punto estratégico histórico cercano a la capital con bellas postales fluviales.' },
  { id: 25, municipio: 'San Pablo del Monte', lugarUnico: 'Barrio de artesanos de talavera e iglesias virreinales', feriaFecha: '29 de junio', mejorEpoca: 'Junio', descripcion: 'Famoso por sus talleres certificados de talavera y su cercanía con la Malinche.' },
  { id: 26, municipio: 'Santa Cruz Tlaxcala', lugarUnico: 'Templo Franciscano de la Santa Cruz y riberas', feriaFecha: '3 de mayo', mejorEpoca: 'Mayo', descripcion: 'Herencia franciscana y hermosos paisajes arbolados a lo largo del río.' },
  { id: 27, municipio: 'Tenancingo', lugarUnico: 'Parroquia de San Miguel y talleres de camotinga', feriaFecha: '29 de septiembre', mejorEpoca: 'Septiembre', descripcion: 'Tradición comercial y gastronómica en la región sur del estado.' },
  { id: 28, municipio: 'Teolocholco', lugarUnico: 'Faldas de la Malinche y talleres de pan de fiesta', feriaFecha: '24 de agosto', mejorEpoca: 'Agosto', descripcion: 'Cuna de panaderos tradicionales y rutas de ecoturismo de montaña.' },
  { id: 29, municipio: 'Tepeyanco', lugarUnico: 'Ex-Convento de San Francisco y Capilla del Pocito', feriaFecha: '10 de septiembre', mejorEpoca: 'Septiembre', descripcion: 'Joyas arquitectónicas del siglo XVI con altares e historia franciscana.' },
  { id: 30, municipio: 'Terrenate', lugarUnico: 'Ex-Hacienda de La Soledad y bosques de montaña', feriaFecha: '15 de agosto', mejorEpoca: 'Agosto', descripcion: 'Enormes cascos de haciendas pulqueras rodeados de frondosos bosques.' },
  { id: 31, municipio: 'Tetla de la Solidaridad', lugarUnico: 'Ex-Hacienda de Tepalcayuca y zona industrial', feriaFecha: '25 de julio', mejorEpoca: 'Julio', descripcion: 'Fusión de historia hacendaria, modernidad industrial y tradición ganadera.' },
  { id: 32, municipio: 'Tetlatlahuca', lugarUnico: 'Templo de Santa Ana y capillas históricas', feriaFecha: '26 de julio', mejorEpoca: 'Julio', descripcion: 'Tranquilo municipio de profundas raíces agrícolas y festividades religiosas.' },
  { id: 33, municipio: 'Tlaxcala', lugarUnico: 'El Barco de Fe (Templo de San José) y Murales de Palacio', feriaFecha: 'Del 24 de octubre al 19 de noviembre', mejorEpoca: 'Octubre - Noviembre', descripcion: 'Capital del estado que resguarda joyas virreinales únicas y la Feria de Ferias.' },
  { id: 34, municipio: 'Tlaxco', lugarUnico: 'Pinturas rupestres de La Gloria y quesos artesanales', feriaFecha: 'Del 26 de agosto al 4 de septiembre', mejorEpoca: 'Todo el año', descripcion: 'Pueblo Mágico montañoso con callejones pintorescos, madera tallada y pulque.', imagen: '/tlaxco.jpg' },
  { id: 35, municipio: 'Tocatlán', lugarUnico: 'Parroquia de la Santísima Trinidad', feriaFecha: 'Domingo de Santísima Trinidad (Mayo/Junio)', mejorEpoca: 'Mayo - Junio', descripcion: 'Comunidad tradicional dedicada a la agricultura y el comercio local.' },
  { id: 36, municipio: 'Totolac', lugarUnico: 'Puente de las Delicias y Cuna de la Nación Tlaxcalteca', feriaFecha: 'Día de la Ascensión (Movible)', mejorEpoca: 'Primavera', descripcion: 'Sitio histórico clave con arquitectura tradicional y producción de pan.' },
  { id: 37, municipio: 'Zitlaltepec de Trinidad Sánchez Santos', lugarUnico: 'Ascenso a la Malinche por la cara oriente y bosques', feriaFecha: '1 de noviembre', mejorEpoca: 'Noviembre', descripcion: 'Impresionantes vistas hacia el pico de la montaña y el altiplano.' },
  { id: 38, municipio: 'Tzompantepec', lugarUnico: 'Capillas históricas y miradores del valle', feriaFecha: '8 de septiembre', mejorEpoca: 'Septiembre', descripcion: 'Ubicado en una zona alta con vistas panorámicas hacia Apizaco y la región centro.' },
  { id: 39, municipio: 'Xaloztoc', lugarUnico: 'Ex-Haciendas y tradiciones de carnaval', feriaFecha: '25 de julio', mejorEpoca: 'Julio', descripcion: 'Zona agrícola con cuadrillas de huehues y ferias patronales muy vistosas.' },
  { id: 40, municipio: 'Xaltocan', lugarUnico: 'Templo de San Francisco y paisajes de llanura', feriaFecha: '4 de octubre', mejorEpoca: 'Octubre', descripcion: 'Tranquilo municipio con herencia prehispánica y arquitectura religiosa colonial.' },
  { id: 41, municipio: 'Papalotla de Xicohténcatl', lugarUnico: 'Parroquia de San Toribio y comparsas de huehues', feriaFecha: '16 de abril', mejorEpoca: 'Abril (Carnaval)', descripcion: 'Famoso por el colorido y elegancia de sus camadas de carnaval de plumas.' },
  { id: 42, municipio: 'Xicohtzinco', lugarUnico: 'Templo de San Bernardino de Siena', feriaFecha: '20 de mayo', mejorEpoca: 'Mayo', descripcion: 'Importante patrimonio arquitectónico franciscano en la zona sur metropolitana.' },
  { id: 43, municipio: 'Yauhquemehcan', lugarUnico: 'Zona arqueológica de Ocotelulco y tradiciones', feriaFecha: '8 de diciembre', mejorEpoca: 'Diciembre', descripcion: 'Cuna de importantes señoríos prehispánicos y ferias comerciales decembrinas.' },
  { id: 44, municipio: 'Zacatelco', lugarUnico: 'Parque Juárez y Cuna del tradicional Cacao (Bebida)', feriaFecha: '21 de enero', mejorEpoca: 'Enero', descripcion: 'Importante centro comercial del sur, famoso por su emblemática bebida de agua de cacao.' },
  { id: 45, municipio: 'Benito Juárez', lugarUnico: 'Zonas agrícolas de altura y tranquilidad rural', feriaFecha: '21 de marzo', mejorEpoca: 'Marzo', descripcion: 'Municipio caracterizado por su hospitalidad, campos abiertos y aire limpio.' },
  { id: 46, municipio: 'Emiliano Zapata', lugarUnico: 'Plaza de Toros Cristo Rey y campos del altiplano', feriaFecha: 'Noviembre (Feria en honor a Cristo Rey)', mejorEpoca: 'Noviembre', descripcion: 'Municipio con gran tradición agrícola, festividades de cierre de año y eventos taurinos.' },
  { id: 47, municipio: 'Lázaro Cárdenas', lugarUnico: 'Paisajes forestales de altura y lienzo charro San Isidro', feriaFecha: 'Febrero (Feria de la Virgen de Ocotlán)', mejorEpoca: 'Febrero', descripcion: 'Ubicado en las zonas boscosas altas del oriente, destaca por su tradicional corrida de feria a principios de año.' },
  { id: 48, municipio: 'La Magdalena Tlaltelulco', lugarUnico: 'Iglesia de Santa María Magdalena y bordados', feriaFecha: '22 de julio', mejorEpoca: 'Julio', descripcion: 'Tradición textil de alta escuela, danzas típicas y gastronomía local.' },
  { id: 49, municipio: 'San Damián Texoloc', lugarUnico: 'Ex-Convento y vestigios arqueológicos locales', feriaFecha: '27 de septiembre', mejorEpoca: 'Septiembre', descripcion: 'Rica historia comunitaria y festividades tradicionales llenas de color.' },
  { id: 50, municipio: 'San Francisco Tetlanohcan', lugarUnico: 'Rutas de acceso ecoturístico a la Malinche', feriaFecha: '4 de octubre', mejorEpoca: 'Octubre', descripcion: 'Punto de partida ideal para campamentos y caminatas hacia la montaña.' },
  { id: 51, municipio: 'San Jerónimo Zacualpan', lugarUnico: 'Ribera del río Atoyac y arquitectura tradicional', feriaFecha: '30 de septiembre', mejorEpoca: 'Septiembre', descripcion: 'Tranquila demarcación con gran arraigo en las labores agrícolas.' },
  { id: 52, municipio: 'San José Teacalco', lugarUnico: 'Bosques de la Malinche y refugios de montaña', feriaFecha: '19 de marzo', mejorEpoca: 'Marzo', descripcion: 'Paisajes boscosos ideales para el turismo de naturaleza y cabañas.' },
  { id: 53, municipio: 'San Juan Huactzinco', lugarUnico: 'Panaderías tradicionales de fiesta', feriaFecha: '24 de junio', mejorEpoca: 'Junio', descripcion: 'Pueblo de maestros panaderos reconocidos por elaborar el tradicional pan de feria.' },
  { id: 54, municipio: 'San Lorenzo Axocomanitla', lugarUnico: 'Capilla de San Lorenzo y talleres textiles', feriaFecha: '10 de agosto', mejorEpoca: 'Agosto', descripcion: 'Comunidad trabajadora de la rama textil y festividades patronales de barrio.' },
  { id: 55, municipio: 'San Lucas Tecopilco', lugarUnico: 'Templo de San Lucas y arquitectura colonial menor', feriaFecha: '18 de octubre', mejorEpoca: 'Octubre', descripcion: 'Sitio histórico apacible con tradiciones arraigadas de origen prehispánico.' },
  { id: 56, municipio: 'Santa Ana Nopalucan', lugarUnico: 'Artesanías de vara de sauce y cestería', feriaFecha: '26 de julio', mejorEpoca: 'Julio', descripcion: 'Famosos artesanos dedicados a la elaboración de muebles y figuras tejidas con vara.' },
  { id: 57, municipio: 'Santa Apolonia Teacalco', lugarUnico: 'Templo de Santa Apolonia y zonas de cultivo', feriaFecha: '9 de febrero', mejorEpoca: 'Febrero', descripcion: 'Tranquilidad rural y celebraciones comunitarias llenas de fervor religioso.' },
  { id: 58, municipio: 'Santa Catarina Ayometla', lugarUnico: 'Parroquia de Santa Catarina y talleres locales', feriaFecha: '25 de noviembre', mejorEpoca: 'Noviembre', descripcion: 'Comunidad dinámica con historia textil y comercial en el sur del estado.' },
  { id: 59, municipio: 'Santa Cruz Quilehtla', lugarUnico: 'Templo de la Santa Cruz y festividades', feriaFecha: '3 de mayo', mejorEpoca: 'Mayo', descripcion: 'Tradiciones religiosas muy vivas y cercanía con las principales vías del sur.' },
  { id: 60, municipio: 'Santa Isabel Xiloxoxtla', lugarUnico: 'Capilla de Santa Isabel y bordados tradicionales', feriaFecha: '8 de julio', mejorEpoca: 'Julio', descripcion: 'Pequeño municipio con gran riqueza cultural en textiles, bordados y gastronomía.' }
];

const imagenPorDefecto = '/hero.jpg';

const imagenesMunicipio: Record<string, string> = {
  'Amaxac de Guerrero': '/Amaxacjpg.jpg',
  'Acuamanala de Miguel Hidalgo': '/Acuamanala de Miguel Hidalgo.jpg',
  'Altzayanca': '/Altzayancajpg.jpg',
  'Apetatitlán de Antonio Carvajal': '/Apetatitlán de Antonio Carvajal.jpg',
  'Apizaco': '/Apizacojpg.jpg',
  'Atlangatepec': '/Atlangatepec.jpg',
  'Benito Juárez': '/Benito Juárez.jpg',
  'Calpulalpan': '/Calpulalpan.jpg',
  'Chiautempan': '/Chiautempan.jpg',
  'Contla de Juan Cuamatzi': '/Contla de Juan Cuamatzi.jpg',
  'Cuapiaxtla': '/Cuapiaxtla.jpg',
  'Cuaxomulco': '/Cuaxomulco1.jpg',
  'El Carmen Tequexquitla': '/El Carmen Tequexquitla.jpg',
  'Emiliano Zapata': '/Emiliano Zapata.jpg',
  'Españita': '/Españita.jpg',
  'Huamantla': '/Huamantla.jpg',
  'Hueyotlipan': '/Hueyotlipan.jpg',
  'Ixtenco': '/ixtenco.jpg',
  'Ixtacuixtla de Mariano Matamoros': '/xtacuixtla de Mariano Matamoros.jpeg',
  'La Magdalena Tlaltelulco': '/La Magdalena Tlaltelulco.jpg',
  'Lázaro Cárdenas': '/Lázaro Cárdenas.jpg',
  'Mazatecochco de José María Morelos': '/Mazatecochco de José María Morelos.jpg',
  'Muñoz de Domingo Arenas': '/Muñoz de Domingo Arenas.jpg',
  'Nanacamilpa de Mariano Arista': '/luciernagas.jpg',
  'Natívitas': '/Natívitas.jpg',
  'Panotla': '/Panotla.jpg',
  'Papalotla de Xicohténcatl': '/Papalotla de Xicohténcatl.jpg',
  'San Damián Texoloc': '/San Damián Texóloc.jpg',
  'San Francisco Tetlanohcan': '/San Francisco Tetlanohcan.jpg',
  'San Jerónimo Zacualpan': '/San Jerónimo Zacualpan.jpg',
  'San José Teacalco': '/San José Teacalco.jpg',
  'San Juan Huactzinco': '/San Juan Huactzinco.jpg',
  'San Lorenzo Axocomanitla': '/San Lorenzo Axocomanitla.jpeg',
  'San Lucas Tecopilco': '/San Lucas Tecopilco.jpg',
  'San Pablo del Monte': '/San Pablo del Monte.png',
  'Sanctórum de Lázaro Cárdenas': '/Sanctórum de Lázaro Cárdenas.jpg',
  'Santa Ana Nopalucan': '/Santa Ana Nopalucan.jpg',
  'Santa Apolonia Teacalco': '/Santa Apolonia Teacalco.jpg',
  'Santa Catarina Ayometla': '/Santa Catarina Ayometla.jpg',
  'Santa Cruz Quilehtla': '/Santa Cruz Quilehtlajpg.jpg',
  'Santa Cruz Tlaxcala': '/Santa Cruz Tlaxcala.jpg',
  'Santa Isabel Xiloxoxtla': '/Santa Isabel Xiloxoxtla.jpg',
  'Tenancingo': '/Tenancingo.jpg',
  'Teolocholco': '/Teolocholco.jpg',
  'Tepeyanco': '/Tepeyancojpg.jpg',
  'Tepetitla de Lardizábal': '/Tepetitla de Lardizábal.jpg',
  'Terrenate': '/Terrenate.jpg',
  'Tetla de la Solidaridad': '/Tetla de la Solidaridad.jpg',
  'Tetlatlahuca': '/Tetlatlahucajpeg.jpeg',
  'Tlaxcala': '/Tlaxcala.jpg',
  'Tlaxco': '/tlaxco.jpg',
  'Tocatlán': '/Tocatlán.jpg',
  'Totolac': '/Totolac.jpg',
  'Tzompantepec': '/Tzompantepec.jpg',
  'Xaloztoc': '/Xaloztoc.jpg',
  'Xaltocan': '/Xaltocan.jpg',
  'Xicohtzinco': '/Xicohtzincojpg.jpg',
  'Yauhquemehcan': '/Yauhquemehcanjpg.jpg',
  'Zacatelco': '/Zacatelco.jpg',
  'Zitlaltepec de Trinidad Sánchez Santos': '/malinche.jpg',
};

export type Estacion = 'todas' | 'primavera' | 'verano' | 'otono' | 'invierno';

export const ESTACIONES: Array<{ id: Estacion; label: string }> = [
  { id: 'todas', label: 'Todo el año' },
  { id: 'primavera', label: 'Primavera' },
  { id: 'verano', label: 'Verano' },
  { id: 'otono', label: 'Otoño' },
  { id: 'invierno', label: 'Invierno' },
];

export const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const obtenerEstacion = (texto: string): Estacion => {
  const valor = texto.toLowerCase();
  if (valor.includes('todo el año') || valor.includes('todo')) return 'todas';
  if (valor.includes('primavera') || valor.includes('marzo') || valor.includes('abril') || valor.includes('mayo')) return 'primavera';
  if (valor.includes('verano') || valor.includes('junio') || valor.includes('julio') || valor.includes('agosto')) return 'verano';
  if (valor.includes('otoño') || valor.includes('septiembre') || valor.includes('octubre') || valor.includes('noviembre')) return 'otono';
  if (valor.includes('invierno') || valor.includes('diciembre') || valor.includes('enero') || valor.includes('febrero')) return 'invierno';
  return 'todas';
};

export const obtenerImagenMunicipio = (municipio: string, imagen?: string) => {
  // Prioridad: imagen explícita > mapping conocido > fallback local seguro
  if (imagen && imagen.trim() !== '') return encodeURI(imagen);

  const mapped = imagenesMunicipio[municipio];
  if (mapped) return encodeURI(mapped);

  return encodeURI(imagenPorDefecto);
};
