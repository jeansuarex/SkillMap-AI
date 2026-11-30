"""Clientes de los proveedores de Google Jobs. Devuelven las ofertas ya normalizadas.

- JSearch (RapidAPI): https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch
- SerpApi (motor google_jobs): https://serpapi.com/google-jobs-api

Las dos tienen plan gratis con pocas búsquedas al mes: por eso se buscan una vez por semana y se guardan.
⚠️ Todavía no se probaron con una clave real (ver PENDIENTES.md).
"""
from __future__ import annotations

from typing import TypedDict

import httpx


class OfertaCruda(TypedDict):
    url: str
    titulo: str
    empresa: str
    ubicacion: str
    via: str
    publicada: str
    descripcion: str


class ErrorProveedor(RuntimeError):
    pass


def _get(url: str, **kw) -> dict:
    try:
        r = httpx.get(url, timeout=30, **kw)
    except httpx.HTTPError as e:
        raise ErrorProveedor(f'No se pudo conectar con el proveedor: {e}') from e
    if r.status_code != 200:
        raise ErrorProveedor(f'El proveedor respondió {r.status_code}: {r.text[:300]}')
    return r.json()


def buscar_jsearch(consulta: str, pais_codigo: str, api_key: str) -> list[OfertaCruda]:
    datos = _get(
        'https://jsearch.p.rapidapi.com/search',
        params={'query': consulta, 'country': pais_codigo, 'date_posted': 'week', 'num_pages': 1, 'language': 'es'},
        headers={'X-RapidAPI-Key': api_key, 'X-RapidAPI-Host': 'jsearch.p.rapidapi.com'},
    )
    res: list[OfertaCruda] = []
    for j in datos.get('data') or []:
        url = j.get('job_apply_link') or j.get('job_google_link') or ''
        if not url:
            continue
        lugar = ', '.join(x for x in (j.get('job_city'), j.get('job_state'), j.get('job_country')) if x)
        res.append({
            'url': url,
            'titulo': j.get('job_title') or '',
            'empresa': j.get('employer_name') or '',
            'ubicacion': lugar,
            'via': j.get('job_publisher') or '',
            'publicada': j.get('job_posted_at_datetime_utc') or j.get('job_posted_at') or '',
            'descripcion': j.get('job_description') or '',
        })
    return res


def buscar_serpapi(consulta: str, pais: str, api_key: str) -> list[OfertaCruda]:
    datos = _get(
        'https://serpapi.com/search.json',
        params={'engine': 'google_jobs', 'q': consulta, 'location': pais, 'hl': 'es', 'api_key': api_key},
    )
    res: list[OfertaCruda] = []
    for j in datos.get('jobs_results') or []:
        opciones = j.get('apply_options') or []
        url = (opciones[0].get('link') if opciones else None) or j.get('share_link') or ''
        if not url:
            continue
        ext = j.get('detected_extensions') or {}
        res.append({
            'url': url,
            'titulo': j.get('title') or '',
            'empresa': j.get('company_name') or '',
            'ubicacion': j.get('location') or '',
            'via': j.get('via') or '',
            'publicada': ext.get('posted_at') or '',
            'descripcion': j.get('description') or '',
        })
    return res
