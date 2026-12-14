# Flujos de n8n

| Archivo | Qué hace |
|---|---|
| `ofertas-panama.json` | Cada lunes a las 6 a. m. llama a `POST /api/ofertas/ingestar` del backend. El backend busca en Google Jobs (JSearch o SerpApi) los 10 puestos en Panamá, guarda las ofertas nuevas sin repetir y detecta sus habilidades. Termina con un resumen ("23 ofertas nuevas…") listo para mandar por correo. |

## Cómo usarlo
1. `docker compose up -d` en la raíz (levanta PostgreSQL y n8n). Abre http://localhost:5678.
2. Antes, define la clave: en PowerShell `$env:CLAVE_INGESTA = "una-clave-larga"`, y pon **la misma** en `backend/.env` (`CLAVE_INGESTA=...`).
3. En n8n: **Workflows → Import from File** → `ofertas-panama.json` (también está montado en el contenedor en `/flujos`).
4. Con el backend corriendo (`uv run python -m uvicorn app.main:app --port 8000`), pulsa **Execute workflow** para probarlo y luego **Activate**.

Por qué la búsqueda la hace el backend y no un nodo de n8n: así la clave del proveedor, las reglas para no repetir y la extracción de habilidades viven en un solo lugar y tienen pruebas (`backend/tests/test_ofertas.py`). n8n decide **cuándo** se corre y qué se hace con el resultado.

Probado en n8n 3.5.5: el flujo se importa y sus nodos cargan. También se puede importar por consola:
`docker compose exec n8n n8n import:workflow --input=/flujos/ofertas-panama.json` (en Git Bash, antes `export MSYS_NO_PATHCONV=1`).
`docker compose` toma `CLAVE_INGESTA` de un `.env` en la raíz (no se sube a Git).

Comprobado el 2026-12-14: con `iniciar.bat` corriendo, el contenedor de n8n alcanza el backend en
`host.docker.internal:8000` (Docker Desktop lo redirige; no hace falta `--host 0.0.0.0`). Cada corrida gasta
10 búsquedas de SerpApi (una por puesto).

## Próximos flujos
- Recordatorios de estudio y resumen de progreso por correo.
- Webhook al terminar una entrevista → reporte por correo.
- Nodo de correo al final de `ofertas-panama.json` (falta configurar SMTP o Gmail en n8n).
