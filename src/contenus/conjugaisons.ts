/**
 * conjugaisons.ts — Les TABLEAUX DE CONJUGAISON du mémo (ADR-041, 30/12/2026, demande de Mario : « un mémo consultable
 * hors leçon : conjugaisons et règles déjà vues, avec recherche d'un mot »).
 *
 * Servent aux DEUX applis (Memo.tsx chez les petits, src/grands/Memo.tsx chez les grands). Un tableau n'apparaît que
 * lorsque la leçon de grammaire qui l'explique a été FAITE :
 *   - `petits` : clé d'une île de grammaire du niveau 5 (grammaire.ts, « g-etre »…) ;
 *   - `grands` : identifiants d'étapes de grammaire (contenu.ts, « p2-g-present »…) ; une seule faite suffit.
 * ÉCRITURE : une ligne = "anglais|français|espagnol". L'anglais est DIT par la voix enregistrée quand on touche la
 * ligne (scripts/voix/textes.ts lit ce fichier : refais les voix après un ajout). Verbes irréguliers : la ligne
 * anglaise donne les trois formes, « go, went, gone ».
 * RÈGLES : pas de barre « | » dans un texte ; un identifiant ne change jamais (il sert de clé d'affichage et de test) ;
 * les exemples reprennent les verbes et les tournures des leçons (HAVE GOT au palier 2, comme la leçon « Avoir »).
 * Le contenu n'a pas été relu par un professeur d'anglais (voir ADR-041, « Non vérifié »).
 */
export interface LigneConjugaison { en: string; fr: string; es: string }
export interface Tableau {
  id: string;
  titreEn: string;
  titreFr: string;
  titreEs: string;
  /** une phrase d'explication, dans la langue de la famille */
  note: { fr: string; es: string };
  lignes: LigneConjugaison[];
  petits?: string;
  grands: string[];
}

const t = (id: string, titres: string, note: string, grands: string[], lignes: string[], petits?: string): Tableau => {
  const [titreEn, titreFr, titreEs] = titres.split("|");
  const [fr, es] = note.split("|");
  return { id, titreEn, titreFr, titreEs, note: { fr, es }, grands, ...(petits ? { petits } : {}), lignes: lignes.map((l) => { const [en, f, e] = l.split("|"); return { en, fr: f, es: e }; }) };
};

