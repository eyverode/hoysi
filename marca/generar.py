"""Copia la marca a la app. Uso: python marca/generar.py  (los PNG del icono salen de scripts/capturas.mjs)"""
from pathlib import Path

MARCA = Path(__file__).resolve().parent
APP = MARCA.parent / "app"
for de, a in {"simbolo.svg": "simbolo.svg", "simbolo-pequeno.svg": "icono.svg"}.items():  # el favicon se ve a 16 y 32 px
    (APP / a).write_text((MARCA / de).read_text(encoding="utf-8"), encoding="utf-8", newline="\n")
