# SkillMap AI – Backend (FastAPI)

API del proyecto: catálogo (puestos, habilidades, temas, preguntas, recursos, glosario), plan de estudio,
cuentas con JWT, progreso del usuario y **ofertas de empleo de Panamá**.

## Correrlo (sin instalar nada más)

```
cd backend
uv sync                                   (la primera vez)
uv run alembic upgrade head               (crea las tablas)
uv run python -m app.cargar_datos         (carga el catálogo)
uv run python -m app.indexar_rag          (índice del RAG; con Ollama + `ollama pull nomic-embed-text`)
uv run python -m uvicorn app.main:app --reload   (http://localhost:8000/docs)
```

Sin `backend/.env` usa **SQLite** (`backend/skillmap.db`). Para PostgreSQL: `docker compose up -d` en la raíz y
`DATABASE_URL=postgresql+pg8000://skillmap:skillmap@localhost:5432/skillmap` en `backend/.env` (ver `.env.example`).

Pruebas: `uv run python -m pytest` · Linter: `uv run ruff check app tests`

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
│  ├─ proveedores.py   clientes de JSearch y SerpApi (Google Jobs)
│  ├─ llm.py           cadena de modelos (Groq → Ollama → sin IA); registra cada llamada en la traza
│  ├─ rag.py           RAG: fragmentos + embeddings (Ollama) + búsqueda (pgvector o coseno en Python; BM25 sin Ollama)
│  ├─ herramientas.py  herramientas de solo lectura (catálogo, ruta, RAG, recursos, demanda) que publica el servidor MCP
│  ├─ mcp_cliente.py   los agentes llaman a las herramientas POR MCP (transporte en memoria)
│  ├─ analista.py · planificador.py · coordinador.py   agentes de la Fase 2
│  └─ trazas.py        traza de cada corrida (agente, paso, herramienta, modelo, ms, errores)
├─ mcp_servidor.py     servidor MCP (stdio) para Claude Desktop / Claude Code (ver .mcp.json en la raíz)
├─ indexar_rag.py      arma o actualiza el índice del RAG
├─ vectores.py         columna vector: pgvector en PostgreSQL, JSON en SQLite
└─ routers/            catalogo · plan · auth · yo · ofertas
migraciones/           Alembic
tests/                 pytest (incluye comparación exacta con skills.js)
```

## Endpoints (todos bajo `/api`)

| Grupo | Rutas |
|---|---|
| Sistema | `GET /salud`, `GET /estado` (base de datos, IA en la nube y Ollama: lo usa el aviso «Cargando… / Listo») |
| Catálogo (público) | `GET /posiciones`, `/posiciones/{id}`, `/habilidades`, `/habilidades/{id}` (modal completo), `/posiciones/{id}/preguntas?nivel=&area=&tipo=`, `/posiciones/{id}/recursos`, `/glosario?habilidades=`, `/proximamente` |
| Plan (público) | `GET /plan/mapa?ids=ds&ids=de`, `GET /plan/ruta?ids=…` |
| Cuenta | `POST /auth/registro` (mismo flujo del Onboarding), `POST /auth/login` (JSON), `POST /auth/token` (formulario para /docs) |
| Mi cuenta (con token) | `GET/PATCH/DELETE /yo`, `GET /yo/resumen`, `GET /yo/ruta`, `POST /yo/objetivos`, `POST /yo/objetivos/{id}/quitar`, `POST /yo/objetivos/cambiar`, `POST /yo/objetivos/{id}/principal`, `PUT /yo/progreso/{habilidad}`, `PUT /yo/temas`, `POST /yo/pareo/{clave}` |
| Ofertas (lectura pública) | `GET /ofertas?puesto=&fuente=&habilidad=`, `GET /ofertas/fuentes?puesto=`, `GET /ofertas/demanda?puesto=` |
| Agentes de IA | `POST /agentes/coordinar` (mensaje libre → el Coordinador elige agentes), `POST /agentes/analizar`, `POST /agentes/planificar`, `GET /agentes/trazas`, `GET /agentes/trazas/{corrida}`, `GET /agentes/herramientas` |
| RAG | `GET /rag/buscar?q=&tipo=&k=`, `GET /rag/estado` |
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


## Agentes de IA (Fase 2)

```
mensaje ─► Coordinador ─┬─► Analista ──► Planificador      «Quiero ser ingeniero de MLOps, 10 h a la semana»
           (IA o reglas) ├─► Planificador                    «Hazme un plan para mis objetivos»
                         ├─► Habilidades                     «No entiendo qué es Docker»
                         └─► (ir a Entrevistas)              «Quiero practicar una entrevista»
         herramientas por MCP: calcular_ruta, ordenar_habilidades, buscar_conocimiento (RAG), recursos_para, ver_habilidad…
