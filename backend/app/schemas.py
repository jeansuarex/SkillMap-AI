"""Esquemas de entrada y salida. La API habla en camelCase (como el front); Python, en snake_case."""
from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field
from pydantic.alias_generators import to_camel


class Modelo(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


# ---------------- Catálogo ----------------

class Rama(Modelo):
    nombre: str
    temas: list[str]


class HabilidadOut(Modelo):
    id: str
    nombre: str
    cat: str
    nivel: int
    horas: int
    req: list[str]


class TarjetaOut(Modelo):
    pregunta: str
    respuesta: str
    rama: str


class HabilidadDetalle(HabilidadOut):
    resumen: str
    ramas: list[Rama]
    tarjetas: list[TarjetaOut]
    posiciones: list[str]  # puestos que la piden


class PosicionOut(Modelo):
    id: str
    nombre: str
    resumen: str
    color: str
    habilidades: list[str]


class PreguntaOut(Modelo):
    id: int
    pregunta: str
    area: str
    tema: str
    nivel: str
    tipo: str
    respuesta: str
    puntos: list[str]
    ejemplo: str
    errores: list[str]
    seguimiento: list[Any]


class TerminoOut(Modelo):
    habilidad: str
    termino: str
    definicion: str


class PuestoProximoOut(Modelo):
    id: str
    nombre: str
    area: str


# ---------------- Plan (servicio de dominio) ----------------

class Compartida(Modelo):
    id: str
    posiciones: list[str]


class MapaOut(Modelo):
    posiciones: list[str]
    base: list[str]
    compartidas: list[Compartida]
    complementarias: dict[str, list[str]]
    total: int


class Fase(Modelo):
    titulo: str
    desc: str
    habilidades: list[str]
    color: str | None = None


class RutaOut(Modelo):
    fases: list[Fase]
    horas: int


class Avance(Modelo):
    horas_total: int
    horas_rest: int
    horas_ahorradas: int
    pct: int
    hechas: int
    basicas: int


class AvanceObjetivo(Avance):
    posicion: str


class ResumenOut(Avance):
    habilidades: list[str]
    nivel: str
    semana_actual: int
    semanas_restantes: int
    semanas_plazo: int
    vas_a_tiempo: bool
    horas_semana_necesarias: int | None
    por_objetivo: list[AvanceObjetivo]


# ---------------- Usuario ----------------

Saber = Literal['basico', 'domino']
Motivo = Literal['', 'primer-empleo', 'cambio', 'ascenso', 'explorar']


class RegistroIn(Modelo):
    nombre: str = Field(min_length=1, max_length=120)
    correo: EmailStr
    clave: str = Field(min_length=8, max_length=200)
    objetivos: list[str] = Field(min_length=1, max_length=3)
    motivo: Motivo = ''
    horas_semana: int = Field(8, ge=1, le=80)
    plazo_meses: int = Field(6, ge=1, le=36)
    saberes: dict[str, Saber] = {}  # lo que marcó en "¿Qué ya sabes?"


class LoginIn(Modelo):
    correo: EmailStr
    clave: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = 'bearer'


class EventoOut(Modelo):
    accion: str
    de: str | None
    a: str | None
    motivo: str
    fecha: datetime


class RecordPareoOut(Modelo):
    mejor: int
    jugadas: int


class EstadoUsuario(Modelo):
    """El mismo estado que hoy guarda el front en localStorage, para que la migración sea directa."""
    id: int
    nombre: str
    correo: str
    foto: str
    horas_semana: int
    motivo: str
    plazo_meses: int
    fecha_inicio: datetime
    objetivos: list[str]
    completadas: list[str]
    saberes: dict[str, str]
    temas_hechos: dict[str, bool]
    historial: list[EventoOut]
    pareo: dict[str, RecordPareoOut]
    preferencias: dict[str, Any]


class PerfilPatch(Modelo):
    nombre: str | None = Field(None, min_length=1, max_length=120)
    foto: str | None = Field(None, max_length=300_000)  # data URL reducida
    horas_semana: int | None = Field(None, ge=1, le=80)
    motivo: Motivo | None = None
    plazo_meses: int | None = Field(None, ge=1, le=36)
    preferencias: dict[str, Any] | None = None  # se mezcla con lo que había


class AgregarObjetivoIn(Modelo):
    posicion_id: str
    horas_semana: int | None = Field(None, ge=1, le=80)
    plazo_meses: int | None = Field(None, ge=1, le=36)


class QuitarObjetivoIn(Modelo):
    motivo: str = ''


class CambiarObjetivoIn(Modelo):
    de: str
    a: str
    motivo: str = Field(min_length=1)


class ProgresoIn(Modelo):
    estado: Literal['no', 'basico', 'domino']
    fuente: Literal['clic', 'registro', 'tarjetas', 'quiz', 'pareo', 'explicame'] = 'clic'
    puntaje: float | None = Field(None, ge=0, le=1)


class TemaIn(Modelo):
    clave: str = Field(min_length=1, max_length=400)
    hecho: bool


class PareoIn(Modelo):
    puntaje: int = Field(ge=0, le=100)


# ---------------- Ofertas ----------------

class OfertaIn(Modelo):
    url: str = Field(min_length=8, max_length=1000)
    titulo: str = Field(min_length=1, max_length=300)
    empresa: str = ''
    ubicacion: str = ''
    via: str = ''
    publicada: str = ''
    descripcion: str = ''


class LoteOfertasIn(Modelo):
    puesto_id: str | None = None
    origen: Literal['google_jobs', 'kaggle', 'manual'] = 'google_jobs'
    pais: str = 'Panamá'
    ofertas: list[OfertaIn] = Field(max_length=500)


class ResultadoIngesta(Modelo):
    puesto_id: str | None = None
    nuevas: int
    repetidas: int
    descartadas: int = 0


class OfertaOut(Modelo):
    id: int
    url: str
    titulo: str
    empresa: str
    ubicacion: str
    fuente: str
    via: str
    publicada: str
    puestos: list[str]
    origen: str
    obtenida: datetime
    habilidades: list[str]


class FuenteConteo(Modelo):
    fuente: str
    etiqueta: str
    ofertas: int


class DemandaHabilidad(Modelo):
    habilidad: str
    ofertas: int
    pct: int
    en_el_plan: bool


class DemandaOut(Modelo):
    puesto: str
    origen: str
    total_ofertas: int
    habilidades: list[DemandaHabilidad]
