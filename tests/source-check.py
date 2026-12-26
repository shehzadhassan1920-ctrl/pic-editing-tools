"""Static local asset, inline JavaScript, route, and optional source parity checks."""
from pathlib import Path
from html.parser import HTMLParser
import subprocess, tempfile, re, sys, hashlib, json
root=Path(__file__).resolve().parents[1]
class Parser(HTMLParser):
 def __init__(self):
  super().__init__();self.links=[];self.scripts=[];self.cur=None;self.inputs=[];self.ids=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if a.get('id'):self.ids.append(a['id'])
  if tag in ('input','textarea','select'):self.inputs.append((tag,tuple(attrs)))
  for k in ('src','href'):
   if tag in ('a','link','script','img') and a.get(k): self.links.append(a[k])
  if tag=='script':self.cur=[a,'']
 def handle_data(self,data):
  if self.cur is not None:self.cur[1]+=data
 def handle_endtag(self,tag):
  if tag=='script' and self.cur is not None:
   a,s=self.cur
   if not a.get('src') and a.get('type') not in ('application/ld+json','application/json') and s.strip():self.scripts.append(s)
   self.cur=None
def read(p):
 o=Parser();o.feed(p.read_text());return o
bad=[];n=0
pages=sorted(root.glob('*.html'))
for f in pages:
 p=read(f)
 for u in p.links:
  if u.startswith(('#','https:','http:','data:','mailto:','tel:','javascript:')):continue
  ref=u.split('#')[0].split('?')[0]
  if not (root/ref).is_file():bad.append(f'{f.name} missing {u}')
 for script in p.scripts:
  with tempfile.NamedTemporaryFile(suffix='.js',mode='w',encoding='utf8') as x:
   x.write(script);x.flush();r=subprocess.run(['node','--check',x.name],capture_output=True,text=True)
   if r.returncode:bad.append(f'{f.name} inline JavaScript: {r.stderr}')
  n+=1
for f in root.glob('*.js'):
 if subprocess.run(['node','--check',str(f)],capture_output=True).returncode:bad.append(f'JavaScript syntax: {f.name}')
for f in root.glob('*.css'):
 for u in re.findall(r'url\(["\']?([^)"\']+)',f.read_text()):
  if not u.startswith(('http','data:','#')) and not (root/u).is_file():bad.append(f'{f.name} missing {u}')
m=json.loads((root/'manifest.json').read_text())
for icon in m['icons']:
 if not (root/icon['src']).is_file():bad.append('manifest missing '+icon['src'])
sw=(root/'sw.js').read_text();core=json.loads(re.search(r'const CORE=(.*?);\n',sw).group(1))
for asset in core:
 if asset!='./' and not (root/asset).is_file():bad.append('service worker missing '+asset)
print(f'{len(pages)} HTML pages; {n} inline scripts checked; {len(core)} offline core paths.')
if len(sys.argv)>1:
 ref=Path(sys.argv[1])
 for f in ('birth-registration-form.html','death-registration-form.html','marriage-registration-form.html','divorce-form.html','nikah-nama.html','petition-writer.html'):
  old,now=read(ref/f),read(root/f)
  if old.inputs!=now.inputs:bad.append(f'{f} static form field mismatch')
  else:print(f'PASS {f}: all {len(old.inputs)} static input/select/textarea declarations retained')
 a=(ref/'id-photo-model.js').read_bytes();b=(root/'id-photo-model.js').read_bytes()
 assert a==b;print('PASS id-photo-model.js byte-for-byte identical:',hashlib.sha256(a).hexdigest())
 orig=(ref/'petition-writer.html').read_text();new=(root/'petition-writer.html').read_text()
 reg=lambda s:s[s.index('var T={'):s.index('function chips()')]
 assert reg(orig)==reg(new);print('PASS petition template registry and all 14 template clauses identical')
 # Nikah questionnaire/body builder untouched before storage/font functions.
 orig=(ref/'nikah-nama.html').read_text();new=(root/'nikah-nama.html').read_text()
 a=orig[orig.index("const D='"):orig.index('// ---- فونٹ ٹیب ----')]
 b=new[new.index("const D='"):new.index('// ---- فونٹ ٹیب ----')]
 # permitted changes: dependency paths and secure PDF.js config
 norm=lambda t:t.replace('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/','vendor/').replace(',isEvalSupported:false,disableFontFace:false','')
 assert norm(a)==norm(b);print('PASS Nikah form-building, records, lock and attachment logic preserved (local PDF library + no eval)')
if bad:
 print('\n'.join(bad));sys.exit(1)
print('PASS local link, asset, manifest, inline script and core cache validation')
