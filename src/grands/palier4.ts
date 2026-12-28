/**
 * palier4.ts — My English World, palier 4 « Adventurer » (A2) : parler du futur, comparer, la santé, les écrans,
 * les magasins, demander son chemin. Écrit pour les 9-15 ans le 28/12/2026 (ADR-039).
 * Mode d'emploi des fonctions v, g, e, l, s : fabrique.ts. NE CHANGE PAS les clés : les étoiles y sont attachées.
 * Après toute modification : npx tsx tests/grands.test.ts, puis les voix (scripts/voix).
 */
import { fabrique } from "@/grands/fabrique";
import type { Etape } from "@/grands/types";

const { v, g, e, l, s } = fabrique(4);

export const ETAPES_4: Etape[] = [
  /* ---------- Vocabulaire ---------- */
  v("sante", "Health|La santé|La salud", "🤒", ["a headache|un mal de tête|un dolor de cabeza", "a cold|un rhume|un resfriado", "a cough|une toux|una tos", "a fever|de la fièvre|fiebre", "a toothache|une rage de dents|un dolor de muelas", "medicine|un médicament|un medicamento", "ill|malade|enfermo", "healthy|en bonne santé|sano", "to hurt|faire mal|doler", "to rest|se reposer|descansar"]),
  v("ecrans", "Screens|Les écrans|Las pantallas", "📱", ["a smartphone|un smartphone|un teléfono inteligente", "a speaker|une enceinte|un altavoz", "a tablet|une tablette|una tableta", "a screen|un écran|una pantalla", "a keyboard|un clavier|un teclado", "a password|un mot de passe|una contraseña", "a message|un message|un mensaje", "the internet|Internet|internet", "an app|une appli|una aplicación", "to download|télécharger|descargar"]),
  v("comparer", "Comparing|Comparer|Comparar", "⚖️", ["bigger|plus gros|más grande", "smaller|plus petit|más pequeño", "faster|plus rapide|más rápido", "slower|plus lent|más lento", "taller|plus grand (de taille)|más alto", "better|meilleur|mejor", "worse|pire|peor", "cheaper|moins cher|más barato", "easier|plus facile|más fácil", "more expensive|plus cher|más caro"]),
  v("futur", "Later|Plus tard|Más adelante", "🔮", ["the day after tomorrow|après-demain|pasado mañana", "tonight|ce soir|esta noche", "next week|la semaine prochaine|la semana que viene", "next year|l'année prochaine|el año que viene", "soon|bientôt|pronto", "later|plus tard|más tarde", "this weekend|ce week-end|este fin de semana", "one day|un jour|algún día", "in the future|à l'avenir|en el futuro", "a plan|un projet|un plan"]),
  v("magasin", "Shopping|Dans les magasins|De compras", "🛍️", ["a size|une taille|una talla", "a price|un prix|un precio", "the sales|les soldes|las rebajas", "to try on|essayer (un vêtement)|probarse", "to pay|payer|pagar", "cash|des espèces|efectivo", "a card|une carte bancaire|una tarjeta", "a receipt|un ticket de caisse|un tique", "a queue|une file d'attente|una cola", "a customer|un client|un cliente"]),
  v("chemin", "Finding the way|Trouver son chemin|Encontrar el camino", "🧭", ["turn left|tourne à gauche|gira a la izquierda", "turn right|tourne à droite|gira a la derecha", "go straight on|va tout droit|sigue todo recto", "opposite|en face de|enfrente de", "between|entre (deux choses)|entre (dos cosas)", "at the corner|au coin|en la esquina", "the traffic lights|les feux|el semáforo", "far|loin|lejos", "near|près|cerca", "to cross|traverser|cruzar"]),

  /* ---------- Grammaire ---------- */
  g("going-to", "Going to|Ce qu'on a prévu|Lo que tenemos previsto", "📌", "Pour dire ce qu'on a prévu de faire : am / is / are + GOING TO + verbe. I am going to visit my grandma.|Para decir lo que tenemos previsto hacer: am / is / are + GOING TO + verbo. I am going to visit my grandma.", [
    "I am going to visit my grandma tomorrow.|am|is,are|Je vais rendre visite à ma grand-mère demain.|Mañana voy a visitar a mi abuela.",
    "She is going to buy a new phone.|going to|go to,going|Elle va acheter un nouveau téléphone.|Va a comprar un teléfono nuevo.",
    "We are going to play football tonight.|are|is,am|Nous allons jouer au football ce soir.|Esta noche vamos a jugar al fútbol.",
    "They are going to travel next year.|going to|go to,going|Ils vont voyager l'année prochaine.|Van a viajar el año que viene.",
    "He is going to see the doctor.|is|are,am|Il va voir le médecin.|Va a ir al médico.",
    "You are going to love this film.|going to|go to,going|Tu vas adorer ce film.|Te va a encantar esta película.",
  ]),
  g("will", "Will and won't|Le futur avec will|El futuro con will", "🚀", "WILL + verbe pour dire ce qui arrivera : une prévision, une promesse, une idée du moment. Le contraire : WON'T. C'est pareil pour toutes les personnes.|WILL + verbo para decir lo que pasará: una previsión, una promesa, una idea del momento. Lo contrario: WON'T. Es igual para todas las personas.", [
    "I think it will rain tomorrow.|will|is,does|Je crois qu'il pleuvra demain.|Creo que mañana lloverá.",
    "Don't worry, I will help you.|will|am,was|Ne t'inquiète pas, je t'aiderai.|No te preocupes, te ayudaré.",
    "She won't be late.|won't|doesn't,isn't|Elle ne sera pas en retard.|No llegará tarde.",
    "One day, people will live on the moon.|will|are,is|Un jour, les gens vivront sur la Lune.|Algún día la gente vivirá en la Luna.",
    "We won't have school next week.|won't|aren't,wasn't|Nous n'aurons pas école la semaine prochaine.|La semana que viene no tendremos clase.",
    "Will you come to my party?|Will|Are,Is|Tu viendras à ma fête ?|¿Vendrás a mi fiesta?",
  ]),
  g("comparatif", "Faster than|Plus… que|Más… que", "🏎️", "Pour comparer : adjectif court + ER + THAN (faster than) ; adjectif long : MORE … THAN (more expensive than). Attention : good → better, bad → worse.|Para comparar: adjetivo corto + ER + THAN (faster than); adjetivo largo: MORE … THAN (more expensive than). Ojo: good → better, bad → worse.", [
    "A plane is faster than a train.|faster|fast,fastest|Un avion est plus rapide qu'un train.|Un avión es más rápido que un tren.",
    "My brother is taller than me.|taller|tall,tallest|Mon frère est plus grand que moi.|Mi hermano es más alto que yo.",
    "This phone is more expensive than that one.|more|most,much|Ce téléphone est plus cher que celui-là.|Este teléfono es más caro que ese.",
    "Maths is easier than history.|easier|easy,easiest|Les maths sont plus faciles que l'histoire.|Las matemáticas son más fáciles que la historia.",
    "Your idea is better than mine.|better|good,best|Ton idée est meilleure que la mienne.|Tu idea es mejor que la mía.",
    "A bike is cheaper than a car.|than|that,then|Un vélo est moins cher qu'une voiture.|Una bici es más barata que un coche.",
  ]),
  g("superlatif", "The fastest|Le plus…|El más…", "🏆", "Pour dire « le plus… » : THE + adjectif court + EST (the fastest) ; adjectif long : THE MOST … (the most expensive). Attention : the best, the worst.|Para decir «el más…»: THE + adjetivo corto + EST (the fastest); adjetivo largo: THE MOST … (the most expensive). Ojo: the best, the worst.", [
    "The cheetah is the fastest animal in the world.|fastest|faster,fast|Le guépard est l'animal le plus rapide du monde.|El guepardo es el animal más rápido del mundo.",
    "It is the most expensive phone in the shop.|most|more,much|C'est le téléphone le plus cher du magasin.|Es el teléfono más caro de la tienda.",
    "She is the tallest girl in my class.|tallest|taller,tall|C'est la fille la plus grande de ma classe.|Es la chica más alta de mi clase.",
    "This is the best day of my life.|best|better,good|C'est le plus beau jour de ma vie.|Es el mejor día de mi vida.",
    "It was the worst film of the year.|worst|worse,bad|C'était le pire film de l'année.|Fue la peor película del año.",
    "He is the youngest in his family.|youngest|younger,young|C'est le plus jeune de sa famille.|Es el más joven de su familia.",
  ]),
  g("must", "Must and mustn't|Obligé, interdit|Obligado, prohibido", "⛔", "MUST = c'est obligatoire. MUSTN'T = c'est interdit. Le verbe qui suit ne change pas : you must wear, you mustn't use.|MUST = es obligatorio. MUSTN'T = está prohibido. El verbo que sigue no cambia: you must wear, you mustn't use.", [
    "You must wear a helmet on your bike.|must|mustn't|Tu dois porter un casque à vélo.|Tienes que llevar casco en la bici.",
    "You mustn't use your phone in class.|mustn't|must|Tu ne dois pas utiliser ton téléphone en classe.|No debes usar el teléfono en clase.",
    "We must be quiet in the library.|must|mustn't|Nous devons être silencieux à la bibliothèque.|Tenemos que estar en silencio en la biblioteca.",
    "You mustn't cross when the light is red.|mustn't|must|Tu ne dois pas traverser quand le feu est rouge.|No debes cruzar cuando el semáforo está en rojo.",
    "I must do my homework tonight.|must|mustn't|Je dois faire mes devoirs ce soir.|Tengo que hacer los deberes esta noche.",
    "You mustn't give your password to a stranger.|mustn't|must|Tu ne dois pas donner ton mot de passe à un inconnu.|No debes dar tu contraseña a un desconocido.",
  ]),
  g("should", "Should and shouldn't|Donner un conseil|Dar un consejo", "💡", "SHOULD = un conseil (tu devrais). SHOULDN'T = tu ne devrais pas. Le verbe qui suit ne change pas.|SHOULD = un consejo (deberías). SHOULDN'T = no deberías. El verbo que sigue no cambia.", [
    "You have a fever. You should rest.|should|shouldn't|Tu as de la fièvre. Tu devrais te reposer.|Tienes fiebre. Deberías descansar.",
    "You shouldn't eat too many sweets.|shouldn't|should|Tu ne devrais pas manger trop de bonbons.|No deberías comer demasiados caramelos.",
    "It is late. We should go to bed.|should|shouldn't|Il est tard. Nous devrions aller au lit.|Es tarde. Deberíamos irnos a la cama.",
    "You shouldn't look at a screen all day.|shouldn't|should|Tu ne devrais pas regarder un écran toute la journée.|No deberías mirar una pantalla todo el día.",
    "He is ill. He should see a doctor.|should|shouldn't|Il est malade. Il devrait voir un médecin.|Está enfermo. Debería ir al médico.",
    "You shouldn't be late for school.|shouldn't|should|Tu ne devrais pas arriver en retard à l'école.|No deberías llegar tarde al colegio.",
  ]),
  g("have-to", "Have to|Être obligé de|Tener que", "📋", "HAVE TO = être obligé de (HAS TO avec he, she, it). DON'T HAVE TO = ce n'est pas obligatoire ; ce n'est pas « mustn't », qui interdit.|HAVE TO = tener que (HAS TO con he, she, it). DON'T HAVE TO = no es obligatorio; no es «mustn't», que prohíbe.", [
    "I have to get up early for school.|have to|has to,having to|Je dois me lever tôt pour l'école.|Tengo que levantarme temprano para ir al colegio.",
    "She has to wear a uniform.|has to|have to,having to|Elle doit porter un uniforme.|Tiene que llevar uniforme.",
    "We don't have to go to school on Sunday.|don't|doesn't,aren't|Nous ne sommes pas obligés d'aller à l'école le dimanche.|No tenemos que ir al colegio los domingos.",
    "He doesn't have to pay: it is free.|doesn't|don't,isn't|Il n'a pas besoin de payer : c'est gratuit.|No tiene que pagar: es gratis.",
    "Do you have to do homework every day?|Do|Does,Are|Tu es obligé de faire des devoirs tous les jours ?|¿Tienes que hacer deberes todos los días?",
    "My parents have to work tomorrow.|have to|has to,having to|Mes parents doivent travailler demain.|Mis padres tienen que trabajar mañana.",
  ]),
  g("adverbes", "Quickly, slowly, well|Dire comment|Decir cómo", "🌀", "Pour dire COMMENT on fait quelque chose, on ajoute LY à l'adjectif : quick → quickly, easy → easily. Attention : good → well.|Para decir CÓMO se hace algo, se añade LY al adjetivo: quick → quickly, easy → easily. Ojo: good → well.", [
    "She runs very quickly.|quickly|quick,quicker|Elle court très vite.|Corre muy rápido.",
    "Please speak slowly.|slowly|slowness,slowed|Parle lentement, s'il te plaît.|Habla despacio, por favor.",
    "He plays the guitar well.|well|good,goodly|Il joue bien de la guitare.|Toca bien la guitarra.",
    "They listened carefully.|carefully|careful,care|Ils ont écouté attentivement.|Escucharon con atención.",
    "The baby is sleeping quietly.|quietly|quiet,quietness|Le bébé dort tranquillement.|El bebé duerme tranquilamente.",
    "I can do it easily.|easily|easy,ease|Je peux le faire facilement.|Puedo hacerlo fácilmente.",
  ]),

  /* ---------- Écoute ---------- */
  e("medecin", "At the doctor's|Chez le médecin|En el médico", "🩺", [
    "M|Hello. What's the matter?|Bonjour. Qu'est-ce qui ne va pas ?|Hola. ¿Qué te pasa?",
    "L|I have a headache and a cough.|J'ai mal à la tête et je tousse.|Me duele la cabeza y tengo tos.",
    "M|Have you got a fever?|Tu as de la fièvre ?|¿Tienes fiebre?",
    "L|Yes, I think so. I feel very tired.|Oui, je crois. Je me sens très fatiguée.|Sí, creo que sí. Estoy muy cansada.",
    "M|You should rest and drink a lot of water.|Tu devrais te reposer et boire beaucoup d'eau.|Deberías descansar y beber mucha agua.",
    "L|Thank you, doctor. I will stay in bed.|Merci, docteur. Je vais rester au lit.|Gracias, doctor. Me quedaré en la cama.",
  ], [["What is the matter with Lily?|Qu'est-ce que Lily a ?|¿Qué le pasa a Lily?", ["A headache and a cough", "A toothache", "A broken leg"]], ["What should she do?|Que devrait-elle faire ?|¿Qué debería hacer?", ["Rest and drink water", "Go to school", "Play football"]]]),
  e("projets", "Weekend plans|Les projets du week-end|Los planes del fin de semana", "🚌", [
    "L|What are you going to do this weekend?|Qu'est-ce que tu vas faire ce week-end ?|¿Qué vas a hacer este fin de semana?",
    "M|I am going to visit my cousins.|Je vais rendre visite à mes cousins.|Voy a visitar a mis primos.",
    "L|Are you going to take the train?|Tu vas prendre le train ?|¿Vas a ir en tren?",
    "M|No, the bus is cheaper than the train.|Non, le bus est moins cher que le train.|No, el autobús es más barato que el tren.",
    "L|I think it will rain on Sunday.|Je crois qu'il va pleuvoir dimanche.|Creo que lloverá el domingo.",
    "M|No problem. We will play video games!|Pas de problème. On jouera aux jeux vidéo !|No pasa nada. ¡Jugaremos a los videojuegos!",
  ], [["Who is Max going to visit?|À qui Max va-t-il rendre visite ?|¿A quién va a visitar Max?", ["His cousins", "His grandma", "His teacher"]], ["Why does he take the bus?|Pourquoi prend-il le bus ?|¿Por qué va en autobús?", ["It is cheaper", "It is faster", "It is bigger"]]]),
  e("magasin", "In a shop|Dans un magasin|En una tienda", "👕", [
    "L|Excuse me, how much is this T-shirt?|Excusez-moi, combien coûte ce tee-shirt ?|Perdone, ¿cuánto cuesta esta camiseta?",
    "M|It's ten pounds. It's in the sales.|Dix livres. Il est en solde.|Diez libras. Está en rebajas.",
    "L|Have you got a bigger size?|Vous avez une taille plus grande ?|¿Tiene una talla más grande?",
    "M|Yes, here you are. You can try it on.|Oui, voilà. Vous pouvez l'essayer.|Sí, aquí tiene. Puede probársela.",
    "L|It's perfect. Can I pay by card?|C'est parfait. Je peux payer par carte ?|Es perfecta. ¿Puedo pagar con tarjeta?",
    "M|Of course. Here is your receipt.|Bien sûr. Voici votre ticket.|Por supuesto. Aquí tiene el tique.",
  ], [["How much is the T-shirt?|Combien coûte le tee-shirt ?|¿Cuánto cuesta la camiseta?", ["Ten pounds", "Twenty pounds", "Two pounds"]], ["How does Lily pay?|Comment Lily paie-t-elle ?|¿Cómo paga Lily?", ["By card", "With cash", "She doesn't pay"]]]),
  e("chemin", "Asking the way|Demander son chemin|Preguntar el camino", "🧭", [
    "M|Excuse me, is the station far?|Excuse-moi, la gare est loin ?|Perdona, ¿la estación está lejos?",
    "L|No, it's near. Go straight on.|Non, elle est près. Va tout droit.|No, está cerca. Sigue todo recto.",
    "M|And then?|Et ensuite ?|¿Y luego?",
    "L|Turn left at the traffic lights.|Tourne à gauche aux feux.|Gira a la izquierda en el semáforo.",
    "M|Is it next to the supermarket?|Elle est à côté du supermarché ?|¿Está al lado del supermercado?",
    "L|No, it's opposite the cinema. You can't miss it!|Non, elle est en face du cinéma. Tu ne peux pas la rater !|No, está enfrente del cine. ¡No tiene pérdida!",
  ], [["Where does Max want to go?|Où Max veut-il aller ?|¿Adónde quiere ir Max?", ["To the station", "To the cinema", "To the supermarket"]], ["Where must he turn left?|Où doit-il tourner à gauche ?|¿Dónde tiene que girar a la izquierda?", ["At the traffic lights", "At the corner", "At the bridge"]]]),

  /* ---------- Lecture ---------- */
  l("ete", "My plans for the summer|Mes projets pour l'été|Mis planes para el verano", "☀️", [
    "This summer, I am going to stay with my aunt in Ireland.|Cet été, je vais séjourner chez ma tante en Irlande.|Este verano voy a quedarme con mi tía en Irlanda.",
    "I am going to take the plane on my own for the first time.|Je vais prendre l'avion tout seul pour la première fois.|Voy a tomar el avión yo solo por primera vez.",
    "My cousin is going to teach me to ride a horse.|Mon cousin va m'apprendre à monter à cheval.|Mi primo me va a enseñar a montar a caballo.",
    "I think it will be harder than riding a bike!|Je crois que ce sera plus difficile que le vélo !|¡Creo que será más difícil que montar en bici!",
    "We are also going to visit the oldest castle in the country.|Nous allons aussi visiter le plus vieux château du pays.|También vamos a visitar el castillo más antiguo del país.",
    "I must speak English every day, so I will learn a lot.|Je dois parler anglais tous les jours, donc je vais beaucoup apprendre.|Tengo que hablar inglés todos los días, así que aprenderé mucho.",
  ], [["Where is the writer going to stay?", ["In Ireland", "In Scotland", "In London"]], ["What is the cousin going to teach?", ["To ride a horse", "To ride a bike", "To swim"]], ["What must the writer do every day?", ["Speak English", "Take the plane", "Visit a castle"]]]),
  l("ecrans", "Screens and me|Les écrans et moi|Las pantallas y yo", "💻", [
    "I have got a phone, a tablet and an old computer.|J'ai un téléphone, une tablette et un vieil ordinateur.|Tengo un teléfono, una tableta y un ordenador viejo.",
    "My phone is faster than my computer, but the screen is smaller.|Mon téléphone est plus rapide que mon ordinateur, mais l'écran est plus petit.|Mi teléfono es más rápido que mi ordenador, pero la pantalla es más pequeña.",
    "I use an app to learn English and I send messages to my friends.|J'utilise une appli pour apprendre l'anglais et j'envoie des messages à mes amis.|Uso una aplicación para aprender inglés y envío mensajes a mis amigos.",
    "My parents say I shouldn't look at a screen before bed.|Mes parents disent que je ne devrais pas regarder d'écran avant de dormir.|Mis padres dicen que no debería mirar una pantalla antes de dormir.",
    "I mustn't give my password to anyone.|Je ne dois donner mon mot de passe à personne.|No debo dar mi contraseña a nadie.",
    "So at night, I read a book. It is better for my eyes!|Alors le soir, je lis un livre. C'est mieux pour mes yeux !|Así que por la noche leo un libro. ¡Es mejor para los ojos!",
  ], [["Which is faster?", ["The phone", "The computer", "The tablet"]], ["What shouldn't the writer do before bed?", ["Look at a screen", "Read a book", "Learn English"]], ["What does the writer do at night?", ["Read a book", "Send messages", "Download an app"]]]),
  l("records", "Animal records|Les records des animaux|Los récords de los animales", "🐆", [
    "The cheetah is the fastest animal on land.|Le guépard est l'animal le plus rapide sur terre.|El guepardo es el animal más rápido en tierra.",
    "It can run faster than a car in town.|Il peut courir plus vite qu'une voiture en ville.|Puede correr más rápido que un coche en la ciudad.",
    "The blue whale is the biggest animal in the world.|La baleine bleue est le plus gros animal du monde.|La ballena azul es el animal más grande del mundo.",
    "It is longer than two buses!|Elle est plus longue que deux bus !|¡Es más larga que dos autobuses!",
    "The giraffe is the tallest animal: it can eat leaves at the top of the trees.|La girafe est l'animal le plus grand : elle peut manger les feuilles en haut des arbres.|La jirafa es el animal más alto: puede comer hojas en lo alto de los árboles.",
    "And the slowest? Maybe the snail, but it never gives up.|Et le plus lent ? Peut-être l'escargot, mais il n'abandonne jamais.|¿Y el más lento? Quizá el caracol, pero nunca se rinde.",
  ], [["Which animal is the fastest on land?", ["The cheetah", "The giraffe", "The snail"]], ["Which animal is the biggest?", ["The blue whale", "The cheetah", "The giraffe"]], ["What does the giraffe eat?", ["Leaves", "Fish", "Snails"]]]),
  l("sante", "A healthy life|Une vie saine|Una vida sana", "🥗", [
    "Do you want to be healthy? Here are some ideas.|Tu veux être en bonne santé ? Voici quelques idées.|¿Quieres estar sano? Aquí tienes algunas ideas.",
    "You should sleep nine hours every night.|Tu devrais dormir neuf heures chaque nuit.|Deberías dormir nueve horas cada noche.",
    "You should eat fruit and vegetables every day.|Tu devrais manger des fruits et des légumes tous les jours.|Deberías comer fruta y verdura todos los días.",
    "You shouldn't drink too many sweet drinks.|Tu ne devrais pas boire trop de boissons sucrées.|No deberías beber demasiadas bebidas azucaradas.",
    "Walking to school is better than taking the car.|Aller à l'école à pied, c'est mieux que prendre la voiture.|Ir al colegio andando es mejor que ir en coche.",
    "And when you are ill, you must rest.|Et quand tu es malade, tu dois te reposer.|Y cuando estás enfermo, tienes que descansar.",
  ], [["How many hours should you sleep?", ["Nine", "Five", "Twelve"]], ["What shouldn't you drink too much?", ["Sweet drinks", "Water", "Milk"]], ["What must you do when you are ill?", ["Rest", "Play football", "Go to school"]]]),

  /* ---------- Parler ---------- */
  s("demain", "Talking about the future|Parler du futur|Hablar del futuro", "🔭", ["I am going to visit my grandma tomorrow.|Je vais rendre visite à ma grand-mère demain.|Mañana voy a visitar a mi abuela.", "I think it will rain.|Je crois qu'il va pleuvoir.|Creo que va a llover.", "What are you going to do this weekend?|Qu'est-ce que tu vas faire ce week-end ?|¿Qué vas a hacer este fin de semana?", "One day, I will travel abroad.|Un jour, je voyagerai à l'étranger.|Algún día viajaré al extranjero.", "The bus is cheaper than the train.|Le bus est moins cher que le train.|El autobús es más barato que el tren.", "It was the best film of the year!|C'était le meilleur film de l'année !|¡Fue la mejor película del año!"]),
  s("conseils", "Advice and help|Conseils et coups de main|Consejos y ayuda", "🤝", ["You should rest.|Tu devrais te reposer.|Deberías descansar.", "You shouldn't be late.|Tu ne devrais pas être en retard.|No deberías llegar tarde.", "I have a headache.|J'ai mal à la tête.|Me duele la cabeza.", "How much is this T-shirt?|Combien coûte ce tee-shirt ?|¿Cuánto cuesta esta camiseta?", "Can I pay by card?|Je peux payer par carte ?|¿Puedo pagar con tarjeta?", "Turn left at the traffic lights.|Tourne à gauche aux feux.|Gira a la izquierda en el semáforo."]),

  /* ================= Compléments du 28/12/2026 : 140 mots, 4 règles, 2 textes ================= */
  v("corps", "The body|Le corps|El cuerpo", "🦴", ["the back|le dos|la espalda", "a shoulder|une épaule|un hombro", "an elbow|un coude|un codo", "a wrist|un poignet|una muñeca", "a thumb|un pouce|un pulgar", "a knee|un genou|una rodilla", "an ankle|une cheville|un tobillo", "the stomach|le ventre, l'estomac|el estómago", "the throat|la gorge|la garganta", "the skin|la peau|la piel"]),
  v("soins", "Getting better|Se soigner|Curarse", "🩹", ["an appointment|un rendez-vous|una cita", "a prescription|une ordonnance|una receta médica", "a pill|un comprimé|una pastilla", "a plaster|un pansement|una tirita", "an injury|une blessure|una lesión", "a pain|une douleur|un dolor", "to cough|tousser|toser", "to sneeze|éternuer|estornudar", "to feel better|aller mieux|encontrarse mejor", "an ambulance|une ambulance|una ambulancia"]),
  v("match", "Sport and matches|Le sport et les matchs|El deporte y los partidos", "🏅", ["to train|s'entraîner|entrenar", "a race|une course|una carrera", "to score|marquer|marcar", "a player|un joueur|un jugador", "a referee|un arbitre|un árbitro", "a champion|un champion|un campeón", "a medal|une médaille|una medalla", "to win|gagner|ganar", "a pitch|un terrain|un campo de juego", "fit|en forme|en forma"]),
  v("ordinateur", "Computers|L'ordinateur|El ordenador", "💻", ["a laptop|un ordinateur portable|un portátil", "a charger|un chargeur|un cargador", "a battery|une batterie|una batería", "headphones|un casque audio|unos auriculares", "a file|un fichier|un archivo", "a link|un lien|un enlace", "a website|un site web|un sitio web", "to click|cliquer|hacer clic", "to search|faire une recherche|hacer una búsqueda", "to print|imprimer|imprimir"]),
  v("en-ligne", "Online|En ligne|En línea", "🌐", ["an account|un compte|una cuenta", "online|en ligne|en línea", "to log in|se connecter|iniciar sesión", "to post|publier|publicar", "a comment|un commentaire|un comentario", "a username|un nom d'utilisateur|un nombre de usuario", "safe|sans danger|seguro", "dangerous|dangereux|peligroso", "a stranger|un inconnu|un desconocido", "to block|bloquer|bloquear"]),
  v("le-plus", "The most…|Le plus…|El más…", "🥇", ["the biggest|le plus gros|el más grande", "the smallest|le plus petit|el más pequeño", "the fastest|le plus rapide|el más rápido", "the tallest|le plus grand (de taille)|el más alto", "the best|le meilleur|el mejor", "the worst|le pire|el peor", "the cheapest|le moins cher|el más barato", "the easiest|le plus facile|el más fácil", "the most expensive|le plus cher|el más caro", "the most beautiful|le plus beau|el más bonito"]),
  v("contraires", "Opposites|Les contraires|Los contrarios", "↔️", ["easy|facile|fácil", "difficult|difficile|difícil", "heavy|lourd|pesado", "light|léger|ligero", "clean|propre|limpio", "dirty|sale|sucio", "noisy|bruyant|ruidoso", "wide|large|ancho", "narrow|étroit|estrecho", "deep|profond|profundo"]),
  v("vetements", "Clothes|Les vêtements|La ropa", "🧥", ["a jacket|une veste|una chaqueta", "a jumper|un pull|un jersey", "jeans|un jean|unos vaqueros", "trainers|des baskets|unas zapatillas de deporte", "a hoodie|un sweat à capuche|una sudadera con capucha", "a belt|une ceinture|un cinturón", "a cap|une casquette|una gorra", "a pocket|une poche|un bolsillo", "a uniform|un uniforme|un uniforme", "a tracksuit|un survêtement|un chándal"]),
  v("boutiques", "Shops|Les magasins|Las tiendas", "🏪", ["a bakery|une boulangerie|una panadería", "a butcher's|une boucherie|una carnicería", "a chemist's|une pharmacie|una farmacia", "a bookshop|une librairie|una librería", "a clothes shop|un magasin de vêtements|una tienda de ropa", "a shopping centre|un centre commercial|un centro comercial", "a toy shop|un magasin de jouets|una juguetería", "a shoe shop|un magasin de chaussures|una zapatería", "a florist's|un fleuriste|una floristería", "a pet shop|une animalerie|una tienda de animales"]),
  v("quantites", "How much?|Les quantités|Las cantidades", "🧃", ["a packet|un paquet|un paquete", "a can|une canette|una lata", "a jar|un bocal|un tarro", "a slice|une tranche|una rebanada", "a piece|un morceau|un trozo", "a kilo|un kilo|un kilo", "a litre|un litre|un litro", "half|la moitié|la mitad", "a dozen|une douzaine|una docena", "a pair|une paire|un par"]),
  v("taches", "Jobs at home|Les tâches de la maison|Las tareas de casa", "🧹", ["to tidy|ranger|ordenar", "to wash up|faire la vaisselle|lavar los platos", "to lay the table|mettre la table|poner la mesa", "to make the bed|faire le lit|hacer la cama", "to take out the rubbish|sortir la poubelle|sacar la basura", "to feed the cat|nourrir le chat|dar de comer al gato", "to water the plants|arroser les plantes|regar las plantas", "to vacuum|passer l'aspirateur|pasar la aspiradora", "to sweep|balayer|barrer", "to do the shopping|faire les courses|hacer la compra"]),
  v("securite", "Rules and safety|Les règles et la sécurité|Las normas y la seguridad", "🚸", ["allowed|autorisé|permitido", "forbidden|interdit|prohibido", "a sign|un panneau|una señal", "a helmet|un casque de vélo|un casco", "a seat belt|une ceinture de sécurité|un cinturón de seguridad", "careful|prudent|prudente", "an accident|un accident|un accidente", "a danger|un danger|un peligro", "to hurry|se dépêcher|darse prisa", "to obey|obéir|obedecer"]),
  v("souvent", "How often?|Tous les combien ?|¿Con qué frecuencia?", "🔁", ["always|toujours|siempre", "usually|d'habitude|normalmente", "often|souvent|a menudo", "sometimes|parfois|a veces", "rarely|rarement|rara vez", "never|jamais|nunca", "once a week|une fois par semaine|una vez a la semana", "twice a day|deux fois par jour|dos veces al día", "every morning|tous les matins|todas las mañanas", "at the weekend|le week-end|el fin de semana"]),
  v("fete", "Parties and going out|Les fêtes et les sorties|Las fiestas y las salidas", "🎉", ["a party|une fête|una fiesta", "an invitation|une invitation|una invitación", "to invite|inviter|invitar", "to celebrate|fêter|celebrar", "a guest|un invité|un invitado", "a concert|un concert|un concierto", "a festival|un festival|un festival", "a barbecue|un barbecue|una barbacoa", "a sleepover|une soirée pyjama|una fiesta de pijamas", "to have fun|s'amuser|divertirse"]),

  g("could", "Could|Je pouvais, pourrais-tu ?|Podía, ¿podrías?", "🙏", "COULD a deux usages : le passé de can (I could swim when I was five) et la demande polie (Could you help me, please?). Le contraire : COULDN'T.|COULD tiene dos usos: el pasado de can (I could swim when I was five) y la petición educada (Could you help me, please?). Lo contrario: COULDN'T.", [
    "Could you help me, please?|Could|Do,Are|Pourrais-tu m'aider, s'il te plaît ?|¿Podrías ayudarme, por favor?",
    "When I was five, I could swim.|could|can,am|Quand j'avais cinq ans, je savais nager.|Cuando tenía cinco años, sabía nadar.",
    "I couldn't sleep last night.|couldn't|can't,don't|Je n'ai pas pu dormir hier soir.|Anoche no pude dormir.",
    "Could I have a glass of water, please?|Could|Do,Am|Pourrais-je avoir un verre d'eau, s'il vous plaît ?|¿Me podría dar un vaso de agua, por favor?",
    "She couldn't find her charger yesterday.|couldn't|can't,doesn't|Elle n'a pas trouvé son chargeur hier.|Ayer no pudo encontrar su cargador.",
    "My grandpa could run very fast when he was young.|could|can,is|Mon grand-père courait très vite quand il était jeune.|Mi abuelo corría muy rápido cuando era joven.",
  ]),
  g("aussi-que", "As… as|Aussi… que|Tan… como", "🟰", "Pour dire que deux choses sont pareilles : AS + adjectif + AS. L'adjectif ne change pas : as tall as (jamais « as taller as »). Le contraire : not as… as.|Para decir que dos cosas son iguales: AS + adjetivo + AS. El adjetivo no cambia: as tall as (nunca «as taller as»). Lo contrario: not as… as.", [
    "My sister is as tall as me.|tall|taller,tallest|Ma sœur est aussi grande que moi.|Mi hermana es tan alta como yo.",
    "This laptop is as fast as yours.|fast|faster,fastest|Cet ordinateur portable est aussi rapide que le tien.|Este portátil es tan rápido como el tuyo.",
    "The film was not as good as the book.|good|better,best|Le film n'était pas aussi bon que le livre.|La película no era tan buena como el libro.",
    "Today is as cold as yesterday.|cold|colder,coldest|Il fait aussi froid aujourd'hui qu'hier.|Hoy hace tanto frío como ayer.",
    "My bag is not as heavy as yours.|heavy|heavier,heaviest|Mon sac n'est pas aussi lourd que le tien.|Mi bolsa no pesa tanto como la tuya.",
    "A jumper is as warm as a hoodie.|warm|warmer,warmest|Un pull est aussi chaud qu'un sweat à capuche.|Un jersey abriga tanto como una sudadera.",
  ]),
  g("frequence", "Always, often, never|Où placer « toujours » ?|¿Dónde va «siempre»?", "📍", "Always, usually, often, sometimes, never se placent AVANT le verbe (I always get up early), mais APRÈS am, is, are (she is never late).|Always, usually, often, sometimes, never van ANTES del verbo (I always get up early), pero DESPUÉS de am, is, are (she is never late).", [
    "I always get up at seven.|always get|get always,always gets|Je me lève toujours à sept heures.|Siempre me levanto a las siete.",
    "She is never late.|is never|never,be never|Elle n'est jamais en retard.|Nunca llega tarde.",
    "We often play football after school.|often play|play often,often plays|Nous jouons souvent au football après l'école.|A menudo jugamos al fútbol después del colegio.",
    "They are usually at home on Sunday.|are usually|usually,is usually|Ils sont d'habitude à la maison le dimanche.|Normalmente están en casa los domingos.",
    "I sometimes go to the bakery before school.|sometimes go|sometimes goes,sometimes going|Je vais parfois à la boulangerie avant l'école.|A veces voy a la panadería antes del colegio.",
    "He never eats breakfast.|never eats|eats never,never eat|Il ne prend jamais de petit-déjeuner.|Nunca desayuna.",
  ]),
  g("proposer", "Let's… Shall we…?|Proposer quelque chose|Proponer algo", "🎈", "Pour proposer : LET'S + verbe, SHALL WE + verbe, WHY DON'T WE + verbe. Avec HOW ABOUT, le verbe prend ING. Avec WOULD YOU LIKE, on met TO.|Para proponer: LET'S + verbo, SHALL WE + verbo, WHY DON'T WE + verbo. Con HOW ABOUT, el verbo lleva ING. Con WOULD YOU LIKE se pone TO.", [
    "Let's go to the concert.|go|going,to go|Allons au concert.|Vamos al concierto.",
    "Shall we play tennis?|play|playing,to play|Et si on jouait au tennis ?|¿Jugamos al tenis?",
    "Would you like to come to my party?|to come|come,coming|Tu veux venir à ma fête ?|¿Quieres venir a mi fiesta?",
    "How about going to the park?|going|go,to go|Et si on allait au parc ?|¿Qué tal si vamos al parque?",
    "Why don't we watch a film?|watch|watching,to watch|Pourquoi ne pas regarder un film ?|¿Por qué no vemos una película?",
    "I would like to try this cake.|to try|try,trying|J'aimerais goûter ce gâteau.|Me gustaría probar esta tarta.",
  ]),

  l("reglement", "Rules at my school|Le règlement de mon collège|Las normas de mi colegio", "📜", [
    "At my school, there are a lot of rules.|Dans mon collège, il y a beaucoup de règles.|En mi colegio hay muchas normas.",
    "We have to wear a uniform: a jumper, a white shirt and black shoes.|Nous devons porter un uniforme : un pull, une chemise blanche et des chaussures noires.|Tenemos que llevar uniforme: un jersey, una camisa blanca y zapatos negros.",
    "We mustn't use our phones in class, and we mustn't run in the corridors.|Nous ne devons pas utiliser nos téléphones en classe, ni courir dans les couloirs.|No debemos usar el teléfono en clase ni correr por los pasillos.",
    "Trainers are only allowed for sport.|Les baskets sont autorisées seulement pour le sport.|Las zapatillas de deporte solo están permitidas para hacer deporte.",
    "We don't have to stay at school for lunch: we can go home.|Nous ne sommes pas obligés de rester au collège le midi : nous pouvons rentrer à la maison.|No tenemos que quedarnos en el colegio a comer: podemos ir a casa.",
    "I think some rules are annoying, but they keep everybody safe.|Je trouve certaines règles pénibles, mais elles protègent tout le monde.|Creo que algunas normas son molestas, pero mantienen a todos seguros.",
  ], [["What do the pupils have to wear?", ["A uniform", "Trainers", "A cap"]], ["When are trainers allowed?", ["For sport", "In class", "Never"]], ["Do they have to stay at school for lunch?", ["No, they can go home", "Yes, every day", "Only on Monday"]]]),
  l("invitation", "An invitation|Une invitation|Una invitación", "🎈", [
    "Hi Zoe! I am going to have a party on Saturday for my birthday.|Salut Zoé ! Je vais faire une fête samedi pour mon anniversaire.|¡Hola, Zoe! El sábado voy a hacer una fiesta por mi cumpleaños.",
    "Would you like to come? It will start at three o'clock.|Tu veux venir ? Elle commencera à trois heures.|¿Quieres venir? Empezará a las tres.",
    "We are going to have a barbecue in the garden.|Nous allons faire un barbecue dans le jardin.|Vamos a hacer una barbacoa en el jardín.",
    "If it rains, we will watch a film inside.|S'il pleut, nous regarderons un film à l'intérieur.|Si llueve, veremos una película dentro.",
    "You don't have to bring a present, but you should bring a jumper.|Tu n'es pas obligée d'apporter un cadeau, mais tu devrais prendre un pull.|No tienes que traer un regalo, pero deberías traer un jersey.",
    "It will be the best party of the year. See you soon!|Ce sera la meilleure fête de l'année. À bientôt !|Será la mejor fiesta del año. ¡Hasta pronto!",
  ], [["When is the party?", ["On Saturday", "On Sunday", "Tonight"]], ["What will they do if it rains?", ["Watch a film inside", "Go to the cinema", "Stop the party"]], ["What should Zoe bring?", ["A jumper", "A present", "A film"]]]),
];
