"""Tablas de la base de datos.

Tres grupos:
- Catálogo (lo que hoy está en src/data/): posiciones, habilidades, temas, preguntas, recursos, glosario.
- Usuario: perfil, objetivos, progreso, temas marcados, historial, récords de pareo.
- Ofertas de empleo de Panamá y las habilidades que se detectaron en cada una.
"""
from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base
from .vectores import Vector


def ahora() -> datetime:
    return datetime.now(timezone.utc)


# ---------------- Catálogo ----------------

class Habilidad(Base):
    __tablename__ = 'habilidades'
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(120))
    cat: Mapped[str] = mapped_column(String(60))
    nivel: Mapped[int] = mapped_column(Integer)  # 1 fundamentos · 2 intermedio · 3 avanzado
    horas: Mapped[int] = mapped_column(Integer)
    req: Mapped[list] = mapped_column(JSON, default=list)  # ids de habilidades previas
    resumen: Mapped[str] = mapped_column(Text, default='')
    ramas: Mapped[list] = mapped_column(JSON, default=list)  # [{nombre, temas: [...]}]


class Posicion(Base):
    __tablename__ = 'posiciones'
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(120))
    resumen: Mapped[str] = mapped_column(Text, default='')
    color: Mapped[str] = mapped_column(String(20), default='')
    enlaces: Mapped[list['PosicionHabilidad']] = relationship(
        order_by='PosicionHabilidad.orden', cascade='all, delete-orphan', lazy='selectin'
    )

    @property
    def habilidades(self) -> list[str]:
        return [e.habilidad_id for e in self.enlaces]


class PosicionHabilidad(Base):
    __tablename__ = 'posicion_habilidad'
    posicion_id: Mapped[str] = mapped_column(ForeignKey('posiciones.id', ondelete='CASCADE'), primary_key=True)
    habilidad_id: Mapped[str] = mapped_column(ForeignKey('habilidades.id', ondelete='CASCADE'), primary_key=True)
    orden: Mapped[int] = mapped_column(Integer, default=0)


class Tarjeta(Base):
    """Tarjeta de repaso (pregunta corta) de una habilidad."""
    __tablename__ = 'tarjetas'
    id: Mapped[int] = mapped_column(primary_key=True)
    habilidad_id: Mapped[str] = mapped_column(ForeignKey('habilidades.id', ondelete='CASCADE'), index=True)
    orden: Mapped[int] = mapped_column(Integer, default=0)
    pregunta: Mapped[str] = mapped_column(Text)
    respuesta: Mapped[str] = mapped_column(Text)
    rama: Mapped[str] = mapped_column(String(120), default='')


class PreguntaEntrevista(Base):
    __tablename__ = 'preguntas_entrevista'
    id: Mapped[int] = mapped_column(primary_key=True)
    posicion_id: Mapped[str] = mapped_column(ForeignKey('posiciones.id', ondelete='CASCADE'), index=True)
    orden: Mapped[int] = mapped_column(Integer, default=0)
    pregunta: Mapped[str] = mapped_column(Text)
    area: Mapped[str] = mapped_column(String(120), default='')
    tema: Mapped[str] = mapped_column(String(120), default='')
    nivel: Mapped[str] = mapped_column(String(20), default='basica')  # basica | intermedia | avanzada
    tipo: Mapped[str] = mapped_column(String(20), default='tecnica')  # tecnica | conductual
    # La habilidad que más evalúa (la asignó la IA: app/asignar_habilidades.py). '' si no se sabe.
    habilidad_id: Mapped[str] = mapped_column(String(40), default='', index=True)
    respuesta: Mapped[str] = mapped_column(Text, default='')
    puntos: Mapped[list] = mapped_column(JSON, default=list)
    ejemplo: Mapped[str] = mapped_column(Text, default='')
    errores: Mapped[list] = mapped_column(JSON, default=list)
    seguimiento: Mapped[list] = mapped_column(JSON, default=list)


class Recurso(Base):
    __tablename__ = 'recursos'
    id: Mapped[int] = mapped_column(primary_key=True)
    posicion_id: Mapped[str] = mapped_column(ForeignKey('posiciones.id', ondelete='CASCADE'), index=True)
    tipo: Mapped[str] = mapped_column(String(30))  # certificaciones | libros | practica
    orden: Mapped[int] = mapped_column(Integer, default=0)
    datos: Mapped[dict] = mapped_column(JSON)  # cada tipo tiene campos distintos


