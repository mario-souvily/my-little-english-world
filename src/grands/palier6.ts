/**
 * palier6.ts — My English World, palier 6 « Champion » (début du B1) : donner son avis, raconter une histoire,
 * imaginer (« si j'avais… »), le passif, les médias, l'avenir. Écrit pour les 9-15 ans le 28/12/2026 (ADR-039).
 * Mode d'emploi des fonctions v, g, e, l, s : fabrique.ts. NE CHANGE PAS les clés : les étoiles y sont attachées.
 * Après toute modification : npx tsx tests/grands.test.ts, puis les voix (scripts/voix).
 */
import { fabrique } from "@/grands/fabrique";
import type { Etape } from "@/grands/types";

const { v, g, e, l, s } = fabrique(6);

export const ETAPES_6: Etape[] = [
  /* ---------- Vocabulaire ---------- */
  v("avis", "Giving your opinion|Donner son avis|Dar tu opinión", "🗯️", ["in my opinion|à mon avis|en mi opinión", "I agree|je suis d'accord|estoy de acuerdo", "I disagree|je ne suis pas d'accord|no estoy de acuerdo", "I think that|je pense que|creo que", "it depends|ça dépend|depende", "on the one hand|d'un côté|por un lado", "on the other hand|d'un autre côté|por otro lado", "an advantage|un avantage|una ventaja", "a disadvantage|un inconvénient|una desventaja", "that's true|c'est vrai|es verdad"]),
  v("recit", "Telling a story|Raconter une histoire|Contar una historia", "📜", ["suddenly|soudain|de repente", "luckily|heureusement|por suerte", "unfortunately|malheureusement|por desgracia", "at first|au début|al principio", "in the end|à la fin|al final", "meanwhile|pendant ce temps|mientras tanto", "once upon a time|il était une fois|érase una vez", "a few minutes later|quelques minutes plus tard|unos minutos después", "the next day|le lendemain|al día siguiente", "immediately|tout de suite|inmediatamente"]),
  v("verbes-a-particule", "Two-word verbs|Les verbes en deux mots|Los verbos de dos palabras", "🧩", ["to get up|se lever|levantarse", "to look for|chercher|buscar", "to give up|abandonner|rendirse", "to find out|découvrir|descubrir", "to turn on|allumer|encender", "to turn off|éteindre|apagar", "to pick up|ramasser|recoger", "to look after|s'occuper de|cuidar de", "to come back|revenir|volver", "to go on|continuer|seguir"]),
  v("medias", "The media|Les médias|Los medios", "📰", ["the news|les informations|las noticias", "social media|les réseaux sociaux|las redes sociales", "an advert|une publicité|un anuncio", "a newspaper|un journal|un periódico", "a headline|un gros titre|un titular", "fake|faux|falso", "true|vrai|verdadero", "to share|partager|compartir", "to believe|croire|creer", "to check|vérifier|comprobar"]),
  v("avenir", "My future|Mon avenir|Mi futuro", "🎯", ["an exam|un examen|un examen", "a university|une université|una universidad", "a degree|un diplôme|un título", "a skill|une compétence|una habilidad", "a goal|un objectif|una meta", "a dream|un rêve|un sueño", "to succeed|réussir|tener éxito", "to fail|échouer|fracasar", "to improve|s'améliorer|mejorar", "to choose|choisir|elegir"]),
  v("societe", "Living together|Vivre ensemble|Vivir juntos", "⚖️", ["a rule|une règle|una regla", "a law|une loi|una ley", "freedom|la liberté|la libertad", "a right|un droit|un derecho", "equal|égal|igual", "fair|juste|justo", "unfair|injuste|injusto", "to respect|respecter|respetar", "to vote|voter|votar", "a volunteer|un bénévole|un voluntario"]),

  /* ---------- Grammaire ---------- */
  g("si-javais", "If I had…|Si j'avais…|Si tuviera…", "💭", "Pour imaginer : IF + passé, … WOULD + verbe. If I had a lot of money, I would travel. Avec « be », on dit : if I were you.|Para imaginar: IF + pasado, … WOULD + verbo. If I had a lot of money, I would travel. Con «be» se dice: if I were you.", [
    "If I had a lot of money, I would travel around the world.|would|will,did|Si j'avais beaucoup d'argent, je ferais le tour du monde.|Si tuviera mucho dinero, daría la vuelta al mundo.",
    "If I were you, I would tell the truth.|were|am,will be|À ta place, je dirais la vérité.|Yo que tú, diría la verdad.",
    "What would you do if you saw a ghost?|would|will,did|Que ferais-tu si tu voyais un fantôme ?|¿Qué harías si vieras un fantasma?",
    "If she studied more, she would pass her exams.|studied|studies,will study|Si elle travaillait davantage, elle réussirait ses examens.|Si estudiara más, aprobaría los exámenes.",
    "I would buy a horse if I lived in the countryside.|lived|live,will live|J'achèterais un cheval si j'habitais à la campagne.|Compraría un caballo si viviera en el campo.",
    "If we had a car, we would drive to the seaside.|had|have,will have|Si nous avions une voiture, nous irions au bord de la mer.|Si tuviéramos coche, iríamos a la costa.",
  ]),
  g("passif", "It is made, it was built|Le passif|La pasiva", "🏗️", "Le passif : BE + participe passé, quand on ne dit pas QUI fait l'action. English is spoken all over the world ; the castle was built in 1500.|La pasiva: BE + participio, cuando no se dice QUIÉN hace la acción. English is spoken all over the world; the castle was built in 1500.", [
    "English is spoken all over the world.|is|are,has|L'anglais est parlé dans le monde entier.|El inglés se habla en todo el mundo.",
    "These phones are made in Japan.|are|is,have|Ces téléphones sont fabriqués au Japon.|Estos teléfonos se fabrican en Japón.",
    "The castle was built in 1500.|was|were,is|Le château a été construit en 1500.|El castillo fue construido en 1500.",
    "The bridge was designed by my aunt.|was|were,has|Le pont a été dessiné par ma tante.|El puente fue diseñado por mi tía.",
    "Paper is recycled at our school.|recycled|recycle,recycling|Le papier est recyclé dans notre école.|El papel se recicla en nuestro colegio.",
    "The letters were written last year.|written|wrote,write|Les lettres ont été écrites l'année dernière.|Las cartas se escribieron el año pasado.",
  ]),
  g("used-to", "Used to|Avant, je…|Antes solía…", "🕰️", "USED TO + verbe : une habitude du passé qui n'existe plus. I used to play with dolls. Négation et question : didn't use to, did you use to… ?|USED TO + verbo: una costumbre del pasado que ya no existe. I used to play with dolls. Negación y pregunta: didn't use to, did you use to…?", [
    "I used to play with dolls when I was little.|used to|use to,am used|Je jouais à la poupée quand j'étais petit.|Jugaba con muñecas cuando era pequeño.",
    "She used to live in London.|used to|uses to,using to|Avant, elle habitait à Londres.|Antes vivía en Londres.",
    "We didn't use to have a car.|use|used,using|Avant, nous n'avions pas de voiture.|Antes no teníamos coche.",
    "Did you use to walk to school?|use|used,using|Avant, tu allais à l'école à pied ?|¿Antes ibas al colegio andando?",
    "He used to be shy, but now he is confident.|used|use,uses|Avant, il était timide, mais maintenant il est sûr de lui.|Antes era tímido, pero ahora está seguro de sí mismo.",
    "My grandma used to write letters.|used to|uses to,use to|Avant, ma grand-mère écrivait des lettres.|Mi abuela solía escribir cartas.",
  ]),
  g("trop-assez", "Too and enough|Trop, assez|Demasiado, bastante", "📏", "TOO + adjectif = trop (too heavy). Adjectif + ENOUGH = assez (old enough). ENOUGH + nom = assez de (enough money).|TOO + adjetivo = demasiado (too heavy). Adjetivo + ENOUGH = bastante (old enough). ENOUGH + nombre = suficiente (enough money).", [
    "This bag is too heavy for me.|too|enough,very much|Ce sac est trop lourd pour moi.|Esta bolsa pesa demasiado para mí.",
    "I am not old enough to drive.|enough|too,very|Je ne suis pas assez âgé pour conduire.|No tengo edad suficiente para conducir.",
    "It is too cold to swim.|too|enough,much|Il fait trop froid pour nager.|Hace demasiado frío para nadar.",
    "We haven't got enough money.|enough|too,very|Nous n'avons pas assez d'argent.|No tenemos suficiente dinero.",
    "He is tall enough to play basketball.|enough|too,more|Il est assez grand pour jouer au basket.|Es lo bastante alto para jugar al baloncesto.",
    "There are too many people here.|too|enough,much|Il y a trop de monde ici.|Aquí hay demasiada gente.",
  ]),
  g("nest-ce-pas", "…, isn't it?|…, n'est-ce pas ?|…, ¿verdad?", "🔁", "Pour dire « n'est-ce pas ? », on reprend l'auxiliaire à la forme OPPOSÉE : You like pizza, don't you? She isn't late, is she?|Para decir «¿verdad?» se repite el auxiliar en la forma CONTRARIA: You like pizza, don't you? She isn't late, is she?", [
    "You like pizza, don't you?|don't|do,aren't|Tu aimes la pizza, n'est-ce pas ?|Te gusta la pizza, ¿verdad?",
    "She is your sister, isn't she?|isn't|is,doesn't|C'est ta sœur, n'est-ce pas ?|Es tu hermana, ¿verdad?",
    "They can swim, can't they?|can't|can,don't|Ils savent nager, n'est-ce pas ?|Saben nadar, ¿verdad?",
    "He doesn't eat meat, does he?|does|doesn't,is|Il ne mange pas de viande, n'est-ce pas ?|No come carne, ¿verdad?",
    "It was a great film, wasn't it?|wasn't|was,isn't|C'était un super film, n'est-ce pas ?|Fue una película genial, ¿verdad?",
    "We aren't late, are we?|are|aren't,do|Nous ne sommes pas en retard, n'est-ce pas ?|No llegamos tarde, ¿verdad?",
  ]),
  g("liaisons", "So, because, although|Relier ses idées|Unir las ideas", "🔗", "BECAUSE donne la cause, SO la conséquence. BUT et HOWEVER opposent deux idées. ALTHOUGH = bien que.|BECAUSE da la causa, SO la consecuencia. BUT y HOWEVER oponen dos ideas. ALTHOUGH = aunque.", [
    "I was tired, so I went to bed.|so|because,although|J'étais fatigué, donc je suis allé au lit.|Estaba cansado, así que me fui a la cama.",
    "I went to bed because I was tired.|because|so,but|Je suis allé au lit parce que j'étais fatigué.|Me fui a la cama porque estaba cansado.",
    "Although it was raining, we played football.|Although|Because,So|Bien qu'il ait plu, nous avons joué au football.|Aunque llovía, jugamos al fútbol.",
    "He is rich. However, he is not happy.|However|Because,So|Il est riche. Pourtant, il n'est pas heureux.|Es rico. Sin embargo, no es feliz.",
    "I like tea, but I don't like coffee.|but|so,because|J'aime le thé, mais je n'aime pas le café.|Me gusta el té, pero no me gusta el café.",
    "She studied hard, so she passed the exam.|so|but,although|Elle a bien travaillé, donc elle a réussi l'examen.|Estudió mucho, así que aprobó el examen.",
  ]),
  g("do-make", "Do or make?|Do ou make ?|¿Do o make?", "🛠️", "DO pour une activité ou une tâche (do homework, do the washing-up, do a favour). MAKE pour fabriquer ou produire (make a cake, a mistake, a decision, noise).|DO para una actividad o una tarea (do homework, do the washing-up, do a favour). MAKE para fabricar o producir (make a cake, a mistake, a decision, noise).", [
    "I always do my homework.|do|make|Je fais toujours mes devoirs.|Siempre hago los deberes.",
    "She made a big mistake.|made|did|Elle a fait une grosse erreur.|Cometió un gran error.",
    "Can you do me a favour?|do|make|Tu peux me rendre un service ?|¿Puedes hacerme un favor?",
    "We have to make a decision.|make|do|Nous devons prendre une décision.|Tenemos que tomar una decisión.",
    "He does the washing-up every evening.|does|makes|Il fait la vaisselle tous les soirs.|Lava los platos todas las tardes.",
    "Please be quiet and stop making noise!|making|doing|Tais-toi et arrête de faire du bruit, s'il te plaît !|¡Cállate y deja de hacer ruido, por favor!",
  ]),
  g("quand-futur", "When I arrive…|Quand j'arriverai…|Cuando llegue…", "⏭️", "Après WHEN, AS SOON AS, BEFORE, on parle du futur avec le PRÉSENT : I will call you when I arrive (jamais « when I will arrive »).|Después de WHEN, AS SOON AS, BEFORE, se habla del futuro con el PRESENTE: I will call you when I arrive (nunca «when I will arrive»).", [
    "I will call you when I arrive.|arrive|will arrive,arrived|Je t'appellerai quand j'arriverai.|Te llamaré cuando llegue.",
    "When she finishes school, she will go to university.|finishes|will finish,finished|Quand elle aura fini l'école, elle ira à l'université.|Cuando termine el colegio, irá a la universidad.",
    "We will have dinner as soon as Dad comes home.|comes|will come,came|Nous dînerons dès que papa rentrera.|Cenaremos en cuanto papá vuelva a casa.",
    "I will tell him when I see him.|see|will see,saw|Je lui dirai quand je le verrai.|Se lo diré cuando lo vea.",
    "Before you go out, you must tidy your room.|go|will go,went|Avant de sortir, tu dois ranger ta chambre.|Antes de salir, tienes que ordenar tu habitación.",
    "She will be happy when she hears the news.|hears|will hear,heard|Elle sera contente quand elle apprendra la nouvelle.|Se alegrará cuando oiga la noticia.",
  ]),

  /* ---------- Écoute ---------- */
  e("debat", "Phones: a debate|Les téléphones : un débat|Los teléfonos: un debate", "📱", [
    "L|In my opinion, we spend too much time on our phones.|À mon avis, nous passons trop de temps sur nos téléphones.|En mi opinión, pasamos demasiado tiempo con el teléfono.",
    "M|I disagree. Phones are useful for school.|Je ne suis pas d'accord. Les téléphones sont utiles pour l'école.|No estoy de acuerdo. Los teléfonos son útiles para el colegio.",
    "L|That's true, but social media is not homework!|C'est vrai, mais les réseaux sociaux, ce ne sont pas des devoirs !|Es verdad, ¡pero las redes sociales no son deberes!",
    "M|On the other hand, I talk to my cousins in Canada.|D'un autre côté, je parle à mes cousins au Canada.|Por otro lado, hablo con mis primos de Canadá.",
    "L|If you had no phone, what would you do?|Si tu n'avais pas de téléphone, que ferais-tu ?|Si no tuvieras teléfono, ¿qué harías?",
    "M|I would read more. Maybe you are right!|Je lirais davantage. Tu as peut-être raison !|Leería más. ¡A lo mejor tienes razón!",
  ], [["What does Lily think?|Que pense Lily ?|¿Qué piensa Lily?", ["We use phones too much", "Phones are useless", "Phones are too expensive"]], ["What would Max do without a phone?|Que ferait Max sans téléphone ?|¿Qué haría Max sin teléfono?", ["Read more", "Sleep more", "Play football"]]]),
  e("bruit", "A strange noise|Un bruit étrange|Un ruido extraño", "👻", [
    "M|You won't believe what happened yesterday.|Tu ne vas pas croire ce qui s'est passé hier.|No te vas a creer lo que pasó ayer.",
    "L|Tell me!|Raconte !|¡Cuenta!",
    "M|I was walking home when I suddenly heard a strange noise.|Je rentrais à pied quand soudain j'ai entendu un bruit étrange.|Volvía a casa andando cuando de repente oí un ruido extraño.",
    "L|What was it?|C'était quoi ?|¿Qué era?",
    "M|At first, I thought it was a ghost. In the end, it was a lost dog.|Au début, j'ai cru que c'était un fantôme. À la fin, c'était un chien perdu.|Al principio pensé que era un fantasma. Al final era un perro perdido.",
    "L|Luckily! Did you find out where it lived?|Heureusement ! Tu as découvert où il habitait ?|¡Menos mal! ¿Descubriste dónde vivía?",
    "M|Yes, I looked after it until its owner came back.|Oui, je me suis occupé de lui jusqu'au retour de son maître.|Sí, lo cuidé hasta que volvió su dueño.",
  ], [["What did Max hear?|Qu'a entendu Max ?|¿Qué oyó Max?", ["A strange noise", "A song", "A phone"]], ["What was it in the end?|Qu'était-ce finalement ?|¿Qué era al final?", ["A lost dog", "A ghost", "A cat"]]]),
  e("choisir", "Choosing subjects|Choisir ses matières|Elegir asignaturas", "🧭", [
    "L|Have you chosen your subjects for next year?|Tu as choisi tes matières pour l'année prochaine ?|¿Has elegido tus asignaturas para el año que viene?",
    "M|Not yet. I am good at science, but I enjoy art more.|Pas encore. Je suis bon en sciences, mais je préfère les arts plastiques.|Todavía no. Se me dan bien las ciencias, pero me gusta más el arte.",
    "L|If I were you, I would choose both.|À ta place, je choisirais les deux.|Yo que tú, elegiría las dos.",
    "M|Is that possible?|C'est possible ?|¿Es posible?",
    "L|Yes! My brother used to think he had to choose, too.|Oui ! Mon frère croyait lui aussi qu'il devait choisir.|¡Sí! Mi hermano también creía que tenía que elegir.",
    "M|Thanks. I will talk to my teacher when I see her.|Merci. J'en parlerai à ma prof quand je la verrai.|Gracias. Hablaré con mi profesora cuando la vea.",
  ], [["What is Max good at?|En quoi Max est-il bon ?|¿Qué se le da bien a Max?", ["Science", "History", "Sport"]], ["What does Lily advise?|Que conseille Lily ?|¿Qué aconseja Lily?", ["Choose both", "Choose art", "Stop school"]]]),
  e("infos", "True or fake?|Vrai ou faux ?|¿Verdadero o falso?", "🦁", [
    "M|Did you see the headline? A lion was found in a school!|Tu as vu le gros titre ? On a trouvé un lion dans une école !|¿Has visto el titular? ¡Han encontrado un león en un colegio!",
    "L|Are you sure it is true? Where did you read it?|Tu es sûr que c'est vrai ? Où l'as-tu lu ?|¿Seguro que es verdad? ¿Dónde lo has leído?",
    "M|On social media. It was shared by thousands of people.|Sur les réseaux sociaux. Des milliers de gens l'ont partagé.|En las redes sociales. Lo han compartido miles de personas.",
    "L|That doesn't mean it is true. You should check.|Ça ne veut pas dire que c'est vrai. Tu devrais vérifier.|Eso no significa que sea verdad. Deberías comprobarlo.",
    "M|You are right. It isn't in the newspaper.|Tu as raison. Ce n'est pas dans le journal.|Tienes razón. No está en el periódico.",
    "L|So it is probably fake. Don't share it!|Donc c'est sûrement faux. Ne le partage pas !|Entonces seguramente es falso. ¡No lo compartas!",
  ], [["Where did Max read the news?|Où Max a-t-il lu l'information ?|¿Dónde leyó Max la noticia?", ["On social media", "In the newspaper", "At school"]], ["What should he do?|Que devrait-il faire ?|¿Qué debería hacer?", ["Check the news", "Share the news", "Go to the school"]]]),

  /* ---------- Lecture ---------- */
  l("uniforme", "School uniforms: for or against?|L'uniforme : pour ou contre ?|El uniforme: ¿a favor o en contra?", "🎽", [
    "In many British schools, pupils have to wear a uniform.|Dans beaucoup d'écoles britanniques, les élèves doivent porter un uniforme.|En muchos colegios británicos los alumnos tienen que llevar uniforme.",
    "Some people think it is a good idea, because everybody looks the same.|Certains pensent que c'est une bonne idée, parce que tout le monde se ressemble.|Algunos piensan que es una buena idea, porque todos van iguales.",
    "On the one hand, nobody is laughed at because of their clothes.|D'un côté, on ne se moque de personne à cause de ses vêtements.|Por un lado, nadie se ríe de nadie por su ropa.",
    "On the other hand, a uniform can be expensive and uncomfortable.|D'un autre côté, un uniforme peut être cher et inconfortable.|Por otro lado, un uniforme puede ser caro e incómodo.",
    "Some pupils say that they are not free to be themselves.|Certains élèves disent qu'ils ne sont pas libres d'être eux-mêmes.|Algunos alumnos dicen que no son libres de ser ellos mismos.",
    "In my opinion, a uniform is fair, but pupils should help to choose it.|À mon avis, un uniforme est juste, mais les élèves devraient aider à le choisir.|En mi opinión, el uniforme es justo, pero los alumnos deberían ayudar a elegirlo.",
    "What would you do if you were the head teacher?|Que ferais-tu si tu étais le directeur ?|¿Qué harías tú si fueras el director?",
  ], [["Why do some people like uniforms?", ["Everybody looks the same", "They are cheap", "They are comfortable"]], ["What is a disadvantage of a uniform?", ["It can be expensive", "It is too colourful", "It is too warm"]], ["What does the writer think?", ["Pupils should help to choose it", "Uniforms are unfair", "Uniforms should be free"]]]),
  l("bouteille", "The message in the bottle|Le message dans la bouteille|El mensaje en la botella", "🍾", [
    "Once upon a time, a girl called Maya lived on a small island.|Il était une fois une fille appelée Maya qui vivait sur une petite île.|Érase una vez una chica llamada Maya que vivía en una isla pequeña.",
    "One morning, while she was walking on the beach, she found a bottle.|Un matin, alors qu'elle marchait sur la plage, elle a trouvé une bouteille.|Una mañana, mientras paseaba por la playa, encontró una botella.",
    "There was a message inside, which was written in English.|Il y avait un message à l'intérieur, écrit en anglais.|Dentro había un mensaje, escrito en inglés.",
    "At first, she didn't understand it, so she looked for a dictionary.|Au début, elle ne l'a pas compris, alors elle a cherché un dictionnaire.|Al principio no lo entendió, así que buscó un diccionario.",
    "The message was sent by a boy who lived on the other side of the sea.|Le message avait été envoyé par un garçon qui vivait de l'autre côté de la mer.|El mensaje lo había enviado un chico que vivía al otro lado del mar.",
    "Maya wrote back immediately and threw the bottle into the water.|Maya a répondu tout de suite et a jeté la bouteille à l'eau.|Maya respondió inmediatamente y tiró la botella al agua.",
    "A year later, the boy came to the island, and they have been friends ever since.|Un an plus tard, le garçon est venu sur l'île, et ils sont amis depuis.|Un año después, el chico fue a la isla, y son amigos desde entonces.",
  ], [["Where did Maya find the bottle?", ["On the beach", "In a shop", "At school"]], ["Why did she look for a dictionary?", ["She didn't understand the message", "She wanted to write a book", "She lost her phone"]], ["Who sent the message?", ["A boy", "A fisherman", "Her teacher"]]]),
  l("benevole", "Why I am a volunteer|Pourquoi je suis bénévole|Por qué soy voluntario", "🐕", [
    "Every Saturday, I work as a volunteer at an animal shelter.|Tous les samedis, je suis bénévole dans un refuge pour animaux.|Todos los sábados soy voluntario en un refugio de animales.",
    "I used to think that volunteers were only adults.|Je croyais que les bénévoles étaient seulement des adultes.|Antes pensaba que los voluntarios eran solo adultos.",
    "Then I found out that teenagers can help too.|Puis j'ai découvert que les adolescents peuvent aider aussi.|Luego descubrí que los adolescentes también pueden ayudar.",
    "I look after the dogs: they are fed, washed and taken for a walk.|Je m'occupe des chiens : on les nourrit, on les lave et on les promène.|Cuido de los perros: se les da de comer, se les lava y se les saca a pasear.",
    "It is hard work, and unfortunately some dogs are never chosen.|C'est un travail difficile, et malheureusement certains chiens ne sont jamais choisis.|Es un trabajo duro, y por desgracia a algunos perros nunca los eligen.",
    "However, when a dog finds a family, I have never felt so happy.|Pourtant, quand un chien trouve une famille, je ne me suis jamais senti aussi heureux.|Sin embargo, cuando un perro encuentra una familia, nunca me he sentido tan feliz.",
    "If I had more time, I would go there every day.|Si j'avais plus de temps, j'irais tous les jours.|Si tuviera más tiempo, iría todos los días.",
  ], [["When does the writer volunteer?", ["Every Saturday", "Every day", "Every summer"]], ["What did the writer use to think?", ["Volunteers were only adults", "Dogs were dangerous", "The work was easy"]], ["What would the writer do with more time?", ["Go there every day", "Stop volunteering", "Buy a dog"]]]),
  l("cinquante-ans", "The world in fifty years|Le monde dans cinquante ans|El mundo dentro de cincuenta años", "🚀", [
    "What will the world be like in fifty years? Nobody knows.|À quoi ressemblera le monde dans cinquante ans ? Personne ne le sait.|¿Cómo será el mundo dentro de cincuenta años? Nadie lo sabe.",
    "Some scientists think that cars will be driven by computers.|Certains scientifiques pensent que les voitures seront conduites par des ordinateurs.|Algunos científicos piensan que los coches serán conducidos por ordenadores.",
    "Others believe that we will grow food in tall buildings.|D'autres croient que nous ferons pousser la nourriture dans de grands immeubles.|Otros creen que cultivaremos alimentos en edificios altos.",
    "If we look after the planet, the air will be cleaner than today.|Si nous prenons soin de la planète, l'air sera plus propre qu'aujourd'hui.|Si cuidamos el planeta, el aire estará más limpio que hoy.",
    "If we don't, life will be harder for everybody.|Sinon, la vie sera plus difficile pour tout le monde.|Si no, la vida será más difícil para todos.",
    "In my opinion, the future depends on the choices we make now.|À mon avis, l'avenir dépend des choix que nous faisons maintenant.|En mi opinión, el futuro depende de las decisiones que tomamos ahora.",
    "So I have decided to learn, to share and never to give up.|Alors j'ai décidé d'apprendre, de partager et de ne jamais abandonner.|Así que he decidido aprender, compartir y no rendirme nunca.",
  ], [["What might drive cars in the future?", ["Computers", "Children", "Animals"]], ["Where might we grow food?", ["In tall buildings", "On the moon", "In the sea"]], ["What does the future depend on?", ["The choices we make now", "The weather", "The price of cars"]]]),

  /* ---------- Parler ---------- */
  s("mon-avis", "Giving my opinion|Donner mon avis|Dar mi opinión", "🗯️", ["In my opinion, it is a good idea.|À mon avis, c'est une bonne idée.|En mi opinión, es una buena idea.", "I agree with you.|Je suis d'accord avec toi.|Estoy de acuerdo contigo.", "I disagree, because it is unfair.|Je ne suis pas d'accord, parce que c'est injuste.|No estoy de acuerdo, porque es injusto.", "On the other hand, it can be expensive.|D'un autre côté, ça peut coûter cher.|Por otro lado, puede ser caro.", "If I were you, I would check.|À ta place, je vérifierais.|Yo que tú, lo comprobaría.", "It depends.|Ça dépend.|Depende."]),
  s("mon-histoire", "Telling my story|Raconter mon histoire|Contar mi historia", "📖", ["I was walking home when I heard a strange noise.|Je rentrais à pied quand j'ai entendu un bruit étrange.|Volvía a casa andando cuando oí un ruido extraño.", "At first, I thought it was a ghost.|Au début, j'ai cru que c'était un fantôme.|Al principio pensé que era un fantasma.", "In the end, it was a lost dog.|À la fin, c'était un chien perdu.|Al final era un perro perdido.", "I used to be shy, but now I am confident.|Avant, j'étais timide, mais maintenant je suis sûr de moi.|Antes era tímido, pero ahora estoy seguro de mí mismo.", "If I had more time, I would learn the guitar.|Si j'avais plus de temps, j'apprendrais la guitare.|Si tuviera más tiempo, aprendería a tocar la guitarra.", "I will call you when I arrive.|Je t'appellerai quand j'arriverai.|Te llamaré cuando llegue."]),
];
