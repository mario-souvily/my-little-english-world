/**
 * palier5.ts — My English World, palier 5 « Challenger » (A2+) : ce qu'on a déjà fait (present perfect), ce qui était
 * en train de se passer, « si… », la nature, les métiers, les sentiments. Écrit pour les 9-15 ans le 28/12/2026 (ADR-039).
 * Mode d'emploi des fonctions v, g, e, l, s : fabrique.ts. NE CHANGE PAS les clés : les étoiles y sont attachées.
 * Après toute modification : npx tsx tests/grands.test.ts, puis les voix (scripts/voix).
 */
import { fabrique } from "@/grands/fabrique";
import type { Etape } from "@/grands/types";

const { v, g, e, l, s } = fabrique(5);

export const ETAPES_5: Etape[] = [
  /* ---------- Vocabulaire ---------- */
  v("nature", "The planet|La planète|El planeta", "🌍", ["the environment|l'environnement|el medio ambiente", "pollution|la pollution|la contaminación", "rubbish|les déchets|la basura", "to recycle|recycler|reciclar", "plastic|le plastique|el plástico", "the planet|la planète|el planeta", "the climate|le climat|el clima", "energy|l'énergie|la energía", "a river|une rivière|un río", "wildlife|les animaux sauvages|la fauna salvaje"]),
  v("metiers", "Jobs|Les métiers|Los oficios", "👩‍🔬", ["an engineer|un ingénieur|un ingeniero", "a journalist|un journaliste|un periodista", "a lawyer|un avocat|un abogado", "a chef|un chef cuisinier|un cocinero", "an architect|un architecte|un arquitecto", "a scientist|un scientifique|un científico", "a vet|un vétérinaire|un veterinario", "a nurse|un infirmier|un enfermero", "a job|un métier|un trabajo", "to earn money|gagner de l'argent|ganar dinero"]),
  v("participes", "Done, seen, been|Les participes passés|Los participios", "✅", ["been|été (de be)|sido, estado (de be)", "seen|vu (de see)|visto (de see)", "eaten|mangé (de eat)|comido (de eat)", "done|fait (de do)|hecho (de do)", "gone|parti (de go)|ido (de go)", "taken|pris (de take)|tomado (de take)", "written|écrit (de write)|escrito (de write)", "chosen|choisi (de choose)|elegido (de choose)", "drunk|bu (de drink)|bebido (de drink)", "lost|perdu (de lose)|perdido (de lose)"]),
  v("experiences", "Experiences|Les expériences|Las experiencias", "🧗", ["to win a prize|gagner un prix|ganar un premio", "to ride a horse|monter à cheval|montar a caballo", "to climb a mountain|escalader une montagne|escalar una montaña", "to fly|voler, prendre l'avion|volar", "to try|essayer|intentar", "to forget|oublier|olvidar", "to remember|se souvenir|recordar", "to break|casser|romper", "to lose|perdre|perder", "to miss|rater|perder (el tren)"]),
  v("sentiments", "Feelings|Les sentiments|Los sentimientos", "💭", ["proud|fier|orgulloso", "worried|inquiet|preocupado", "surprised|surpris|sorprendido", "disappointed|déçu|decepcionado", "nervous|stressé|nervioso", "confident|sûr de soi|seguro de sí mismo", "lonely|seul|solo", "grateful|reconnaissant|agradecido", "jealous|jaloux|celoso", "relaxed|détendu|relajado"]),
  v("liens", "Linking words|Les mots de liaison|Los conectores", "🔗", ["because|parce que|porque", "but|mais|pero", "so|donc|así que", "however|cependant|sin embargo", "although|bien que|aunque", "also|aussi|también", "first|d'abord|primero", "while|pendant que|mientras", "for example|par exemple|por ejemplo", "already|déjà|ya"]),

  /* ---------- Grammaire ---------- */
  g("deja-fait", "I have done|Ce qu'on a déjà fait|Lo que ya hemos hecho", "✅", "Pour parler de ce qu'on a fait, sans dire quand : HAVE (HAS avec he, she, it) + participe passé. I have visited London. She has finished.|Para hablar de lo que hemos hecho, sin decir cuándo: HAVE (HAS con he, she, it) + participio. I have visited London. She has finished.", [
    "I have visited London twice.|have|has,am|J'ai visité Londres deux fois.|He visitado Londres dos veces.",
    "She has finished her homework.|has|have,is|Elle a fini ses devoirs.|Ha terminado los deberes.",
    "We have seen this film.|have|has,are|Nous avons vu ce film.|Hemos visto esta película.",
    "He has lost his phone.|has|have,is|Il a perdu son téléphone.|Ha perdido el teléfono.",
    "They have bought a new car.|have|has,are|Ils ont acheté une nouvelle voiture.|Han comprado un coche nuevo.",
    "My sister has broken her arm.|has|have,is|Ma sœur s'est cassé le bras.|Mi hermana se ha roto el brazo.",
  ]),
  g("ever-never", "Ever and never|Déjà, jamais|Alguna vez, nunca", "🌠", "EVER = déjà, dans une question : Have you ever been to Scotland? NEVER = jamais : I have never eaten sushi.|EVER = alguna vez, en una pregunta: Have you ever been to Scotland? NEVER = nunca: I have never eaten sushi.", [
    "Have you ever been to Scotland?|been|went,be|Tu es déjà allé en Écosse ?|¿Has estado alguna vez en Escocia?",
    "I have never eaten sushi.|never|ever,yet|Je n'ai jamais mangé de sushis.|Nunca he comido sushi.",
    "Has she ever seen a whale?|seen|saw,see|Elle a déjà vu une baleine ?|¿Ha visto alguna vez una ballena?",
    "We have never been abroad.|never|ever,yet|Nous ne sommes jamais allés à l'étranger.|Nunca hemos estado en el extranjero.",
    "Have they ever climbed a mountain?|Have|Has,Did|Ils ont déjà escaladé une montagne ?|¿Han escalado alguna vez una montaña?",
    "He has never lost a match.|never|ever,yet|Il n'a jamais perdu un match.|Nunca ha perdido un partido.",
  ]),
  g("just-already-yet", "Just, already, yet|À l'instant, déjà, pas encore|Acabar de, ya, todavía", "⏱️", "JUST = à l'instant. ALREADY = déjà, dans une phrase affirmative. YET = déjà ou encore, à la FIN d'une question ou d'une négation.|JUST = ahora mismo. ALREADY = ya, en una frase afirmativa. YET = ya o todavía, al FINAL de una pregunta o de una negación.", [
    "I have just finished my homework.|just|yet,ever|Je viens de finir mes devoirs.|Acabo de terminar los deberes.",
    "Have you done your homework yet?|yet|just,never|Tu as déjà fait tes devoirs ?|¿Ya has hecho los deberes?",
    "She has already eaten.|already|yet,ever|Elle a déjà mangé.|Ya ha comido.",
    "We haven't seen the film yet.|yet|already,just|Nous n'avons pas encore vu le film.|Todavía no hemos visto la película.",
    "He has just left.|just|yet,ever|Il vient de partir.|Acaba de irse.",
    "I have already read this book.|already|yet,ever|J'ai déjà lu ce livre.|Ya he leído este libro.",
  ]),
  g("for-since", "For and since|Depuis|Desde, desde hace", "📆", "FOR + une durée (for five years, for a long time). SINCE + un point de départ (since Monday, since 2024).|FOR + una duración (for five years, for a long time). SINCE + un punto de partida (since Monday, since 2024).", [
    "I have lived here for five years.|for|since,ago|J'habite ici depuis cinq ans.|Vivo aquí desde hace cinco años.",
    "She has been ill since Monday.|since|for,ago|Elle est malade depuis lundi.|Está enferma desde el lunes.",
    "We have known Tom for a long time.|for|since,during|Nous connaissons Tom depuis longtemps.|Conocemos a Tom desde hace mucho tiempo.",
    "He has had this phone since 2024.|since|for,during|Il a ce téléphone depuis 2024.|Tiene este teléfono desde 2024.",
    "They have been friends for ten years.|for|since,ago|Ils sont amis depuis dix ans.|Son amigos desde hace diez años.",
    "I have been at this school since September.|since|for,during|Je suis dans cette école depuis septembre.|Estoy en este colegio desde septiembre.",
  ]),
  g("en-train", "I was doing|Ce qui était en train de se passer|Lo que estaba pasando", "🎥", "Pour dire ce qui ÉTAIT EN TRAIN de se passer : WAS / WERE + verbe en ING. I was watching TV when you called.|Para decir lo que ESTABA pasando: WAS / WERE + verbo en ING. I was watching TV when you called.", [
    "I was watching TV when you called.|was|were,am|Je regardais la télé quand tu as appelé.|Estaba viendo la tele cuando llamaste.",
    "They were playing football at five o'clock yesterday.|were|was,are|Ils jouaient au football hier à cinq heures.|Ayer a las cinco estaban jugando al fútbol.",
    "She was sleeping when the phone rang.|was|were,is|Elle dormait quand le téléphone a sonné.|Estaba durmiendo cuando sonó el teléfono.",
    "We were having dinner when he arrived.|were|was,are|Nous étions en train de dîner quand il est arrivé.|Estábamos cenando cuando llegó.",
    "What were you doing last night?|were|was,did|Qu'est-ce que tu faisais hier soir ?|¿Qué estabas haciendo anoche?",
    "It was raining when I got up.|was|were,is|Il pleuvait quand je me suis levé.|Estaba lloviendo cuando me levanté.",
  ]),
  g("si", "If it rains…|Si…, alors…|Si…, entonces…", "🌦️", "IF + présent, … WILL + verbe : If it rains, we will stay at home. Jamais « will » juste après IF.|IF + presente, … WILL + verbo: If it rains, we will stay at home. Nunca «will» justo después de IF.", [
    "If it rains, we will stay at home.|will|would,are|S'il pleut, nous resterons à la maison.|Si llueve, nos quedaremos en casa.",
    "If you study, you will pass the test.|will|would,did|Si tu travailles, tu réussiras le contrôle.|Si estudias, aprobarás el examen.",
    "If I see her, I will tell her.|see|will see,saw|Si je la vois, je lui dirai.|Si la veo, se lo diré.",
    "If we are late, the teacher will be angry.|are|will be,were|Si nous sommes en retard, le professeur sera fâché.|Si llegamos tarde, el profesor se enfadará.",
    "You will be tired if you go to bed late.|go|will go,went|Tu seras fatigué si tu te couches tard.|Estarás cansado si te acuestas tarde.",
    "If he doesn't hurry, he will miss the bus.|doesn't|won't,didn't|S'il ne se dépêche pas, il ratera le bus.|Si no se da prisa, perderá el autobús.",
  ]),
  g("qui-que", "Who, which, where|Qui, que, où|Que, donde", "🪢", "Pour préciser de qui ou de quoi on parle : WHO pour une personne, WHICH pour une chose, WHERE pour un lieu.|Para precisar de quién o de qué se habla: WHO para una persona, WHICH para una cosa, WHERE para un lugar.", [
    "The girl who lives next door is my friend.|who|which,where|La fille qui habite à côté est mon amie.|La chica que vive al lado es mi amiga.",
    "This is the book which I bought yesterday.|which|who,where|C'est le livre que j'ai acheté hier.|Este es el libro que compré ayer.",
    "That is the school where I learned to read.|where|who,which|C'est l'école où j'ai appris à lire.|Ese es el colegio donde aprendí a leer.",
    "A vet is a person who helps animals.|who|which,where|Un vétérinaire est une personne qui aide les animaux.|Un veterinario es una persona que ayuda a los animales.",
    "I lost the phone which my dad gave me.|which|who,where|J'ai perdu le téléphone que mon père m'a donné.|He perdido el teléfono que me dio mi padre.",
    "This is the park where we play football.|where|who,which|C'est le parc où nous jouons au football.|Este es el parque donde jugamos al fútbol.",
  ]),
  g("to-ou-ing", "To do or doing?|To ou -ing ?|¿To o -ing?", "🔧", "Après want, would like, decide : TO + verbe (I want to be a pilot). Après enjoy, love, don't mind : verbe en ING (she enjoys reading).|Después de want, would like, decide: TO + verbo (I want to be a pilot). Después de enjoy, love, don't mind: verbo en ING (she enjoys reading).", [
    "I want to be a pilot.|to be|being,be|Je veux être pilote.|Quiero ser piloto.",
    "She enjoys reading.|reading|to read,read|Elle aime lire.|Le gusta leer.",
    "We would like to visit Japan.|to visit|visiting,visit|Nous aimerions visiter le Japon.|Nos gustaría visitar Japón.",
    "He loves playing the guitar.|playing|play,plays|Il adore jouer de la guitare.|Le encanta tocar la guitarra.",
    "They decided to stay at home.|to stay|staying,stay|Ils ont décidé de rester à la maison.|Decidieron quedarse en casa.",
    "I don't mind helping you.|helping|to help,help|Ça ne me dérange pas de t'aider.|No me importa ayudarte.",
  ]),

  /* ---------- Écoute ---------- */
  e("deja", "Have you ever…?|Tu as déjà… ?|¿Alguna vez has…?", "🌍", [
    "M|Have you ever been abroad?|Tu es déjà allée à l'étranger ?|¿Has estado alguna vez en el extranjero?",
    "L|Yes, I have. I have been to Spain twice.|Oui. Je suis allée deux fois en Espagne.|Sí. He estado dos veces en España.",
    "M|Lucky you! I have never taken a plane.|Tu as de la chance ! Je n'ai jamais pris l'avion.|¡Qué suerte! Yo nunca he tomado un avión.",
    "L|Really? Have you ever ridden a horse?|Vraiment ? Tu es déjà monté à cheval ?|¿De verdad? ¿Has montado alguna vez a caballo?",
    "M|Yes, once. I fell off, but it was fun!|Oui, une fois. Je suis tombé, mais c'était drôle !|Sí, una vez. Me caí, ¡pero fue divertido!",
    "L|You should try again!|Tu devrais réessayer !|¡Deberías volver a intentarlo!",
  ], [["How many times has Lily been to Spain?|Combien de fois Lily est-elle allée en Espagne ?|¿Cuántas veces ha estado Lily en España?", ["Twice", "Once", "Never"]], ["What has Max never done?|Qu'est-ce que Max n'a jamais fait ?|¿Qué no ha hecho nunca Max?", ["Taken a plane", "Ridden a horse", "Been to school"]]]),
  e("plus-tard", "When I am older|Plus tard, je serai…|De mayor seré…", "🎓", [
    "L|What do you want to be when you are older?|Qu'est-ce que tu veux faire plus tard ?|¿Qué quieres ser de mayor?",
    "M|I want to be a vet, because I love animals.|Je veux être vétérinaire, parce que j'adore les animaux.|Quiero ser veterinario, porque me encantan los animales.",
    "L|That's a hard job. You have to study for a long time.|C'est un métier difficile. Il faut étudier longtemps.|Es un trabajo difícil. Hay que estudiar mucho tiempo.",
    "M|I know, but I don't mind studying. And you?|Je sais, mais étudier ne me dérange pas. Et toi ?|Lo sé, pero no me importa estudiar. ¿Y tú?",
    "L|I would like to be a journalist and travel a lot.|J'aimerais être journaliste et beaucoup voyager.|Me gustaría ser periodista y viajar mucho.",
    "M|Great! You can write about my animals.|Super ! Tu pourras écrire sur mes animaux.|¡Genial! Podrás escribir sobre mis animales.",
  ], [["What does Max want to be?|Que veut devenir Max ?|¿Qué quiere ser Max?", ["A vet", "A pilot", "A journalist"]], ["Why does Lily want to be a journalist?|Pourquoi Lily veut-elle être journaliste ?|¿Por qué quiere Lily ser periodista?", ["To travel a lot", "To earn money", "To help animals"]]]),
  e("club", "The green club|Le club nature|El club ecológico", "♻️", [
    "M|Our school has started a green club.|Notre école a lancé un club nature.|Nuestro colegio ha creado un club ecológico.",
    "L|What do you do in the club?|Qu'est-ce que vous faites dans ce club ?|¿Qué hacéis en el club?",
    "M|We recycle paper and plastic.|Nous recyclons le papier et le plastique.|Reciclamos papel y plástico.",
    "L|Have you cleaned the river yet?|Vous avez déjà nettoyé la rivière ?|¿Ya habéis limpiado el río?",
    "M|Not yet. We are going to do it on Saturday.|Pas encore. Nous allons le faire samedi.|Todavía no. Vamos a hacerlo el sábado.",
    "L|If it doesn't rain, I will come and help you.|S'il ne pleut pas, je viendrai vous aider.|Si no llueve, iré a ayudaros.",
  ], [["What does the club recycle?|Que recycle le club ?|¿Qué recicla el club?", ["Paper and plastic", "Phones", "Clothes"]], ["When are they going to clean the river?|Quand vont-ils nettoyer la rivière ?|¿Cuándo van a limpiar el río?", ["On Saturday", "Tomorrow", "Next year"]]]),
  e("orage", "The storm|L'orage|La tormenta", "⛈️", [
    "L|What were you doing at eight o'clock last night?|Qu'est-ce que tu faisais hier soir à huit heures ?|¿Qué estabas haciendo anoche a las ocho?",
    "M|I was doing my homework. Why?|Je faisais mes devoirs. Pourquoi ?|Estaba haciendo los deberes. ¿Por qué?",
    "L|There was a big storm. All the lights went out!|Il y a eu un gros orage. Toutes les lumières se sont éteintes !|Hubo una gran tormenta. ¡Se apagaron todas las luces!",
    "M|Yes! I was writing when everything went dark.|Oui ! J'étais en train d'écrire quand tout est devenu noir.|¡Sí! Estaba escribiendo cuando todo se quedó a oscuras.",
    "L|Were you scared?|Tu as eu peur ?|¿Te asustaste?",
    "M|No, but I haven't finished my homework!|Non, mais je n'ai pas fini mes devoirs !|No, ¡pero no he terminado los deberes!",
  ], [["What was Max doing at eight o'clock?|Que faisait Max à huit heures ?|¿Qué estaba haciendo Max a las ocho?", ["His homework", "Watching TV", "Sleeping"]], ["What happened?|Que s'est-il passé ?|¿Qué pasó?", ["The lights went out", "Max fell off a horse", "The school closed"]]]),

  /* ---------- Lecture ---------- */
  l("ecole-verte", "Our green school|Notre école verte|Nuestro colegio verde", "🌱", [
    "Our school has decided to help the planet.|Notre école a décidé d'aider la planète.|Nuestro colegio ha decidido ayudar al planeta.",
    "We have put three bins in every classroom to recycle paper, plastic and food.|Nous avons mis trois poubelles dans chaque classe pour recycler le papier, le plastique et la nourriture.|Hemos puesto tres cubos en cada clase para reciclar papel, plástico y comida.",
    "Since September, we have used less energy because we turn off the lights.|Depuis septembre, nous utilisons moins d'énergie parce que nous éteignons les lumières.|Desde septiembre gastamos menos energía porque apagamos las luces.",
    "Last week, my class cleaned the river near the school.|La semaine dernière, ma classe a nettoyé la rivière près de l'école.|La semana pasada mi clase limpió el río que hay cerca del colegio.",
    "We found bottles, bags and even an old bike!|Nous avons trouvé des bouteilles, des sacs et même un vieux vélo !|¡Encontramos botellas, bolsas y hasta una bici vieja!",
    "If everybody helps, the wildlife will come back.|Si tout le monde aide, les animaux sauvages reviendront.|Si todo el mundo ayuda, la fauna salvaje volverá.",
  ], [["How many bins are there in every classroom?", ["Three", "Two", "Ten"]], ["Why does the school use less energy?", ["They turn off the lights", "They close the school", "They recycle plastic"]], ["What did the class find in the river?", ["An old bike", "A phone", "A fish"]]]),
  l("metier-de-reve", "My dream job|Le métier de mes rêves|El trabajo de mis sueños", "🌉", [
    "My aunt is an engineer, and she has the best job in the world.|Ma tante est ingénieure, et elle a le plus beau métier du monde.|Mi tía es ingeniera y tiene el mejor trabajo del mundo.",
    "She builds bridges in many countries.|Elle construit des ponts dans de nombreux pays.|Construye puentes en muchos países.",
    "She has worked in Spain, in Japan and in Canada.|Elle a travaillé en Espagne, au Japon et au Canada.|Ha trabajado en España, en Japón y en Canadá.",
    "She says that maths is very important for her job.|Elle dit que les maths sont très importantes pour son métier.|Dice que las matemáticas son muy importantes para su trabajo.",
    "I have never been good at maths, but I am going to work harder.|Je n'ai jamais été bon en maths, mais je vais travailler davantage.|Nunca se me han dado bien las matemáticas, pero voy a esforzarme más.",
    "One day, I want to build a bridge which everybody will remember.|Un jour, je veux construire un pont dont tout le monde se souviendra.|Algún día quiero construir un puente que todo el mundo recuerde.",
  ], [["What is the aunt's job?", ["An engineer", "A pilot", "A teacher"]], ["Which subject is important for her job?", ["Maths", "History", "Art"]], ["What does the writer want to build?", ["A bridge", "A school", "A plane"]]]),
  l("course", "An unforgettable day|Une journée inoubliable|Un día inolvidable", "🏃", [
    "I have never forgotten the day of the school race.|Je n'ai jamais oublié le jour de la course de l'école.|Nunca he olvidado el día de la carrera del colegio.",
    "I was very nervous because I was not a fast runner.|J'étais très stressé parce que je ne courais pas vite.|Estaba muy nervioso porque no corría rápido.",
    "While I was running, I fell and hurt my knee.|Pendant que je courais, je suis tombé et je me suis fait mal au genou.|Mientras corría, me caí y me hice daño en la rodilla.",
    "I wanted to stop, but my friends were shouting my name.|Je voulais m'arrêter, mais mes amis criaient mon prénom.|Quería parar, pero mis amigos gritaban mi nombre.",
    "So I got up and I finished the race.|Alors je me suis relevé et j'ai fini la course.|Así que me levanté y terminé la carrera.",
    "I didn't win a prize, but I have never been so proud.|Je n'ai pas gagné de prix, mais je n'ai jamais été aussi fier.|No gané ningún premio, pero nunca he estado tan orgulloso.",
  ], [["How did the writer feel before the race?", ["Nervous", "Relaxed", "Bored"]], ["What happened during the race?", ["The writer fell", "The writer won", "It rained"]], ["Who was shouting?", ["The writer's friends", "The teacher", "The parents"]]]),
  l("message", "A message to a new friend|Un message à un nouvel ami|Un mensaje a un nuevo amigo", "✉️", [
    "Hi Sam! My name is Alex and I live in France.|Salut Sam ! Je m'appelle Alex et j'habite en France.|¡Hola, Sam! Me llamo Alex y vivo en Francia.",
    "I have studied English for three years.|J'étudie l'anglais depuis trois ans.|Estudio inglés desde hace tres años.",
    "I enjoy playing basketball and I have just started the guitar.|J'aime jouer au basket et je viens de commencer la guitare.|Me gusta jugar al baloncesto y acabo de empezar con la guitarra.",
    "I have never been to England, but I would like to visit London.|Je ne suis jamais allé en Angleterre, mais j'aimerais visiter Londres.|Nunca he estado en Inglaterra, pero me gustaría visitar Londres.",
    "What about you? Have you ever been to France?|Et toi ? Tu es déjà venu en France ?|¿Y tú? ¿Has estado alguna vez en Francia?",
    "If you come one day, I will show you my town.|Si tu viens un jour, je te montrerai ma ville.|Si vienes algún día, te enseñaré mi ciudad.",
  ], [["How long has Alex studied English?", ["For three years", "For one year", "Since Monday"]], ["What has Alex just started?", ["The guitar", "Basketball", "English"]], ["Which city would Alex like to visit?", ["London", "Paris", "Madrid"]]]),

  /* ---------- Parler ---------- */
  s("vecu", "My experiences|Ce que j'ai déjà fait|Lo que ya he hecho", "🧳", ["Have you ever been abroad?|Tu es déjà allé à l'étranger ?|¿Has estado alguna vez en el extranjero?", "I have never taken a plane.|Je n'ai jamais pris l'avion.|Nunca he tomado un avión.", "I have just finished my homework.|Je viens de finir mes devoirs.|Acabo de terminar los deberes.", "I have lived here for five years.|J'habite ici depuis cinq ans.|Vivo aquí desde hace cinco años.", "I want to be a vet.|Je veux être vétérinaire.|Quiero ser veterinario.", "If it rains, we will stay at home.|S'il pleut, nous resterons à la maison.|Si llueve, nos quedaremos en casa."]),
  s("recit", "Telling what happened|Raconter ce qui s'est passé|Contar lo que pasó", "🎙️", ["I was watching TV when you called.|Je regardais la télé quand tu as appelé.|Estaba viendo la tele cuando llamaste.", "What were you doing last night?|Qu'est-ce que tu faisais hier soir ?|¿Qué estabas haciendo anoche?", "I enjoy playing basketball.|J'aime jouer au basket.|Me gusta jugar al baloncesto.", "I would like to visit London.|J'aimerais visiter Londres.|Me gustaría visitar Londres.", "We should recycle paper and plastic.|Nous devrions recycler le papier et le plastique.|Deberíamos reciclar el papel y el plástico.", "I have never been so proud.|Je n'ai jamais été aussi fier.|Nunca he estado tan orgulloso."]),

  /* ================= Compléments du 28/12/2026 : 140 mots, 4 règles, 2 textes ================= */
  v("participes-2", "Known, given, spoken|Les participes passés 2|Los participios 2", "☑️", ["known|su, connu (de know)|sabido (de know)", "given|donné (de give)|dado (de give)", "spoken|parlé (de speak)|hablado (de speak)", "broken|cassé (de break)|roto (de break)", "fallen|tombé (de fall)|caído (de fall)", "forgotten|oublié (de forget)|olvidado (de forget)", "driven|conduit (de drive)|conducido (de drive)", "flown|volé (de fly)|volado (de fly)", "begun|commencé (de begin)|empezado (de begin)", "worn|porté (de wear)|llevado puesto (de wear)"]),
  v("proteger", "Protecting nature|Protéger la nature|Proteger la naturaleza", "🌊", ["the ocean|l'océan|el océano", "the air|l'air|el aire", "waste|le gaspillage|los residuos", "a bin|une poubelle|un cubo de basura", "to protect|protéger|proteger", "to pollute|polluer|contaminar", "to waste|gaspiller|malgastar", "global warming|le réchauffement climatique|el calentamiento global", "solar power|l'énergie solaire|la energía solar", "an endangered animal|un animal menacé|un animal en peligro"]),
  v("animaux", "Wild animals|Les animaux sauvages|Los animales salvajes", "🦊", ["a fox|un renard|un zorro", "an eagle|un aigle|un águila", "a deer|un cerf|un ciervo", "an owl|une chouette|un búho", "a squirrel|un écureuil|una ardilla", "a hedgehog|un hérisson|un erizo", "a bat|une chauve-souris|un murciélago", "a swan|un cygne|un cisne", "a lizard|un lézard|un lagarto", "a jellyfish|une méduse|una medusa"]),
  v("metiers-2", "More jobs|D'autres métiers|Más oficios", "🧑‍🔧", ["a hairdresser|un coiffeur|un peluquero", "a mechanic|un mécanicien|un mecánico", "a plumber|un plombier|un fontanero", "an electrician|un électricien|un electricista", "a shop assistant|un vendeur|un dependiente", "a dentist|un dentiste|un dentista", "an actor|un acteur|un actor", "a designer|un créateur, un designer|un diseñador", "a programmer|un développeur|un programador", "a baker|un boulanger|un panadero"]),
  v("travail", "At work|Au travail|En el trabajo", "🏢", ["a company|une entreprise|una empresa", "an office|un bureau (lieu de travail)|una oficina", "a boss|un patron|un jefe", "a colleague|un collègue|un compañero de trabajo", "a meeting|une réunion|una reunión", "a salary|un salaire|un sueldo", "an interview|un entretien|una entrevista", "to apply|postuler|solicitar un puesto", "to work|travailler|trabajar", "part-time|à temps partiel|a tiempo parcial"]),
  v("etudes", "Studying|Les études|Los estudios", "📚", ["a project|un exposé, un projet|un proyecto", "a presentation|une présentation|una presentación", "research|des recherches|la investigación", "notes|des notes de cours|los apuntes", "to revise|réviser|repasar", "to pass an exam|réussir un examen|aprobar un examen", "to explain|expliquer|explicar", "to practise|s'exercer|practicar", "a mistake|une erreur|un error", "progress|des progrès|el progreso"]),
  v("caractere", "Character|Le caractère|El carácter", "🧠", ["honest|honnête|honesto", "brave|courageux|valiente", "lazy|paresseux|perezoso", "polite|poli|educado", "rude|impoli|maleducado", "generous|généreux|generoso", "selfish|égoïste|egoísta", "patient|patient|paciente", "curious|curieux|curioso", "hard-working|travailleur|trabajador"]),
  v("reactions", "Reacting|Réagir|Reaccionar", "😄", ["to hope|espérer|tener esperanza", "to worry|s'inquiéter|preocuparse", "to laugh|rire|reír", "to cry|pleurer|llorar", "to smile|sourire|sonreír", "to shout|crier|gritar", "to complain|se plaindre|quejarse", "to apologise|s'excuser|disculparse", "to thank|remercier|dar las gracias", "to trust|faire confiance|confiar"]),
  v("forme", "A healthy lifestyle|Une vie saine|Una vida sana", "🥦", ["a diet|un régime alimentaire|una dieta", "exercise|l'exercice|el ejercicio", "stress|le stress|el estrés", "a habit|une habitude|un hábito", "junk food|la malbouffe|la comida basura", "fresh|frais (aliment)|fresco (alimento)", "to breathe|respirer|respirar", "to stretch|s'étirer|estirarse", "balanced|équilibré|equilibrado", "a routine|une routine|una rutina"]),
  v("monde", "The world|Le monde|El mundo", "🧭", ["a country|un pays|un país", "a capital city|une capitale|una capital", "a border|une frontière|una frontera", "a flag|un drapeau|una bandera", "a continent|un continent|un continente", "the north|le nord|el norte", "the south|le sud|el sur", "the east|l'est|el este", "the west|l'ouest|el oeste", "the population|la population|la población"]),
  v("jusqu-ici", "So far|Jusqu'ici|Hasta ahora", "⏳", ["just|à l'instant|ahora mismo", "yet|déjà, encore (en fin de phrase)|ya, todavía (al final)", "since|depuis (un moment précis)|desde", "recently|récemment|recientemente", "so far|jusqu'ici|hasta ahora", "once|une fois|una vez", "twice|deux fois|dos veces", "many times|de nombreuses fois|muchas veces", "for a long time|depuis longtemps|desde hace mucho tiempo", "ever|déjà (dans une question)|alguna vez"]),
  v("materiaux", "Materials|Les matériaux|Los materiales", "🪵", ["wood|le bois|la madera", "metal|le métal|el metal", "wool|la laine|la lana", "cotton|le coton|el algodón", "leather|le cuir|el cuero", "stone|la pierre|la piedra", "gold|l'or|el oro", "silver|l'argent (métal)|la plata", "cardboard|le carton|el cartón", "rubber|le caoutchouc|la goma"]),
  v("arts", "The arts|Les arts|Las artes", "🎭", ["a painting|un tableau|un cuadro", "a drawing|un dessin|un dibujo", "a novel|un roman|una novela", "a poem|un poème|un poema", "a play|une pièce de théâtre|una obra de teatro", "a band|un groupe de musique|un grupo de música", "a stage|une scène|un escenario", "an audience|un public|un público", "a performance|une représentation|una actuación", "an instrument|un instrument|un instrumento"]),
  v("idees", "Ideas and choices|Les idées et les choix|Las ideas y las decisiones", "💡", ["a chance|une chance|una oportunidad", "a risk|un risque|un riesgo", "a choice|un choix|una elección", "a solution|une solution|una solución", "a problem|un problème|un problema", "a reason|une raison|una razón", "a result|un résultat|un resultado", "an idea|une idée|una idea", "an example|un exemple|un ejemplo", "a difference|une différence|una diferencia"]),

  g("parfait-ou-passe", "Have done or did?|Present perfect ou prétérit ?|¿Present perfect o pasado?", "⚖️", "Avec un moment précis et terminé (yesterday, last year, two years ago) : le prétérit, I went. Sans moment précis, ou avec ever, never, already, since : HAVE + participe, I have been.|Con un momento concreto y terminado (yesterday, last year, two years ago): el pasado simple, I went. Sin momento concreto, o con ever, never, already, since: HAVE + participio, I have been.", [
    "We saw that film yesterday.|saw|have seen,see|Nous avons vu ce film hier.|Vimos esa película ayer.",
    "She has lived here since 2020.|has lived|lived,lives|Elle habite ici depuis 2020.|Vive aquí desde 2020.",
    "He broke his leg two years ago.|broke|has broken,breaks|Il s'est cassé la jambe il y a deux ans.|Se rompió la pierna hace dos años.",
    "Have you ever eaten snails?|eaten|ate,eat|Tu as déjà mangé des escargots ?|¿Has comido caracoles alguna vez?",
    "They arrived at six o'clock this morning.|arrived|have arrived,arrive|Ils sont arrivés à six heures ce matin.|Llegaron a las seis esta mañana.",
    "I went to Italy last summer.|went|have gone,have been|Je suis allé en Italie l'été dernier.|Fui a Italia el verano pasado.",
  ]),
  g("peut-etre", "Might and may|Peut-être|Quizá", "🎲", "MIGHT et MAY + verbe disent que c'est possible, mais pas sûr : It might rain = il va peut-être pleuvoir. Le verbe qui suit ne change jamais.|MIGHT y MAY + verbo dicen que es posible, pero no seguro: It might rain = quizá llueva. El verbo que sigue no cambia nunca.", [
    "It might rain later.|rain|rains,to rain|Il va peut-être pleuvoir tout à l'heure.|Quizá llueva más tarde.",
    "She may be late.|be|is,to be|Elle sera peut-être en retard.|Puede que llegue tarde.",
    "We might go to the ocean tomorrow.|go|going,went|Nous irons peut-être à l'océan demain.|Quizá vayamos al océano mañana.",
    "He may not come to the meeting.|come|comes,coming|Il ne viendra peut-être pas à la réunion.|Puede que no venga a la reunión.",
    "I might buy a new instrument.|buy|bought,buying|Je vais peut-être acheter un nouvel instrument.|Quizá me compre un instrumento nuevo.",
    "They may win the match.|win|wins,won|Ils vont peut-être gagner le match.|Puede que ganen el partido.",
  ]),
  g("demander-de", "Tell someone to…|Demander de faire|Pedir que haga", "📢", "Pour rapporter une consigne : TELL ou ASK + la personne + TO + verbe. She told me to wait. Pour une interdiction : NOT TO. He told me not to worry.|Para contar una orden: TELL o ASK + la persona + TO + verbo. She told me to wait. Para una prohibición: NOT TO. He told me not to worry.", [
    "The teacher told us to sit down.|to sit|sit,sitting|Le professeur nous a dit de nous asseoir.|El profesor nos dijo que nos sentáramos.",
    "Mum asked me to help her.|to help|help,helping|Maman m'a demandé de l'aider.|Mamá me pidió que la ayudara.",
    "I told him not to worry.|to worry|worry,worrying|Je lui ai dit de ne pas s'inquiéter.|Le dije que no se preocupara.",
    "She asked them to be quiet.|to be|be,being|Elle leur a demandé de se taire.|Les pidió que guardaran silencio.",
    "Dad told me to tidy my room.|to tidy|tidy,tidying|Papa m'a dit de ranger ma chambre.|Papá me dijo que ordenara mi habitación.",
    "My boss asked us to wait outside.|to wait|wait,waiting|Mon patron nous a demandé d'attendre dehors.|Mi jefe nos pidió que esperáramos fuera.",
  ]),
  g("ed-ou-ing", "Bored or boring?|Bored ou boring ?|¿Bored o boring?", "😴", "L'adjectif en ED dit ce qu'on RESSENT (I am bored = je m'ennuie). L'adjectif en ING dit ce qui PROVOQUE ce sentiment (the film is boring = le film est ennuyeux).|El adjetivo en ED dice lo que se SIENTE (I am bored = me aburro). El adjetivo en ING dice lo que PROVOCA ese sentimiento (the film is boring = la película es aburrida).", [
    "The film was boring.|boring|bored|Le film était ennuyeux.|La película era aburrida.",
    "I was bored during the meeting.|bored|boring|Je me suis ennuyé pendant la réunion.|Me aburrí durante la reunión.",
    "This novel is very interesting.|interesting|interested|Ce roman est très intéressant.|Esta novela es muy interesante.",
    "She is interested in science.|interested|interesting|Elle s'intéresse aux sciences.|Le interesan las ciencias.",
    "The result was surprising.|surprising|surprised|Le résultat était surprenant.|El resultado fue sorprendente.",
    "We were surprised by the result.|surprised|surprising|Nous avons été surpris par le résultat.|El resultado nos sorprendió.",
  ]),

  l("herissons", "Animals in danger|Des animaux en danger|Animales en peligro", "🦔", [
    "Many wild animals have lost their homes because forests have been cut down.|Beaucoup d'animaux sauvages ont perdu leur maison parce que des forêts ont été coupées.|Muchos animales salvajes han perdido su hogar porque se han talado bosques.",
    "In my region, hedgehogs have become very rare.|Dans ma région, les hérissons sont devenus très rares.|En mi región los erizos se han vuelto muy raros.",
    "Our class has decided to help them.|Notre classe a décidé de les aider.|Nuestra clase ha decidido ayudarlos.",
    "We have built ten small wooden houses and put them in the school garden.|Nous avons construit dix petites maisons en bois et nous les avons mises dans le jardin de l'école.|Hemos construido diez casitas de madera y las hemos puesto en el jardín del colegio.",
    "So far, two hedgehogs have moved in!|Jusqu'ici, deux hérissons s'y sont installés !|¡Hasta ahora se han instalado dos erizos!",
    "It is a small solution, but it might make a difference.|C'est une petite solution, mais elle changera peut-être les choses.|Es una solución pequeña, pero quizá se note la diferencia.",
  ], [["Why have many animals lost their homes?", ["Forests have been cut down", "It is too cold", "There are too many hedgehogs"]], ["What has the class built?", ["Small wooden houses", "A new garden", "A zoo"]], ["How many hedgehogs have moved in so far?", ["Two", "Ten", "None"]]]),
  l("premier-travail", "My brother's first job|Le premier travail de mon frère|El primer trabajo de mi hermano", "🥖", [
    "My brother has just got his first job: he works part-time in a bakery.|Mon frère vient de trouver son premier travail : il travaille à temps partiel dans une boulangerie.|Mi hermano acaba de conseguir su primer trabajo: trabaja a tiempo parcial en una panadería.",
    "Before the interview, he was very nervous.|Avant l'entretien, il était très stressé.|Antes de la entrevista estaba muy nervioso.",
    "The boss asked him to explain why he wanted the job.|Le patron lui a demandé d'expliquer pourquoi il voulait ce travail.|El jefe le pidió que explicara por qué quería el trabajo.",
    "He said that he was hard-working and that he loved bread!|Il a dit qu'il était travailleur et qu'il adorait le pain !|Dijo que era trabajador y que le encantaba el pan.",
    "He has to get up at five o'clock, which is exhausting.|Il doit se lever à cinq heures, ce qui est épuisant.|Tiene que levantarse a las cinco, lo cual es agotador.",
    "However, he is proud of his first salary, and we have never eaten so many cakes.|Pourtant, il est fier de son premier salaire, et nous n'avons jamais mangé autant de gâteaux.|Sin embargo, está orgulloso de su primer sueldo, y nunca hemos comido tantos pasteles.",
  ], [["Where does the brother work?", ["In a bakery", "In an office", "In a school"]], ["How did he feel before the interview?", ["Nervous", "Relaxed", "Bored"]], ["What time does he have to get up?", ["At five o'clock", "At seven o'clock", "At midday"]]]),
];
