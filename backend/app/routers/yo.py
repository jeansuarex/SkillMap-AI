"""Todo lo del usuario con sesión: perfil, objetivos, progreso, temas, pareo y su resumen.

Las reglas son las mismas de src/lib/state.jsx: máximo 3 objetivos, siempre queda uno,
quitar no borra el progreso, cambiar uno por otro reinicia la fecha y se guarda en el historial.
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db
from ..models import ahora
from ..seguridad import usuario_actual
from ..servicios import dominio

router = APIRouter(prefix='/yo', tags=['Mi cuenta'])
MAX_OBJETIVOS = 3


def estado(u: models.Usuario) -> dict:
    return {
        'id': u.id, 'nombre': u.nombre, 'correo': u.correo, 'foto': u.foto,
        'horas_semana': u.horas_semana, 'motivo': u.motivo, 'plazo_meses': u.plazo_meses, 'fecha_inicio': u.fecha_inicio,
        'objetivos': [o.posicion_id for o in u.objetivos],
        'completadas': [p.habilidad_id for p in u.progreso if p.estado == 'domino'],
        'saberes': {p.habilidad_id: 'basico' for p in u.progreso if p.estado == 'basico'},
        'temas_hechos': {t.clave: True for t in u.temas_hechos},
        'historial': u.historial,
        'pareo': {r.clave: r for r in u.pareo},
        'preferencias': u.preferencias or {},
    }


def _existe_posicion(db: Session, pid: str) -> None:
    if db.get(models.Posicion, pid) is None:
        raise HTTPException(404, f'No existe la posición «{pid}»')


def _reordenar(u: models.Usuario, ids: list[str]) -> None:
    por_id = {o.posicion_id: o for o in u.objetivos}
    u.objetivos = [por_id.get(p) or models.Objetivo(posicion_id=p) for p in ids]
    for i, o in enumerate(u.objetivos):
        o.orden = i


@router.get('', response_model=schemas.EstadoUsuario)
def yo(u: models.Usuario = Depends(usuario_actual)):
    return estado(u)


@router.patch('', response_model=schemas.EstadoUsuario)
def editar_perfil(datos: schemas.PerfilPatch, u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    cambios = datos.model_dump(exclude_unset=True, exclude={'preferencias'})
    for k, v in cambios.items():
        if v is not None:
            setattr(u, k, v.strip() if k == 'nombre' else v)
    if datos.preferencias is not None:
        u.preferencias = {**(u.preferencias or {}), **datos.preferencias}
    db.commit()
    return estado(u)


@router.delete('', status_code=status.HTTP_204_NO_CONTENT)
def borrar_cuenta(u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    """«Reiniciar todo» del front: borra la cuenta y todo su progreso."""
    db.delete(u)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get('/resumen', response_model=schemas.ResumenOut)
def resumen(u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    """Avance del plan (pesado por horas), por objetivo, semanas que faltan y si vas a tiempo."""
    cat = dominio.cargar_catalogo(db)
    e = estado(u)
    return dominio.resumen_plan(e['objetivos'], set(e['completadas']), e['saberes'], u.horas_semana, u.plazo_meses, u.fecha_inicio, cat)


@router.get('/ruta', response_model=schemas.RutaOut)
def mi_ruta(u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    cat = dominio.cargar_catalogo(db)
    return dominio.calcular_ruta([o.posicion_id for o in u.objetivos], cat)


# ---------- Objetivos ----------

@router.post('/objetivos', response_model=schemas.EstadoUsuario)
def agregar_objetivo(datos: schemas.AgregarObjetivoIn, u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    """Ampliar el plan. No reinicia la fecha. Puede traer los ajustes de horas y plazo que se aceptaron."""
    _existe_posicion(db, datos.posicion_id)
    ids = [o.posicion_id for o in u.objetivos]
    if datos.posicion_id in ids:
        raise HTTPException(409, 'Ese puesto ya está en tus objetivos')
    if len(ids) >= MAX_OBJETIVOS:
        raise HTTPException(409, f'Máximo {MAX_OBJETIVOS} objetivos')
    _reordenar(u, [*ids, datos.posicion_id])
    if datos.horas_semana:
        u.horas_semana = datos.horas_semana
    if datos.plazo_meses:
        u.plazo_meses = datos.plazo_meses
    u.historial.append(models.EventoObjetivo(accion='agregar', a=datos.posicion_id))
    db.commit()
    return estado(u)


@router.post('/objetivos/{pid}/quitar', response_model=schemas.EstadoUsuario)
def quitar_objetivo(pid: str, datos: schemas.QuitarObjetivoIn, u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    """Siempre queda al menos uno. El progreso no se borra."""
    ids = [o.posicion_id for o in u.objetivos]
    if pid not in ids:
        raise HTTPException(404, 'Ese puesto no está en tus objetivos')
    if len(ids) <= 1:
        raise HTTPException(409, 'Tiene que quedar al menos un objetivo. Para cambiarlo usa «cambiar».')
    _reordenar(u, [x for x in ids if x != pid])
    u.historial.append(models.EventoObjetivo(accion='quitar', de=pid, motivo=datos.motivo))
    db.commit()
    return estado(u)


@router.post('/objetivos/cambiar', response_model=schemas.EstadoUsuario)
def cambiar_objetivo(datos: schemas.CambiarObjetivoIn, u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    """Reemplazar un objetivo por otro en el mismo lugar. Es un cambio de rumbo: reinicia la fecha."""
    _existe_posicion(db, datos.a)
    ids = [o.posicion_id for o in u.objetivos]
    if datos.de not in ids:
        raise HTTPException(404, 'El puesto que quieres cambiar no está en tus objetivos')
    if datos.a in ids:
        raise HTTPException(409, 'El puesto nuevo ya está en tus objetivos')
    _reordenar(u, [datos.a if x == datos.de else x for x in ids])
    u.fecha_inicio = ahora()
    u.historial.append(models.EventoObjetivo(accion='cambiar', de=datos.de, a=datos.a, motivo=datos.motivo))
    db.commit()
    return estado(u)


@router.post('/objetivos/{pid}/principal', response_model=schemas.EstadoUsuario)
def hacer_principal(pid: str, u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    ids = [o.posicion_id for o in u.objetivos]
    if pid not in ids:
        raise HTTPException(404, 'Ese puesto no está en tus objetivos')
    _reordenar(u, [pid, *[x for x in ids if x != pid]])
    db.commit()
    return estado(u)


# ---------- Progreso, temas y pareo ----------

@router.put('/progreso/{hid}', response_model=schemas.EstadoUsuario)
def marcar_progreso(hid: str, datos: schemas.ProgresoIn, u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    """estado: 'no' (lo borra), 'basico' o 'domino'. `fuente` y `puntaje` dicen cómo se ganó."""
    if db.get(models.Habilidad, hid) is None:
        raise HTTPException(404, f'No existe la habilidad «{hid}»')
    actual = next((p for p in u.progreso if p.habilidad_id == hid), None)
    if datos.estado == 'no':
        if actual:
            u.progreso.remove(actual)
    elif actual:
        actual.estado, actual.fuente, actual.puntaje = datos.estado, datos.fuente, datos.puntaje
    else:
        u.progreso.append(models.Progreso(habilidad_id=hid, estado=datos.estado, fuente=datos.fuente, puntaje=datos.puntaje))
    db.commit()
    return estado(u)


@router.put('/temas', response_model=schemas.EstadoUsuario)
def marcar_tema(datos: schemas.TemaIn, u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    actual = next((t for t in u.temas_hechos if t.clave == datos.clave), None)
    if datos.hecho and not actual:
        u.temas_hechos.append(models.TemaHecho(clave=datos.clave))
    elif not datos.hecho and actual:
        u.temas_hechos.remove(actual)
    db.commit()
    return estado(u)


@router.post('/pareo/{clave}', response_model=schemas.RecordPareoOut)
def registrar_pareo(clave: str, datos: schemas.PareoIn, u: models.Usuario = Depends(usuario_actual), db: Session = Depends(get_db)):
    """Guarda una partida: suma una jugada y actualiza el récord si lo superó."""
    r = next((x for x in u.pareo if x.clave == clave), None)
    if r is None:
        r = models.RecordPareo(clave=clave, mejor=0, jugadas=0)
        u.pareo.append(r)
    r.jugadas += 1
    r.mejor = max(r.mejor, datos.puntaje)
    db.commit()
    return r
