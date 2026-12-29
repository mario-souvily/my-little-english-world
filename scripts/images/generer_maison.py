"""
generer_maison.py — Fabrique les dessins de la MAISON du compagnon (public/images/maison/<id>.webp) : accessoires,
meubles, pièces, petits amis, maisons (ADR-040, 29/12/2026).

POURQUOI : jusqu'au 29/12/2026 la maison affichait l'emoji du SYSTÈME. Il changeait d'un téléphone à l'autre et
les emoji récents (toboggan, bulles, cabane, miroir) manquent sur les Android d'avant 2021 : l'enfant voyait un
carré vide. Maintenant chaque objet a son dessin, le même partout : Fluent Emoji « Color » de Microsoft (licence
MIT), comme les images des mots (scripts/images/generer_images.py, ADR-029).

ÉTAPES (à refaire après chaque ajout dans src/metier/recompenses.ts) :
  1. git clone --depth 1 --filter=blob:none --sparse https://github.com/microsoft/fluentui-emoji.git <dossier>
  2. npx tsx scripts/images/lister-maison.ts > /tmp/maison-emoji.json
  3. python3 scripts/images/generer_maison.py <dossier fluentui-emoji> /tmp/maison-emoji.json
Le fichier porte l'IDENTIFIANT de l'objet (a-bow.webp, m-sofa.webp, f-chick.webp, h-castle.webp) : recompenses.ts
le retrouve sans table (imageMaison). tests/recompenses.test.ts échoue si un dessin manque.
Taille : 256 px (affichés jusqu'à 135 px ; assez net sur un écran à 2 points par pixel, léger pour l'APK).
"""
import io, json, os, subprocess, sys
from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SORTIE = os.path.join(RACINE, "public", "images", "maison")
COTE = 256


def main(fluent: str, liste: str) -> None:
    subprocess.run(["git", "-C", fluent, "sparse-checkout", "set", "--no-cone", "/assets/*/metadata.json"], check=True)
    glyphes = {}
    for d in os.listdir(os.path.join(fluent, "assets")):
        m = os.path.join(fluent, "assets", d, "metadata.json")
        if os.path.exists(m):
            g = json.load(open(m, encoding="utf-8")).get("glyph")
            if g:
                glyphes[g] = d
                glyphes[g.replace("\ufe0f", "")] = d
    objets = json.load(open(liste, encoding="utf-8"))
    plan = {ident: glyphes.get(e) or glyphes[e.replace("\ufe0f", "")] for ident, e in objets.items()}
    motifs = "/assets/*/metadata.json\n" + "".join(f"/assets/{d}/Color/*\n/assets/{d}/Default/Color/*\n/assets/{d}/Flat/*\n/assets/{d}/Default/Flat/*\n" for d in sorted(set(plan.values())))
    subprocess.run(["git", "-C", fluent, "sparse-checkout", "set", "--no-cone", "--stdin"], input=motifs, text=True, check=True)
    os.makedirs(SORTIE, exist_ok=True)
    for ident, d in sorted(plan.items()):
        image = None
        # « Color » d'abord ; si rsvg-convert échoue (filtres SVG trop lourds), la version « Flat » du même emoji.
        for sous in ("Color", os.path.join("Default", "Color"), "Flat", os.path.join("Default", "Flat")):
            rep = os.path.join(fluent, "assets", d, sous)
            if not os.path.isdir(rep):
                continue
            f = [x for x in os.listdir(rep) if x.endswith(".svg")][0]
            r = subprocess.run(["rsvg-convert", "-w", str(COTE * 2), "-h", str(COTE * 2), os.path.join(rep, f)], capture_output=True)
            if r.returncode == 0:
                if sous.endswith("Flat"):
                    print("version Flat utilisée pour", ident, d)
                image = Image.open(io.BytesIO(r.stdout)).convert("RGBA").resize((COTE, COTE), Image.LANCZOS)
                break
        if image is None:
            raise FileNotFoundError(f"{ident} : {d}")
        image.save(os.path.join(SORTIE, ident + ".webp"), "WEBP", quality=88, method=6)
    # Ménage : un dessin dont l'objet n'existe plus est retiré.
    for f in os.listdir(SORTIE):
        if f.endswith(".webp") and f[:-5] not in plan:
            os.remove(os.path.join(SORTIE, f))
    print(len(plan), "dessins dans", SORTIE)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
