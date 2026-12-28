#!/usr/bin/env python3
"""Studio Connect publication gate: catalogue, fallback, image provenance and SEO."""
import argparse, json, re, sys, xml.etree.ElementTree as ET
from pathlib import Path
from html.parser import HTMLParser
from datetime import date
ROOT=Path(__file__).resolve().parents[1]
arg=argparse.ArgumentParser()
arg.add_argument('--manifest-only',action='store_true',help='For a partial checkout with only path metadata for unchanged binary assets')
opts=arg.parse_args()
catalog=json.loads((ROOT/'app-catalog.json').read_text())
apps={a['id']:a for a in catalog['apps']}
BASE='https://www.nwvisuals.de'
errors=[]
def check(ok,msg):
    if not ok: errors.append(msg)
def norm(s):return ' '.join(s.split())
class Page(HTMLParser):
    void={'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
    def __init__(self):
        super().__init__(convert_charrefs=True); self.stack=[];self.fields=[];self.canon=[];self.alts={};self.desc=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        app=a.get('data-app') or (self.stack[-1][1] if self.stack else None)
        fld=next((k for k in ('build','status','news') if 'data-'+k in a),None)
        entry=[tag,app,fld,[]]
        if tag not in self.void:self.stack.append(entry)
        if tag=='link' and a.get('rel')=='canonical':self.canon.append(a.get('href'))
        if tag=='link' and a.get('rel')=='alternate' and a.get('hreflang'):self.alts[a['hreflang']]=a.get('href')
        if tag=='meta' and a.get('name')=='description':self.desc.append(a.get('content'))
    def handle_endtag(self,tag):
        if tag in self.void:return
        for i in range(len(self.stack)-1,-1,-1):
            if self.stack[i][0]==tag:
                for t,app,fld,val in self.stack[i:]:
                    if fld:self.fields.append((app,fld,norm(''.join(val))))
                del self.stack[i:];break
    def handle_data(self,d):
        for e in self.stack:
            if e[2]:e[3].append(d)
def file_for(url):
    path=url.removeprefix(BASE).lstrip('/')
    return ROOT/(path+'index.html' if not path or path.endswith('/') else path)
def check_page(url,en):
    p=file_for(url); parser=Page();parser.feed(p.read_text())
    check(parser.canon==[BASE+url],f'{url}: canonical mismatch {parser.canon}')
    check(len(parser.desc)==1 and bool(parser.desc[0]),f'{url}: missing meta description')
    check('de' in parser.alts and 'en' in parser.alts,f'{url}: missing language alternate')
    for app,field,v in parser.fields:
        if app not in apps:continue
        a=apps[app]; expected='Build '+str(a['build']) if field=='build' else a[field+('_en' if en else '')]
        check(v==norm(expected),f'{url}: {app} {field} fallback mismatch')
    return parser
check(catalog.get('edition')=='7.2 Studio Connect','edition mismatch')
date.fromisoformat(catalog['updated'])
seen=set()
for a in apps.values():
    check(a['screenshots'] and any(s['kind']=='original' for s in a['screenshots']),a['id']+': no original screenshot')
    for s in a['screenshots']:
        path=s['path']; check(path not in seen,'duplicate screenshot '+path);seen.add(path)
        check(s['device'] in {'App','Preview','CarPlay','Widgets','iPhone','iPad','Duo','iPhone Duo','Mac','Apple Watch'},'invalid device '+path)
        check(bool(s.get('label')) and bool(s.get('label_en')),'missing bilingual provenance '+path)
        if 'documented_build' in s:
            check(type(s['documented_build'])==int and 0<s['documented_build']<=a['build'],'invalid documented image build '+path)
            check(bool(re.search(r'\bbuild '+str(s['documented_build'])+r'\b',s['label'],re.I)),'image build label mismatch '+path)
        check(type(s.get('width'))==int and type(s.get('height'))==int and 0<s['width']<=10000 and 0<s['height']<=10000,'missing image dimensions '+path)
        f=ROOT/path.lstrip('/')
        if not opts.manifest_only:
            data=f.read_bytes()[:12]
            valid=(data.startswith(b'\x89PNG\r\n\x1a\n') or data.startswith(b'\xff\xd8\xff') or (data.startswith(b'RIFF') and data[8:12]==b'WEBP'))
            check(valid,'invalid image header '+path)
    check_page(a['url'],False);check_page(a['english'],True)
for de,en in [('/','/en/'),('/releases.html','/en/releases.html'),('/newsroom.html','/en/newsroom.html')]:
    check_page(de,False);check_page(en,True)
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
locs=[n.text for n in ET.parse(ROOT/'sitemap.xml').findall('.//s:loc',ns)]
for a in apps.values():
    for k in ('url','english','privacy'):check(BASE+a[k] in locs,'missing sitemap '+a[k])
if errors:
    print('\n'.join('ERROR: '+x for x in errors),file=sys.stderr);sys.exit(1)
print(f'Studio Connect: {len(apps)} apps, {len(seen)} image records, bilingual fallback and SEO OK')