class Termino(Base):
    """Término del glosario (juego de pareo)."""
    __tablename__ = 'glosario'
    id: Mapped[int] = mapped_column(primary_key=True)
    habilidad_id: Mapped[str] = mapped_column(ForeignKey('habilidades.id', ondelete='CASCADE'), index=True)
    termino: Mapped[str] = mapped_column(String(120))
    definicion: Mapped[str] = mapped_column(Text)


class PuestoProximo(Base):
    """Puestos que se muestran en Explorar pero todavía no tienen contenido."""
    __tablename__ = 'puestos_proximos'
    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    nombre: Mapped[str] = mapped_column(String(120))
    area: Mapped[str] = mapped_column(String(80))
    orden: Mapped[int] = mapped_column(Integer, default=0)


# ---------------- Usuario ----------------

class Usuario(Base):
    __tablename__ = 'usuarios'
    id: Mapped[int] = mapped_column(primary_key=True)
    correo: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    nombre: Mapped[str] = mapped_column(String(120))
    hash_clave: Mapped[str] = mapped_column(String(255))
    foto: Mapped[str] = mapped_column(Text, default='')
    horas_semana: Mapped[int] = mapped_column(Integer, default=8)
    motivo: Mapped[str] = mapped_column(String(40), default='')
    plazo_meses: Mapped[int] = mapped_column(Integer, default=6)
    fecha_inicio: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)
    # Preferencias de la interfaz: tema, idiomaEntrevista, barraOculta, compararCon, seleccion.
    preferencias: Mapped[dict] = mapped_column(JSON, default=dict)
    creado: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)

    objetivos: Mapped[list['Objetivo']] = relationship(order_by='Objetivo.orden', cascade='all, delete-orphan', lazy='selectin')
    progreso: Mapped[list['Progreso']] = relationship(cascade='all, delete-orphan', lazy='selectin')
    temas_hechos: Mapped[list['TemaHecho']] = relationship(cascade='all, delete-orphan', lazy='selectin')
    historial: Mapped[list['EventoObjetivo']] = relationship(order_by='EventoObjetivo.id', cascade='all, delete-orphan', lazy='selectin')
    pareo: Mapped[list['RecordPareo']] = relationship(cascade='all, delete-orphan', lazy='selectin')


class Objetivo(Base):
    """Puesto meta del usuario (máximo 3). El de orden 0 es el principal."""
    __tablename__ = 'objetivos'
    usuario_id: Mapped[int] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), primary_key=True)
    posicion_id: Mapped[str] = mapped_column(ForeignKey('posiciones.id'), primary_key=True)
    orden: Mapped[int] = mapped_column(Integer, default=0)


class Progreso(Base):
    """Lo que el usuario sabe de una habilidad.

    estado: 'basico' (descuenta la mitad de las horas) o 'domino' (cuenta como aprendida).
    fuente: cómo se ganó (registro, clic, tarjetas, quiz, pareo, explicame). Hoy todo es 'registro' o 'clic';
    cuando se decida cómo se gana "Dominada", se usará `fuente` y `puntaje` sin cambiar la tabla.
    """
    __tablename__ = 'progreso'
    usuario_id: Mapped[int] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), primary_key=True)
    habilidad_id: Mapped[str] = mapped_column(ForeignKey('habilidades.id'), primary_key=True)
    estado: Mapped[str] = mapped_column(String(20))
    fuente: Mapped[str] = mapped_column(String(20), default='clic')
    puntaje: Mapped[float | None] = mapped_column(Float, nullable=True)
    actualizado: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora, onupdate=ahora)


class TemaHecho(Base):
    """Tema marcado dentro del modal de una habilidad. clave = 'habilidad|rama|tema'."""
    __tablename__ = 'temas_hechos'
    usuario_id: Mapped[int] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), primary_key=True)
    clave: Mapped[str] = mapped_column(String(400), primary_key=True)


