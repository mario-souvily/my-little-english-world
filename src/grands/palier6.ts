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

  /* ================= Compléments du 28/12/2026 : 140 mots, 4 règles, 2 textes ================= */
  v("particules-2", "Two-word verbs 2|Les verbes en deux mots 2|Los verbos de dos palabras 2", "🧩", ["to wake up|se réveiller|despertarse", "to sit down|s'asseoir|sentarse", "to stand up|se mettre debout|ponerse de pie", "to put on|mettre (un vêtement)|ponerse (ropa)", "to take off|enlever (un vêtement)|quitarse (ropa)", "to grow up|grandir|crecer", "to run out of|ne plus avoir de|quedarse sin", "to get on with|bien s'entendre avec|llevarse bien con", "to look forward to|avoir hâte de|tener ganas de", "to carry on|poursuivre|continuar"]),
  v("nuancer", "Being precise|Nuancer|Matizar", "🎚️", ["I believe|je crois|creo", "I suppose|je suppose|supongo", "I'm not sure|je ne suis pas sûr|no estoy seguro", "I mean|je veux dire|quiero decir", "for instance|par exemple|por ejemplo", "in fact|en fait|de hecho", "actually|en réalité|en realidad", "of course|bien sûr|por supuesto", "definitely|sans aucun doute|sin duda", "probably|probablement|probablemente"]),
  v("debattre", "Debating|Débattre|Debatir", "🏛️", ["a topic|un sujet|un tema", "an argument|un argument|un argumento", "a point of view|un point de vue|un punto de vista", "a fact|un fait|un hecho", "an opinion|une opinion|una opinión", "evidence|des preuves|pruebas", "to convince|convaincre|convencer", "to prove|prouver|demostrar", "to discuss|discuter de|debatir", "to argue|se disputer|discutir"]),
  v("emotions", "Strong feelings|Les émotions fortes|Las emociones fuertes", "🎭", ["embarrassed|gêné|avergonzado", "annoyed|agacé|molesto", "amazed|émerveillé|asombrado", "anxious|angoissé|ansioso", "delighted|ravi|encantado", "upset|contrarié|disgustado", "exhausted|épuisé|agotado", "confused|perdu, embrouillé|confundido", "fed up|qui en a assez|harto", "relieved|soulagé|aliviado"]),
  v("dans-le-livre", "Inside a story|Dans une histoire|Dentro de una historia", "📚", ["a character|un personnage|un personaje", "a hero|un héros|un héroe", "a villain|un méchant|un villano", "a plot|une intrigue|una trama", "a chapter|un chapitre|un capítulo", "an ending|une fin|un final", "a mystery|un mystère|un misterio", "a secret|un secret|un secreto", "an adventure|une aventure|una aventura", "a legend|une légende|una leyenda"]),
  v("sciences", "Science and inventions|Les sciences et les inventions|La ciencia y los inventos", "🔬", ["an invention|une invention|un invento", "to invent|inventer|inventar", "to discover|faire une découverte|hacer un descubrimiento", "an experiment|une expérience scientifique|un experimento", "a robot|un robot|un robot", "artificial intelligence|l'intelligence artificielle|la inteligencia artificial", "space|l'espace|el espacio", "a satellite|un satellite|un satélite", "a telescope|un télescope|un telescopio", "a galaxy|une galaxie|una galaxia"]),
  v("citoyen", "The world around us|Le monde qui nous entoure|El mundo que nos rodea", "🌐", ["a citizen|un citoyen|un ciudadano", "a government|un gouvernement|un gobierno", "an election|une élection|unas elecciones", "peace|la paix|la paz", "war|la guerre|la guerra", "poverty|la pauvreté|la pobreza", "a charity|une association caritative|una organización benéfica", "to protest|manifester|protestar", "to donate|faire un don|donar", "human rights|les droits de l'homme|los derechos humanos"]),
  v("budget", "Money matters|Gérer son argent|Manejar el dinero", "🏦", ["a bank|une banque|un banco", "a budget|un budget|un presupuesto", "a bargain|une bonne affaire|una ganga", "a discount|une réduction|un descuento", "to borrow|emprunter|pedir prestado", "to lend|prêter|prestar", "to afford|avoir les moyens de|poder permitirse", "to owe|devoir de l'argent|deber dinero", "pocket money|l'argent de poche|la paga", "for free|gratuitement|gratis"]),
  v("parole", "Speaking and telling|Dire et raconter|Decir y contar", "🗨️", ["a conversation|une conversation|una conversación", "a speech|un discours|un discurso", "a rumour|une rumeur|un rumor", "a joke|une blague|un chiste", "a lie|un mensonge|una mentira", "the truth|la vérité|la verdad", "to promise|promettre|prometer", "to whisper|chuchoter|susurrar", "to interrupt|interrompre|interrumpir", "to suggest|suggérer|sugerir"]),
  v("fabriquer", "Making things|Fabriquer et produire|Fabricar y producir", "🏭", ["to produce|produire|producir", "to build|construire|construir", "to design|concevoir|diseñar", "to deliver|livrer|entregar", "to repair|réparer|reparar", "to publish|publier (un livre)|publicar (un libro)", "to translate|traduire|traducir", "to record|enregistrer|grabar", "to grow|faire pousser|cultivar", "to sell|vendre|vender"]),
  v("grande-ville", "City life|La vie en ville|La vida en la ciudad", "🏙️", ["traffic|la circulation|el tráfico", "a traffic jam|un embouteillage|un atasco", "noise|le bruit|el ruido", "a crowd|une foule|una multitud", "public transport|les transports en commun|el transporte público", "a neighbour|un voisin|un vecino", "a neighbourhood|un quartier|un barrio", "a block of flats|un immeuble|un bloque de pisos", "rent|le loyer|el alquiler", "a suburb|une banlieue|las afueras"]),
  v("qualites", "Personal qualities|Les qualités|Las cualidades", "🌟", ["creative|créatif|creativo", "independent|indépendant|independiente", "responsible|responsable|responsable", "ambitious|ambitieux|ambicioso", "reliable|fiable|de confianza", "flexible|adaptable|flexible", "organised|organisé|organizado", "talented|doué|con talento", "motivated|motivé|motivado", "experienced|expérimenté|con experiencia"]),
  v("reussite", "Success and effort|La réussite et l'effort|El éxito y el esfuerzo", "🏔️", ["success|la réussite|el éxito", "failure|l'échec|el fracaso", "knowledge|les connaissances|el conocimiento", "an opportunity|une occasion à saisir|una ocasión", "a challenge|un défi|un reto", "an experience|une expérience vécue|una experiencia", "a decision|une décision|una decisión", "an effort|un effort|un esfuerzo", "luck|la chance|la suerte", "a memory|un souvenir (dans la tête)|un recuerdo"]),
  v("liens-2", "Linking words 2|Les mots de liaison 2|Los conectores 2", "🪢", ["therefore|par conséquent|por lo tanto", "moreover|de plus|además", "in addition|en outre|por añadidura", "instead|à la place|en su lugar", "otherwise|sinon|si no", "unless|à moins que|a menos que", "as soon as|dès que|en cuanto", "even if|même si|incluso si", "in order to|afin de|con el fin de", "despite|malgré|a pesar de"]),

  g("say-tell", "Say or tell?|Say ou tell ?|¿Say o tell?", "💬", "TELL est toujours suivi de la personne à qui on parle : she told ME. SAY ne l'est jamais directement : she said THAT…, she said hello TO me.|TELL va siempre seguido de la persona a la que se habla: she told ME. SAY nunca directamente: she said THAT…, she said hello TO me.", [
    "She told me the truth.|told|said|Elle m'a dit la vérité.|Me dijo la verdad.",
    "He said that he was exhausted.|said|told|Il a dit qu'il était épuisé.|Dijo que estaba agotado.",
    "They told us a joke.|told|said|Ils nous ont raconté une blague.|Nos contaron un chiste.",
    "I said hello to the neighbour.|said|told|J'ai dit bonjour au voisin.|Saludé al vecino.",
    "Can you tell me your name?|tell|say|Peux-tu me dire ton nom ?|¿Puedes decirme tu nombre?",
    "What did you say?|say|tell|Qu'est-ce que tu as dit ?|¿Qué has dicho?",
  ]),
  g("plus-que-parfait", "Had done|Ce qui s'était passé avant|Lo que había pasado antes", "⏮️", "Pour dire qu'une action s'était passée AVANT une autre action du passé : HAD + participe passé. When I arrived, the train had left.|Para decir que una acción había pasado ANTES de otra acción del pasado: HAD + participio. When I arrived, the train had left.", [
    "When I arrived, the train had left.|had|has,was|Quand je suis arrivé, le train était parti.|Cuando llegué, el tren se había ido.",
    "She was tired because she had worked all day.|had|has,is|Elle était fatiguée parce qu'elle avait travaillé toute la journée.|Estaba cansada porque había trabajado todo el día.",
    "I had never seen the ocean before that day.|had|have,was|Je n'avais jamais vu l'océan avant ce jour-là.|Nunca había visto el océano antes de ese día.",
    "After he had eaten, he went out.|had|has,was|Après avoir mangé, il est sorti.|Después de comer, salió.",
    "They had already gone when we arrived.|gone|went,go|Ils étaient déjà partis quand nous sommes arrivés.|Ya se habían ido cuando llegamos.",
    "We couldn't get in because I had lost the key.|lost|lose,losing|Nous n'avons pas pu entrer parce que j'avais perdu la clé.|No pudimos entrar porque había perdido la llave.",
  ]),
  g("souhait", "I wish…|Si seulement…|Ojalá…", "🌠", "Pour exprimer un souhait qui n'est pas réel : I WISH + passé. I wish I had a dog = si seulement j'avais un chien (mais je n'en ai pas).|Para expresar un deseo que no es real: I WISH + pasado. I wish I had a dog = ojalá tuviera un perro (pero no lo tengo).", [
    "I wish I had a dog.|had|have,will have|Si seulement j'avais un chien.|Ojalá tuviera un perro.",
    "I wish I could fly.|could|can,will|Si seulement je pouvais voler.|Ojalá pudiera volar.",
    "She wishes she were taller.|were|is,will be|Elle aimerait tellement être plus grande.|A ella le encantaría ser más alta.",
    "I wish it wasn't raining.|wasn't|isn't,won't|Si seulement il ne pleuvait pas.|Ojalá no estuviera lloviendo.",
    "He wishes he lived near the ocean.|lived|lives,will live|Il aimerait tellement habiter près de l'océan.|A él le encantaría vivir cerca del océano.",
    "I wish I knew the answer.|knew|know,will know|Si seulement je connaissais la réponse.|Ojalá supiera la respuesta.",
  ]),
  g("si-que", "So… that, such… that|Tellement… que|Tan… que", "💥", "SO + adjectif (so tired). SUCH + (a) + adjectif + nom (such a good film). Les deux peuvent être suivis de THAT pour donner la conséquence.|SO + adjetivo (so tired). SUCH + (a) + adjetivo + nombre (such a good film). Los dos pueden ir seguidos de THAT para dar la consecuencia.", [
    "It was such a good film that I saw it twice.|such|so,very|C'était un si bon film que je l'ai vu deux fois.|Era una película tan buena que la vi dos veces.",
    "The film was so good that I saw it twice.|so|such,very|Le film était tellement bon que je l'ai vu deux fois.|La película era tan buena que la vi dos veces.",
    "He is such a reliable friend.|such|so,too|C'est un ami tellement fiable.|Es un amigo de tanta confianza.",
    "I was so exhausted that I fell asleep.|so|such,too|J'étais tellement épuisé que je me suis endormi.|Estaba tan agotado que me dormí.",
    "It was such a difficult challenge that many people gave up.|such|so,very|C'était un défi si difficile que beaucoup ont abandonné.|Era un reto tan difícil que muchos se rindieron.",
    "It was so cold that the lake froze.|so|such,very|Il faisait si froid que le lac a gelé.|Hacía tanto frío que el lago se heló.",
  ]),

  l("reseaux", "Is social media good for us?|Les réseaux sociaux : bons pour nous ?|¿Son buenas las redes sociales?", "📲", [
    "Almost all my friends use social media every day.|Presque tous mes amis utilisent les réseaux sociaux tous les jours.|Casi todos mis amigos usan las redes sociales todos los días.",
    "On the one hand, it is a great way to keep in touch and to share ideas.|D'un côté, c'est un très bon moyen de rester en contact et de partager des idées.|Por un lado, es una forma estupenda de seguir en contacto y compartir ideas.",
    "On the other hand, some people become anxious because they compare themselves to others.|D'un autre côté, certains deviennent angoissés parce qu'ils se comparent aux autres.|Por otro lado, algunas personas se ponen ansiosas porque se comparan con los demás.",
    "Moreover, fake news is shared so quickly that it is hard to know what is true.|De plus, les fausses informations sont partagées si vite qu'il est difficile de savoir ce qui est vrai.|Además, las noticias falsas se comparten tan rápido que es difícil saber qué es verdad.",
    "My cousin used to spend five hours a day on her phone, and she was always exhausted.|Ma cousine passait cinq heures par jour sur son téléphone, et elle était toujours épuisée.|Mi prima pasaba cinco horas al día con el teléfono y siempre estaba agotada.",
    "In my opinion, social media is useful if we decide when to use it.|À mon avis, les réseaux sociaux sont utiles si nous décidons quand les utiliser.|En mi opinión, las redes sociales son útiles si decidimos cuándo usarlas.",
    "Otherwise, it decides for us.|Sinon, ce sont eux qui décident pour nous.|Si no, deciden por nosotros.",
  ], [["What is an advantage of social media?", ["Keeping in touch", "Sleeping better", "Saving money"]], ["Why do some people become anxious?", ["They compare themselves to others", "They lose their phones", "They read too many books"]], ["What does the writer think?", ["It is useful if we decide when to use it", "It should be forbidden", "It is always dangerous"]]]),
  l("panne", "The night without electricity|La nuit sans électricité|La noche sin electricidad", "🕯️", [
    "Last winter, a storm cut the electricity in our neighbourhood.|L'hiver dernier, une tempête a coupé l'électricité dans notre quartier.|El invierno pasado una tormenta cortó la electricidad en nuestro barrio.",
    "I had just started my homework when everything went dark.|Je venais de commencer mes devoirs quand tout est devenu noir.|Acababa de empezar los deberes cuando todo se quedó a oscuras.",
    "At first, I was annoyed, because my phone had run out of battery.|Au début, j'étais agacé, parce que mon téléphone n'avait plus de batterie.|Al principio estaba molesto, porque mi teléfono se había quedado sin batería.",
    "Then my dad lit some candles and suggested telling stories.|Puis mon père a allumé des bougies et a proposé de raconter des histoires.|Luego mi padre encendió unas velas y propuso contar historias.",
    "My grandma told us a legend that she had heard when she was a child.|Ma grand-mère nous a raconté une légende qu'elle avait entendue quand elle était enfant.|Mi abuela nos contó una leyenda que había oído de niña.",
    "It was such a good evening that nobody wanted the lights to come back.|C'était une si bonne soirée que personne ne voulait que la lumière revienne.|Fue una velada tan buena que nadie quería que volviera la luz.",
    "I wish we had more evenings like that one.|Si seulement nous avions plus de soirées comme celle-là.|Ojalá tuviéramos más veladas como esa.",
  ], [["What cut the electricity?", ["A storm", "A car accident", "The neighbours"]], ["Why was the writer annoyed at first?", ["The phone had run out of battery", "The homework was too hard", "Dinner was cold"]], ["What did the family do?", ["They told stories", "They went to bed", "They watched a film"]]]),
];
