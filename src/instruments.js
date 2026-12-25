// The twelve instruments, in the order in which the network gives its answer.
const freesound = (id, author, licence = 'CC0') => ({ author, licence, url: `https://freesound.org/s/${id}/` });
const commons = (file) => ({ author: 'Abel Christian Apaza Amanqui', licence: 'CC BY-SA 4.0', url: `https://commons.wikimedia.org/wiki/File:${file}` });

export const FAMILIES = ['strings', 'percussion', 'wind'];

export const instruments = [
  {
    id: 'bandola',
    family: 'strings',
    es: { name: 'Bandola', one: 'una bandola', about: 'Caja en forma de gota y cuerdas en grupos, que se tocan con plectro. En el trío andino colombiano lleva la melodía, junto al tiple y la guitarra.' },
    en: { name: 'Bandola', one: 'a bandola', about: 'A drop-shaped body with strings in groups, played with a pick. In the Colombian Andean trio it carries the melody, next to the tiple and the guitar.' },
    pt: { name: 'Bandola', one: 'uma bandola', about: 'Caixa em forma de gota e cordas em grupos, tocadas com palheta. No trio andino colombiano ela leva a melodia, ao lado do tiple e do violão.' },
  },
  {
    id: 'charango',
    family: 'strings',
    es: { name: 'Charango', one: 'un charango', about: 'Pequeño y agudo, con cinco pares de cuerdas. La caja se hacía con el caparazón de un armadillo; hoy casi siempre es de madera.' },
    en: { name: 'Charango', one: 'a charango', about: 'Small and high-pitched, with five pairs of strings. Its body used to be an armadillo shell; today it is almost always wood.' },
    pt: { name: 'Charango', one: 'um charango', about: 'Pequeno e agudo, com cinco pares de cordas. A caixa era feita com a carapaça de um tatu; hoje quase sempre é de madeira.' },
    sample: freesound(466485, 'Bmangelo'),
  },
  {
    id: 'guitarra',
    family: 'strings',
    es: { name: 'Guitarra', one: 'una guitarra', about: 'Llegó de España y se quedó: acompaña pasillos, bambucos y huaynos.' },
    en: { name: 'Guitar', one: 'a guitar', about: 'It came from Spain and stayed: it accompanies pasillos, bambucos and huaynos.' },
    pt: { name: 'Violão', one: 'um violão', about: 'Chegou da Espanha e ficou: acompanha pasillos, bambucos e huaynos.' },
    sample: freesound(426697, 'brylie'),
  },
  {
    id: 'requinto',
    family: 'strings',
    es: { name: 'Requinto', one: 'un requinto', about: 'Una guitarra más pequeña y afinada más alto, para puntear melodías y adornos.' },
    en: { name: 'Requinto', one: 'a requinto', about: 'A smaller guitar with a higher tuning, for melodies and ornaments.' },
    pt: { name: 'Requinto', one: 'um requinto', about: 'Um violão menor e com afinação mais alta, para dedilhar melodias e enfeites.' },
  },
  {
    id: 'bombo',
    family: 'percussion',
    es: { name: 'Bombo', one: 'un bombo', about: 'Tambor grande de madera y cuero que se toca con mazos y lleva el pulso del grupo.' },
    en: { name: 'Bombo', one: 'a bombo', about: 'A big drum of wood and hide, played with mallets, that keeps the pulse of the group.' },
    pt: { name: 'Bombo', one: 'um bombo', about: 'Tambor grande de madeira e couro, tocado com baquetas, que leva o pulso do grupo.' },
    sample: freesound(451314, 'CarlosCarty', 'CC BY 4.0'),
  },
  {
    id: 'cajon',
    family: 'percussion',
    es: { name: 'Cajón', one: 'un cajón', about: 'Una caja de madera que se toca sentado encima. Nació entre la población afroperuana de la costa.' },
    en: { name: 'Cajón', one: 'a cajón', about: 'A wooden box that you sit on to play. It was born among the Afro-Peruvian people of the coast.' },
    pt: { name: 'Cajón', one: 'um cajón', about: 'Uma caixa de madeira que se toca sentado em cima. Nasceu entre a população afro-peruana da costa.' },
    sample: freesound(538255, 'McDrok_the_RhythmDoc'),
  },
  {
    id: 'chajchas',
    family: 'percussion',
    es: { name: 'Chajchas', one: 'unas chajchas', many: true, about: 'Pezuñas de oveja o de cabra cosidas a una cinta. Se agitan en la mano, la muñeca o el tobillo.' },
    en: { name: 'Chajchas', one: 'chajchas', about: 'Sheep or goat hooves sewn to a band. They are shaken in the hand, or worn on the wrist or the ankle.' },
    pt: { name: 'Chajchas', one: 'chajchas', many: true, about: 'Cascos de ovelha ou de cabra costurados a uma faixa. São agitados na mão, no pulso ou no tornozelo.' },
    sample: freesound(89606, 'MarleneAyni'),
  },
  {
    id: 'guacharaca',
    family: 'percussion',
    es: { name: 'Guacharaca', one: 'una guacharaca', about: 'Un tubo con ranuras que se raspa con un trinche. Es el ritmo de la cumbia y el vallenato. El ejemplo es de un güiro, su pariente cercano.' },
    en: { name: 'Guacharaca', one: 'a guacharaca', about: 'A tube with grooves, scraped with a fork. It is the rhythm of cumbia and vallenato. The example is a güiro, its close relative.' },
    pt: { name: 'Guacharaca', one: 'uma guacharaca', about: 'Um tubo com ranhuras que se raspa com um garfo. É o ritmo da cumbia e do vallenato. O exemplo é de um güiro, seu parente próximo.' },
    sample: freesound(517640, 'SamuelGremaud'),
  },
  {
    id: 'ocarina',
    family: 'wind',
    es: { name: 'Ocarina', one: 'una ocarina', about: 'Flauta de barro con forma de huevo, y a veces de animal. En América se hacían mucho antes de la Conquista.' },
    en: { name: 'Ocarina', one: 'an ocarina', about: 'A clay flute shaped like an egg, and sometimes like an animal. In the Americas they were made long before the Conquest.' },
    pt: { name: 'Ocarina', one: 'uma ocarina', about: 'Flauta de barro em forma de ovo, e às vezes de animal. Na América eram feitas muito antes da Conquista.' },
    sample: freesound(846437, 'NikoletB'),
  },
  {
    id: 'quena',
    family: 'wind',
    es: { name: 'Quena', one: 'una quena', about: 'Flauta recta de caña, con una muesca donde se parte el aire. Tiene siete huecos: seis adelante y uno atrás.' },
    en: { name: 'Quena', one: 'a quena', about: 'A straight cane flute with a notch that splits the air. It has seven holes: six in front and one behind.' },
    pt: { name: 'Quena', one: 'uma quena', about: 'Flauta reta de cana, com um entalhe onde o ar se parte. Tem sete furos: seis na frente e um atrás.' },
    sample: freesound(569393, 'MarleneAyni'),
  },
  {
    id: 'toyo',
    family: 'wind',
    es: { name: 'Toyo', one: 'un toyo', about: 'La zampoña más grande, de tubos largos y notas muy graves.' },
    en: { name: 'Toyo', one: 'a toyo', about: 'The largest panpipe, with long tubes and very low notes.' },
    pt: { name: 'Toyo', one: 'um toyo', about: 'A maior zampoña, de tubos longos e notas muito graves.' },
    sample: commons('Interpretación_del_tema_%22Mula_Lunthata%22_ejecutada_con_sikus_Bajo_Sanqa_-_Sonido_conjunto_de_Ira_y_Arka.wav'),
  },
  {
    id: 'zampona',
    family: 'wind',
    es: { name: 'Zampoña', one: 'una zampoña', about: 'Tubos de caña en dos hileras. Muchas veces la melodía se reparte entre dos músicos, que se responden.' },
    en: { name: 'Zampoña', one: 'a zampoña', about: 'Cane tubes in two rows. The melody is often shared between two musicians who answer each other.' },
    pt: { name: 'Zampoña', one: 'uma zampoña', about: 'Tubos de cana em duas fileiras. Muitas vezes a melodia se divide entre dois músicos, que respondem um ao outro.' },
    sample: commons('Interpretación_del_tema_%22Mula_Lunthata%22_ejecutada_con_sikus_Malta_-_Sonido_conjunto_de_Ira_y_Arka.wav'),
  },
];

export const sampleUrl = (instrument) => `samples/${instrument.id}.mp3`;
