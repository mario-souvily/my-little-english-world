# Test du partage entre deux appareils (téléphone et PC simulés), base Supabase simulée en mémoire.
# Prérequis : config-partage.ts rempli avec url https://exemple-test.supabase.co, npm run build, puis
# npx serve@14 out -l 4321 ; python3 tests/partage-deux-appareils.py
from playwright.sync_api import sync_playwright
import json, re
BASE={}
def route(r):
    req=r.request; nom=req.url.rsplit('/',1)[1]; body=json.loads(req.post_data or '{}')
    if nom=='mlew_lire': r.fulfill(status=200, content_type='application/json', body=json.dumps(BASE.get(body['p_code'])))
    elif nom=='mlew_ecrire': BASE[body['p_code']]=body['p_donnees']; r.fulfill(status=204, body='')
    else: r.fulfill(status=404)
U="http://localhost:4321"
def parent(pg):
    pg.goto(U+"/parents/"); pg.wait_for_timeout(500)
    a,b=map(int,re.findall(r"(\d+) × (\d+)",pg.inner_text("label[for=rep]"))[0]); pg.fill("#rep",str(a*b)); pg.click("text=Entrer"); pg.wait_for_timeout(400)
with sync_playwright() as p:
    br=p.chromium.launch(); errs=[]
    tel=br.new_context(viewport={"width":400,"height":860}); pc=br.new_context(viewport={"width":400,"height":860})
    for c in (tel,pc): c.route("https://exemple-test.supabase.co/**", route)
    t=tel.new_page(); t.on("pageerror", lambda e: errs.append(str(e)))
    # téléphone : Alessia choisit un loup vert et fait la leçon 1
    t.goto(U+"/compagnon/alessia/"); t.wait_for_timeout(500); t.click("[aria-label=loup]"); t.click("[aria-label=vert]"); t.click("text=This one!"); t.wait_for_timeout(500)
    t.goto(U+"/lecon/alessia/politesse-1/"); t.wait_for_timeout(500)
    while not t.locator("[data-cible]").count():
        t.locator("button:has-text('Next'), button:has-text(\"Let's play!\")").first.click(); t.wait_for_timeout(150)
    while t.locator("[data-cible]").count():
        c=t.get_attribute("[data-cible]","data-cible"); t.click(f"[data-en=\"{c}\"]"); t.wait_for_timeout(1650)
    t.wait_for_timeout(500)
    parent(t); t.click("text=Créer un code famille"); t.wait_for_timeout(1500)
    code=t.inner_text("p.select-all"); t.screenshot(path="/tmp/s1.png", full_page=True)
    print("code", code, "base:", list(BASE.keys()))
    # PC : relie avec le code
    q=pc.new_page(); q.on("pageerror", lambda e: errs.append(str(e)))
    parent(q); q.fill("#code", code.lower()); q.click("text=Relier"); q.wait_for_timeout(1500)
    q.goto(U+"/"); q.wait_for_timeout(800); q.screenshot(path="/tmp/s2.png")
    q.goto(U+"/carte/alessia/"); q.wait_for_timeout(800); q.screenshot(path="/tmp/s3.png")
    # PC change Eléanor -> chien bleu ; le téléphone doit le recevoir au retour sur l'appli
    q.goto(U+"/compagnon/eleanor/"); q.wait_for_timeout(500); q.click("[aria-label=chien]"); q.click("[aria-label=bleu]"); q.click("text=This one!"); q.wait_for_timeout(4500)
    t.goto(U+"/"); t.wait_for_timeout(1500); t.screenshot(path="/tmp/s4.png")
    print(json.dumps({k:{e:(v['enfants'][e]['compagnon'], len((v['enfants'][e]['progres'] or {}).get('lecons',{}))) for e in v['enfants']} for k,v in BASE.items()}))
    print(errs)
