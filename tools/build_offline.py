"""Build the offline copy of Stepstone (a ZIP that opens by double click, no server).
Usage: python3 tools/build_offline.py <out.zip>
Downloads the libraries and fonts once, embeds the 3D stone, rewrites index.html."""
import json,os,re,shutil,struct,sys,tempfile,urllib.request,zipfile,base64
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else 'Stepstone.zip')
UA={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'}
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
tmp=tempfile.mkdtemp();D=os.path.join(tmp,'Stepstone');os.makedirs(D)
for d in ['css','js','assets']:shutil.copytree(os.path.join(ROOT,d),os.path.join(D,d))
V=os.path.join(D,'vendor');os.makedirs(os.path.join(V,'fonts'))
html=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read()
# 1. scripts
for src in re.findall(r'<script src="(https://[^"]+)"',html):
    name=src.split('/')[-1];open(os.path.join(V,name),'wb').write(get(src));html=html.replace(src,'vendor/'+name)
# 2. fonts (latin + latin-ext only)
furl=re.search(r'<link href="(https://fonts.googleapis.com/[^"]+)" rel="stylesheet">',html).group(1)
css=get(furl.replace('&amp;','&')).decode();out=[]
for block in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face\s*{[^}]+})',css):
    sub,ff=block
    if sub not in('latin','latin-ext'):continue
    u=re.search(r'url\((https://[^)]+)\)',ff).group(1);n=f'{len(out)}-'+u.split('/')[-1]
    open(os.path.join(V,'fonts',n),'wb').write(get(u));out.append(ff.replace(u,'fonts/'+n))
open(os.path.join(V,'fonts.css'),'w').write('\n'.join(out))
html=re.sub(r'<link rel="preconnect"[^>]*>\n','',html)
html=html.replace(f'<link href="{furl}" rel="stylesheet">','<link href="vendor/fonts.css" rel="stylesheet">')
# 3. stone model -> one GLB embedded in a script
rd=os.path.join(D,'assets','rock');g=json.load(open(os.path.join(rd,'rock.gltf')))
binb=bytearray(open(os.path.join(rd,g['buffers'][0]['uri']),'rb').read())
for im in g['images']:
    while len(binb)%4:binb.append(0)
    data=open(os.path.join(rd,im.pop('uri')),'rb').read()
    g['bufferViews'].append({'buffer':0,'byteOffset':len(binb),'byteLength':len(data)});binb+=data
    im['bufferView']=len(g['bufferViews'])-1;im['mimeType']='image/jpeg'
while len(binb)%4:binb.append(0)
g['buffers']=[{'byteLength':len(binb)}]
js=json.dumps(g,separators=(',',':')).encode()
while len(js)%4:js+=b' '
glb=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(binb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(binb),b'BIN\0')+bytes(binb)
open(os.path.join(rd,'rock-data.js'),'w').write('window.ROCK_GLB_B64="'+base64.b64encode(glb).decode()+'";')
for f in os.listdir(rd):
    if f!='rock-data.js':p=os.path.join(rd,f);shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
html=html.replace('<script src="vendor/three.min.js" defer></script>','<script src="assets/rock/rock-data.js" defer></script>\n<script src="vendor/three.min.js" defer></script>')
html=html.replace('<link rel="preload" href="assets/clouds1.webp" as="image">\n','')
# 4. diploma stone as data URL (a file:// image would taint the canvas and block the download)
ds=os.path.join(D,'assets','diploma-stone.webp')
open(os.path.join(D,'assets','diploma-stone.js'),'w').write('window.DIPLOMA_STONE="data:image/webp;base64,'+base64.b64encode(open(ds,'rb').read()).decode()+'";')
html=re.sub(r'(<script src="js/app\.js[^"]*"></script>)',r'<script src="assets/diploma-stone.js"></script>\n\1',html)
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(html)
shutil.copy(os.path.join(D,'index.html'),os.path.join(D,'Abrir Stepstone.html'))
open(os.path.join(D,'LEEME.txt'),'w',encoding='utf-8').write("""STEPSTONE: inglés desde cero para 1º de Gestión Administrativa

CÓMO ABRIRLO
1. Descomprime el ZIP (clic derecho > Extraer todo). No lo abras desde dentro del ZIP.
2. Abre la carpeta Stepstone y haz doble clic en «Abrir Stepstone.html».
3. Se abre en tu navegador (Chrome, Edge, Firefox o Safari). Funciona sin instalar nada.

BUENO SABER
- Las lecciones, los ejercicios, los verbos y el examen funcionan sin internet.
- Los vídeos de YouTube necesitan internet y se abren en una pestaña nueva.
- Tu progreso se guarda en tu navegador, en este ordenador. Si cambias de ordenador o
  de navegador, empiezas de cero.
- La voz de los ejemplos es la del navegador. Suena mejor en Chrome y Edge.

PARA EL PROFESORADO (Moodle u otro campus)
Puedes subir el ZIP como recurso «Archivo», descomprimirlo en el campus y marcar
index.html como archivo principal. Así se abre dentro del campus con todo funcionando,
vídeos incluidos.

Versión online: https://haidocode.github.io/stepstone/
Modelos 3D y cielo: Poly Haven (CC0).
""")
if os.path.exists(OUT):os.remove(OUT)
with zipfile.ZipFile(OUT,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for r,_,fs in os.walk(D):
        for f in fs:
            p=os.path.join(r,f);z.write(p,os.path.relpath(p,tmp))
shutil.rmtree(tmp);print(OUT,os.path.getsize(OUT)//1024,'KB')
