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
    # INCRÉMENTAL (26/12/2026) : on ne refabrique que les images absentes ; `--tout` refait tout (changement de style).
    ancienne = {}
    if os.path.exists(TABLE) and "--tout" not in sys.argv:
        ancienne = json.loads(open(TABLE, encoding="utf-8").read().split("= ", 1)[1].rstrip().rstrip(";"))
    plan = {}
    positions = {}  # cle -> "ON" | "UNDER" | "IN" : le premier dessin posé sur / sous / dans le second
    for cle, emoji in mots.items():
        if cle in ancienne and os.path.exists(os.path.join(SORTIE, ancienne[cle])):
            continue
        if emoji.startswith("ANIMAL:"):
            emoji = ANIMAUX[emoji[7:]]
        for prefixe in ("ON:", "UNDER:", "IN:"):
            if emoji.startswith(prefixe):
                positions[cle] = prefixe[:-1]
                emoji = emoji[len(prefixe):].replace("|", "")
        plan[cle] = [glyphes.get(gr) or glyphes[gr.replace("️", "")] for gr in regex.findall(r"\X", emoji)]
    dossiers = sorted({d for p in plan.values() for d in p})
    dossiers = sorted(set(dossiers) | {d for d, _ in DECOUPES.values()})
    motifs = "/assets/*/metadata.json\n" + "".join(f"/assets/{d}/Color/*\n/assets/{d}/Default/Color/*\n/assets/{d}/Flat/*\n/assets/{d}/Default/Flat/*\n/assets/{d}/metadata.json\n" for d in dossiers)
    subprocess.run(["git", "-C", fluent, "sparse-checkout", "set", "--no-cone", "--stdin"], input=motifs, text=True, check=True)

    def png(d: str) -> Image.Image:
        """Le dessin « Color » (SVG) de l'emoji, converti en image de 2 × COTE (réduite ensuite : bords plus doux)."""
        # « Color » d'abord ; quelques dessins (parapluie…) font échouer rsvg-convert (« NoMemory », filtres SVG) :
        # on essaie alors plus petit, puis la version « Flat » du même emoji (aplats, sans filtre).
        for sous in ("Color", os.path.join("Default", "Color"), "Flat", os.path.join("Default", "Flat")):
            rep = os.path.join(fluent, "assets", d, sous)
            if not os.path.isdir(rep):
                continue
            f = [x for x in os.listdir(rep) if x.endswith(".svg")][0]
            for cote in (COTE * 2, COTE):
                r = subprocess.run(["rsvg-convert", "-w", str(cote), "-h", str(cote), os.path.join(rep, f)], capture_output=True)
                if r.returncode == 0:
                    if sous.endswith("Flat"):
                        print("version Flat utilisée pour", d)
                    return Image.open(io.BytesIO(r.stdout)).convert("RGBA").resize((COTE * 2, COTE * 2), Image.LANCZOS)
        raise FileNotFoundError(d)

    os.makedirs(SORTIE, exist_ok=True)
    table = {c: f for c, f in ancienne.items() if c in mots}
    cache = {}
    for cle, parts in sorted(plan.items()):
        for d in parts:
            if d not in cache:
                cache[d] = png(d)
        imgs = [cache[d] for d in parts]
        if cle in positions:
            # Scène de position (niveau 2, « Where is it? ») : un petit dessin et un grand, placés l'un par rapport à l'autre.
            petit, grand = imgs
            out = Image.new("RGBA", (COTE, COTE), (0, 0, 0, 0))
            g, pt = int(COTE * 0.62), int(COTE * 0.4)
            if positions[cle] == "ON":
                out.alpha_composite(grand.resize((g, g), Image.LANCZOS), ((COTE - g) // 2, COTE - g))
                out.alpha_composite(petit.resize((pt, pt), Image.LANCZOS), ((COTE - pt) // 2, int(COTE * 0.06)))
            elif positions[cle] == "UNDER":
                out.alpha_composite(grand.resize((g, g), Image.LANCZOS), ((COTE - g) // 2, 0))
                out.alpha_composite(petit.resize((pt, pt), Image.LANCZOS), ((COTE - pt) // 2, COTE - pt))
            else:  # IN : le petit dépasse du haut du grand, le bas du grand passe devant
                g = int(COTE * 0.7)
                bas = grand.resize((g, g), Image.LANCZOS)
                out.alpha_composite(bas, ((COTE - g) // 2, COTE - g))
                out.alpha_composite(petit.resize((pt, pt), Image.LANCZOS), ((COTE - pt) // 2, int(COTE * 0.2)))
                devant = bas.crop((0, int(g * 0.5), g, g))
                out.alpha_composite(devant, ((COTE - g) // 2, COTE - g + int(g * 0.5)))
        elif cle in DECOUPES:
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
        elif len(imgs) > 4:  # 5 à 9 dessins (niveau 2, « How many? ») : en grille, pour pouvoir les compter
            cols = 3 if len(imgs) > 4 else 2
            if len(imgs) == 8:
                cols = 4
            lignes = -(-len(imgs) // cols)
            t = COTE // max(cols, lignes)
            out = Image.new("RGBA", (COTE, COTE), (0, 0, 0, 0))
            y0 = (COTE - t * lignes) // 2
            for i, im in enumerate(imgs):
                dans_ligne = min(cols, len(imgs) - (i // cols) * cols)
                x0 = (COTE - t * dans_ligne) // 2
                out.alpha_composite(im.resize((t, t), Image.LANCZOS), (x0 + (i % cols) * t, y0 + (i // cols) * t))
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
