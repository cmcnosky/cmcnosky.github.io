"""Refresh all three static share cards from this release. Run before publishing."""
import argparse
import hashlib
import os
import re
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
BASE = "https://cmcnosky.github.io/karmma-grapevine/"
PAGES = {"index.html":"proposal", "guest.html":"grapevine", "menu.html":"menu"}
CARDS = {"assets/"+name+".jpg" for name in PAGES.values()}
# Keep the real header, typefaces, colors, photo and headline from each page.
LAYOUT = """
html,body{overflow:hidden!important;margin:0}
body{width:1200px}
.mast{position:absolute;top:60px;left:64px;background:none}
.mast .wrap{width:auto}
.mast-row{border:none;min-height:0;padding:0}
.mast-row:after,.preview,.mast-row nav,.mast .btn,.mast .share,.mast .hamb,
.lens,.fast,.intro,.deal,.arch figcaption,.platter figcaption,.quick,.menu-feature,
main>section:not(:first-child),.local-strip,footer,.index .pitch .actions{display:none!important}
.mast-row .wordmark{font-size:46px}
.wordmark small{font-size:13px}
.hero .cover,.index .hero .cover,.guest-hero .cover,.menu-intro .wrap{
  display:grid;grid-template-columns:55% 45%;align-items:center;gap:0;width:1072px;height:630px;padding:0
}
.menu-intro,.hero,.guest-hero{height:630px}
.pitch,.menu-intro .wrap>div:first-child{padding-top:55px}
.guest .pitch{padding-top:75px}
.pitch .kicker,.menu-intro .kicker{font-size:15px;margin-bottom:19px}
.index .pitch h1{font-size:82px;line-height:1.07}
.guest .pitch h1{font-size:92px}
.guest-hero .pitch .actions{margin-top:28px}
.guest-hero .pitch .btn{font-size:19px;min-height:58px}
.menu-intro h1{font-size:128px}
.menu-intro .frame,.arch .frame{
  width:100%;aspect-ratio:1.04;border-radius:50% 50% 6px 6px/42% 42% 6px 6px;
  outline:1px solid #f3bf79bb;outline-offset:9px
}
.menu-intro .frame{width:95%;justify-self:end}
.card-credit{position:fixed;bottom:42px;left:64px;font-size:19px;letter-spacing:.03em;color:#fde4c2}
"""

def stamp(page, text, version):
    url = BASE + ("" if page=="index.html" else page) + "?v=" + version
    image = BASE + "assets/" + PAGES[page] + ".jpg?v=" + version
    for key, target in [("og:url",url), ("og:image",image), ("twitter:image",image)]:
        pattern = r'(<meta (?:property|name)="'+re.escape(key)+r'" content=")[^"]+"'
        text, count = re.subn(pattern, lambda m: m[1]+target+'"', text)
        if count != 1:
            raise ValueError(f"{page} must contain one {key} tag")
    return re.sub(r'((?:href|src)="[\w-]+\.(?:css|js))(\?v=[^"]*)?"',
                  lambda m:m[1]+'?v='+version+'"',text)

def release_id():
    # Exclude generated card bytes and stamp values to avoid a self-changing hash.
    digest = hashlib.sha256()
    for path in sorted(ROOT.rglob("*")):
        name = path.relative_to(ROOT).as_posix()
        if not path.is_file() or name in CARDS or name.startswith(".") or "__pycache__" in name:
            continue
        content = stamp(name,path.read_text(),"release").encode() if name in PAGES else path.read_bytes()
        digest.update(name.encode()+b"\0"+content+b"\0")
    return digest.hexdigest()[:12]

def serve(route):
    url = route.request.url
    if not url.startswith(BASE):
        route.abort()
        return
    path = (ROOT / (urlsplit(url[len(BASE):]).path or "index.html")).resolve()
    if ROOT not in path.parents or not path.is_file():
        route.abort()
        return
    route.fulfill(path=path)

def render(browser, page):
    context = browser.new_context(viewport={"width":1200,"height":630},
                                  reduced_motion="reduce", service_workers="block")
    context.route("**/*",serve)
    tab = context.new_page()
    tab.goto(BASE+page)
    tab.add_style_tag(content=LAYOUT)
    tab.evaluate("""() => {
      const label = document.createElement("div");
      label.className="card-credit";
      label.textContent="Independent Cleargrain concept  ·  Grapevine, TX";
      document.body.append(label);
    }""")
    tab.evaluate("""async () => {
      await document.fonts.ready;
      await document.querySelector("header img").decode();
      await document.querySelector("main img").decode();
      if(!document.fonts.check("46px Instrument")) throw Error("Missing headline font");
      const h=document.querySelector("h1").getBoundingClientRect();
      if(h.width<1 || h.bottom>560 || h.top<125) throw Error("Share headline outside safe area");
    }""")
    image = tab.screenshot(type="jpeg", quality=90, animations="disabled")
    context.close()
    if len(image) < 20000:
        raise RuntimeError("Unexpectedly small image for "+page)
    return image

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true",help="Fail if the release stamp is stale")
    parser.add_argument("--if-needed",action="store_true",help="Skip a release already generated locally")
    args=parser.parse_args()
    version=release_id()
    documents={page:stamp(page,(ROOT/page).read_text(),version) for page in PAGES}
    current=all((ROOT/name).read_text()==html for name,html in documents.items()) and all(
        (ROOT/card).exists() and (ROOT/card).stat().st_size>20000 for card in CARDS)
    print("Karmma preview version",version,flush=True)
    if args.check:
        if not current: raise SystemExit("Refresh the Karmma previews before publishing")
        return
    if current and args.if_needed: return
    options={}
    if os.getenv("KARMMA_CHROME"):
        options["executable_path"]=str(Path(os.environ["KARMMA_CHROME"]).resolve())
    with sync_playwright() as engine:
        browser=engine.chromium.launch(**options)
        images={name:render(browser,page) for page,name in PAGES.items()}
        browser.close()
    for name,data in images.items():
        (ROOT/"assets"/(name+".jpg")).write_bytes(data)
    for name,html in documents.items():
        (ROOT/name).write_text(html)
        print(BASE+("" if name=="index.html" else name)+"?v="+version)
    assert release_id()==version

if __name__=="__main__":
    main()