class EventoObjetivo(Base):
    """Historial de cambios de objetivo (agregar, quitar, cambiar) con su motivo."""
    __tablename__ = 'historial_objetivos'
    id: Mapped[int] = mapped_column(primary_key=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), index=True)
    accion: Mapped[str] = mapped_column(String(20))
    de: Mapped[str | None] = mapped_column(String(40), nullable=True)
    a: Mapped[str | None] = mapped_column(String(40), nullable=True)
    motivo: Mapped[str] = mapped_column(Text, default='')
    fecha: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)


class RecordPareo(Base):
    __tablename__ = 'records_pareo'
    usuario_id: Mapped[int] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), primary_key=True)
    clave: Mapped[str] = mapped_column(String(40), primary_key=True)  # habilidad o 'mix'
    mejor: Mapped[int] = mapped_column(Integer, default=0)
    jugadas: Mapped[int] = mapped_column(Integer, default=0)


# ---------------- Ofertas de empleo ----------------

class Oferta(Base):
    __tablename__ = 'ofertas'
    __table_args__ = (UniqueConstraint('url', name='uq_oferta_url'),)
    id: Mapped[int] = mapped_column(primary_key=True)
    url: Mapped[str] = mapped_column(String(1000))
    titulo: Mapped[str] = mapped_column(String(300))
    empresa: Mapped[str] = mapped_column(String(200), default='')
    ubicacion: Mapped[str] = mapped_column(String(200), default='')
    pais: Mapped[str] = mapped_column(String(80), default='')
    fuente: Mapped[str] = mapped_column(String(40), index=True)  # linkedin | glassdoor | bebee | … | otros
    via: Mapped[str] = mapped_column(String(200), default='')  # texto original, p. ej. "a través de LinkedIn Panamá"
    publicada: Mapped[str] = mapped_column(String(60), default='')  # como la da el proveedor ("hace 4 días", ISO…)
    descripcion: Mapped[str] = mapped_column(Text, default='')
    origen: Mapped[str] = mapped_column(String(20), default='google_jobs')  # google_jobs | kaggle | manual
    obtenida: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora, index=True)
    habilidades: Mapped[list['OfertaHabilidad']] = relationship(cascade='all, delete-orphan', lazy='selectin')
    # Una misma oferta puede salir al buscar varios puestos (p. ej. científico y analista de datos).
    puestos: Mapped[list['OfertaPuesto']] = relationship(cascade='all, delete-orphan', lazy='selectin')

    @property
    def habilidad_ids(self) -> list[str]:
        return sorted(h.habilidad_id for h in self.habilidades)

    @property
    def puesto_ids(self) -> list[str]:
        return sorted(p.posicion_id for p in self.puestos)


class OfertaPuesto(Base):
    __tablename__ = 'oferta_puesto'
    oferta_id: Mapped[int] = mapped_column(ForeignKey('ofertas.id', ondelete='CASCADE'), primary_key=True)
    posicion_id: Mapped[str] = mapped_column(ForeignKey('posiciones.id', ondelete='CASCADE'), primary_key=True, index=True)


class OfertaHabilidad(Base):
    __tablename__ = 'oferta_habilidad'
    oferta_id: Mapped[int] = mapped_column(ForeignKey('ofertas.id', ondelete='CASCADE'), primary_key=True)
    habilidad_id: Mapped[str] = mapped_column(ForeignKey('habilidades.id', ondelete='CASCADE'), primary_key=True)
    metodo: Mapped[str] = mapped_column(String(20), default='catalogo')  # catalogo | agente
    confirmada: Mapped[bool] = mapped_column(Boolean, default=True)


# ---------------- Entrevistas y «Explícamelo» ----------------

