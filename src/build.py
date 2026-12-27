"""Build: python3 -I build.py
Writes ../artifact.html (private claude.ai page) and ../app/ (installable phone app)."""
import json, pathlib, re, hashlib
from PIL import Image, ImageDraw
src = pathlib.Path(__file__).resolve().parent
out = src.parent
r = lambda n: (src / n).read_text()
html = r("template.html")
for key, f in [("__GEO__", "geo.json"), ("__EVENTS__", "events.js"), ("__COUNTRIES__", "countries.js"), ("__PEOPLE__", "people.js"), ("__THEMES__", "themes.js"), ("__APP__", "app.js")]:
    html = html.replace(key, r(f).strip())
app = out / "app" if (out / "app").is_dir() else out  # repo layout: app files live at the root
if app != out: (out / "artifact.html").write_text(html)

geo = json.loads(r("geo.json"))
NAMES = ["Argentina","Bolivia","Brazil","Chile","Colombia","Ecuador","French Guiana","Guyana","Paraguay","Peru","Suriname","Uruguay","Venezuela","Falkland Is."]
def icon(size, pad, name):
    s = 1024
    im = Image.new("RGB", (s, s), "#0f766e"); d = ImageDraw.Draw(im)
    k = s * (1 - 2 * pad) / (69 * 12)  # continent is about 69 degrees tall
    ox = s / 2 - (-58 - geo["W"]) * 12 * k
    oy = s / 2 - (geo["N"] - (-21.5)) * 12 * k
    for n in NAMES:
        for ring in re.findall(r"M([^Z]+)Z", geo["p"].get(n, "")):
            pts = [tuple(map(float, p.split())) for p in ring.split("L")]
            if len(pts) > 2:
                d.polygon([(ox + x * k, oy + y * k) for x, y in pts], fill="#fbf3dc", outline="#0f766e", width=4)
    im.resize((size, size), Image.LANCZOS).save(app / name)
icon(192, .07, "icon-192.png"); icon(512, .07, "icon-512.png"); icon(512, .17, "icon-maskable.png"); icon(180, .07, "apple-touch-icon.png")

(app / "manifest.webmanifest").write_text(json.dumps({"name": "南美洲全史 South America", "short_name": "南美全史", "start_url": "./", "scope": "./", "display": "standalone", "background_color": "#fbf8f2", "theme_color": "#fbf8f2",
    "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"}, {"src": "icon-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, ensure_ascii=False))
head = '<link rel="manifest" href="manifest.webmanifest" crossorigin="use-credentials">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">'
sw = '<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});</script>'
page = html.replace("<!--PWA-->", head).replace("<!--SW-->", sw)
(app / "index.html").write_text(page)
ver = hashlib.sha1(page.encode()).hexdigest()[:8]
(app / "sw.js").write_text('const C="sa-%s",F=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];\n' % ver +
    'self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));\n'
    'self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("sa-")&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));\n'
    'self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)))});\n')
(app / ".nojekyll").write_text("")
print("built", len(html))
