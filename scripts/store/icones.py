"""
icones.py — Fabrique l'icône de l'appli (toutes les tailles Android), l'écran de démarrage et l'icône 512 px de la
fiche Google Play, à partir du dessin de la licorne (store/sources/unicorn.svg, écrit par compagnon-svg.tsx).

AVANT (jusqu'au 25/12/2026) : l'appli avait encore l'icône et l'écran de démarrage par défaut de Capacitor.
Lancer : `npx tsx scripts/store/compagnon-svg.tsx && python3 scripts/store/icones.py` (besoin de rsvg-convert et Pillow).
ICÔNE ADAPTATIVE : le premier plan (ic_launcher_foreground.png) est un carré de 108 dp dont Android ne montre que
le centre (66 %) : le sujet doit tenir dans ce centre. Le fond est la couleur `ic_launcher_background` (values/).
NE CHANGE PAS le nom des fichiers : le manifeste et Capacitor les référencent.
"""
import io, os, subprocess
from PIL import Image, ImageDraw

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RES = os.path.join(RACINE, "android", "app", "src", "main", "res")
CIEL = (191, 230, 251, 255)  # #BFE6FB


def licorne(cote: int) -> Image.Image:
    brut = subprocess.run(["rsvg-convert", "-w", str(cote), "-h", str(cote), os.path.join(RACINE, "store", "sources", "unicorn.svg")], check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(brut)).convert("RGBA")


def carre(cote: int, part: float, fond=CIEL) -> Image.Image:
    """Carré `cote` rempli du fond, licorne centrée occupant `part` du côté."""
    im = Image.new("RGBA", (cote, cote), fond)
    t = int(cote * part)
    im.alpha_composite(licorne(t), ((cote - t) // 2, (cote - t) // 2 + int(cote * 0.01)))
    return im


def masque(cote: int, rayon: int) -> Image.Image:
    m = Image.new("L", (cote, cote), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, cote - 1, cote - 1), rayon, fill=255)
    return m


def main() -> None:
    for densite, base in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
        d = os.path.join(RES, f"mipmap-{densite}")
        grand = carre(base * 4, 0.78)  # dessiné 4 fois plus grand puis réduit : bords nets
        rond = grand.copy(); rond.putalpha(masque(base * 4, base * 2))
        arrondi = grand.copy(); arrondi.putalpha(masque(base * 4, int(base * 4 * 0.22)))
        arrondi.resize((base, base), Image.LANCZOS).save(os.path.join(d, "ic_launcher.png"))
        rond.resize((base, base), Image.LANCZOS).save(os.path.join(d, "ic_launcher_round.png"))
        avant = int(base * 108 / 48)
        carre(avant, 0.56, (0, 0, 0, 0)).save(os.path.join(d, "ic_launcher_foreground.png"))
    with open(os.path.join(RES, "values", "ic_launcher_background.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#BFE6FB</color>\n</resources>\n')
    # Écrans de démarrage : mêmes tailles que les fichiers existants, fond ciel, licorne au centre.
    for dossier in sorted(os.listdir(RES)):
        chemin = os.path.join(RES, dossier, "splash.png")
        if not os.path.exists(chemin):
            continue
        l, h = Image.open(chemin).size
        im = Image.new("RGBA", (l, h), CIEL)
        t = int(min(l, h) * 0.34)
        im.alpha_composite(licorne(t), ((l - t) // 2, (h - t) // 2))
        im.convert("RGB").save(chemin)
    carre(512, 0.78).convert("RGB").save(os.path.join(RACINE, "store", "icone-512.png"))
    print("icônes, écrans de démarrage et store/icone-512.png écrits")


if __name__ == "__main__":
    main()
