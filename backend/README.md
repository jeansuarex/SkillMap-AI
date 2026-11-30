# SkillMap AI – Backend (FastAPI)

API del proyecto: catálogo (puestos, habilidades, temas, preguntas, recursos, glosario), plan de estudio,
cuentas con JWT, progreso del usuario y **ofertas de empleo de Panamá**.

## Correrlo (sin instalar nada más)

```
cd backend
uv sync                                   (la primera vez)
uv run alembic upgrade head               (crea las tablas)
uv run python -m app.cargar_datos         (carga el catálogo)
uv run python -m uvicorn app.main:app --reload   (http://localhost:8000/docs)
```

Sin `backend/.env` usa **SQLite** (`backend/skillmap.db`). Para PostgreSQL: `docker compose up -d` en la raíz y
`DATABASE_URL=postgresql+pg8000://skillmap:skillmap@localhost:5432/skillmap` en `backend/.env` (ver `.env.example`).

Pruebas: `uv run pytest` · Linter: `uv run ruff check app tests`

### Notas de esta máquina (Windows)
- El Python 3.12 que descarga `uv`, la DLL de `psycopg` y `uvicorn.exe` los bloquea el **Control de aplicaciones de Windows**.
  Por eso el backend usa el **Python 3.10 del sistema** (`.python-version`) y **pg8000** (driver de PostgreSQL en Python puro).
- Si cambian los datos del front (`src/data/`): `node scripts/exportar-datos.mjs` y otra vez `uv run python -m app.cargar_datos`.

## Estructura

```
app/
├─ main.py             crea la app, CORS y monta las rutas en /api
├─ config.py           variables de entorno (.env)
├─ db.py · models.py   SQLAlchemy 2 (catálogo, usuario, ofertas)
├─ schemas.py          Pydantic; la API responde en camelCase como el front
├─ seguridad.py        argon2, JWT y la clave X-API-Key de n8n
├─ cargar_datos.py     carga app/seed/datos.json (exportado de src/data/)
├─ servicios/
│  ├─ dominio.py       mapa, ruta y avance: traducción exacta de src/lib/skills.js (código, sin IA)
│  ├─ ofertas.py       guardar sin repetir, demanda por puesto
│  ├─ extraccion.py    detecta habilidades en una oferta (alias por habilidad)
│  ├─ fuentes.py       "a través de LinkedIn Panamá" → linkedin
│  └─ proveedores.py   clientes de JSearch y SerpApi (Google Jobs)
└─ routers/            catalogo · plan · auth · yo · ofertas
migraciones/           Alembic
tests/                 pytest (incluye comparación exacta con skills.js)
```

## Endpoints (todos bajo `/api`)

| Grupo | Rutas |
|---|---|
| Catálogo (público) | `GET /posiciones`, `/posiciones/{id}`, `/habilidades`, `/habilidades/{id}` (modal completo), `/posiciones/{id}/preguntas?nivel=&area=&tipo=`, `/posiciones/{id}/recursos`, `/glosario?habilidades=`, `/proximamente` |
| Plan (público) | `GET /plan/mapa?ids=ds&ids=de`, `GET /plan/ruta?ids=…` |
| Cuenta | `POST /auth/registro` (mismo flujo del Onboarding), `POST /auth/login` (JSON), `POST /auth/token` (formulario para /docs) |
| Mi cuenta (con token) | `GET/PATCH/DELETE /yo`, `GET /yo/resumen`, `GET /yo/ruta`, `POST /yo/objetivos`, `POST /yo/objetivos/{id}/quitar`, `POST /yo/objetivos/cambiar`, `POST /yo/objetivos/{id}/principal`, `PUT /yo/progreso/{habilidad}`, `PUT /yo/temas`, `POST /yo/pareo/{clave}` |
| Ofertas (lectura pública) | `GET /ofertas?puesto=&fuente=&habilidad=`, `GET /ofertas/fuentes?puesto=`, `GET /ofertas/demanda?puesto=` |
| Ofertas (solo n8n, `X-API-Key`) | `POST /ofertas/ingestar?puestos=`, `POST /ofertas/lote`, `POST /ofertas/reextraer` |

### Progreso y "Dominada"
`PUT /yo/progreso/{habilidad}` recibe `estado` (`no` · `basico` · `domino`), `fuente` (`clic`, `registro`, `tarjetas`, `quiz`,
`pareo`, `explicame`) y `puntaje` (0–1). Hoy el front solo usa el clic; cuando se decida cómo se gana "Dominada",
la tabla ya guarda cómo y con qué puntaje, sin migrar nada.

### Ofertas de Panamá
n8n (`n8n/ofertas-panama.json`) llama cada lunes a `/ofertas/ingestar`. El backend busca "<puesto> Panamá" en Google Jobs
vía **JSearch** o **SerpApi** (1 búsqueda por puesto), guarda las nuevas (la URL es la llave), normaliza la fuente
(LinkedIn, Glassdoor, BeBee, Computrabajo, Konzerta, Indeed, otros) y detecta las habilidades del catálogo.
Las de Kaggle se guardan con `origen=kaggle` y nunca se mezclan con las de Panamá.
