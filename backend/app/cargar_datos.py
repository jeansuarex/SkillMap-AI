"""Carga el catálogo (app/seed/datos.json) en la base de datos.

    node scripts/exportar-datos.mjs        (desde la raíz: pasa src/data/ a JSON)
    uv run python -m app.cargar_datos      (desde backend/)

Se puede correr muchas veces: actualiza habilidades y posiciones sin tocar los datos de los usuarios,
y reemplaza el contenido (tarjetas, preguntas, recursos, glosario).
"""
from __future__ import annotations

import json
from pathlib import Path

from sqlalchemy import delete
from sqlalchemy.orm import Session

from . import models

ARCHIVO = Path(__file__).parent / 'seed' / 'datos.json'


def cargar(db: Session, datos: dict) -> dict:
    cat, temas = datos['catalogo'], datos['temas']

    for hid, h in cat['habilidades'].items():
        t = temas.get(hid, {})
        db.merge(models.Habilidad(id=hid, nombre=h['nombre'], cat=h['cat'], nivel=h['nivel'], horas=h['horas'],
                                  req=h['req'], resumen=t.get('resumen', ''), ramas=t.get('ramas', [])))
    db.flush()

    for p in cat['posiciones']:
        pos = db.get(models.Posicion, p['id']) or models.Posicion(id=p['id'])
        pos.nombre, pos.resumen, pos.color = p['nombre'], p.get('resumen', ''), p.get('color', '')
        pos.enlaces = [models.PosicionHabilidad(habilidad_id=h, orden=i) for i, h in enumerate(p['habilidades'])]
        db.add(pos)
    db.flush()

    for tabla in (models.Tarjeta, models.PreguntaEntrevista, models.Recurso, models.Termino, models.PuestoProximo):
        db.execute(delete(tabla))

    for hid, lista in datos['tarjetas'].items():
        db.add_all(models.Tarjeta(habilidad_id=hid, orden=i, pregunta=t['p'], respuesta=t['r'], rama=t.get('rama', ''))
                   for i, t in enumerate(lista))

    for pid, lista in datos['entrevista'].items():
        db.add_all(models.PreguntaEntrevista(
            posicion_id=pid, orden=i, pregunta=q['p'], area=q.get('area', ''), tema=q.get('tema', ''),
            nivel=q.get('nivel', 'basica'), tipo=q.get('tipo', 'tecnica'), respuesta=q.get('respuesta', ''),
            puntos=q.get('puntos', []), ejemplo=q.get('ejemplo', ''), errores=q.get('errores', []),
            seguimiento=q.get('seguimiento', []),
        ) for i, q in enumerate(lista))

    for pid, grupos in datos['recursos'].items():
        for tipo, lista in grupos.items():
            db.add_all(models.Recurso(posicion_id=pid, tipo=tipo, orden=i, datos=r) for i, r in enumerate(lista))

    for hid, lista in datos['glosario'].items():
        db.add_all(models.Termino(habilidad_id=hid, termino=t['t'], definicion=t['d']) for t in lista)

    db.add_all(models.PuestoProximo(id=p['id'], nombre=p['nombre'], area=p['area'], orden=i)
               for i, p in enumerate(datos['proximamente']))

    db.commit()
    return {
        'habilidades': len(cat['habilidades']),
        'posiciones': len(cat['posiciones']),
        'tarjetas': sum(map(len, datos['tarjetas'].values())),
        'preguntas': sum(map(len, datos['entrevista'].values())),
        'glosario': sum(map(len, datos['glosario'].values())),
    }


def leer_archivo() -> dict:
    return json.loads(ARCHIVO.read_text(encoding='utf-8'))


if __name__ == '__main__':
    from .db import SessionLocal

    with SessionLocal() as db:
        print('Cargado:', cargar(db, leer_archivo()))
