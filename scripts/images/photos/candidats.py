"""
candidats.py — ÉTAPE 1 des vraies photos (ADR-029, choix « 6D 7A 8A ») : pour chaque mot « concret », demande à
Pexels quelques photos candidates et fabrique des planches à regarder. AUCUNE photo n'entre dans l'appli ici.

POURQUOI PEXELS : licence qui autorise l'usage gratuit dans une appli publique, sans obligation de citer l'auteur ;
recherche par mots ; photos de qualité homogène. Il faut une clé gratuite (pexels.com/api), rangée par Mario dans
le secret GitHub PEXELS_API_KEY : elle n'est jamais écrite dans le dépôt ni dans un message.
LANCEMENT : par le workflow « Photos candidates » (.github/workflows/photos.yml), qui pousse le résultat sur la
branche `photos-candidats`. En local : PEXELS_API_KEY=… python3 scripts/images/photos/candidats.py <dossier de sortie>.

MOTS CONCERNÉS (≈ 150) : animaux, nourriture, vêtements, objets, maison, repas, transports, météo.
PAS le corps, la famille ni les émotions : une photo montrerait le visage ou le corps d'un inconnu (choix « 8A »).
SORTIE : <sortie>/<catégorie>/<mot>/<id>.jpg (petites images), <sortie>/candidats.json (id, auteur, page Pexels,
adresse de la grande image) et <sortie>/planches/<catégorie>-N.jpg (6 mots par planche, 6 photos par mot).
ÉTAPE 2 (à écrire au moment du choix) : pour chaque mot, UNE photo choisie à l'œil (pas de visage, pas de marque,
sujet seul et entier), détourée si la découpe est propre, enregistrée en 512 px dans public/images/photos/.
"""
import json, os, re, sys, time, urllib.parse, urllib.request
from io import BytesIO
from PIL import Image, ImageDraw

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
PAR_MOT = 6
# Ce qu'on ajoute à la recherche, par catégorie : un fond uni se détoure mieux ; « animal » évite les jouets.
SUFFIXE = {
    "fruits": "fruit white background", "legumes": "vegetable white background", "aliments": "food white background",
    "gouter": "white background", "repas": "white background", "objets": "white background", "vetements": "clothing white background",
    "animaux": "animal", "ferme": "farm animal", "sauvages": "wild animal", "mer": "sea animal", "petites-betes": "insect macro",
    "maison": "", "transports": "", "meteo": "",
}
# Recherches écrites à la main quand le mot seul donne autre chose (« bat », « glass »…).
REQUETES = {
    "meteo|sunny": "sunny blue sky", "meteo|rainy": "rain drops window", "meteo|cloudy": "cloudy sky", "meteo|snowy": "snow landscape",
    "meteo|windy": "wind trees", "meteo|hot": "hot sun desert", "meteo|cold": "ice frost", "meteo|rainbow": "rainbow sky",
    "repas|glass": "glass of water white background", "repas|cup": "cup white background", "repas|bowl": "empty bowl white background",
    "repas|breakfast": "breakfast table", "repas|lunch": "lunch plate", "repas|dinner": "dinner table",
    "objets|box": "cardboard box white background", "objets|ball": "ball toy white background", "objets|doll": "rag doll toy",
    "objets|phone": "old telephone white background", "gouter|sweets": "candy white background", "gouter|chips": "french fries",
    "aliments|chips": "french fries white background", "animaux|mouse": "mouse rodent animal", "animaux|unicorn": "unicorn toy",
    "maison|house": "house exterior", "maison|bath": "bathtub", "maison|key": "key white background", "transports|plane": "airplane sky",
    "transports|fire engine": "fire truck", "petites-betes|ladybird": "ladybug macro", "vetements|trousers": "pants clothing white background",
}


def chercher(cle: str, requete: str) -> list[dict]:
    url = "https://api.pexels.com/v1/search?" + urllib.parse.urlencode({"query": requete, "per_page": PAR_MOT, "orientation": "square"})
    for essai in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"Authorization": cle, "User-Agent": "my-little-english-world"}), timeout=30) as r:
                return json.load(r).get("photos", [])
        except Exception as e:  # limite de débit ou coupure : on attend et on réessaie
            print("  nouvel essai :", e, file=sys.stderr)
            time.sleep(20 * (essai + 1))
    return []


def main(sortie: str) -> None:
    cle = os.environ.get("PEXELS_API_KEY", "").strip()
    if not cle:
        sys.exit("PEXELS_API_KEY absente : crée la clé sur pexels.com/api et range-la dans les secrets GitHub.")
    vocabulaire = json.load(open(os.path.join(RACINE, "contenus", "vocabulaire-decouverte.json"), encoding="utf-8"))
    resultat, vignettes = {}, {}
    for cat in vocabulaire["categories"]:
        if cat["cle"] not in SUFFIXE:
            continue
        for mot in cat["mots"]:
            cle_mot = f'{cat["cle"]}|{mot["en"]}'
            requete = REQUETES.get(cle_mot) or f'{mot["en"]} {SUFFIXE[cat["cle"]]}'.strip()
            photos = chercher(cle, requete)
            dossier = os.path.join(sortie, cat["cle"], re.sub(r"[^a-z0-9]+", "-", mot["en"].lower()).strip("-"))
            os.makedirs(dossier, exist_ok=True)
            resultat[cle_mot] = {"requete": requete, "photos": []}
            vignettes[cle_mot] = []
            for p in photos:
                try:
                    with urllib.request.urlopen(urllib.request.Request(p["src"]["medium"], headers={"User-Agent": "my-little-english-world"}), timeout=30) as r:
                        im = Image.open(BytesIO(r.read())).convert("RGB")
                except Exception as e:
                    print("  image perdue :", e, file=sys.stderr)
                    continue
                im.thumbnail((360, 360))
                im.save(os.path.join(dossier, f'{p["id"]}.jpg'), quality=82)
                vignettes[cle_mot].append((p["id"], im))
                resultat[cle_mot]["photos"].append({"id": p["id"], "auteur": p.get("photographer"), "page": p.get("url"), "grande": p["src"].get("large2x") or p["src"].get("original"), "description": p.get("alt")})
            print(cle_mot, len(resultat[cle_mot]["photos"]))
            time.sleep(1.2)  # reste sous la limite de Pexels (200 recherches par heure)
    json.dump(resultat, open(os.path.join(sortie, "candidats.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    # Planches : 6 mots par image, une ligne par mot, le numéro de la photo écrit dessus.
    os.makedirs(os.path.join(sortie, "planches"), exist_ok=True)
    par_cat: dict[str, list[str]] = {}
    for cle_mot in vignettes:
        par_cat.setdefault(cle_mot.split("|")[0], []).append(cle_mot)
    for cat, mots in par_cat.items():
        for n in range(0, len(mots), 6):
            lot = mots[n:n + 6]
            planche = Image.new("RGB", (150 + PAR_MOT * 190, len(lot) * 200), "white")
            dessin = ImageDraw.Draw(planche)
            for ligne, cle_mot in enumerate(lot):
                dessin.text((6, ligne * 200 + 90), cle_mot.split("|")[1], fill="black")
                for col, (ident, im) in enumerate(vignettes[cle_mot]):
                    v = im.copy(); v.thumbnail((180, 180))
                    planche.paste(v, (150 + col * 190, ligne * 200 + 10))
                    dessin.text((154 + col * 190, ligne * 200 + 184), str(ident), fill="black")
            planche.save(os.path.join(sortie, "planches", f"{cat}-{n // 6 + 1}.jpg"), quality=80)
    print(len(resultat), "mots traités")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "photos-candidats")
