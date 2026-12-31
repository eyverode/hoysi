# Sirve app/ en este equipo con las mismas rutas limpias de la web publicada (/inicio, /demo/vender).
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Rutas(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        limpia = path.split("?")[0]
        return super().translate_path("/index.html" if limpia == "/creditos" else "/app.html" if limpia != "/" and "." not in limpia else path)


app = Path(__file__).resolve().parent.parent / "app"
ThreadingHTTPServer(("127.0.0.1", 8080), partial(Rutas, directory=str(app))).serve_forever()
