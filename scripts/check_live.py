#!/usr/bin/env python3
"""Read-only public website check. No traffic analytics, no credentials."""
import concurrent.futures, json, ssl, sys, time
from urllib.request import Request, urlopen
from urllib.parse import urlparse
import re
BASE = "https://www.nwvisuals.de"
ALLOWED = {"nwvisuals.de", "www.nwvisuals.de"}
APPS = {"serpentivo","trackivo","motivo","mca","m3-touring-days"}
def get(path, cap=2_000_000):
    if not path.startswith("/") or path.startswith("//") or "?" in path or "#" in path:
        raise ValueError("invalid path")
    started=time.monotonic()
    with urlopen(Request(BASE+path,headers={"User-Agent":"NWVisuals-HealthCheck/7.2","Cache-Control":"no-cache"}),timeout=15,context=ssl.create_default_context()) as r:
        if urlparse(r.geturl()).hostname not in ALLOWED or urlparse(r.geturl()).scheme!="https":
            raise ValueError("unexpected redirect")
        data=r.read(cap+1)
        if r.status!=200 or not data or len(data)>cap: raise ValueError("invalid response")
        return data, int((time.monotonic()-started)*1000), r.headers.get_content_type()
def validate(item):
    path,kind=item
    try:
        data,ms,ctype=get(path)
        if kind=="html" and ("html" not in ctype or b"<h1" not in data.lower()): raise ValueError("missing HTML heading")
        if path in ("/","/en/","/releases.html","/en/releases.html","/newsroom.html","/en/newsroom.html","/status.html","/en/status.html") or any(path in (f"/projects/{app}/index.html",f"/projects/{app}/",f"/en/{app}.html") for app in APPS):
            if b'/signature-v6.js' not in data: raise ValueError("consent loader missing")
        if path == "/signature-v6.js" and b"script.src='/nw-analytics.js'" not in data:
            raise ValueError("statistics entry point missing")
        if path == "/nw-analytics.js" and any(tag not in data for tag in (b"globalPrivacyControl",b"doNotTrack",b"nw-analytics-choice-v1",b"app_store_click",b"/v1/site-events",b"no-referrer")):
            raise ValueError("statistics or consent controls incomplete")
        if path in ("/privacy.html","/en/privacy.html") and b'id="analytics"' not in data:
            raise ValueError("missing statistics notice")
        if kind=="image" and not ctype.startswith("image/"): raise ValueError("not image")
        if kind=="js" and "javascript" not in ctype and "text/plain" not in ctype: raise ValueError("not JavaScript")
        if kind=="css" and ctype!="text/css": raise ValueError("not CSS")
        return {"path":path,"ok":True,"ms":ms}
    except Exception as e:
        return {"path":path,"ok":False,"error":type(e).__name__+": "+str(e)[:160]}
def main():
    data,_,_=get("/app-catalog.json")
    c=json.loads(data)
    if {a["id"] for a in c["apps"]}!=APPS: raise ValueError("unexpected public app list")
    items={p:"html" for p in ("/","/en/","/releases.html","/en/releases.html","/newsroom.html","/en/newsroom.html","/app-datenschutz.html","/en/privacy.html","/privacy.html","/imprint.html","/data-deletion.html","/support.html","/en/support.html","/status.html","/en/status.html")}
    for a in c["apps"]:
        for p in ("url","english","privacy"): items[a[p]]="html"
        items[a["icon"]]="image"
        for path in ("support.html","data-deletion.html"):
            items[f"/projects/{a['id']}/{path}"]="html"
        for shot in a["screenshots"]:
            p=shot["path"]
            if not re.fullmatch(r"/projects/[a-z0-9-]+/(screenshots|media)/[A-Za-z0-9_.-]+\.(webp|png|jpe?g)",p):raise ValueError("invalid screenshot path")
            items[p]="image"
    for p in ("/signature-v6.css","/signature-v61.css","/experience-v7.css"):items[p]="css"
    for p in ("/nw-analytics.js","/signature-v6.js","/signature-v61.js","/experience-v7.js","/intelligence-status.js"):items[p]="js"
    for p in ("/images/editorial/stelvio.jpg","/images/editorial/nuerburgring.jpg","/images/editorial/dolomites.jpg"):items[p]="image"
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        results=list(pool.map(validate,items.items()))
    print(json.dumps({"checks":len(results),"failed":sum(not r["ok"] for r in results),"results":results},ensure_ascii=False,indent=2))
    return int(any(not r["ok"] for r in results))
if __name__=="__main__":
    try: sys.exit(main())
    except Exception as e: print("Website check failed:",type(e).__name__,str(e)[:200],file=sys.stderr);sys.exit(1)
