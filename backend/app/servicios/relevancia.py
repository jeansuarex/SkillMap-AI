"""¿La oferta es de verdad del puesto que se buscó? Google Jobs mete ruido
(p. ej. «Ingeniero/a Civil» al buscar «Ingeniero de datos»). Se revisa solo el TÍTULO."""
from __future__ import annotations

import re

from .extraccion import normalizar

# puesto -> palabras que deben aparecer en el título (minúsculas, sin tildes; son regex)
TITULOS: dict[str, list[str]] = {
    'ds': [r'datos?', r'data', r'cientific', r'scien', r'machine learning', r'analitica', r'analytics', r'\bia\b', r'\bai\b'],
    'da': [r'datos?', r'data', r'\bbi\b', r'inteligencia de negocios', r'business intelligence', r'analitica', r'analytics', r'insights?'],
    'de': [r'datos?', r'data', r'\betl\b', r'analytics'],
    'mle': [r'machine learning', r'\bml\b', r'\bia\b', r'\bai\b', r'inteligencia artificial', r'mlops', r'data scien', r'cientific'],
    'be': [r'back.?end', r'desarrollador', r'developer', r'programador', r'software', r'full.?stack', r'integracion', r'\bapi'],
    'fe': [r'front.?end', r'desarrollador', r'developer', r'programador', r'\bweb\b', r'\bui\b', r'react', r'angular', r'full.?stack'],
    'devops': [r'devops', r'devsecops', r'\bsre\b', r'site reliability', r'infraestructura', r'infrastructure', r'plataforma',
               r'platform', r'cloud'],
    'sec': [r'seguridad', r'security', r'ciber', r'cyber', r'\bsoc\b', r'pentest', r'infosec'],
    'cloud': [r'cloud', r'nube', r'\baws\b', r'azure', r'\bgcp\b', r'devops', r'infraestructura', r'infrastructure', r'arquitect'],
    'quant': [r'quant', r'cuantitativ', r'trading', r'trader', r'riesgo', r'risk', r'financ', r'algorithmic'],
}
_PAT = {p: re.compile('|'.join(ws)) for p, ws in TITULOS.items()}


def es_del_puesto(titulo: str, puesto_id: str | None) -> bool:
    if not puesto_id or puesto_id not in _PAT:
        return True  # sin reglas: se acepta
    return bool(_PAT[puesto_id].search(normalizar(titulo)))
