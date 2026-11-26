"""Kör: python3 redigering/uppdatera-projekt.py. Inga extra paket behövs."""
from pathlib import Path
import json, html, re
E=Path(__file__).resolve().parent; D=E.parent
esc=lambda value:html.escape(str(value),quote=True)
projects=json.loads((E/'projekt.json').read_text());dims=json.loads((E/'bildstorlekar.json').read_text());template=(E/'projektmall.html').read_text()
def pic(n,title,eager=False):
 w,h=dims[n];assert (D/'assets'/f'{n}.webp').exists(),f'Bilden {n} saknas'
 source=f' srcset="assets/{n}-800.webp {min(800,w)}w, assets/{n}.webp {w}w" sizes="(max-width:700px) 100vw, 70vw"' if w>800 and (D/'assets'/f'{n}-800.webp').exists() else ''
 return f'<img src="assets/{n}.webp"{source} width="{w}" height="{h}" alt="{esc(title)}" loading="{"eager" if eager else "lazy"}" decoding="async"'+(' fetchpriority="high"' if eager else '')+'>'
def card(p):
 return f'<article class="project" data-category="{esc(p["category"])}"><a class="project-link" href="projekt-{esc(p["slug"])}.html"><div class="project-image">{pic(p["photos"][0],p["title"]+" – Majeks eget projekt")}<span class="image-action">Se projektet</span></div><div class="project-caption"><h3>{esc(p["title"])}</h3><span>{esc(p["place"])}</span></div></a></article>'
seen=set()
for p in projects:
 assert re.fullmatch('[a-z0-9-]+',p['slug']), 'Använd a-z, siffror och bindestreck i slug'
 assert p['slug'] not in seen, 'Två projekt har samma slug';seen.add(p['slug'])
 assert p['category'] in ['interior','ute','bygg']
 url='https://majek.se/projekt-'+p['slug']+'.html'
 body=f'<div class="wrap page-intro"><nav class="breadcrumbs" aria-label="Brödsmulor"><a href="index.html">Start</a><span aria-hidden="true"> / </span><a href="projekt.html">Våra arbeten</a><span aria-hidden="true"> / </span><span>{esc(p["title"])}</span></nav><h1>{esc(p["title"])}</h1><p>{esc(p["summary"])}</p></div>'
 first=p['photos'][0]
 body+=f'<div class="wrap project-detail-main"><button class="zoom-photo" data-lightbox="assets/{first}.webp" data-caption="{esc(p["title"])}">{pic(first,p["title"]+" – Majeks eget projekt",True)}<span>Visa hela bilden</span></button></div>'
 body+=f'<section class="wrap project-facts"><h2>Om uppdraget</h2><dl><div><dt>Majeks arbete</dt><dd>{esc(p["scope"])}</dd></div><div><dt>Projekt / område</dt><dd>{esc(p["place"])}</dd></div></dl></section>'
 if len(p['photos'])>1:
  body+='<section class="wrap detail-gallery" aria-label="Fler bilder från projektet">'+''.join(f'<button class="zoom-photo" data-lightbox="assets/{n}.webp" data-caption="{esc(p["title"])}">{pic(n,p["title"]+" – bild "+str(i+2))}<span>Visa hela bilden</span></button>' for i,n in enumerate(p['photos'][1:]))+'</section>'
 body+='<div class="wrap project-end"><a class="text-link" href="projekt.html">Till alla referensprojekt</a><a class="button solid" href="kontakt.html#offert">Begär offert för ett liknande arbete</a></div>'
 crumbs={'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Start','item':'https://majek.se/'},{'@type':'ListItem','position':2,'name':'Våra arbeten','item':'https://majek.se/projekt.html'},{'@type':'ListItem','position':3,'name':p['title'],'item':url}]}
 out=template.replace('{{TITLE}}',esc(p['title'])).replace('{{DESCRIPTION}}',esc(p['summary'])).replace('{{CANONICAL}}',url).replace('{{IMAGE}}',first).replace('{{MAIN}}',body).replace('</head>','<script type="application/ld+json">'+json.dumps(crumbs,ensure_ascii=False).replace('<','\\u003c')+'</script></head>')
 (D/f'projekt-{p["slug"]}.html').write_text(out)
for file,marker,items in [('projekt.html','PROJECTS',projects),('index.html','FEATURED_PROJECTS',projects[:4])]:
 text=(D/file).read_text();pattern=f'<!--{marker}:START-->.*?<!--{marker}:END-->'
 text,n=re.subn(pattern,lambda _:f'<!--{marker}:START-->'+''.join(card(p) for p in items)+f'<!--{marker}:END-->',text,flags=re.S)
 assert n==1,f'Projektmarkering saknas i {file}'
 (D/file).write_text(text)
# Add project addresses to the sitemap without disturbing service URLs.
import xml.etree.ElementTree as ET
sitemap=D/'sitemap.xml'
if sitemap.exists():
 ns='http://www.sitemaps.org/schemas/sitemap/0.9';ET.register_namespace('',ns);tree=ET.parse(sitemap);root=tree.getroot()
 present={n.text for n in root.iter('{'+ns+'}loc')}
 for p in projects:
  url='https://majek.se/projekt-'+p['slug']+'.html'
  if url not in present:
   node=ET.SubElement(root,'{'+ns+'}url');ET.SubElement(node,'{'+ns+'}loc').text=url
 tree.write(sitemap,encoding='utf-8',xml_declaration=True)
print(f'Uppdaterade {len(projects)} projektsidor, startsidans urval och projektöversikten.')
