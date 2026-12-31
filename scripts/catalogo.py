"""Crea app/catalogo/latam.tsv con productos de Open Food, Beauty y Products Facts vendidos en Latinoamérica.
Uso: python -I scripts/catalogo.py CARPETA   (guarda ahí lo filtrado; el volcado de comida pesa 1,6 GB y tarda unos 10 minutos)
Columnas: código, nombre, marca, contenido, foto («f.es.6» = front_es.6 en openfoodfacts; b = beauty, p = products)."""
import csv, gzip, html, io, json, os, re, sys, unicodedata, urllib.request

PAISES = {'en:' + p for p in 'colombia mexico peru ecuador chile argentina venezuela panama costa-rica guatemala bolivia dominican-republic uruguay paraguay el-salvador honduras nicaragua'.split()}
CAMPOS = ['code', 'product_name', 'generic_name', 'brands', 'quantity', 'countries_tags', 'image_url', 'unique_scans_n']
FUENTES = {'comida': ('f', 'openfoodfacts'), 'belleza': ('b', 'openbeautyfacts'), 'otros': ('p', 'openproductsfacts')}
SALIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'catalogo', 'latam.tsv')

def valido(c):
    if not c.isdigit() or len(c) not in (8, 12, 13): return False
    d = [int(x) for x in c.zfill(13)]
    return (10 - sum(x * (3 if i % 2 else 1) for i, x in enumerate(d[:12])) % 10) % 10 == d[12]

def filtrar(web, salida):
    url = f'https://static.{web}.org/data/en.{web}.org.products.csv.gz'
    r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'catalogo-tienda/1.0'}), timeout=120)
    with open(salida + '.parcial', 'w', encoding='utf-8') as o:
        for f in csv.DictReader(io.TextIOWrapper(gzip.GzipFile(fileobj=r), encoding='utf-8', errors='replace'), delimiter='\t', quoting=csv.QUOTE_NONE):
            if PAISES & set((f.get('countries_tags') or '').split(',')) and valido(f['code']) and (f.get('product_name') or '').strip():
                o.write(json.dumps({c: f.get(c) or '' for c in CAMPOS}, ensure_ascii=False) + '\n')
    os.replace(salida + '.parcial', salida)

MENORES = set('de del la las el los y e o con sin en a al para por x'.split())
def limpio(t, tope, titulo=True):
    t = re.sub(r'\s+', ' ', html.unescape(html.unescape(t)).replace('\t', ' ')).strip(' .,;-_*"\'')
    if titulo and len(t) > 3 and (t.isupper() or t.islower()):
        t = ' '.join(p.lower() if i and p.lower() in MENORES else p[:1].upper() + p[1:].lower() for i, p in enumerate(t.split()))
    return t if len(t) <= tope else t[:tope].rsplit(' ', 1)[0]
def llano(t): return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()).strip()

# Códigos que cada tienda se inventa (balanzas, cupones, libros) y medicamentos, que no se venden en un mostrador cualquiera.
INTERNO = re.compile(r'^(2|02|04|05|97[789]|98|99)')
REMEDIO = re.compile(r'\b(\d+ ?mg|tabletas?|capsulas?|comprimidos?|ampollas?|jarabe para|ibuprofeno|acetaminofen|paracetamol|amoxicilina|cefalexina|loratadina|omeprazol|losartan|metformina)\b')

def fila(r, letra):
    codigo = r['code']
    largo = codigo.zfill(13)
    corto = len(codigo) == 8
    if INTERNO.match(largo) and not corto or corto and codigo[0] in '02': return None
    marca = limpio(r['brands'].split(',')[0], 40)
    if llano(marca) in ('', 'sin marca', 'no', 'na', 'n a', 'unknown', 'generico', 'ninguna', 'none', 'test'): marca = ''
    nombre = limpio(r['product_name'], 80)
    if re.search(r'\S@\S+\.\w', nombre): return None # hay quien escribe su correo en vez del producto
    n = llano(nombre)
    foto = ''
    m = re.fullmatch(r'https://images\.\w+\.org/images/products/(\d{3})/(\d{3})/(\d{3})/(\d{4})/front_([a-z]{2})\.(\d+)\.400\.jpg', r['image_url'])
    if m and ''.join(m.groups()[:4]) == largo: foto = f'{letra}.{m[5]}.{m[6]}'
    if len(re.sub(r'[^a-z]', '', n)) < 3 or re.search(r'\b(test|prueba|unknown|producto)\b', n) or letra != 'f' and REMEDIO.search(n): return None
    if not marca and (not foto or len(n.split()) < 2): return None # «shampoo» a secas no identifica nada
    paises = set(r['countries_tags'].split(','))
    de_aqui = largo[:3] in ('740', '741', '742', '743', '744', '745', '746', '750', '759', '770', '771', '773', '775', '777', '778', '779', '780', '784', '786')
    if not de_aqui and not (marca and foto): return None
    cantidad = limpio(r['quantity'], 24, False).lower()
    orden = (not (largo.startswith('77') and largo[2] in '01'), 'en:colombia' not in paises, not de_aqui, not foto, -int(float(r['unique_scans_n'] or 0)), codigo)
    return orden, '\t'.join([codigo, nombre, marca, cantidad, foto])

def main():
    csv.field_size_limit(10 ** 9)
    carpeta = sys.argv[1]
    filas = {}
    for nombre, (letra, web) in FUENTES.items():
        archivo = os.path.join(carpeta, nombre + '.jsonl')
        if not os.path.exists(archivo): filtrar(web, archivo)
        for l in open(archivo, encoding='utf-8'):
            f = fila(json.loads(l), letra)
            if f: filas.setdefault(f[0][-1].lstrip('0'), f)
    with open(SALIDA, 'w', encoding='utf-8', newline='\n') as o: o.write('\n'.join(t for _, t in sorted(filas.values())))
    print(len(filas), 'productos,', os.path.getsize(SALIDA) // 1024, 'KB')

if __name__ == '__main__': main()
