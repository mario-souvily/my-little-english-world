"""
generer_voix.py — Fabrique les VOIX ENREGISTRÉES de l'appli (public/voix/*.mp3) et leur table
(src/contenus/voix-enregistrees.json), à partir de la liste produite par scripts/voix/textes.ts (ADR-031).

POURQUOI : la synthèse vocale du téléphone change d'un appareil à l'autre et sonne parfois comme un robot. Mario ne
veut pas enregistrer les mots lui-même. On génère donc UNE FOIS, sur l'ordinateur, tous les mots et toutes les
phrases avec une voix de synthèse neuronale libre, puis on embarque les fichiers : même voix partout, hors ligne.

VOIX : Piper (logiciel libre, MIT), modèle « en_GB-aru-medium » (anglais britannique, 12 locuteurs), entraîné sur le
corpus ARU de l'université de Liverpool, licence CC BY 4.0 → il faut CRÉDITER (page Crédits de l'appli).
  - voix principale : locutrice n° 6 (voix de femme) ; Max (dialogues) : locuteur n° 3 (voix d'homme).
CHOIX DU MODÈLE (essais du 26/12/2026, 30 mots isolés, vérifiés par reconnaissance vocale) : Kokoro (bf_emma) 18/30
avec des bruits parasites au début des mots courts ; Piper cori 18/30, ljspeech 20/30, vctk 21/30, alba 28/30 (accent
écossais), kristin 27/30 (américaine), aru n° 3 : 29/30, aru n° 6 : 28/30. NE CHANGE PAS de voix sans refaire ces essais.

CONTRÔLE DE CHAQUE FICHIER (« générer puis vérifier ») : chaque enregistrement est réécouté par un logiciel de
reconnaissance vocale (Whisper). S'il n'entend pas le bon texte, on refait une prise (jusqu'à 5, avec de légères
variations). Les textes jamais reconnus sont listés dans scripts/voix/rapport.json avec ce qui a été entendu : un
mot isolé d'une demi-seconde est difficile à reconnaître même dit par une personne, donc « non reconnu » ne veut pas
dire « faux » ; ces fichiers sont gardés (meilleure prise) et signalés.

USAGE (à refaire après tout changement d'un texte anglais ; ne refait que ce qui manque, `--tout` refait tout) :
  pip install piper-tts faster-whisper soundfile scipy
  npx tsx scripts/voix/textes.ts > /tmp/textes-voix.json
  python3 scripts/voix/generer_voix.py <dossier contenant en_GB-aru-medium.onnx et .onnx.json> /tmp/textes-voix.json
FICHIERS : mp3 mono 22 kHz 48 kb/s, silences coupés, volume normalisé ; nom = empreinte du texte (12 caractères).
"""
import difflib, hashlib, json, os, re, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from piper import PiperVoice
from piper.config import SynthesisConfig
from faster_whisper import WhisperModel

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SORTIE = os.path.join(RACINE, "public", "voix")
TABLE = os.path.join(RACINE, "src", "contenus", "voix-enregistrees.json")
RAPPORT = os.path.join(RACINE, "scripts", "voix", "rapport.json")
LOCUTEURS = {"f": 6, "m": 3}
# Si la voix prévue n'est pas reconnue après toutes ses prises (mots courts surtout), on essaie les autres voix du même
# modèle : mieux vaut un mot bien dit par une voix voisine qu'un mot douteux. Le rapport note la voix utilisée.
SECOURS = {"f": [0, 11, 10, 3], "m": [7, 8, 9, 6]}
PRISES = 5

