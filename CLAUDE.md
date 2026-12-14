# SkillMap AI: guía para agentes

App que arma rutas de estudio y entrevistas simuladas para puestos de datos y tecnología en Panamá.
Front en React + Vite (`src/`), backend en FastAPI (`backend/`). Todo el texto para el usuario va en **español**.

## Comandos
- Levantar todo: `iniciar.bat` (Windows). Logs en `logs/`.
- Front: `npm run dev` · lint `npm run lint` · build `npm run build`
- Backend (desde `backend/`): `uv run python -m pytest` · `uv run ruff check app tests`
  - Usar siempre `python -m …`: Windows bloquea los `.exe` de los entornos de `uv` (Smart App Control).
- Si cambias `src/data/`: `node scripts/exportar-datos.mjs` y `uv run python -m app.cargar_datos`.

## Reglas
- **El cálculo del mapa y la ruta es código, no IA.** `src/lib/skills.js` y `backend/app/servicios/dominio.py`
  deben dar lo mismo (`test_igual_que_el_front`). Si cambias uno, cambia el otro.
- **La IA decide poco, el código verifica.** Toda salida de un modelo se valida con Pydantic; descarta ids que no
  estaban entre las candidatas. Ver `docs/specs/business-rules.md`.
- **Guardrails:** lo que escribe la persona pasa por `servicios/guardrails.py` y va delimitado en el prompt.
- **Sin IA no se rompe nada:** cada agente tiene su versión aproximada (`metodo: 'aproximado'`).
- No subir `.env` ni `backend/.env` (claves de Groq, SerpApi y n8n).
- Cambios de la base de datos: migración de Alembic en `backend/migraciones/versions/`.

## Git
- Trabajo en ramas (`feat/…`, `fix/…`, `docs/…`) y PR a `main`. CI debe quedar en verde.
- Autor de los commits: la persona. Los commits hechos por un agente empiezan con `[agente]`.
- Agregar el cambio a `CHANGELOG.md`.

## Documentación
`docs/specs/`: outcome, architecture, business-rules, api, acceptance-criteria, data-model y ai-log.
