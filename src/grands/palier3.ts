/**
 * palier3.ts — My English World, palier 3 « Traveller » (A2) : raconter au passé, les voyages, le restaurant.
 * Écrit pour les 9-15 ans le 28/12/2026 (ADR-039). Mode d'emploi des fonctions v, g, e, l, s : fabrique.ts.
 * NE CHANGE PAS les clés (« voyage », « etait »…) : les étoiles enregistrées y sont attachées.
 * Après toute modification : npx tsx tests/grands.test.ts, puis les voix (scripts/voix).
 */
import { fabrique } from "@/grands/fabrique";
import type { Etape } from "@/grands/types";

const { v, g, e, l, s } = fabrique(3);

export const ETAPES_3: Etape[] = [
  /* ---------- Vocabulaire ---------- */
  v("voyage", "Travelling|Voyager|Viajar", "✈️", ["a trip|un voyage|un viaje", "a flight|un vol|un vuelo", "an airport|un aéroport|un aeropuerto", "a ticket|un billet|un billete", "a suitcase|une valise|una maleta", "a passport|un passeport|un pasaporte", "a hotel|un hôtel|un hotel", "a map|une carte, un plan|un mapa", "a journey|un trajet|un trayecto", "abroad|à l'étranger|en el extranjero"]),
  v("lieux", "Places to visit|Les lieux à visiter|Lugares para visitar", "🏰", ["the seaside|le bord de mer|la costa", "a mountain|une montagne|una montaña", "a lake|un lac|un lago", "a forest|une forêt|un bosque", "an island|une île|una isla", "a village|un village|un pueblo", "a castle|un château|un castillo", "a museum|un musée|un museo", "a campsite|un camping|un camping", "the countryside|la campagne|el campo"]),
  v("restaurant", "At the restaurant|Au restaurant|En el restaurante", "🍽️", ["a meal|un repas|una comida", "a starter|une entrée|un entrante", "a main course|un plat principal|un plato principal", "a dessert|un dessert|un postre", "the menu|la carte, le menu|la carta", "the bill|l'addition|la cuenta", "a waiter|un serveur|un camarero", "a steak|un steak|un filete", "mashed potatoes|de la purée|puré de patatas", "a salad|une salade|una ensalada"]),
  v("quand", "When was it?|C'était quand ?|¿Cuándo fue?", "🗓️", ["the day before yesterday|avant-hier|anteayer", "last night|hier soir|anoche", "last week|la semaine dernière|la semana pasada", "last month|le mois dernier|el mes pasado", "last year|l'année dernière|el año pasado", "two days ago|il y a deux jours|hace dos días", "this morning|ce matin|esta mañana", "then|ensuite|luego", "after that|après cela|después de eso", "finally|enfin|por fin"]),
  v("verbes-1", "Past verbs 1|Verbes au passé 1|Verbos en pasado 1", "🕰️", ["went|est allé (passé de go)|fue (pasado de go)", "saw|a vu (passé de see)|vio (pasado de see)", "ate|a mangé (passé de eat)|comió (pasado de eat)", "had|a eu (passé de have)|tuvo (pasado de have)", "took|a pris (passé de take)|tomó (pasado de take)", "bought|a acheté (passé de buy)|compró (pasado de buy)", "made|a fabriqué (passé de make)|hizo (pasado de make)", "came|est venu (passé de come)|vino (pasado de come)", "got|a reçu (passé de get)|recibió (pasado de get)", "said|a dit (passé de say)|dijo (pasado de say)"]),
  v("verbes-2", "Past verbs 2|Verbes au passé 2|Verbos en pasado 2", "⏳", ["did|a fait (passé de do)|hizo (pasado de do)", "drank|a bu (passé de drink)|bebió (pasado de drink)", "wrote|a écrit (passé de write)|escribió (pasado de write)", "slept|a dormi (passé de sleep)|durmió (pasado de sleep)", "swam|a nagé (passé de swim)|nadó (pasado de swim)", "ran|a couru (passé de run)|corrió (pasado de run)", "gave|a donné (passé de give)|dio (pasado de give)", "found|a trouvé (passé de find)|encontró (pasado de find)", "met|a rencontré (passé de meet)|conoció (pasado de meet)", "left|est parti (passé de leave)|se fue (pasado de leave)"]),
  v("avis", "How was it?|C'était comment ?|¿Qué tal fue?", "🤩", ["amazing|incroyable|increíble", "boring|ennuyeux|aburrido", "delicious|délicieux|delicioso", "expensive|cher|caro", "cheap|pas cher|barato", "crowded|plein de monde|lleno de gente", "quiet|calme|tranquilo", "huge|immense|enorme", "excited|tout excité|emocionado", "frightening|effrayant|aterrador"]),

  /* ---------- Grammaire ---------- */
  g("etait", "Was and were|Était, étaient|Era, estaba", "⏪", "Le passé de « être » : WAS avec I, he, she, it ; WERE avec you, we, they. I was, we were.|El pasado de «ser» o «estar»: WAS con I, he, she, it; WERE con you, we, they. I was, we were.", [
    "I was at home yesterday.|was|were|J'étais à la maison hier.|Ayer estaba en casa.",
    "We were at the seaside.|were|was|Nous étions au bord de la mer.|Estábamos en la costa.",
    "The meal was delicious.|was|were|Le repas était délicieux.|La comida estaba deliciosa.",
    "My friends were tired.|were|was|Mes amis étaient fatigués.|Mis amigos estaban cansados.",
    "It was cold last night.|was|were|Il faisait froid hier soir.|Anoche hacía frío.",
    "You were late this morning.|were|was|Tu étais en retard ce matin.|Esta mañana llegaste tarde.",
  ]),
  g("passe-ed", "The past with -ed|Le passé en -ed|El pasado con -ed", "🎞️", "Pour raconter le passé, on ajoute ED au verbe : play → played, visit → visited. C'est pareil pour toutes les personnes.|Para contar el pasado se añade ED al verbo: play → played, visit → visited. Es igual para todas las personas.", [
    "We visited a castle yesterday.|visited|visit,visits|Nous avons visité un château hier.|Ayer visitamos un castillo.",
    "She watched a film last night.|watched|watch,watches|Elle a regardé un film hier soir.|Anoche vio una película.",
    "I played tennis last week.|played|play,plays|J'ai joué au tennis la semaine dernière.|Jugué al tenis la semana pasada.",
    "They walked in the forest yesterday.|walked|walk,walks|Ils ont marché dans la forêt hier.|Ayer caminaron por el bosque.",
    "He cooked dinner two days ago.|cooked|cook,cooks|Il a préparé le dîner il y a deux jours.|Preparó la cena hace dos días.",
    "We stayed in a hotel last year.|stayed|stay,stays|Nous avons dormi à l'hôtel l'année dernière.|El año pasado nos alojamos en un hotel.",
  ]),
  g("irreguliers", "Went, saw, ate|Les verbes irréguliers|Los verbos irregulares", "🔀", "Certains verbes ne prennent pas ED : ils changent de forme, et il faut les apprendre. go → went, see → saw, eat → ate, buy → bought, take → took, have → had.|Algunos verbos no llevan ED: cambian de forma y hay que aprenderlos. go → went, see → saw, eat → ate, buy → bought, take → took, have → had.", [
    "She went to London last year.|went|goed,goes|Elle est allée à Londres l'année dernière.|Fue a Londres el año pasado.",
    "I saw a castle yesterday.|saw|see,sees|J'ai vu un château hier.|Ayer vi un castillo.",
    "We ate chicken and chips last night.|ate|eated,eat|Nous avons mangé du poulet et des frites hier soir.|Anoche comimos pollo con patatas fritas.",
    "He bought a ticket two days ago.|bought|buyed,buys|Il a acheté un billet il y a deux jours.|Compró un billete hace dos días.",
    "They took the plane last week.|took|taked,take|Ils ont pris l'avion la semaine dernière.|Tomaron el avión la semana pasada.",
    "I had a salad yesterday.|had|haved,have|J'ai pris une salade hier.|Ayer tomé una ensalada.",
  ]),
  g("negation-passe", "Didn't|La négation au passé|La negación en pasado", "🚫", "Au passé, « ne… pas » se dit DIDN'T, et le verbe revient à sa forme de base : I went → I didn't go.|En pasado, «no» se dice DIDN'T, y el verbo vuelve a su forma base: I went → I didn't go.", [
    "We didn't go to school yesterday.|go|went,goes|Nous ne sommes pas allés à l'école hier.|Ayer no fuimos al colegio.",
    "She didn't eat her dessert.|eat|ate,eats|Elle n'a pas mangé son dessert.|No se comió el postre.",
    "They didn't see the castle.|see|saw,sees|Ils n'ont pas vu le château.|No vieron el castillo.",
    "He didn't buy a ticket.|buy|bought,buys|Il n'a pas acheté de billet.|No compró billete.",
    "I didn't like the film.|like|liked,likes|Je n'ai pas aimé le film.|No me gustó la película.",
    "We didn't have time.|have|had,has|Nous n'avons pas eu le temps.|No tuvimos tiempo.",
  ]),
  g("questions-passe", "Did you…?|Les questions au passé|Las preguntas en pasado", "❓", "Pour poser une question au passé, on met DID avant le sujet, et le verbe reste à sa forme de base : Did you go… ? Where did you go?|Para preguntar en pasado se pone DID antes del sujeto, y el verbo queda en su forma base: Did you go…? Where did you go?", [
    "Did you see the castle yesterday?|Did|Do,Was|Tu as vu le château hier ?|¿Viste el castillo ayer?",
    "Where did you go last year?|did|do,were|Où es-tu allé l'année dernière ?|¿Adónde fuiste el año pasado?",
    "Did she like the meal last night?|Did|Does,Was|Elle a aimé le repas hier soir ?|¿Le gustó la comida anoche?",
    "What did they eat yesterday?|did|do,was|Qu'ont-ils mangé hier ?|¿Qué comieron ayer?",
    "Did he take the plane last week?|Did|Does,Is|Il a pris l'avion la semaine dernière ?|¿Tomó el avión la semana pasada?",
    "When did you get up this morning?|did|do,were|À quelle heure t'es-tu levé ce matin ?|¿Cuándo te levantaste esta mañana?",
  ]),
  g("some-any", "Some and any|Some et any|Some y any", "🧺", "SOME dans une phrase affirmative (il y a des…). ANY dans une négation ou une question.|SOME en una frase afirmativa (hay…). ANY en una negación o una pregunta.", [
    "There are some apples on the table.|some|any|Il y a des pommes sur la table.|Hay manzanas en la mesa.",
    "There aren't any eggs.|any|some|Il n'y a pas d'œufs.|No hay huevos.",
    "Is there any milk?|any|a,many|Y a-t-il du lait ?|¿Hay leche?",
    "I would like some water, please.|some|any|Je voudrais de l'eau, s'il vous plaît.|Quisiera agua, por favor.",
    "We haven't got any bread.|any|some|Nous n'avons pas de pain.|No tenemos pan.",
    "She bought some chips.|some|any|Elle a acheté des frites.|Compró patatas fritas.",
  ]),
  g("much-many", "How much, how many|Combien ?|¿Cuánto?", "🔢", "MANY avec ce qui se compte (eggs, friends, shops). MUCH avec ce qui ne se compte pas (milk, water, time).|MANY con lo que se puede contar (eggs, friends, shops). MUCH con lo que no se cuenta (milk, water, time).", [
    "How many eggs are there?|many|much|Combien d'œufs y a-t-il ?|¿Cuántos huevos hay?",
    "How much milk is there?|much|many|Combien de lait y a-t-il ?|¿Cuánta leche hay?",
    "How many friends have you got?|many|much|Combien d'amis as-tu ?|¿Cuántos amigos tienes?",
    "How much water do you drink?|much|many|Combien d'eau bois-tu ?|¿Cuánta agua bebes?",
    "There aren't many shops in my village.|many|much|Il n'y a pas beaucoup de magasins dans mon village.|No hay muchas tiendas en mi pueblo.",
    "We haven't got much time.|much|many|Nous n'avons pas beaucoup de temps.|No tenemos mucho tiempo.",
  ]),
  g("pronoms", "Me, him, her, us, them|Me, le, la, nous, les|Me, lo, la, nos, los", "👉", "Après un verbe ou un petit mot comme « with » : ME, YOU, HIM, HER, IT, US, THEM (et non I, he, she, we, they).|Después de un verbo o de una palabra como «with»: ME, YOU, HIM, HER, IT, US, THEM (y no I, he, she, we, they).", [
    "I like Tom. I see him every day.|him|he,his|J'aime bien Tom. Je le vois tous les jours.|Tom me cae bien. Lo veo todos los días.",
    "Anna is my friend. I play with her.|her|she,hers|Anna est mon amie. Je joue avec elle.|Anna es mi amiga. Juego con ella.",
    "We are here! Can you see us?|us|we,our|Nous sommes là ! Tu nous vois ?|¡Estamos aquí! ¿Nos ves?",
    "These are my shoes. I love them.|them|they,their|Ce sont mes chaussures. Je les adore.|Son mis zapatos. Me encantan.",
    "Listen to me, please.|me|I,my|Écoute-moi, s'il te plaît.|Escúchame, por favor.",
    "My parents are nice. I help them at home.|them|they,their|Mes parents sont gentils. Je les aide à la maison.|Mis padres son amables. Los ayudo en casa.",
  ]),

  /* ---------- Écoute ---------- */
  e("restaurant", "At the restaurant|Au restaurant|En el restaurante", "🍽️", [
    "M|Good evening. Are you ready to order?|Bonsoir. Vous avez choisi ?|Buenas noches. ¿Ya sabe qué va a pedir?",
    "L|Yes, please. I would like the chicken with chips.|Oui, s'il vous plaît. Je voudrais le poulet avec des frites.|Sí, por favor. Quisiera el pollo con patatas fritas.",
    "M|Would you like a starter?|Voulez-vous une entrée ?|¿Quiere un entrante?",
    "L|No, thank you. But I would like some water.|Non merci. Mais je voudrais de l'eau.|No, gracias. Pero quisiera agua.",
    "M|And for dessert?|Et comme dessert ?|¿Y de postre?",
    "L|An ice cream, please. And the bill!|Une glace, s'il vous plaît. Et l'addition !|Un helado, por favor. ¡Y la cuenta!",
  ], [["What does Lily order?|Que commande Lily ?|¿Qué pide Lily?", ["Chicken with chips", "A salad", "A starter"]], ["What does she drink?|Que boit-elle ?|¿Qué bebe?", ["Water", "Milk", "Juice"]]]),
  e("vacances", "My holiday|Mes vacances|Mis vacaciones", "🏕️", [
    "M|Where did you go on holiday?|Où es-tu allée en vacances ?|¿Adónde fuiste de vacaciones?",
    "L|I went to Scotland with my family.|Je suis allée en Écosse avec ma famille.|Fui a Escocia con mi familia.",
    "M|Did you stay in a hotel?|Vous avez dormi à l'hôtel ?|¿Os alojasteis en un hotel?",
    "L|No, we didn't. We stayed at a campsite near a lake.|Non. Nous étions dans un camping près d'un lac.|No. Estuvimos en un camping cerca de un lago.",
    "M|Was the weather good?|Il a fait beau ?|¿Hizo buen tiempo?",
    "L|No, it was cold, but it was amazing!|Non, il faisait froid, mais c'était incroyable !|No, hacía frío, ¡pero fue increíble!",
  ], [["Where did Lily go?|Où Lily est-elle allée ?|¿Adónde fue Lily?", ["To Scotland", "To London", "To the seaside"]], ["Where did they stay?|Où ont-ils dormi ?|¿Dónde se alojaron?", ["At a campsite", "In a hotel", "In a castle"]]]),
  e("gare", "At the station|À la gare|En la estación", "🚆", [
    "L|Hello. A ticket to London, please.|Bonjour. Un billet pour Londres, s'il vous plaît.|Hola. Un billete para Londres, por favor.",
    "M|Single or return?|Aller simple ou aller-retour ?|¿Solo ida o ida y vuelta?",
    "L|Return, please. How much is it?|Aller-retour, s'il vous plaît. C'est combien ?|Ida y vuelta, por favor. ¿Cuánto cuesta?",
    "M|It's twenty pounds.|C'est vingt livres.|Son veinte libras.",
    "L|What time does the train leave?|À quelle heure part le train ?|¿A qué hora sale el tren?",
    "M|At ten o'clock, from platform two.|À dix heures, quai numéro deux.|A las diez, del andén dos.",
  ], [["How much is the ticket?|Combien coûte le billet ?|¿Cuánto cuesta el billete?", ["Twenty pounds", "Ten pounds", "Two pounds"]], ["When does the train leave?|Quand part le train ?|¿Cuándo sale el tren?", ["At ten o'clock", "At two o'clock", "At eight o'clock"]]]),
  e("week-end", "Last weekend|Le week-end dernier|El fin de semana pasado", "🦖", [
    "L|What did you do last weekend?|Qu'est-ce que tu as fait le week-end dernier ?|¿Qué hiciste el fin de semana pasado?",
    "M|I went to the museum with my dad.|Je suis allé au musée avec mon père.|Fui al museo con mi padre.",
    "L|Was it boring?|C'était ennuyeux ?|¿Fue aburrido?",
    "M|No, it wasn't! I saw a real dinosaur skeleton.|Non ! J'ai vu un vrai squelette de dinosaure.|¡No! Vi un esqueleto de dinosaurio de verdad.",
    "L|Wow! Did you take any photos?|Waouh ! Tu as pris des photos ?|¡Hala! ¿Hiciste fotos?",
    "M|Yes, I took fifty photos!|Oui, j'ai pris cinquante photos !|¡Sí, hice cincuenta fotos!",
  ], [["Where did Max go?|Où Max est-il allé ?|¿Adónde fue Max?", ["To the museum", "To the cinema", "To the castle"]], ["How many photos did he take?|Combien de photos a-t-il prises ?|¿Cuántas fotos hizo?", ["Fifty", "Fifteen", "Five"]]]),

  /* ---------- Lecture ---------- */
  l("ecosse", "My holiday in Scotland|Mes vacances en Écosse|Mis vacaciones en Escocia", "🏴", [
    "Last summer, I went to Scotland with my family.|L'été dernier, je suis allé en Écosse avec ma famille.|El verano pasado fui a Escocia con mi familia.",
    "We took the plane and then a small boat.|Nous avons pris l'avion, puis un petit bateau.|Tomamos el avión y luego un barco pequeño.",
    "We stayed on an island for one week.|Nous sommes restés une semaine sur une île.|Nos quedamos una semana en una isla.",
    "I swam in a lake, but the water was very cold!|J'ai nagé dans un lac, mais l'eau était très froide !|Nadé en un lago, ¡pero el agua estaba muy fría!",
    "We visited an old castle and I bought a map.|Nous avons visité un vieux château et j'ai acheté une carte.|Visitamos un castillo antiguo y compré un mapa.",
    "It was the best holiday of my life.|C'étaient les meilleures vacances de ma vie.|Fueron las mejores vacaciones de mi vida.",
  ], [["How long did they stay on the island?", ["One week", "Two days", "One month"]], ["How was the water in the lake?", ["Very cold", "Very hot", "Dirty"]], ["What did the writer buy?", ["A map", "A ticket", "A boat"]]]),
  l("londres", "A day in London|Une journée à Londres|Un día en Londres", "🎡", [
    "Yesterday, my class went to London by train.|Hier, ma classe est allée à Londres en train.|Ayer mi clase fue a Londres en tren.",
    "In the morning, we visited a big museum.|Le matin, nous avons visité un grand musée.|Por la mañana visitamos un museo grande.",
    "We had lunch in a park: sandwiches and chips.|Nous avons déjeuné dans un parc : des sandwichs et des frites.|Comimos en un parque: bocadillos y patatas fritas.",
    "After that, we saw a famous bridge and took photos.|Après cela, nous avons vu un pont célèbre et pris des photos.|Después vimos un puente famoso e hicimos fotos.",
    "The streets were crowded and the shops were expensive.|Les rues étaient pleines de monde et les magasins étaient chers.|Las calles estaban llenas de gente y las tiendas eran caras.",
    "We came home at eight o'clock. I was tired but happy.|Nous sommes rentrés à huit heures. J'étais fatigué mais content.|Volvimos a casa a las ocho. Estaba cansado pero contento.",
  ], [["How did the class go to London?", ["By train", "By plane", "By bus"]], ["Where did they have lunch?", ["In a park", "In a restaurant", "In the museum"]], ["How were the shops?", ["Expensive", "Cheap", "Quiet"]]]),
  l("repas", "A special meal|Un repas de fête|Una comida especial", "🎂", [
    "On Saturday, it was my grandma's birthday.|Samedi, c'était l'anniversaire de ma grand-mère.|El sábado fue el cumpleaños de mi abuela.",
    "We went to a restaurant near the seaside.|Nous sommes allés dans un restaurant près de la mer.|Fuimos a un restaurante cerca de la costa.",
    "I had a salad for my starter and then chicken with rice.|J'ai pris une salade en entrée, puis du poulet avec du riz.|Tomé una ensalada de entrante y luego pollo con arroz.",
    "My brother didn't like his meal, so he ate my chips!|Mon frère n'a pas aimé son plat, alors il a mangé mes frites !|A mi hermano no le gustó su plato, ¡así que se comió mis patatas fritas!",
    "For dessert, the waiter came with a big chocolate cake.|Au dessert, le serveur est arrivé avec un gros gâteau au chocolat.|De postre, el camarero llegó con una gran tarta de chocolate.",
    "Grandma was very happy, and the bill was not too expensive.|Mamie était très contente, et l'addition n'était pas trop chère.|La abuela estaba muy contenta, y la cuenta no fue demasiado cara.",
  ], [["Whose birthday was it?", ["Grandma's", "The writer's", "The brother's"]], ["What did the writer have for the starter?", ["A salad", "Chicken", "Chips"]], ["Who ate the chips?", ["The brother", "The waiter", "Grandma"]]]),
  l("camping", "A night at the campsite|Une nuit au camping|Una noche en el camping", "⛺", [
    "Last month, I slept at a campsite for the first time.|Le mois dernier, j'ai dormi dans un camping pour la première fois.|El mes pasado dormí en un camping por primera vez.",
    "My dad and I found a quiet place near the forest.|Mon père et moi avons trouvé un endroit calme près de la forêt.|Mi padre y yo encontramos un sitio tranquilo cerca del bosque.",
    "In the evening, we made a fire and ate sausages.|Le soir, nous avons fait un feu et mangé des saucisses.|Por la tarde hicimos una hoguera y comimos salchichas.",
    "At night, I heard a noise and I was scared.|La nuit, j'ai entendu un bruit et j'ai eu peur.|Por la noche oí un ruido y me asusté.",
    "It was only a small cat! It wanted our food.|Ce n'était qu'un petit chat ! Il voulait notre nourriture.|¡Solo era un gato pequeño! Quería nuestra comida.",
    "I didn't sleep much, but it was a great adventure.|Je n'ai pas beaucoup dormi, mais c'était une belle aventure.|No dormí mucho, pero fue una gran aventura.",
  ], [["Where was the campsite?", ["Near the forest", "Near the seaside", "In a village"]], ["Why was the writer scared?", ["Because of a noise", "Because of the fire", "Because of the cold"]], ["What made the noise?", ["A small cat", "A big dog", "The writer's dad"]]]),

  /* ---------- Parler ---------- */
  s("raconter", "Talking about the past|Raconter au passé|Contar en pasado", "🗣️", ["Yesterday, I went to school.|Hier, je suis allé à l'école.|Ayer fui al colegio.", "Last night, I watched a film.|Hier soir, j'ai regardé un film.|Anoche vi una película.", "I didn't eat my dessert.|Je n'ai pas mangé mon dessert.|No me comí el postre.", "What did you do last weekend?|Qu'est-ce que tu as fait le week-end dernier ?|¿Qué hiciste el fin de semana pasado?", "It was amazing!|C'était incroyable !|¡Fue increíble!", "We stayed in a hotel near the sea.|Nous étions dans un hôtel près de la mer.|Estuvimos en un hotel cerca del mar."]),
  s("commander", "Ordering and buying|Commander et acheter|Pedir y comprar", "🧾", ["I would like some water, please.|Je voudrais de l'eau, s'il vous plaît.|Quisiera agua, por favor.", "Can I have the menu, please?|Je peux avoir la carte, s'il vous plaît ?|¿Me trae la carta, por favor?", "How much is it?|C'est combien ?|¿Cuánto cuesta?", "A ticket to London, please.|Un billet pour Londres, s'il vous plaît.|Un billete para Londres, por favor.", "The bill, please.|L'addition, s'il vous plaît.|La cuenta, por favor.", "It was delicious, thank you!|C'était délicieux, merci !|¡Estaba delicioso, gracias!"]),

  /* ================= Compléments du 28/12/2026 : 130 mots, 4 règles, 2 textes ================= */
  v("transports", "Getting around|Se déplacer|Moverse", "🚍", ["a coach|un car|un autocar", "the underground|le métro|el metro", "a ferry|un ferry|un ferry", "a taxi|un taxi|un taxi", "a motorbike|une moto|una moto", "a lorry|un camion|un camión", "a platform|un quai|un andén", "a seat|un siège|un asiento", "a driver|un conducteur|un conductor", "a passenger|un passager|un pasajero"]),
  v("hotel", "At the hotel|À l'hôtel|En el hotel", "🛎️", ["a single room|une chambre simple|una habitación individual", "a double room|une chambre double|una habitación doble", "reception|la réception|la recepción", "a lift|un ascenseur|un ascensor", "a floor|un étage|una planta", "a towel|une serviette de bain|una toalla", "a pillow|un oreiller|una almohada", "a blanket|une couverture|una manta", "to book|réserver|reservar", "luggage|les bagages|el equipaje"]),
  v("ingredients", "Ingredients|Les ingrédients|Los ingredientes", "🧄", ["beef|du bœuf|ternera", "pork|du porc|cerdo", "lamb|de l'agneau|cordero", "seafood|des fruits de mer|marisco", "garlic|de l'ail|ajo", "oil|de l'huile|aceite", "flour|de la farine|harina", "vinegar|du vinaigre|vinagre", "a sauce|une sauce|una salsa", "an ingredient|un ingrédient|un ingrediente"]),
  v("cuisiner", "Cooking|Cuisiner|Cocinar", "👩‍🍳", ["to cook|cuisiner|cocinar", "to cut|couper|cortar", "to mix|mélanger|mezclar", "to boil|faire bouillir|hervir", "to fry|faire frire|freír", "to bake|cuire au four|hornear", "to taste|goûter|probar", "to pour|verser|verter", "to add|ajouter|añadir", "a recipe|une recette|una receta"]),
  v("manger-dehors", "Eating out|Manger dehors|Comer fuera", "🥡", ["a napkin|une serviette de table|una servilleta", "a tray|un plateau|una bandeja", "a jug|une carafe|una jarra", "a tablecloth|une nappe|un mantel", "a tip|un pourboire|una propina", "a booking|une réservation|una reserva", "a table for two|une table pour deux|una mesa para dos", "vegetarian|végétarien|vegetariano", "a takeaway|un plat à emporter|comida para llevar", "a portion|une portion|una ración"]),
  v("verbes-3", "Past verbs 3|Verbes au passé 3|Verbos en pasado 3", "📼", ["thought|a pensé (passé de think)|pensó (pasado de think)", "knew|a su (passé de know)|supo (pasado de know)", "told|a raconté (passé de tell)|contó (pasado de tell)", "heard|a entendu (passé de hear)|oyó (pasado de hear)", "felt|a ressenti (passé de feel)|sintió (pasado de feel)", "brought|a apporté (passé de bring)|trajo (pasado de bring)", "began|a commencé (passé de begin)|empezó (pasado de begin)", "broke|a cassé (passé de break)|rompió (pasado de break)", "fell|est tombé (passé de fall)|se cayó (pasado de fall)", "forgot|a oublié (passé de forget)|olvidó (pasado de forget)"]),
  v("verbes-4", "Past verbs 4|Verbes au passé 4|Verbos en pasado 4", "📀", ["spoke|a parlé (passé de speak)|habló (pasado de speak)", "sat|s'est assis (passé de sit)|se sentó (pasado de sit)", "stood|s'est tenu debout (passé de stand)|estuvo de pie (pasado de stand)", "wore|a porté (passé de wear)|llevó puesto (pasado de wear)", "won|a gagné (passé de win)|ganó (pasado de win)", "paid|a payé (passé de pay)|pagó (pasado de pay)", "sent|a envoyé (passé de send)|envió (pasado de send)", "built|a construit (passé de build)|construyó (pasado de build)", "drove|a conduit (passé de drive)|condujo (pasado de drive)", "flew|a volé (passé de fly)|voló (pasado de fly)"]),
  v("verbes-voyage", "Travel verbs|Les verbes du voyage|Los verbos del viaje", "🧳", ["to arrive|arriver|llegar", "to visit|visiter|visitar", "to stay|séjourner, rester|quedarse", "to travel|voyager|viajar", "to enjoy|apprécier|disfrutar", "to decide|décider|decidir", "to happen|se passer|ocurrir", "to return|rentrer, revenir|regresar", "to explore|explorer|explorar", "to relax|se détendre|relajarse"]),
  v("paysages", "Landscapes|Les paysages|Los paisajes", "🏞️", ["a hill|une colline|una colina", "a valley|une vallée|un valle", "a waterfall|une cascade|una cascada", "a cave|une grotte|una cueva", "a desert|un désert|un desierto", "a field|un champ|un campo de cultivo", "a path|un sentier|un sendero", "a rock|un rocher|una roca", "sand|le sable|la arena", "a wave|une vague|una ola"]),
  v("meteo", "The weather|La météo|El tiempo", "⛈️", ["a storm|un orage, une tempête|una tormenta", "fog|le brouillard|la niebla", "ice|la glace, le verglas|el hielo", "thunder|le tonnerre|el trueno", "lightning|les éclairs|los relámpagos", "a shower|une averse|un chaparrón", "warm|doux, chaud|templado", "cool|frais|fresco", "freezing|glacial|helado", "wet|mouillé|mojado"]),
  v("a-voir", "Sights in town|À voir en ville|Qué ver en la ciudad", "⛲", ["a square|une place|una plaza", "a tower|une tour|una torre", "a church|une église|una iglesia", "a market|un marché|un mercado", "a statue|une statue|una estatua", "a fountain|une fontaine|una fuente", "a zoo|un zoo|un zoo", "a theatre|un théâtre|un teatro", "a stadium|un stade|un estadio", "a harbour|un port|un puerto"]),
  v("argent", "Money|L'argent|El dinero", "💷", ["money|l'argent|el dinero", "a coin|une pièce de monnaie|una moneda", "a note|un billet de banque|un billete de banco", "a pound|une livre|una libra", "a euro|un euro|un euro", "a wallet|un portefeuille|una cartera", "change|la monnaie|el cambio", "to spend|dépenser|gastar", "to save|économiser|ahorrar", "to cost|coûter|costar"]),
  v("valise", "In my suitcase|Dans ma valise|En mi maleta", "🎒", ["a souvenir|un souvenir (objet)|un recuerdo (objeto)", "a postcard|une carte postale|una postal", "a camera|un appareil photo|una cámara", "sunglasses|des lunettes de soleil|gafas de sol", "sun cream|de la crème solaire|crema solar", "a swimsuit|un maillot de bain|un bañador", "a tent|une tente|una tienda de campaña", "a sleeping bag|un sac de couchage|un saco de dormir", "a backpack|un sac à dos|una mochila", "a tourist|un touriste|un turista"]),

  g("il-y-avait", "There was, there were|Il y avait|Había", "🏚️", "« Il y avait » : THERE WAS pour une seule chose, THERE WERE pour plusieurs. Le contraire : there wasn't, there weren't.|«Había»: THERE WAS para una sola cosa, THERE WERE para varias. Lo contrario: there wasn't, there weren't.", [
    "There was a castle on the hill.|was|were|Il y avait un château sur la colline.|Había un castillo en la colina.",
    "There were many tourists in the square.|were|was|Il y avait beaucoup de touristes sur la place.|Había muchos turistas en la plaza.",
    "There was a storm last night.|was|were|Il y a eu un orage hier soir.|Anoche hubo una tormenta.",
    "There were two beds in the room.|were|was|Il y avait deux lits dans la chambre.|Había dos camas en la habitación.",
    "There wasn't a lift in the hotel.|wasn't|weren't|Il n'y avait pas d'ascenseur dans l'hôtel.|No había ascensor en el hotel.",
    "There weren't any seats on the coach.|weren't|wasn't|Il n'y avait plus de places dans le car.|No había asientos en el autocar.",
  ]),
  g("un-peu", "A lot of, a few, a little|Beaucoup, quelques, un peu|Mucho, unos pocos, un poco", "🤏", "A LOT OF = beaucoup de. A FEW = quelques, pour ce qui se compte (a few friends). A LITTLE = un peu de, pour ce qui ne se compte pas (a little milk).|A LOT OF = mucho. A FEW = unos pocos, para lo que se cuenta (a few friends). A LITTLE = un poco de, para lo que no se cuenta (a little milk).", [
    "I have a few friends in London.|a few|a little,much|J'ai quelques amis à Londres.|Tengo unos pocos amigos en Londres.",
    "Can I have a little milk, please?|a little|a few,many|Je peux avoir un peu de lait, s'il vous plaît ?|¿Me pone un poco de leche, por favor?",
    "We took a lot of photos.|a lot of|a lot,much of|Nous avons pris beaucoup de photos.|Hicimos muchas fotos.",
    "Add a little salt to the sauce.|a little|a few,many|Ajoute un peu de sel dans la sauce.|Añade un poco de sal a la salsa.",
    "There were a few shops in the village.|a few|a little,much|Il y avait quelques magasins dans le village.|Había unas pocas tiendas en el pueblo.",
    "She spent a lot of money.|a lot of|a lot,many of|Elle a dépensé beaucoup d'argent.|Gastó mucho dinero.",
  ]),
  g("a-qui", "Tom's bike|À qui est-ce ?|¿De quién es?", "🔑", "Pour dire à qui est une chose, on ajoute 'S au nom de la personne : Tom's bike = le vélo de Tom. Pour demander à qui c'est : WHOSE… ?|Para decir de quién es algo, se añade 'S al nombre de la persona: Tom's bike = la bici de Tom. Para preguntar de quién es: WHOSE…?", [
    "This is Tom's bike.|Tom's|Tom,Toms|C'est le vélo de Tom.|Esta es la bici de Tom.",
    "My sister's room is very tidy.|sister's|sister,sisters|La chambre de ma sœur est très bien rangée.|La habitación de mi hermana está muy ordenada.",
    "Whose wallet is this?|Whose|Who,Who's|À qui est ce portefeuille ?|¿De quién es esta cartera?",
    "We stayed at my uncle's house.|uncle's|uncle,uncles|Nous avons dormi chez mon oncle.|Nos quedamos en casa de mi tío.",
    "The driver's seat is at the front.|driver's|driver,drivers|Le siège du conducteur est à l'avant.|El asiento del conductor está delante.",
    "Whose turn is it?|Whose|Who,Who's|C'est à qui le tour ?|¿A quién le toca?",
  ]),
  g("quand-passe", "Ago, last, in, on, at|Dire quand c'était|Decir cuándo fue", "🗓️", "AGO se met après la durée (two days ago). LAST devant week, month, year, summer. IN devant une année ou un mois, ON devant un jour, AT devant une heure.|AGO va después de la duración (two days ago). LAST delante de week, month, year, summer. IN delante de un año o un mes, ON delante de un día, AT delante de una hora.", [
    "I saw him two days ago.|ago|last,since|Je l'ai vu il y a deux jours.|Lo vi hace dos días.",
    "We went to Spain last summer.|last|ago,past|Nous sommes allés en Espagne l'été dernier.|Fuimos a España el verano pasado.",
    "My sister was born in 2012.|in|on,at|Ma sœur est née en 2012.|Mi hermana nació en 2012.",
    "He arrived on Monday.|on|in,at|Il est arrivé lundi.|Llegó el lunes.",
    "They left at six o'clock.|at|in,on|Ils sont partis à six heures.|Se fueron a las seis.",
    "I visited London three years ago.|ago|last,since|J'ai visité Londres il y a trois ans.|Visité Londres hace tres años.",
  ]),

  l("marche", "A morning at the market|Un matin au marché|Una mañana en el mercado", "🧺", [
    "Last Sunday, I went to the market with my uncle.|Dimanche dernier, je suis allé au marché avec mon oncle.|El domingo pasado fui al mercado con mi tío.",
    "There were a lot of people and the square was very crowded.|Il y avait beaucoup de monde et la place était bondée.|Había mucha gente y la plaza estaba llena.",
    "We bought some beef, a little garlic and a few onions.|Nous avons acheté du bœuf, un peu d'ail et quelques oignons.|Compramos ternera, un poco de ajo y unas pocas cebollas.",
    "My uncle forgot his wallet, so I paid with my own money!|Mon oncle a oublié son portefeuille, alors j'ai payé avec mon argent à moi !|Mi tío olvidó la cartera, ¡así que pagué con mi propio dinero!",
    "At home, we cooked a big meal for the whole family.|À la maison, nous avons préparé un grand repas pour toute la famille.|En casa preparamos una gran comida para toda la familia.",
    "Everybody said it was the best recipe of the year.|Tout le monde a dit que c'était la meilleure recette de l'année.|Todos dijeron que era la mejor receta del año.",
  ], [["Who went to the market with the writer?", ["The writer's uncle", "The writer's mum", "A friend"]], ["Why did the writer pay?", ["The uncle forgot his wallet", "The uncle had no time", "It was a present"]], ["What did they do at home?", ["They cooked a big meal", "They watched a film", "They went to bed"]]]),
  l("sac-a-dos", "The lost backpack|Le sac à dos perdu|La mochila perdida", "🎒", [
    "Two years ago, my family travelled to Italy by coach.|Il y a deux ans, ma famille est allée en Italie en car.|Hace dos años mi familia viajó a Italia en autocar.",
    "When we arrived at the hotel, I couldn't find my backpack.|Quand nous sommes arrivés à l'hôtel, je ne trouvais plus mon sac à dos.|Cuando llegamos al hotel, no encontraba mi mochila.",
    "My camera, my sunglasses and all my money were in it!|Mon appareil photo, mes lunettes de soleil et tout mon argent étaient dedans !|¡Mi cámara, mis gafas de sol y todo mi dinero estaban dentro!",
    "I thought it was on the coach, so my dad spoke to the driver.|Je pensais qu'il était dans le car, alors mon père a parlé au conducteur.|Pensé que estaba en el autocar, así que mi padre habló con el conductor.",
    "The driver found it under a seat and brought it to reception.|Le conducteur l'a trouvé sous un siège et l'a apporté à la réception.|El conductor la encontró debajo de un asiento y la llevó a la recepción.",
    "I felt so happy that I gave him a postcard to say thank you.|J'étais si content que je lui ai donné une carte postale pour le remercier.|Me puse tan contento que le di una postal para darle las gracias.",
  ], [["How did the family travel to Italy?", ["By coach", "By plane", "By ferry"]], ["Where was the backpack?", ["Under a seat", "At reception", "In the room"]], ["What did the writer give the driver?", ["A postcard", "Some money", "A camera"]]]),
];
