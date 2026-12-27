from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote,urlsplit
import json,re,subprocess
root=Path(__file__).resolve().parents[1]
errors=[]
from version_assets import versioned_html
index_html=(root/"index.html").read_text()
if versioned_html(index_html)!=index_html:
    errors.append("Viewer asset versions are stale. Run python scripts/version_assets.py.")
def load(file,var):
    text=(root/'data'/file).read_text()
    x=re.search(r'const '+var+r'\s*=\s*',text)
    return json.JSONDecoder().raw_decode(text[x.end():])[0]
people=load('people.js','P')
sources=load('sources.js','sources')
media=load('media.js','MEDIA')
kin=load('notable-relatives.js','K')
def check(path,context):
    if not path or path.startswith(('#','data:')):return
    url=urlsplit(path)
    if url.scheme:
        errors.append(f'{context}: external dependency {path}')
    elif not (root/unquote(url.path)).exists():
        errors.append(f'{context}: missing {path}')
for id,p in people.items():
    if id!=p['id']:errors.append(f'person {id}: mismatched ID')
    for parent in p['parents']:
        if parent not in people:errors.append(f'{id}: missing parent {parent}')
    for ref in p['refs']:
        if ref not in sources:errors.append(f'{id}: missing source {ref}')
    if p.get('portrait'):check(p['portrait'],id)
def traverse(id,ancestors=()):
    if id in ancestors:
        errors.append(f'ancestor cycle: {ancestors} -> {id}');return
    if id in people:
        for parent in people[id]['parents']:traverse(parent,ancestors+(id,))
for id in people:traverse(id)
for id,s in sources.items():check(s.get('local_path'),id)
for m in media:
    check(m['image'],m['id'])
    if m.get('preview'):check(m['preview'],m['id']+' preview')
class Parser(HTMLParser):
    def handle_starttag(self,tag,attrs):
        if tag in ('a','img','script','link'):
            d=dict(attrs);check(d.get('href') or d.get('src'),self.file)
for f in root.glob('*.html'):
    p=Parser();p.file=f.name;p.feed(f.read_text())
for f in [*root.glob('assets/*.js'),*root.glob('data/*.js')]:
    try:subprocess.run(['node','--check',str(f)],check=True,capture_output=True)
    except FileNotFoundError:break
    except subprocess.CalledProcessError as e:errors.append(e.stderr.decode())
if errors:
    print('\n'.join(errors));raise SystemExit(1)
print(f'Validated {len(people)} people, {len(sources)} sources, {len(kin)} notable connections and local file links.')
