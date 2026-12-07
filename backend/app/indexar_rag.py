"""Arma o actualiza el índice del RAG (tabla `fragmentos`).

    uv run python -m app.indexar_rag              con embeddings (Ollama abierto + `ollama pull nomic-embed-text`)
    uv run python -m app.indexar_rag --sin-ia     solo texto: la búsqueda usará palabras clave (BM25)

Correrlo después de `cargar_datos` o cuando lleguen ofertas nuevas. Solo vuelve a embeber lo que cambió.
"""
from __future__ import annotations

import json
import sys
import time

from .db import SessionLocal
from .servicios import rag


def main() -> None:
    con_ia = '--sin-ia' not in sys.argv
    inicio = time.perf_counter()
    with SessionLocal() as db:
        res = rag.indexar(db, con_embeddings=con_ia, avance=lambda n, total: print(f'  embebidos {n}/{total}', flush=True))
    print(json.dumps(res, ensure_ascii=False, indent=2))
    print(f'Listo en {time.perf_counter() - inicio:.1f} s')
    if res['error']:
        print(f'AVISO: sin embeddings ({res["error"]}). La búsqueda usará palabras clave.')


if __name__ == '__main__':
    main()
