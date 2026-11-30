"""Servicio de dominio: mapa, ruta y avance. Es código, sin IA (exacto, instantáneo y gratis).

Es una traducción directa de src/lib/skills.js. Las pruebas (tests/test_dominio.py) comparan
los resultados con los del front para varios casos, así que si cambias uno cambia el otro.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import models


@dataclass
class Catalogo:
    habilidades: dict[str, dict]  # id -> {nombre, cat, nivel, horas, req}
    posiciones: dict[str, dict]  # id -> {id, nombre, resumen, color, habilidades}
    orden_posiciones: list[str] = field(default_factory=list)


def cargar_catalogo(db: Session) -> Catalogo:
    habs = {
        h.id: {'id': h.id, 'nombre': h.nombre, 'cat': h.cat, 'nivel': h.nivel, 'horas': h.horas, 'req': list(h.req)}
        for h in db.scalars(select(models.Habilidad))
    }
    pos = {}
    for p in db.scalars(select(models.Posicion)):
        pos[p.id] = {'id': p.id, 'nombre': p.nombre, 'resumen': p.resumen, 'color': p.color, 'habilidades': p.habilidades}
    return Catalogo(habs, pos, list(pos))


def redondear(x: float) -> int:
    """Como Math.round de JavaScript (0,5 sube). round() de Python redondea 0,5 al par."""
    return math.floor(x + 0.5)


# ---------- Mapa ----------

def calcular_mapa(ids: list[str], cat: Catalogo) -> dict:
    """base: en TODAS las posiciones · compartidas: en más de una · complementarias: solo en una."""
    posiciones = [cat.posiciones[i] for i in ids if i in cat.posiciones]
    conteo: dict[str, list[str]] = {}
    for p in posiciones:
        for h in p['habilidades']:
            conteo.setdefault(h, []).append(p['id'])

    base: list[str] = []
    compartidas: list[dict] = []
    complementarias: dict[str, list[str]] = {p['id']: [] for p in posiciones}
    for h, quienes in conteo.items():
        if len(quienes) == len(posiciones):
            base.append(h)
        elif len(quienes) > 1:
            compartidas.append({'id': h, 'posiciones': quienes})
        else:
            complementarias[quienes[0]].append(h)

    nivel = lambda h: cat.habilidades[h]['nivel']
    base.sort(key=nivel)
    compartidas.sort(key=lambda c: nivel(c['id']))
    for lista in complementarias.values():
        lista.sort(key=nivel)

    return {
        'posiciones': [p['id'] for p in posiciones],
        'base': base,
        'compartidas': compartidas,
        'complementarias': complementarias,
        'total': len(conteo),
        'conteo': conteo,
    }


# ---------- Ruta ----------

def calcular_ruta(ids: list[str], cat: Catalogo) -> dict:
    """Ordena por prerrequisitos y agrupa en fases: base → compartidas → especialización de cada puesto."""
    mapa = calcular_mapa(ids, cat)
    if not mapa['posiciones']:
        return {'fases': [], 'horas': 0, 'mapa': mapa}

    todas = set(mapa['conteo'])
    vistas: set[str] = set()

    def ordenar(lista: list[str]) -> list[str]:
        res: list[str] = []

        def visitar(h: str) -> None:
            if h in vistas or h not in todas:
                return
            vistas.add(h)
            for r in cat.habilidades[h]['req']:
                visitar(r)
            res.append(h)

        for h in sorted(lista, key=lambda h: cat.habilidades[h]['nivel']):
            visitar(h)
        return res

    una_sola = len(mapa['posiciones']) == 1
    fases: list[dict] = []

    base = ordenar(mapa['base'])
    if base:
        fases.append({
            'titulo': 'Habilidades del puesto' if una_sola else 'Fase 1 · Base común',
            'desc': 'Todo lo que pide la posición, en orden de prerrequisitos.' if una_sola
            else 'Lo que sirve para todas tus posiciones. Empieza por aquí.',
            'habilidades': base,
            'color': None,
        })

    comp = ordenar([c['id'] for c in mapa['compartidas']])
    if comp:
        fases.append({
            'titulo': 'Fase 2 · Compartidas',
            'desc': 'Sirven para más de una de tus posiciones.',
            'habilidades': comp,
            'color': None,
        })

    for pid in mapa['posiciones']:
        p = cat.posiciones[pid]
        lista = ordenar(mapa['complementarias'][pid])
        if lista:
            fases.append({
                'titulo': f"Fase {len(fases) + 1} · Especialización: {p['nombre']}",
                'desc': f"Lo que complementa tu perfil para {p['nombre'].lower()}.",
                'habilidades': lista,
                'color': p['color'],
            })

    horas = sum(cat.habilidades[h]['horas'] for f in fases for h in f['habilidades'])
    return {'fases': fases, 'horas': horas, 'mapa': mapa}


def habilidades_de(ids: list[str], cat: Catalogo) -> list[str]:
    """Habilidades del plan en orden (las mismas fases de la ruta)."""
    return [h for f in calcular_ruta(ids, cat)['fases'] for h in f['habilidades']]


# ---------- Lo que ya sabes y avance ----------

CREDITO = {'no': 0.0, 'basico': 0.5, 'domino': 1.0}


def estado_saber(h: str, completadas: set[str], saberes: dict[str, str]) -> str:
    if h in completadas:
        return 'domino'
    return 'basico' if saberes.get(h) == 'basico' else 'no'


def horas_pendientes(h: str, completadas: set[str], saberes: dict[str, str], cat: Catalogo) -> int:
    return redondear(cat.habilidades[h]['horas'] * (1 - CREDITO[estado_saber(h, completadas, saberes)]))


def avance(lista: list[str], completadas: set[str], saberes: dict[str, str], cat: Catalogo) -> dict:
    """Avance pesado por horas (Python 30 h pesa más que Git 8 h)."""
    total = sum(cat.habilidades[h]['horas'] for h in lista)
    rest = sum(horas_pendientes(h, completadas, saberes, cat) for h in lista)
    return {
        'horas_total': total,
        'horas_rest': rest,
        'horas_ahorradas': total - rest,
        'pct': redondear((total - rest) / total * 100) if total else 0,
        'hechas': sum(1 for h in lista if h in completadas),
        'basicas': sum(1 for h in lista if h not in completadas and saberes.get(h) == 'basico'),
    }


def nivel_desde(pct: int) -> str:
    return 'avanzado' if pct >= 55 else 'intermedio' if pct >= 20 else 'principiante'


def semanas_de_plazo(plazo_meses: int) -> int:
    return redondear(plazo_meses * 4.33)  # igual que el front


def semana_actual(fecha_inicio: datetime | None, hoy: datetime | None = None) -> int:
    if fecha_inicio is None:
        return 1
    hoy = hoy or datetime.now(timezone.utc)
    if fecha_inicio.tzinfo is None:  # SQLite devuelve fechas sin zona
        fecha_inicio = fecha_inicio.replace(tzinfo=timezone.utc)
    return max(1, math.ceil((hoy - fecha_inicio).total_seconds() / (7 * 86400)))


def resumen_plan(objetivos: list[str], completadas: set[str], saberes: dict[str, str],
                 horas_semana: int, plazo_meses: int, fecha_inicio: datetime | None, cat: Catalogo) -> dict:
    """Todo lo que el Inicio necesita: avance total, por objetivo, semanas que faltan y si vas a tiempo."""
    lista = habilidades_de(objetivos, cat)
    a = avance(lista, completadas, saberes, cat)
    semanas = math.ceil(a['horas_rest'] / max(horas_semana, 1))
    semanas_plazo = semanas_de_plazo(plazo_meses)
    actual = semana_actual(fecha_inicio)
    return {
        **a,
        'habilidades': lista,
        'nivel': nivel_desde(a['pct']),
        'semana_actual': actual,
        'semanas_restantes': semanas,
        'semanas_plazo': semanas_plazo,
        'vas_a_tiempo': actual + semanas <= semanas_plazo,
        'horas_semana_necesarias': math.ceil(a['horas_rest'] / semanas_plazo) if semanas_plazo else None,
        'por_objetivo': [
            {'posicion': pid, **avance(cat.posiciones[pid]['habilidades'], completadas, saberes, cat)}
            for pid in objetivos if pid in cat.posiciones
        ],
    }
