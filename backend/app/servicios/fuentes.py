"""Normaliza el sitio de donde viene una oferta. Google Jobs lo da como texto libre:
"a través de LinkedIn Panamá", "via BeBee", "Glassdoor", "Trabaje con nosotros | Copa Airlines"…"""
from __future__ import annotations

from .extraccion import normalizar

# slug -> (etiqueta para mostrar, palabras que lo identifican)
FUENTES: dict[str, tuple[str, list[str]]] = {
    'linkedin': ('LinkedIn', ['linkedin']),
    'glassdoor': ('Glassdoor', ['glassdoor']),
    'bebee': ('BeBee', ['bebee']),
    'computrabajo': ('Computrabajo', ['computrabajo']),
    'konzerta': ('Konzerta', ['konzerta']),
    'indeed': ('Indeed', ['indeed']),
}
OTROS = 'otros'
ETIQUETAS = {slug: etiqueta for slug, (etiqueta, _) in FUENTES.items()} | {OTROS: 'Otros'}


def normalizar_fuente(via: str | None) -> str:
    t = normalizar(via or '')
    for slug, (_, palabras) in FUENTES.items():
        if any(p in t for p in palabras):
            return slug
    return OTROS
