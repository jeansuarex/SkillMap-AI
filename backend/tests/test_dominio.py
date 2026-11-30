"""El servicio de dominio de Python debe dar EXACTAMENTE lo mismo que src/lib/skills.js.

Los casos esperados salen del front: node scripts/casos-dominio.mjs
"""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest

from app.servicios import dominio

CASOS = json.loads((Path(__file__).parent / 'casos_dominio.json').read_text(encoding='utf-8'))


@pytest.fixture(scope='module')
def cat(Sesion):
    with Sesion() as db:
        return dominio.cargar_catalogo(db)


@pytest.mark.parametrize('caso', CASOS['casos'], ids=lambda c: '+'.join(c['ids']))
def test_igual_que_el_front(caso, cat):
    mapa = dominio.calcular_mapa(caso['ids'], cat)
    assert {k: mapa[k] for k in caso['mapa']} == caso['mapa']

    ruta = dominio.calcular_ruta(caso['ids'], cat)
    assert ruta['fases'] == caso['ruta']['fases']
    assert ruta['horas'] == caso['ruta']['horas']

    lista = [h for f in ruta['fases'] for h in f['habilidades']]
    a = dominio.avance(lista, set(CASOS['completadas']), CASOS['saberes'], cat)
    esperado = caso['avance']
    assert a == {
        'horas_total': esperado['horasTotal'], 'horas_rest': esperado['horasRest'],
        'horas_ahorradas': esperado['horasAhorradas'], 'pct': esperado['pct'],
        'hechas': esperado['hechas'], 'basicas': esperado['basicas'],
    }


def test_redondeo_como_javascript():
    assert dominio.redondear(2.5) == 3  # round() de Python daría 2
    assert dominio.redondear(3.5) == 4
    assert dominio.redondear(2.4) == 2


def test_ruta_respeta_prerrequisitos(cat):
    for ids in (['ds'], ['ds', 'de', 'mle'], ['quant', 'be']):
        orden = [h for f in dominio.calcular_ruta(ids, cat)['fases'] for h in f['habilidades']]
        for i, h in enumerate(orden):
            for r in cat.habilidades[h]['req']:
                if r in orden:
                    assert orden.index(r) < i, f'{r} debería ir antes que {h}'


def test_sin_posiciones(cat):
    assert dominio.calcular_ruta([], cat)['fases'] == []


def test_nivel_y_semanas():
    assert dominio.nivel_desde(10) == 'principiante'
    assert dominio.nivel_desde(20) == 'intermedio'
    assert dominio.nivel_desde(55) == 'avanzado'
    assert dominio.semanas_de_plazo(6) == 26
    hace_dos_semanas = datetime.now(timezone.utc) - timedelta(days=10)
    assert dominio.semana_actual(hace_dos_semanas) == 2
    assert dominio.semana_actual(None) == 1
