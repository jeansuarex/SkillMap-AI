# Modelo de datos

PostgreSQL 17 + pgvector (Docker); SQLite como respaldo. Definido en `backend/app/models.py` (SQLAlchemy 2) y
versionado con Alembic (`backend/migraciones/versions/`, 5 migraciones). 21 tablas en 4 grupos.

```mermaid
erDiagram
    %% ---------- Catálogo ----------
    POSICIONES ||--o{ POSICION_HABILIDAD : pide
    HABILIDADES ||--o{ POSICION_HABILIDAD : "es pedida"
    HABILIDADES ||--o{ TARJETAS : tiene
    HABILIDADES ||--o{ GLOSARIO : define
    POSICIONES ||--o{ PREGUNTAS_ENTREVISTA : tiene
    POSICIONES ||--o{ RECURSOS : recomienda

    %% ---------- Usuario ----------
    USUARIOS ||--o{ OBJETIVOS : "elige (máx. 3)"
    POSICIONES ||--o{ OBJETIVOS : ""
    USUARIOS ||--o{ PROGRESO : lleva
    HABILIDADES ||--o{ PROGRESO : ""
    USUARIOS ||--o{ TEMAS_HECHOS : marca
    USUARIOS ||--o{ HISTORIAL_OBJETIVOS : registra
    USUARIOS ||--o{ RECORDS_PAREO : juega

    %% ---------- Práctica con IA ----------
    USUARIOS ||--o{ SESIONES_PRACTICA : practica
    POSICIONES ||--o{ SESIONES_PRACTICA : ""
    SESIONES_PRACTICA ||--o{ TURNOS : contiene
    PREGUNTAS_ENTREVISTA ||--o{ TURNOS : responde

    %% ---------- Ofertas ----------
    OFERTAS ||--o{ OFERTA_PUESTO : ""
    POSICIONES ||--o{ OFERTA_PUESTO : ""
    OFERTAS ||--o{ OFERTA_HABILIDAD : pide
    HABILIDADES ||--o{ OFERTA_HABILIDAD : ""

    HABILIDADES {
        string id PK
        string nombre
        string cat
        int nivel "1-3"
        int horas
        json req "prerrequisitos"
        json ramas "temas"
    }
    POSICIONES {
        string id PK
        string nombre
        text resumen
    }
    POSICION_HABILIDAD {
        string posicion_id PK,FK
        string habilidad_id PK,FK
        int orden
    }
    PREGUNTAS_ENTREVISTA {
        int id PK
        string posicion_id FK
        string habilidad_id
        string nivel "basica|intermedia|avanzada"
        string tipo "tecnica|conductual"
        text respuesta
        json puntos "puntos clave"
        json errores "errores comunes"
    }
    USUARIOS {
        int id PK
        string correo UK
        string hash_clave "argon2"
        int horas_semana
        int plazo_meses
    }
    PROGRESO {
        int usuario_id PK,FK
        string habilidad_id PK,FK
        string estado "no|basico|domino"
        string fuente
        float puntaje
    }
    SESIONES_PRACTICA {
        string id PK "uuid"
        int usuario_id FK
        string modo "entrevista|explicame"
        string idioma "es|en"
        json preguntas
        string estado
    }
    TURNOS {
        int id PK
        string sesion_id FK
        int pregunta_id FK
        text respuesta
        json evaluacion
        int puntaje
    }
    OFERTAS {
        int id PK
        string url UK
        string titulo
        string fuente "linkedin|glassdoor|..."
        string origen "google_jobs|kaggle"
    }
    OFERTA_HABILIDAD {
        int oferta_id PK,FK
        string habilidad_id PK,FK
        string metodo "catalogo|agente"
    }
    FRAGMENTOS {
        int id PK
        string tipo "habilidad|pregunta|oferta|..."
        string ref
        text texto
        string huella "sha256"
        vector embedding "nomic-embed-text"
    }
    TRAZAS_AGENTES {
        int id PK
        string corrida
        string agente
        string tipo "decision|herramienta|llm|error"
        string proveedor
        int ms
    }
```

`FRAGMENTOS` (índice del RAG) y `TRAZAS_AGENTES` (observabilidad de los agentes) no tienen llaves foráneas: guardan
el id de lo que indexan o de la corrida como texto. No se dibujaron `RECURSOS`, `GLOSARIO`, `TARJETAS`,
`PUESTOS_PROXIMOS`, `TEMAS_HECHOS`, `HISTORIAL_OBJETIVOS`, `RECORDS_PAREO`, `OBJETIVOS` ni `OFERTA_PUESTO` con
columnas para que el diagrama se lea; están completas en `models.py`.

## Decisiones
| Decisión | Por qué |
|---|---|
| Ids de texto en catálogo (`sql`, `ds`) | Son los mismos del front (`src/data/catalogo.json`) y de las URLs |
| JSON para temas, puntos clave y recursos | Estructura variable que siempre se lee completa |
| `huella` (sha256) en `FRAGMENTOS` | Reindexar solo lo que cambió (la primera vez tarda 15 min) |
| `vector` con pgvector; JSON en SQLite | La misma app corre con o sin Docker |
| `PROGRESO.fuente` y `puntaje` | Guardar cómo se ganó cada nivel sin migrar después |
