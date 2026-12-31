"""Busca los códigos sin foto de latam.tsv en supermercados con catálogo VTEX público, de 40 en 40, y anota las fotos que ofrecen.
Uso: python -P scripts/fotos-codigos.py SALIDA nombre-pais=https://tienda ...   (p. ej. jumbo=https://www.jumbocolombia.com wong-pe=https://www.wong.pe)
Escribe SALIDA/<nombre>.jsonl, que lee fotos-tiendas.py. Se puede cortar y volver a lanzar: sigue donde iba. Antes de añadir una tienda, revisa su robots.txt."""
import json, os, sys, threading, time, urllib.request

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREFIJOS = {'ar': ('779',), 'pe': ('775',), 'mx': ('750',), 'cr': ('74',), 'gt': ('74',), 'sv': ('74',), 'pa': ('74',)}  # sin país: Colombia
salida = sys.argv[1]
filas = [l.rstrip('\n').split('\t') for l in open(f'{RAIZ}/app/catalogo/latam.tsv', encoding='utf-8')]
FALTAN = [f[0] for f in filas if f[0].isdigit() and f[-1] != 'w']

def recorrer(nombre, base):
    propios = PREFIJOS.get(nombre.rsplit('-', 1)[-1], ('770',))
    codigos = sorted(FALTAN, key=lambda c: not c.startswith(propios))  # primero los de su país
    avance = f'{salida}/{nombre}.avance'
    i = int(open(avance).read()) if os.path.exists(avance) else 0
    hallados = fallos = 0
    with open(f'{salida}/{nombre}.jsonl', 'a', encoding='utf-8') as s:
        while i < len(codigos):
            lote = codigos[i:i + 40]
            quiero = {c.lstrip('0'): c for c in lote}
            url = f'{base}/api/catalog_system/pub/products/search?' + '&'.join('fq=alternateIds_Ean:' + c for c in lote) + '&_from=0&_to=49'
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (catalogo-tienda/1.0)'}), timeout=30) as r: productos = json.load(r)
                fallos = 0
            except Exception as e:
                fallos += 1
                if fallos == 5: return print(nombre, 'se detiene en', i, e, flush=True)
                time.sleep(4 * fallos); continue
            for p in productos:
                for it in p.get('items', []):
                    c = (it.get('ean') or '').lstrip('0')
                    if c in quiero and it.get('images'):
                        s.write(json.dumps({'ean': quiero[c], 'nombre': p.get('productName'), 'fotos': [x['imageUrl'] for x in it['images'][:4]], 'url': p.get('link'), 'tienda': nombre}, ensure_ascii=False) + '\n'); hallados += 1
            s.flush(); i += 40; open(avance, 'w').write(str(i)); time.sleep(.25)
    print(nombre, 'listo:', hallados, flush=True)

hilos = [threading.Thread(target=recorrer, args=t.split('=', 1)) for t in sys.argv[2:]]
for h in hilos: h.start()
for h in hilos: h.join()
