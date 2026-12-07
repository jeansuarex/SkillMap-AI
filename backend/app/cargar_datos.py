"""Carga el catálogo (app/seed/datos.json) en la base de datos.

    node scripts/exportar-datos.mjs        (desde la raíz: pasa src/data/ a JSON)
    uv run python -m app.cargar_datos      (desde backend/)

Se puede correr muchas veces: actualiza habilidades y posiciones sin tocar los datos de los usuarios,
y reemplaza el contenido (tarjetas, preguntas, recursos, glosario).
"""
from __future__ import annotations

import json
from pathlib import Path

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from . import models

ARCHIVO = Path(__file__).parent / 'seed' / 'datos.json'
HABILIDAD_DE_PREGUNTA = Path(__file__).parent / 'seed' / 'pregunta_habilidad.json'


def cargar(db: Session, datos: dict) -> dict:
    cat, temas = datos['catalogo'], datos['temas']
    hab_de = datos.get('pregunta_habilidad', {})  # posición -> {texto de la pregunta: habilidad}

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

    for tabla in (models.Tarjeta, models.Recurso, models.Termino, models.PuestoProximo):
        db.execute(delete(tabla))

    for hid, lista in datos['tarjetas'].items():
        db.add_all(models.Tarjeta(habilidad_id=hid, orden=i, pregunta=t['p'], respuesta=t['r'], rama=t.get('rama', ''))
                   for i, t in enumerate(lista))

    # Las preguntas se actualizan en su lugar (posición + orden) en vez de borrarse: las sesiones de
    # práctica guardadas apuntan a ellas. Las que sobran se borran solo si nadie las usa.
    existentes = {(q.posicion_id, q.orden): q for q in db.scalars(select(models.PreguntaEntrevista))}
    for pid, lista in datos['entrevista'].items():
        for i, q in enumerate(lista):
            fila = existentes.pop((pid, i), None) or models.PreguntaEntrevista(posicion_id=pid, orden=i)
            fila.pregunta, fila.area, fila.tema = q['p'], q.get('area', ''), q.get('tema', '')
            fila.nivel, fila.tipo, fila.respuesta = q.get('nivel', 'basica'), q.get('tipo', 'tecnica'), q.get('respuesta', '')
            fila.habilidad_id = hab_de.get(pid, {}).get(q['p'], '')
            fila.puntos, fila.ejemplo, fila.errores = q.get('puntos', []), q.get('ejemplo', ''), q.get('errores', [])
            fila.seguimiento = q.get('seguimiento', [])
            db.add(fila)
    usadas = set(db.scalars(select(models.Turno.pregunta_id).distinct()))
    for q in existentes.values():
        if q.id not in usadas:
            db.delete(q)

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
    datos = json.loads(ARCHIVO.read_text(encoding='utf-8'))
    if HABILIDAD_DE_PREGUNTA.exists():
        datos['pregunta_habilidad'] = json.loads(HABILIDAD_DE_PREGUNTA.read_text(encoding='utf-8'))
    return datos


if __name__ == '__main__':
    from .db import SessionLocal

    with SessionLocal() as db:
        print('Cargado:', cargar(db, leer_archivo()))
