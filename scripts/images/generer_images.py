"""
generer_images.py — Fabrique les images DESSINÉES des mots (public/images/mots/*.webp) et leur table
(src/contenus/images-3d.ts), à partir des Fluent Emoji de Microsoft (licence MIT).

STYLE (ADR-029, choix « 1B » de Mario du 25/12/2026) : la version « Color » (dessin vectoriel avec ombres), convertie en
512 px avec rsvg-convert. AVANT : la version « 3D », qui n'existe qu'en 256 px et devenait floue sur téléphone.
Le nom « images-3d.ts » est resté pour ne pas casser les imports : ce ne sont plus des images 3D.

POURQUOI : Mario veut de « vraies images » (fruits, légumes, couverts, objets du quotidien) au lieu des
emoji du système, qui changent d'un téléphone à l'autre. Les Fluent Emoji 3D sont des rendus réalistes,
homogènes, sous licence MIT, et téléchargeables depuis GitHub (ADR-009).

ÉTAPES (à refaire après chaque ajout de mot dans contenus/vocabulaire-decouverte.json) :
  1. git clone --depth 1 --filter=blob:none --sparse https://github.com/microsoft/fluentui-emoji.git <dossier>
     puis récupère les metadata.json : git sparse-checkout set --no-cone '/assets/*/metadata.json'
  2. npx tsx scripts/images/lister-emojis.ts > /tmp/mots-emoji.json   (mot → emoji choisi dans images.ts)
  3. python3 scripts/images/generer_images.py <dossier fluentui-emoji> /tmp/mots-emoji.json
     (le script récupère lui-même les PNG 3D nécessaires avec git sparse-checkout)
Un mot à plusieurs emoji (ex. famille 👩👨👧👧) donne une image composée, côte à côte.
Couleurs et chiffres ne passent pas par ici : ils sont dessinés (ImageMot.tsx).
"""
import io, json, os, re, subprocess, sys, unicodedata
import regex
from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SORTIE = os.path.join(RACINE, "public", "images", "mots")
TABLE = os.path.join(RACINE, "src", "contenus", "images-3d.ts")
ANIMAUX = {"cat": "🐈", "dog": "🐕", "rabbit": "🐇", "unicorn": "🦄", "wolf": "🐺", "fish": "🐟", "bee": "🐝", "butterfly": "🦋", "turtle": "🐢"}
# Mots sans emoji 3D à eux seuls : on découpe une moitié d'une image (la fourchette seule, le couteau de table seul).
DECOUPES = {"repas|fork": ("Fork and knife", "gauche"), "repas|knife": ("Fork and knife", "droite")}
COTE = 512  # côté des images produites (affichées jusqu'à 210 px, écrans de téléphone à 3 points par pixel)


def nom_fichier(cle: str) -> str:
    """'repas|teddy bear' -> 'repas-teddy-bear' (ASCII, sans accents ni ponctuation)."""
    s = unicodedata.normalize("NFKD", cle).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def main(fluent: str, liste: str) -> None:
    # Toutes les fiches metadata.json (pour retrouver le dossier de chaque emoji), sans les images.
    subprocess.run(["git", "-C", fluent, "sparse-checkout", "set", "--no-cone", "/assets/*/metadata.json"], check=True)
    glyphes = {}
    for d in os.listdir(os.path.join(fluent, "assets")):
        m = os.path.join(fluent, "assets", d, "metadata.json")
        if os.path.exists(m):
            g = json.load(open(m, encoding="utf-8")).get("glyph")
            if g:
                glyphes[g] = d
                glyphes[g.replace("️", "")] = d
    mots = json.load(open(liste, encoding="utf-8"))
    plan = {}
    for cle, emoji in mots.items():
        if emoji.startswith("ANIMAL:"):
            emoji = ANIMAUX[emoji[7:]]
        plan[cle] = [glyphes.get(gr) or glyphes[gr.replace("️", "")] for gr in regex.findall(r"\X", emoji)]
    dossiers = sorted({d for p in plan.values() for d in p})
    dossiers = sorted(set(dossiers) | {d for d, _ in DECOUPES.values()})
    motifs = "/assets/*/metadata.json\n" + "".join(f"/assets/{d}/Color/*\n/assets/{d}/Default/Color/*\n/assets/{d}/metadata.json\n" for d in dossiers)
    subprocess.run(["git", "-C", fluent, "sparse-checkout", "set", "--no-cone", "--stdin"], input=motifs, text=True, check=True)

    def png(d: str) -> Image.Image:
        """Le dessin « Color » (SVG) de l'emoji, converti en image de 2 × COTE (réduite ensuite : bords plus doux)."""
        for sous in ("Color", os.path.join("Default", "Color")):
            rep = os.path.join(fluent, "assets", d, sous)
            if os.path.isdir(rep):
                f = [x for x in os.listdir(rep) if x.endswith(".svg")][0]
                brut = subprocess.run(["rsvg-convert", "-w", str(COTE * 2), "-h", str(COTE * 2), os.path.join(rep, f)], check=True, capture_output=True).stdout
                return Image.open(io.BytesIO(brut)).convert("RGBA")
        raise FileNotFoundError(d)

    os.makedirs(SORTIE, exist_ok=True)
    table = {}
    for cle, parts in sorted(plan.items()):
        imgs = [png(d) for d in parts]
        if cle in DECOUPES:
            im = png(DECOUPES[cle][0])
            w, h = im.size
            moitie = im.crop((0, 0, w // 2, h) if DECOUPES[cle][1] == "gauche" else (w // 2, 0, w, h))
            out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            out.alpha_composite(moitie, ((w - moitie.width) // 2, 0))
            out = out.resize((COTE, COTE), Image.LANCZOS)
        elif len(imgs) == 1:
            out = imgs[0].resize((COTE, COTE), Image.LANCZOS)
        elif len(imgs) == 4:  # famille : 2 x 2
            t = COTE // 2
            out = Image.new("RGBA", (COTE, COTE), (0, 0, 0, 0))
            for i, im in enumerate(imgs):
                out.alpha_composite(im.resize((t, t), Image.LANCZOS), ((i % 2) * t, (i // 2) * t))
        else:  # côte à côte, centrées dans un carré
            t = COTE // len(imgs) if len(imgs) > 2 else int(COTE * 0.5)
            out = Image.new("RGBA", (COTE, COTE), (0, 0, 0, 0))
            x0 = (COTE - t * len(imgs)) // 2
            for i, im in enumerate(imgs):
                out.alpha_composite(im.resize((t, t), Image.LANCZOS), (x0 + i * t, (COTE - t) // 2))
        nom = nom_fichier(cle) + ".webp"
        out.save(os.path.join(SORTIE, nom), "WEBP", quality=88, method=6)
        table[cle] = nom
    with open(TABLE, "w", encoding="utf-8") as f:
        f.write("/**\n * images-3d.ts — FICHIER GÉNÉRÉ par scripts/images/generer_images.py : ne le modifie pas à la main.\n"
                " * « catégorie|mot anglais » → fichier dans public/images/mots/ (Fluent Emoji « Color », Microsoft, licence MIT).\n */\n")
        f.write("export const IMAGES_3D: Record<string, string> = " + json.dumps(table, ensure_ascii=False, indent=1) + ";\n")
    print(len(table), "images")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