export const TABLEAUX: Tableau[] = [
  t("be-present", "To be|Être|Ser o estar", "AM avec I, IS avec he, she, it, ARE avec tous les autres.|AM con I, IS con he, she, it, ARE con todos los demás.", ["p1-g-etre"], [
    "I am|je suis|yo soy", "you are|tu es|tú eres", "he is|il est|él es", "she is|elle est|ella es", "it is|c'est|es", "we are|nous sommes|nosotros somos", "they are|ils sont|ellos son",
  ], "g-etre"),
  t("like-present", "To like|Aimer|Gustar", "Au présent, le verbe prend un S avec he, she, it.|En presente, el verbo lleva una S con he, she, it.", ["p1-g-aime", "p2-g-present"], [
    "I like|j'aime|me gusta", "you like|tu aimes|te gusta", "he likes|il aime|a él le gusta", "she likes|elle aime|a ella le gusta", "we like|nous aimons|nos gusta", "they like|ils aiment|les gusta",
  ], "g-aime"),
  t("can", "Can|Savoir faire, pouvoir|Saber hacer, poder", "CAN ne change jamais, et le verbe qui suit non plus. Le contraire : CAN'T.|CAN no cambia nunca, y el verbo que sigue tampoco. Lo contrario: CAN'T.", ["p1-g-peut"], [
    "I can swim|je sais nager|yo sé nadar", "you can swim|tu sais nager|tú sabes nadar", "he can swim|il sait nager|él sabe nadar", "she can swim|elle sait nager|ella sabe nadar", "we can swim|nous savons nager|nosotros sabemos nadar", "they can swim|ils savent nager|ellos saben nadar", "I can't swim|je ne sais pas nager|yo no sé nadar",
  ], "g-peut"),
  t("present", "Present simple|Le présent|El presente", "Pour les habitudes et ce qui est toujours vrai. S avec he, she, it (ES après ch, sh, o).|Para las costumbres y lo que siempre es verdad. S con he, she, it (ES después de ch, sh, o).", ["p2-g-present"], [
    "I play|je joue|yo juego", "you play|tu joues|tú juegas", "he plays|il joue|él juega", "she plays|elle joue|ella juega", "we play|nous jouons|nosotros jugamos", "they play|ils jouent|ellos juegan", "he watches|il regarde|él mira", "she goes|elle va|ella va",
  ]),
  t("present-negatif", "Present simple: no|Le présent : dire non|El presente: decir que no", "DON'T devant le verbe ; DOESN'T avec he, she, it, et le verbe perd son S.|DON'T delante del verbo; DOESN'T con he, she, it, y el verbo pierde la S.", ["p2-g-negation"], [
    "I don't play|je ne joue pas|yo no juego", "you don't play|tu ne joues pas|tú no juegas", "he doesn't play|il ne joue pas|él no juega", "she doesn't play|elle ne joue pas|ella no juega", "we don't play|nous ne jouons pas|nosotros no jugamos", "they don't play|ils ne jouent pas|ellos no juegan",
  ]),
  t("present-question", "Present simple: questions|Le présent : poser une question|El presente: preguntar", "DO au début ; DOES avec he, she, it, et le verbe perd son S.|DO al principio; DOES con he, she, it, y el verbo pierde la S.", ["p2-g-questions"], [
    "Do I play?|est-ce que je joue ?|¿juego yo?", "Do you play?|est-ce que tu joues ?|¿juegas tú?", "Does he play?|est-ce qu'il joue ?|¿juega él?", "Does she play?|est-ce qu'elle joue ?|¿juega ella?", "Do we play?|est-ce que nous jouons ?|¿jugamos nosotros?", "Do they play?|est-ce qu'ils jouent ?|¿juegan ellos?",
  ]),
  t("present-continu", "Present continuous|En ce moment|Ahora mismo", "Ce qui se passe en ce moment : BE + verbe en -ING.|Lo que pasa ahora mismo: BE + verbo en -ING.", ["p2-g-continu"], [
    "I am playing|je suis en train de jouer|yo estoy jugando", "you are playing|tu es en train de jouer|tú estás jugando", "he is playing|il est en train de jouer|él está jugando", "she is playing|elle est en train de jouer|ella está jugando", "we are playing|nous sommes en train de jouer|nosotros estamos jugando", "they are playing|ils sont en train de jouer|ellos están jugando",
  ]),
  t("have-got", "Have got|Avoir|Tener", "HAVE GOT pour dire ce qu'on possède ; HAS GOT avec he, she, it.|HAVE GOT para decir lo que se tiene; HAS GOT con he, she, it.", ["p2-g-avoir"], [
    "I have got|j'ai|yo tengo", "you have got|tu as|tú tienes", "he has got|il a|él tiene", "she has got|elle a|ella tiene", "we have got|nous avons|nosotros tenemos", "they have got|ils ont|ellos tienen",
  ]),
  t("be-passe", "To be: past|Être au passé|Ser o estar en pasado", "WAS avec I, he, she, it ; WERE avec you, we, they.|WAS con I, he, she, it; WERE con you, we, they.", ["p3-g-etait"], [
    "I was|j'étais|yo era", "you were|tu étais|tú eras", "he was|il était|él era", "she was|elle était|ella era", "it was|c'était|era", "we were|nous étions|nosotros éramos", "they were|ils étaient|ellos eran",
  ]),
  t("passe", "Past simple|Le passé|El pasado", "Une action finie : verbe + ED, pareil pour toutes les personnes.|Una acción terminada: verbo + ED, igual para todas las personas.", ["p3-g-passe-ed"], [
    "I played|j'ai joué|yo jugué", "you played|tu as joué|tú jugaste", "he played|il a joué|él jugó", "she played|elle a joué|ella jugó", "we played|nous avons joué|nosotros jugamos", "they played|ils ont joué|ellos jugaron",
  ]),
  t("passe-negatif", "Past simple: no and questions|Le passé : dire non, poser une question|El pasado: decir que no, preguntar", "DIDN'T pour dire non, DID pour la question ; le verbe revient à sa forme simple.|DIDN'T para decir que no, DID para preguntar; el verbo vuelve a su forma simple.", ["p3-g-negation-passe", "p3-g-questions-passe"], [
    "I didn't play|je n'ai pas joué|yo no jugué", "he didn't play|il n'a pas joué|él no jugó", "they didn't play|ils n'ont pas joué|ellos no jugaron", "Did you play?|est-ce que tu as joué ?|¿jugaste?", "Did she play?|est-ce qu'elle a joué ?|¿jugó ella?", "Did they play?|est-ce qu'ils ont joué ?|¿jugaron ellos?",
  ]),
  t("irreguliers", "Irregular verbs|Les verbes irréguliers|Los verbos irregulares", "Trois formes à apprendre : le verbe, son passé, son participe passé.|Tres formas que hay que aprender: el verbo, su pasado, su participio.", ["p3-g-irreguliers"], [
    "be, was, been|être|ser, estar", "have, had, had|avoir|tener", "do, did, done|faire|hacer", "go, went, gone|aller|ir", "come, came, come|venir|venir", "see, saw, seen|voir|ver", "eat, ate, eaten|manger|comer", "drink, drank, drunk|boire|beber",
    "get, got, got|obtenir, recevoir|conseguir, recibir", "give, gave, given|donner|dar", "take, took, taken|prendre|tomar, coger", "make, made, made|fabriquer, faire|hacer, fabricar", "say, said, said|dire|decir", "tell, told, told|raconter, dire à quelqu'un|contar, decir a alguien", "know, knew, known|savoir, connaître|saber, conocer", "think, thought, thought|penser|pensar",
    "buy, bought, bought|acheter|comprar", "bring, brought, brought|apporter|traer", "find, found, found|trouver|encontrar", "read, read, read|lire|leer", "write, wrote, written|écrire|escribir", "speak, spoke, spoken|parler|hablar", "run, ran, run|courir|correr", "swim, swam, swum|nager|nadar",
    "sing, sang, sung|chanter|cantar", "sleep, slept, slept|dormir|dormir", "meet, met, met|rencontrer|conocer a alguien, quedar", "win, won, won|gagner|ganar", "lose, lost, lost|perdre|perder", "wear, wore, worn|porter (un vêtement)|llevar puesto", "put, put, put|mettre|poner", "leave, left, left|partir, laisser|irse, dejar",
    "feel, felt, felt|se sentir|sentirse", "hear, heard, heard|entendre|oír", "sit, sat, sat|s'asseoir|sentarse", "stand, stood, stood|être debout|estar de pie", "fly, flew, flown|voler (dans le ciel)|volar", "drive, drove, driven|conduire|conducir", "break, broke, broken|casser|romper", "forget, forgot, forgotten|oublier|olvidar",
  ]),
  t("going-to", "Going to|Ce qu'on a prévu|Lo que tenemos previsto", "Ce qu'on a décidé de faire : BE + GOING TO + verbe.|Lo que hemos decidido hacer: BE + GOING TO + verbo.", ["p4-g-going-to"], [
    "I am going to play|je vais jouer|yo voy a jugar", "you are going to play|tu vas jouer|tú vas a jugar", "he is going to play|il va jouer|él va a jugar", "she is going to play|elle va jouer|ella va a jugar", "we are going to play|nous allons jouer|nosotros vamos a jugar", "they are going to play|ils vont jouer|ellos van a jugar",
  ]),
  t("will", "Will|Le futur|El futuro", "WILL + verbe, pareil pour toutes les personnes. Le contraire : WON'T.|WILL + verbo, igual para todas las personas. Lo contrario: WON'T.", ["p4-g-will"], [
    "I will play|je jouerai|yo jugaré", "you will play|tu joueras|tú jugarás", "he will play|il jouera|él jugará", "she will play|elle jouera|ella jugará", "we will play|nous jouerons|nosotros jugaremos", "they will play|ils joueront|ellos jugarán", "I won't play|je ne jouerai pas|yo no jugaré",
  ]),
  t("modaux", "Must, should, could|Devoir, pouvoir|Deber, poder", "Ces petits verbes ne prennent jamais de S, et le verbe qui suit ne change pas.|Estos verbos nunca llevan S, y el verbo que sigue no cambia.", ["p4-g-must", "p4-g-should", "p4-g-could"], [
    "you must go|tu dois y aller|tienes que ir", "you mustn't go|tu ne dois pas y aller|no debes ir", "you should go|tu devrais y aller|deberías ir", "you shouldn't go|tu ne devrais pas y aller|no deberías ir", "I could swim|je savais nager|yo sabía nadar", "I couldn't swim|je ne savais pas nager|yo no sabía nadar", "Could you help me?|pourrais-tu m'aider ?|¿podrías ayudarme?",
  ]),
  t("parfait", "Present perfect|Ce qu'on a déjà fait|Lo que ya hemos hecho", "Sans dire quand : HAVE + participe passé ; HAS avec he, she, it.|Sin decir cuándo: HAVE + participio; HAS con he, she, it.", ["p5-g-deja-fait"], [
    "I have played|j'ai joué|yo he jugado", "you have played|tu as joué|tú has jugado", "he has played|il a joué|él ha jugado", "she has played|elle a joué|ella ha jugado", "we have played|nous avons joué|nosotros hemos jugado", "they have played|ils ont joué|ellos han jugado", "I have never played|je n'ai jamais joué|yo nunca he jugado",
  ]),
  t("passe-continu", "Past continuous|Ce qui était en train de se passer|Lo que estaba pasando", "WAS ou WERE + verbe en -ING.|WAS o WERE + verbo en -ING.", ["p5-g-en-train"], [
    "I was playing|j'étais en train de jouer|yo estaba jugando", "you were playing|tu étais en train de jouer|tú estabas jugando", "he was playing|il était en train de jouer|él estaba jugando", "she was playing|elle était en train de jouer|ella estaba jugando", "we were playing|nous étions en train de jouer|nosotros estábamos jugando", "they were playing|ils étaient en train de jouer|ellos estaban jugando",
  ]),
  t("would", "Would|Si j'avais…, je…|Si tuviera…, yo…", "Pour imaginer : IF + passé, puis WOULD + verbe.|Para imaginar: IF + pasado, y luego WOULD + verbo.", ["p6-g-si-javais"], [
    "I would play|je jouerais|yo jugaría", "you would play|tu jouerais|tú jugarías", "he would play|il jouerait|él jugaría", "she would play|elle jouerait|ella jugaría", "we would play|nous jouerions|nosotros jugaríamos", "they would play|ils joueraient|ellos jugarían", "I wouldn't play|je ne jouerais pas|yo no jugaría",
  ]),
  t("passif", "The passive|Le passif|La pasiva", "BE + participe passé, quand on ne dit pas qui fait l'action.|BE + participio, cuando no se dice quién hace la acción.", ["p6-g-passif"], [
    "it is made|c'est fabriqué|se fabrica", "they are made|ils sont fabriqués|se fabrican", "it was made|cela a été fabriqué|se fabricó", "they were made|ils ont été fabriqués|se fabricaron", "it will be made|ce sera fabriqué|se fabricará",
  ]),
  t("used-to", "Used to|Avant, je…|Antes, yo…", "Une habitude du passé, finie aujourd'hui : USED TO + verbe.|Una costumbre del pasado que ya terminó: USED TO + verbo.", ["p6-g-used-to"], [
    "I used to play|avant, je jouais|antes, yo jugaba", "you used to play|avant, tu jouais|antes, tú jugabas", "he used to play|avant, il jouait|antes, él jugaba", "she used to play|avant, elle jouait|antes, ella jugaba", "we used to play|avant, nous jouions|antes, nosotros jugábamos", "they used to play|avant, ils jouaient|antes, ellos jugaban", "I didn't use to play|avant, je ne jouais pas|antes, yo no jugaba",
  ]),
  t("plus-que-parfait", "Past perfect|Ce qui s'était passé avant|Lo que había pasado antes", "HAD + participe passé, pareil pour toutes les personnes.|HAD + participio, igual para todas las personas.", ["p6-g-plus-que-parfait"], [
    "I had played|j'avais joué|yo había jugado", "you had played|tu avais joué|tú habías jugado", "he had played|il avait joué|él había jugado", "she had played|elle avait joué|ella había jugado", "we had played|nous avions joué|nosotros habíamos jugado", "they had played|ils avaient joué|ellos habían jugado",
  ]),
];

/** Tableaux visibles chez les GRANDS : ceux dont une leçon est faite (ou tous si le parent a tout ouvert). */
export const tableauxGrands = (lecons: Record<string, number>, toutOuvert = false): Tableau[] => TABLEAUX.filter((x) => toutOuvert || x.grands.some((id) => (lecons[id] ?? 0) > 0));
/** Tableaux visibles chez les PETITS : ceux d'une île de grammaire commencée (leçons « <île>-<n°> »). */
export const tableauxPetits = (lecons: Record<string, number>, toutOuvert = false): Tableau[] =>
  TABLEAUX.filter((x) => x.petits && (toutOuvert || Object.keys(lecons).some((id) => id.startsWith(`${x.petits}-`) && lecons[id] > 0)));
