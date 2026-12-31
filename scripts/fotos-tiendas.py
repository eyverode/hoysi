"""Fotos de producto sobre blanco tomadas de tiendas en línea, cruzadas por código de barras.
Uso: python -P scripts/fotos-tiendas.py TIENDAS_DIR
TIENDAS_DIR tiene los .jsonl de fotos-codigos.py ({ean, fotos, url, tienda}). No se edita ninguna foto: la que no tiene fondo blanco
(o trae una franja con publicidad) se descarta y se prueba la siguiente; la franja solo se acepta si no hay otra. Guarda la fuente de cada una en docs/fotos-tiendas.tsv,
para retirarla si la tienda o la marca lo piden, y marca «w» en latam.tsv; las demás filas quedan sin foto."""
import glob, io, json, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOTOS, FUENTES = f'{RAIZ}/app/catalogo/fotos', f'{RAIZ}/docs/fotos-tiendas.tsv'
LADO = 256

def abrir(datos):  # tal cual la tienda: transparente pasa a blanco y se completa a cuadrado sin cortar el producto
    im = Image.open(io.BytesIO(datos)).convert('RGBA')
    im = Image.alpha_composite(Image.new('RGBA', im.size, 'white'), im).convert('RGB')
    l = max(im.size); c = Image.new('RGB', (l, l), 'white')
    c.paste(im, ((l - im.width) // 2, (l - im.height) // 2))
    return im, c.resize((LADO, LADO), Image.LANCZOS)

def sobre_blanco(im, franja=False):
    """Las cuatro esquinas y el 70 % de cada borde son blancos: ni foto casera ni franja pegada a un lado. Y no está vacía.
    Con franja=True se admite la que la tienda pega a la derecha con el nombre o el tamaño: solo mira el borde izquierdo y el de arriba."""
    g = im.convert('RGB').resize((64, 64), Image.BOX).convert('RGB')
    px = [[min(g.getpixel((x, y))) >= 242 for x in range(64)] for y in range(64)]
    bordes = [px[0], px[63], [f[0] for f in px], [f[63] for f in px]]
    if not all(px[y][x] for y in (0, 1, 62, 63) for x in ((0, 1) if franja else (0, 1, 62, 63))): return False
    if min(min(g.getpixel((x, y))) for x in range(64) for y in range(64)) > 185: return False  # el aviso gris de «imagen no disponible»
    if franja: bordes = [bordes[0], bordes[2]]
    else:  # etiqueta despegada del borde: una columna en blanco y, a su derecha, algo alto y angosto
        blancas = [x for x in range(42, 62) if all(px[y][x] for y in range(64))]
        if blancas and sum(not all(px[y][blancas[-1] + 1:]) for y in range(64)) > 28 and any(not px[y][x] for y in range(64) for x in range(42)): return False
    return all(sum(b) >= 45 for b in bordes) and sum(map(sum, px)) < 64 * 64 * .97

def guardar(codigo, im): im.save(f'{FOTOS}/{codigo}.webp', 'WEBP', quality=74, method=6)

def bajar(trabajo):
    codigo, ofertas = trabajo
    con_franja = None
    for x in ofertas[:5]:
        for foto in x['fotos'][:3]:
            try:
                url = re.sub(r'/ids/(\d+)(-\d+-\d+)?/', r'/ids/\1-500-500/', foto)  # VTEX sirve cualquier tamaño
                url = urllib.parse.quote(url, safe=':/?=&%')  # algunas llevan ñ o espacios
                with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (catalogo-tienda/1.0)'}), timeout=30) as r: im, lista = abrir(r.read())
                fuente = codigo, x['tienda'], x.get('url') or ''
                if sobre_blanco(im): guardar(codigo, lista); return fuente
                if not con_franja and sobre_blanco(im, franja=True): con_franja = lista, fuente
            except Exception as e: print('falla', codigo, e, flush=True)
    if con_franja: guardar(codigo, con_franja[0]); return con_franja[1]
    return None

def marcar():
    p = f'{RAIZ}/app/catalogo/latam.tsv'
    hay = {f[:-5] for f in os.listdir(FOTOS)}
    filas = [l.split('\t') for l in open(p, encoding='utf-8').read().split('\n')]
    for f in filas:
        if len(f) == 5: f[4] = 'w' if f[0] in hay else ''
    open(p, 'w', encoding='utf-8', newline='\n').write('\n'.join('\t'.join(f) for f in filas))
    print(sum(f[-1] == 'w' for f in filas), 'de', len(filas), 'con foto')

def main():
    hechos = {l.split('\t', 1)[0] for l in open(FUENTES, encoding='utf-8')}
    ofertas = {}
    for a in sorted(glob.glob(f'{sys.argv[1]}/*.jsonl')):
        for l in open(a, encoding='utf-8'):
            if not l.endswith('}\n'): continue  # última línea a medias si la búsqueda sigue
            x = json.loads(l)
            if x['ean'] not in hechos: ofertas.setdefault(x['ean'], []).append(x)
    print(len(ofertas), 'por bajar', flush=True)
    buenas = 0
    with ThreadPoolExecutor(12) as ex, open(FUENTES, 'a', encoding='utf-8', newline='\n') as f:
        for i, r in enumerate(ex.map(bajar, ofertas.items()), 1):
            if r: f.write('\t'.join(r) + '\n'); buenas += 1
            if i % 500 == 0: print(i, buenas, flush=True); f.flush()
    marcar()

if __name__ == '__main__': main()