class SesionPractica(Base):
    """Una entrevista simulada (varias preguntas) o un «Explícamelo» (una pregunta, varios intentos).

    usuario_id es opcional: mientras el front no tenga inicio de sesión, las sesiones son anónimas.
    """
    __tablename__ = 'sesiones_practica'
    id: Mapped[str] = mapped_column(String(36), primary_key=True)  # uuid
    usuario_id: Mapped[int | None] = mapped_column(ForeignKey('usuarios.id', ondelete='CASCADE'), nullable=True, index=True)
    modo: Mapped[str] = mapped_column(String(20))  # entrevista | explicame
    posicion_id: Mapped[str | None] = mapped_column(ForeignKey('posiciones.id'), nullable=True)
    idioma: Mapped[str] = mapped_column(String(2), default='es')
    tipo: Mapped[str] = mapped_column(String(20), default='mixta')  # tecnica | conductual | mixta
    nivel: Mapped[str] = mapped_column(String(20), default='mixto')  # basica | intermedia | avanzada | mixto
    preguntas: Mapped[list] = mapped_column(JSON, default=list)  # ids de PreguntaEntrevista en orden
    textos: Mapped[dict] = mapped_column(JSON, default=dict)  # id -> texto mostrado (traducido si es en inglés)
    estado: Mapped[str] = mapped_column(String(20), default='en_curso')  # en_curso | terminada
    creada: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)
    terminada: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    resumen: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    turnos: Mapped[list['Turno']] = relationship(order_by='Turno.id', cascade='all, delete-orphan', lazy='selectin')


class Turno(Base):
    """Una respuesta evaluada (en «Explícamelo», cada intento es un turno de la misma pregunta)."""
    __tablename__ = 'turnos'
    id: Mapped[int] = mapped_column(primary_key=True)
    sesion_id: Mapped[str] = mapped_column(ForeignKey('sesiones_practica.id', ondelete='CASCADE'), index=True)
    pregunta_id: Mapped[int] = mapped_column(ForeignKey('preguntas_entrevista.id'))
    intento: Mapped[int] = mapped_column(Integer, default=1)
    respuesta: Mapped[str] = mapped_column(Text)
    evaluacion: Mapped[dict] = mapped_column(JSON)
    puntaje: Mapped[int] = mapped_column(Integer)
    duracion_ia: Mapped[float] = mapped_column(Float, default=0.0)  # segundos (trazas)
    fecha: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora)


# ---------------- Agentes: RAG y trazas ----------------

class Fragmento(Base):
    """Un pedazo del conocimiento de SkillMap para el RAG (habilidad, tarjeta, pregunta, recurso, término, oferta, puesto).

    Se arma desde las otras tablas con `python -m app.indexar_rag`. `embedding` es None si Ollama no estaba
    abierto al indexar: entonces la búsqueda usa palabras clave.
    """
    __tablename__ = 'fragmentos'
    __table_args__ = (UniqueConstraint('tipo', 'ref', name='uq_fragmento'),)
    id: Mapped[int] = mapped_column(primary_key=True)
    tipo: Mapped[str] = mapped_column(String(20), index=True)  # habilidad | tarjeta | pregunta | recurso | termino | oferta | puesto
    ref: Mapped[str] = mapped_column(String(80))  # id en su tabla (p. ej. 'sql', '123')
    habilidad_id: Mapped[str] = mapped_column(String(40), default='', index=True)
    posicion_id: Mapped[str] = mapped_column(String(40), default='', index=True)
    titulo: Mapped[str] = mapped_column(String(300))
    texto: Mapped[str] = mapped_column(Text)
    huella: Mapped[str] = mapped_column(String(64))  # sha256 del texto: si no cambia, no se vuelve a embeber
    embedding: Mapped[list | None] = mapped_column(Vector(), nullable=True)


class TrazaAgente(Base):
    """Un paso de una corrida del coordinador: qué agente, qué hizo (llamar al modelo, usar una herramienta MCP,
    decidir), con qué entrada y salida (resumidas), cuánto tardó y si falló (Labs 8 y 16)."""
    __tablename__ = 'trazas_agentes'
    id: Mapped[int] = mapped_column(primary_key=True)
    corrida: Mapped[str] = mapped_column(String(36), index=True)
    orden: Mapped[int] = mapped_column(Integer)
    agente: Mapped[str] = mapped_column(String(40))
    tipo: Mapped[str] = mapped_column(String(20))  # inicio | decision | herramienta | llm | resultado | error
    nombre: Mapped[str] = mapped_column(String(120), default='')
    entrada: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    salida: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    proveedor: Mapped[str | None] = mapped_column(String(40), nullable=True)
    ok: Mapped[bool] = mapped_column(Boolean, default=True)
    ms: Mapped[int] = mapped_column(Integer, default=0)
    fecha: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=ahora, index=True)