NOMBRES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split()
# Dizaines : la reconnaissance vocale écrit « 50 » pour « fifty » et « £20 » pour « twenty pounds » (ajout du 28/12/2026).
DIZAINES = {21: "twenty one", 30: "thirty", 40: "forty", 50: "fifty", 60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety", 100: "a hundred", 1000: "a thousand"}
RANGS = {"1st": "first", "2nd": "second", "3rd": "third", "4th": "fourth", "5th": "fifth", "6th": "sixth", "7th": "seventh", "8th": "eighth", "9th": "ninth"}
# Ce que la reconnaissance vocale peut écrire pour un mot juste (homophones, orthographe américaine, lettres).
EQUIVALENTS = {
    "mommy": "mummy", "son": "sun", "be": "bee", "read": "red", "nos": "nose", "knows": "nose", "ate": "eight", "won": "one", "years": "ears",
    "bred": "bread", "icecream": "ice cream", "color": "colour", "colors": "colours", "gray": "grey", "tshirt": "t shirt", "yoyo": "yo yo", "pyjamas": "pajamas",
    "to": "two", "too": "two", "for": "four", "pair": "pear", "meet": "meat", "i": "eye", "no": "no", "know": "no", "see": "sea", "flour": "flower",
    # Ajouts du 28/12/2026 pour My English World : homophones des verbes au passé et orthographe américaine.
    "knew": "new", "wore": "war", "flew": "flu", "heard": "herd", "sent": "cent", "scent": "cent", "wood": "would", "piece": "peas", "weight": "wait",
    "week": "weak", "hour": "our", "steak": "stake", "brake": "break", "rode": "road", "sale": "sail", "write": "right", "buy": "by", "bye": "by",
    "theater": "theatre", "harbor": "harbour", "yogurt": "yoghurt", "liter": "litre", "practice": "practise", "apologize": "apologise", "organized": "organised",
    "rumor": "rumour", "neighbor": "neighbour", "neighborhood": "neighbourhood", "center": "centre", "favorite": "favourite", "omelet": "omelette", "jewelry": "jewellery",
    "o": "owe", "oh": "owe", "alita": "a litre",
    "byebye": "bye bye", "goodbye": "good bye", "ok": "okay", "mum": "mum", "hi": "high", "plain": "plane", "bare": "bear", "hare": "hair", "tee": "tea", "ant": "aunt", "peace": "peas", "aww": "are", "ah": "are", "r": "are", "sisses": "scissors", "scissor": "scissors",
}
LETTRES = {"a": "a ay eh hey", "b": "b bee be", "c": "c see sea", "d": "d dee", "e": "e ee he", "f": "f eff ef", "g": "g gee jee", "h": "h aitch age hch", "i": "i eye aye",
           "j": "j jay", "k": "k kay okay", "l": "l el elle", "m": "m em am", "n": "n en and an", "o": "o oh", "p": "p pee pea", "q": "q queue cue", "r": "r are ah",
           "s": "s es as", "t": "t tea tee", "u": "u you", "v": "v vee", "w": "w double u doubleu", "x": "x ex", "y": "y why", "z": "z zed zee set said zet"}


def normaliser(t: str) -> str:
    t = t.lower().replace("’", "'").replace("-", " ")
    t = re.sub(r"(?<=\d),(?=\d)", "", t)  # « 1,000 » → « 1000 »
    t = re.sub(r"\b(\d)(st|nd|rd|th)\b", lambda m: RANGS.get(m.group(), m.group()), t)  # « the 1st » → « the first »
    t = re.sub(r"£(\d+)", r"\1 pounds", t)
    t = re.sub(r"\d+", lambda m: NOMBRES[int(m.group())] if int(m.group()) < len(NOMBRES) else DIZAINES.get(int(m.group()), m.group()), t)
    t = re.sub(r"[^a-z0-9 ]", "", t)
    mots = [EQUIVALENTS.get(m, m) for m in t.split()]
    return " ".join(mots)


def reconnu(attendu: str, entendu: str) -> float:
    """1.0 = le texte entendu est le bon ; sinon un score de ressemblance entre 0 et 1."""
    a, e = normaliser(attendu), normaliser(entendu)
    if len(attendu.strip()) == 1 and attendu.strip().isalpha():
        return 1.0 if re.sub(r"[^a-z ]", "", entendu.lower()).strip() in LETTRES[attendu.strip().lower()].split() + [f"the {x}" for x in LETTRES[attendu.strip().lower()].split()] else 0.0
    if a == e or a.replace(" ", "") == e.replace(" ", ""):
        return 1.0
    return difflib.SequenceMatcher(None, a, e).ratio()


# Sigles à épeler : le moteur lirait « PE » comme un mot (« pi »). Clé = texte de l'appli, valeur = texte donné au moteur.
A_EPELER = {"PE": "P. E."}


def pour_la_voix(texte: str) -> str:
    """Le texte donné au moteur : sans « … », et un point final pour qu'un mot isolé soit dit comme une phrase finie."""
    t = A_EPELER.get(texte.strip(), texte).replace("…", "").strip()
    if len(t) > 1 and t[-1] not in ".!?":
        t += "."
    return t[0].upper() + t[1:] if len(t) > 1 else t


def nettoyer(a: np.ndarray, sr: int) -> np.ndarray:
    """Coupe les silences du début et de la fin (en gardant 60 ms) et met le volume au même niveau partout."""
    n = max(1, int(sr * 0.01))
    energie = np.sqrt(np.convolve(a ** 2, np.ones(n) / n, "same"))
    actif = np.where(energie > 0.008)[0]
    if len(actif):
        marge = int(sr * 0.06)
        a = a[max(0, actif[0] - marge): min(len(a), actif[-1] + marge)]
    crete = float(np.max(np.abs(a))) or 1.0
    return (a / crete * 0.84).astype("float32")


def main(dossier: str, liste: str) -> None:
    textes = json.load(open(liste, encoding="utf-8"))
    table = {} if "--tout" in sys.argv or not os.path.exists(TABLE) else json.load(open(TABLE, encoding="utf-8"))
    rapport = {} if "--tout" in sys.argv or not os.path.exists(RAPPORT) else json.load(open(RAPPORT, encoding="utf-8"))
    os.makedirs(SORTIE, exist_ok=True)
    voix = PiperVoice.load(os.path.join(dossier, "en_GB-aru-medium.onnx"))
    sr = voix.config.sample_rate
    fin = WhisperModel("small.en", device="cpu", compute_type="int8")
    rapide = WhisperModel("base.en", device="cpu", compute_type="int8")

    def ecouter(a: np.ndarray, attendu: str) -> tuple[float, str]:
        """Réécoute en deux temps : le petit modèle (rapide) d'abord ; s'il n'entend pas le bon texte, le grand tranche."""
        silence = np.zeros(sr // 3, dtype="float32")
        son = resample_poly(np.concatenate([silence, a, silence]), 16000, sr).astype("float32")
        meilleur = (-1.0, "")
        for modele in (rapide, fin):
            seg, _ = modele.transcribe(son, language="en", beam_size=2, without_timestamps=True, condition_on_previous_text=False)
            entendu = " ".join(x.text.strip() for x in seg)
            score = reconnu(attendu, entendu)
            if score > meilleur[0]:
                meilleur = (score, entendu)
            if score >= 1.0:
                break
        return meilleur

    AUTRES = os.path.join(RACINE, "scripts", "voix", "autres-voix.json")  # texte → n° du locuteur de secours utilisé
    autres = {} if "--tout" in sys.argv or not os.path.exists(AUTRES) else json.load(open(AUTRES, encoding="utf-8"))
    voulues = set()
    faits = 0
    for n, e in enumerate(textes):
        texte, qui, sorte = e["texte"], e["voix"], e["sorte"]
        cle = texte if qui == "f" else f"{qui}|{texte}"
        voulues.add(cle)
        if cle in table and os.path.exists(os.path.join(SORTIE, table[cle] + ".mp3")):
            continue
        court = len(texte.split()) <= 3
        lenteur = 1.22 if sorte == "mot" else 1.12 if sorte == "phrase" else 1.08  # plus lent pour un mot seul
        meilleur = (-1.0, None, "")
        seuil = 1.0 if court else 0.9
        autre = None
        essais = [(LOCUTEURS[qui], p) for p in range(PRISES if court else 3)] + [(l, p) for l in SECOURS[qui] for p in range(2)]
        for locuteur, prise in essais:
            cfg = SynthesisConfig(speaker_id=locuteur, length_scale=lenteur + 0.04 * (prise % 3), noise_scale=0.45 + 0.08 * prise, noise_w_scale=0.6 + 0.08 * prise)
            a = nettoyer(np.concatenate([c.audio_float_array for c in voix.synthesize(pour_la_voix(texte), cfg)]), sr)
            score, entendu = ecouter(a, texte)
            # Une voix de secours n'est retenue que si elle est RECONNUE ; sinon on garde la meilleure prise de la voix prévue.
            if (locuteur == LOCUTEURS[qui] and score > meilleur[0]) or score >= seuil:
                meilleur = (score, a, entendu)
                autre = locuteur if locuteur != LOCUTEURS[qui] else None
            if score >= seuil:
                break
        score, a, entendu = meilleur
        nom = hashlib.sha1(cle.encode("utf-8")).hexdigest()[:12]
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            sf.write(tmp.name, a, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp.name, "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "48k", os.path.join(SORTIE, nom + ".mp3")], check=True)
        os.unlink(tmp.name)
        table[cle] = nom
        if score >= seuil:
            rapport.pop(cle, None)
            if autre is not None:
                autres[cle] = autre
        else:
            rapport[cle] = {"entendu": entendu, "score": round(score, 2)}
        faits += 1
        if faits % 20 == 0:
            json.dump(table, open(TABLE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
            json.dump(rapport, open(RAPPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
            print(f"{n + 1}/{len(textes)} · {len(rapport)} à réécouter", flush=True)
    # Ménage : les textes qui ne sont plus dits par l'appli perdent leur fichier.
    for cle in [c for c in table if c not in voulues]:
        f = os.path.join(SORTIE, table.pop(cle) + ".mp3")
        if os.path.exists(f):
            os.unlink(f)
        rapport.pop(cle, None)
    json.dump(table, open(TABLE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    json.dump(rapport, open(RAPPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
    json.dump({c: v for c, v in autres.items() if c in table}, open(AUTRES, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
    print(f"FINI : {len(table)} enregistrements, {faits} nouveaux, {len(rapport)} non reconnus (scripts/voix/rapport.json)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
