"""
icones.py — Fabrique l'icône et l'écran de démarrage de MY ENGLISH WORLD (appli des 9-15 ans, ADR-039) dans
`android-grands/res/`, à partir de store/sources/my-english-world.svg (bulle « Hi! », dessin original).

POURQUOI un dossier à part : le dépôt n'a qu'UN projet Android (celui de My Little English World). Pour construire
la deuxième appli, scripts/grands/preparer-android.mjs copie `android-grands/res/` par-dessus les ressources du
projet, juste avant la compilation (workflow apk.yml). Les fichiers gardent donc EXACTEMENT les mêmes noms.
Lancer : `python3 scripts/grands/icones.py` (besoin de rsvg-convert et de Pillow), puis commiter android-grands/.
"""
import io, os, subprocess
from PIL import Image, ImageDraw

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SOURCE = os.path.join(RACINE, "store", "sources", "my-english-world.svg")
RES_PETITS = os.path.join(RACINE, "android", "app", "src", "main", "res")
RES = os.path.join(RACINE, "android-grands", "res")
NUIT = (14, 23, 48, 255)  # #0E1730


def dessin(cote: int) -> Image.Image:
    brut = subprocess.run(["rsvg-convert", "-w", str(cote), "-h", str(cote), SOURCE], check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(brut)).convert("RGBA")


def carre(cote: int, part: float, fond=NUIT) -> Image.Image:
    im = Image.new("RGBA", (cote, cote), fond)
    t = int(cote * part)
    im.alpha_composite(dessin(t), ((cote - t) // 2, (cote - t) // 2))
    return im


def masque(cote: int, rayon: int) -> Image.Image:
    m = Image.new("L", (cote, cote), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, cote - 1, cote - 1), rayon, fill=255)
    return m


def main() -> None:
    for densite, base in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
        d = os.path.join(RES, f"mipmap-{densite}")
        os.makedirs(d, exist_ok=True)
        grand = carre(base * 4, 0.74)
        rond = grand.copy(); rond.putalpha(masque(base * 4, base * 2))
        arrondi = grand.copy(); arrondi.putalpha(masque(base * 4, int(base * 4 * 0.22)))
        arrondi.resize((base, base), Image.LANCZOS).save(os.path.join(d, "ic_launcher.png"))
        rond.resize((base, base), Image.LANCZOS).save(os.path.join(d, "ic_launcher_round.png"))
        carre(int(base * 108 / 48), 0.52, (0, 0, 0, 0)).save(os.path.join(d, "ic_launcher_foreground.png"))
    os.makedirs(os.path.join(RES, "values"), exist_ok=True)
    with open(os.path.join(RES, "values", "ic_launcher_background.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0E1730</color>\n</resources>\n')
    # Écrans de démarrage : mêmes dossiers et mêmes tailles que ceux de l'appli des petits.
    for dossier in sorted(os.listdir(RES_PETITS)):
        modele = os.path.join(RES_PETITS, dossier, "splash.png")
        if not os.path.exists(modele):
            continue
        l, h = Image.open(modele).size
        im = Image.new("RGBA", (l, h), NUIT)
        t = int(min(l, h) * 0.34)
        im.alpha_composite(dessin(t), ((l - t) // 2, (h - t) // 2))
        os.makedirs(os.path.join(RES, dossier), exist_ok=True)
        im.convert("RGB").save(os.path.join(RES, dossier, "splash.png"))
    fiche = os.path.join(RACINE, "store", "my-english-world")
    os.makedirs(fiche, exist_ok=True)
    carre(512, 0.74).convert("RGB").save(os.path.join(fiche, "icone-512.png"))
    # Bannière de la fiche Google Play (1024 × 500) : l'icône à gauche, le nom et la promesse à droite.
    banniere = subprocess.run(["rsvg-convert", "-w", "1024", "-h", "500", os.path.join(RACINE, "store", "sources", "my-english-world-banniere.svg")], check=True, capture_output=True).stdout
    b = Image.open(io.BytesIO(banniere)).convert("RGBA")
    b.alpha_composite(dessin(300), (70, 100))
    b.convert("RGB").save(os.path.join(fiche, "banniere-1024x500.png"))
    print("android-grands/res et store/my-english-world (icône, bannière) écrits")


if __name__ == "__main__":
    main()
