#!/usr/bin/env python3
"""Read-only validation of the NW Visuals public product catalogue and signature pages."""
import argparse, json, re, sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument("--structure-only",action="store_true",help="Skip links to unchanged repository files when testing a partial checkout.")
opts=parser.parse_args()
errors=[]
def check(ok,message):
    if not ok: errors.append(message)
class Document(HTMLParser):
    def __init__(self):
        super().__init__();self.ids=Counter();self.refs=[];self.h1=0;self.og=None
    def handle_starttag(self,tag,attributes):
        a=dict(attributes)
        if a.get("id"):self.ids[a["id"]]+=1
        if tag=="h1":self.h1+=1
        if tag in ("a","img","link","script"):
            ref=a.get("href") or a.get("src")
            if ref:self.refs.append(ref)
        if tag=="img":check("alt" in a,"Image missing alt: "+str(a.get("src")))
        if tag=="meta" and a.get("property")=="og:image": self.og=a.get("content")
catalog=json.loads((ROOT/"app-catalog.json").read_text())
check(catalog.get("edition")=="7.2 Studio Connect","Unexpected edition")
apps=catalog["apps"]
check({a["id"] for a in apps}=={"serpentivo","trackivo","motivo","mca","m3-touring-days"},"Unexpected public app list")
pages=["index.html","en/index.html","releases.html","en/releases.html","newsroom.html","en/newsroom.html","support.html","en/support.html","app-datenschutz.html","en/privacy.html"]
for app in apps:
    i=app["id"]
    check(isinstance(app["build"],int),i+": build not numeric")
    for field in ("status","status_en","news","news_en"):
        check(bool(app.get(field)),i+": missing "+field)
    pages.extend([app["url"].lstrip("/"), app["english"].lstrip("/")])
    check(opts.structure_only or (ROOT/app["privacy"].lstrip("/")).is_file(),i+": privacy missing")
    for s in app["screenshots"]:
        check(bool(re.fullmatch(r"/projects/"+re.escape(i)+r"/(?:screenshots|media)/[A-Za-z0-9_.-]+\.(?:webp|png|jpe?g)",s["path"])),i+": invalid image path")
        check(s["kind"] in ("original","preview") and bool(s.get("label")) and bool(s.get("label_en")),i+": missing image provenance")
        check((ROOT/s["path"].lstrip("/")).is_file(),i+": image missing "+s["path"])
for name in pages:
    path=ROOT/name
    if not path.is_file():errors.append("Missing page "+name);continue
    html=path.read_text();doc=Document();doc.feed(html)
    check(doc.h1==1,name+": expected one h1")
    check(all(v==1 for v in doc.ids.values()),name+": duplicate IDs")
    check("signature-v6.css" in html and "signature-v6.js" in html and "signature-v61.css" in html and "signature-v61.js" in html and "experience-v7.css" in html and "experience-v7.js" in html,name+": missing signature assets")
    check(bool(doc.og),name+": missing social preview")
    for ref in doc.refs+[doc.og or ""]:
        u=urlsplit(ref)
        if u.scheme and u.netloc!="www.nwvisuals.de": continue
        if u.scheme in ("mailto","tel","javascript"):continue
        if not u.path:
            if u.fragment:check(u.fragment in doc.ids,name+": missing anchor "+ref)
            continue
        dest=(ROOT/unquote(u.path).lstrip("/")) if u.path.startswith("/") else (path.parent/unquote(u.path))
        if dest.is_dir() or u.path.endswith("/"):dest=dest/"index.html"
        if opts.structure_only and not dest.exists() and not u.path.startswith("/social/"):continue
        check(dest.is_file(),name+": broken local link "+ref)
print(f"Checked {len(pages)} pages, {len(apps)} apps and {sum(len(a['screenshots']) for a in apps)} image records")
if errors:
    for e in errors:print("ERROR:",e,file=sys.stderr)
    sys.exit(1)
print("OK")

# Keep the consent control and collector connected when regenerating public pages.
tracker=(ROOT/'nw-analytics.js').read_text()
if (ROOT/'signature-v6.js').read_text().count("script.src='/nw-analytics.js'")!=1:
    sys.exit('Missing NW statistics loader')
for marker in ('globalPrivacyControl','doNotTrack','app_store_click','no-referrer','nw-analytics-choice-v1','/v1/site-events'):
    if marker not in tracker:sys.exit('Missing analytics guard: '+marker)
for name in ('privacy.html','en/privacy.html'):
    if 'id="analytics"' not in (ROOT/name).read_text():sys.exit('Missing privacy notice: '+name)
for route in ['/', '/en/', '/en/m3-touring-days.html', '/en/mca.html', '/en/motivo.html', '/en/newsroom.html', '/en/releases.html', '/en/serpentivo.html', '/en/status.html', '/en/trackivo.html', '/newsroom.html', '/projects/m3-touring-days/', '/projects/mca/', '/projects/motivo/', '/projects/serpentivo/', '/projects/trackivo/', '/releases.html', '/status.html']:
    p=ROOT/(route.lstrip('/')+('index.html' if route.endswith('/') else ''))
    if '/signature-v6.js' not in p.read_text() or json.dumps(route) not in tracker:
        sys.exit('Missing consent integration: '+route)

import subprocess
subprocess.run(['node', str(ROOT/'scripts/test_consent.js')],check=True)