```

- **Qué decide la IA y qué no.** El orden, las horas y las semanas los calcula el código (igual que la Ruta). La IA elige
  y redacta: qué habilidades pide un puesto, objetivos y actividades, qué recurso usar. Todo lo que devuelve se valida:
  ids que no estaban entre las candidatas se descartan, y lo que dice «no está en el catálogo» se revisa contra los alias.
- **Guardrails.** El mensaje pasa por los mismos filtros de prompt injection que las entrevistas; si intenta dar órdenes,
  el Coordinador no llama a ningún agente.
- **Sin IA** todo sigue funcionando (`metodo: 'aproximado'`): reglas por palabras para decidir, RAG y alias para analizar,
  temas del catálogo para el plan.
- **Trazas** (tabla `trazas_agentes`): cada corrida guarda los pasos (agente, herramienta MCP o llamada al modelo,
  proveedor, ms, si falló). En el front: «Cómo lo resolvieron los agentes», al final del Asistente.
- **Límite de Groq gratis** (8000 tokens/min): si responde 429 y pide esperar ≤ 20 s, se espera y reintenta antes de caer
  a Ollama (que puede tardar 1-3 min con el Planificador).

### RAG
1674 fragmentos: 46 habilidades, 10 puestos, 276 tarjetas, 750 preguntas con su respuesta modelo, 230 recursos,
320 términos y las ofertas. Embeddings con `nomic-embed-text` en Ollama (768 dim., la primera vez ~15 min en CPU;
después solo lo que cambia). En PostgreSQL se guardan en `vector(768)` con índice HNSW; en SQLite, como JSON (coseno
en Python, ~0,3 s). Sin Ollama, búsqueda BM25. Las ofertas que trae n8n entran solas al índice.

### Servidor MCP
`uv run python -m app.mcp_servidor` (stdio). Claude Code lo toma de `.mcp.json` en la raíz; en Claude Desktop agrega
en `claude_desktop_config.json`:
```json
{"mcpServers": {"skillmap": {"command": "uv", "args": ["run", "--directory", "C:/ruta/a/SkillMap-AI/backend", "python", "-m", "app.mcp_servidor"]}}}
```
9 herramientas de solo lectura, el recurso `skillmap://puestos` y el prompt `plan_de_estudio`.
Se usa `mcp<2`: la versión 2 necesita `cryptography`, cuya DLL bloquea el Control de aplicaciones de Windows en esta máquina.

### PostgreSQL + pgvector (Docker)
```
docker compose up -d postgres                  (en la raíz)
DATABASE_URL=postgresql+pg8000://skillmap:skillmap@localhost:5432/skillmap   (en backend/.env)
uv run python -m alembic upgrade head          (activa pgvector y crea el índice HNSW)
uv run python -m app.cargar_datos
uv run python -m app.copiar_sqlite_a_postgres   (opcional: cuentas, ofertas, trazas y embeddings de skillmap.db)
uv run python -m app.indexar_rag              (si se copiaron los embeddings, no recalcula nada)
```
