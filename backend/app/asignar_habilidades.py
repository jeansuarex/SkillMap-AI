"""Asigna a cada pregunta de entrevista la habilidad que evalúa (una sola, de las habilidades de su posición).

    uv run python -m app.asignar_habilidades          (desde backend/, con la IA configurada)

Lo hace la IA una vez, por posición, y lo guarda en app/seed/pregunta_habilidad.json; cargar_datos lo lee.
Sirve para el botón «Practicar con Explícamelo» de cada habilidad y para los puntos de «Dominada».
Solo pregunta por las que faltan: correrlo otra vez no gasta peticiones si ya están todas.
"""
from __future__ import annotations

import json
import time
from pathlib import Path

from pydantic import BaseModel

from .servicios import llm

ARCHIVO = Path(__file__).parent / 'seed' / 'pregunta_habilidad.json'
DATOS = Path(__file__).parent / 'seed' / 'datos.json'


class _Salida(BaseModel):
    habilidades: list[str]


def _pedir(posicion: dict, habilidades: dict, preguntas: list[dict]) -> list[str]:
    opciones = '\n'.join(f'- {h}: {habilidades[h]["nombre"]}' for h in posicion['habilidades'])
    lista = '\n'.join(f'{i}. [{q.get("area", "")} · {q.get("tema", "")}] {q["p"]}' for i, q in enumerate(preguntas))
    mensajes = [
        {'role': 'system', 'content': 'Clasificas preguntas de entrevista técnica según la habilidad que evalúan. Responde solo JSON.'},
        {'role': 'user', 'content': (
            f'Puesto: {posicion["nombre"]}. Habilidades posibles (usa SOLO estos ids):\n{opciones}\n\n'
            f'Preguntas (numeradas desde 0):\n{lista}\n\n'
            f'Devuelve {{"habilidades": [...]}} con {len(preguntas)} ids, uno por pregunta y en el mismo orden: '
            'la habilidad que MÁS evalúa cada pregunta. Las conductuales van a "comunicacion" si está en la lista.'
        )},
    ]
    for espera in (20, 40, 60, 0):  # Groq gratis: 8000 tokens por minuto; si se pasa, espera y reintenta
        try:
            salida = _Salida.model_validate(llm.chat_json(mensajes, _Salida.model_json_schema()))
            if len(salida.habilidades) == len(preguntas):
                break
            error = f'{posicion["id"]}: devolvió {len(salida.habilidades)} de {len(preguntas)}'
        except llm.LLMNoDisponible as e:
            if '429' not in str(e):
                raise
            error = str(e)
        if not espera:
            raise ValueError(error)
        time.sleep(espera)
    return [h if h in posicion['habilidades'] else '' for h in salida.habilidades]


def main() -> None:
    datos = json.loads(DATOS.read_text(encoding='utf-8'))
    habilidades = datos['catalogo']['habilidades']
    hecho: dict[str, dict[str, str]] = json.loads(ARCHIVO.read_text(encoding='utf-8')) if ARCHIVO.exists() else {}
    for pos in datos['catalogo']['posiciones']:
        preguntas = datos['entrevista'].get(pos['id'], [])
        ya = hecho.setdefault(pos['id'], {})
        faltan = [q for q in preguntas if q['p'] not in ya]
        for i in range(0, len(faltan), 25):  # en tandas, para no pasar el límite de la API
            tanda = faltan[i:i + 25]
            for q, h in zip(tanda, _pedir(pos, habilidades, tanda)):
                if h:
                    ya[q['p']] = h
        print(f'{pos["id"]}: {len(ya)}/{len(preguntas)}')
        ARCHIVO.write_text(json.dumps(hecho, ensure_ascii=False, indent=1), encoding='utf-8')


if __name__ == '__main__':
    main()
