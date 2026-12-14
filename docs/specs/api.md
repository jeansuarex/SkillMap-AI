# API

Base: `http://localhost:8000/api`. Documentación interactiva (OpenAPI): `http://localhost:8000/docs`.
Responde en **camelCase**. Errores con el formato de FastAPI (`{"detail": …}`).

| Grupo | Método y ruta | Para qué |
|---|---|---|
| Sistema | `GET /salud` | ¿El backend responde? |
| | `GET /estado` | Base de datos, IA en la nube y Ollama (pantalla «Cargando… / ¡Listo!») |
| Catálogo | `GET /posiciones`, `GET /posiciones/{id}` | Puestos |
| | `GET /habilidades`, `GET /habilidades/{id}` | Habilidades y su detalle |
| | `GET /posiciones/{id}/preguntas?nivel=&area=&tipo=` | Banco de preguntas |
| | `GET /posiciones/{id}/recursos`, `GET /glosario?habilidades=`, `GET /proximamente` | Recursos, glosario, puestos futuros |
| Plan | `GET /plan/mapa?ids=ds&ids=de` | Mapa base / compartidas / complementarias |
| | `GET /plan/ruta?ids=…` | Ruta con prerrequisitos y horas |
| Cuenta | `POST /auth/registro`, `POST /auth/login`, `POST /auth/token` | Registro e inicio de sesión (JWT) |
| Mi cuenta (token) | `GET/PATCH/DELETE /yo`, `GET /yo/resumen`, `GET /yo/ruta` | Perfil |
| | `POST /yo/objetivos`, `…/quitar`, `…/cambiar`, `…/principal` | Puestos meta |
| | `PUT /yo/progreso/{habilidad}`, `PUT /yo/temas`, `POST /yo/pareo/{clave}` | Progreso |
| Práctica | `GET /ia/estado` | Qué modelo está activo |
| | `POST /entrevistas`, `GET /entrevistas/{sid}` | Crear y ver una entrevista |
| | `POST /entrevistas/{sid}/responder`, `POST /entrevistas/{sid}/terminar` | Responder (lo califica el Evaluador) y cerrar |
| | `POST /explicame`, `GET /explicame/{sid}`, `POST /explicame/{sid}/intento`, `POST /explicame/{sid}/cerrar` | Explícamelo |
| | `GET /habilidades/{hid}/practica`, `POST /habilidades/{hid}/explicar` | Agente de Habilidades |
| Agentes | `POST /agentes/coordinar` | Mensaje libre: el Coordinador elige los agentes |
| | `POST /agentes/analizar`, `POST /agentes/planificar` | Llamar a un agente directo |
| | `GET /agentes/trazas`, `GET /agentes/trazas/{corrida}` | Trazas |
| | `GET /agentes/herramientas` | Herramientas MCP disponibles |
| RAG | `GET /rag/buscar?q=&tipo=&k=`, `GET /rag/estado` | Búsqueda en el conocimiento |
| Ofertas | `GET /ofertas?puesto=&fuente=&habilidad=`, `GET /ofertas/fuentes`, `GET /ofertas/demanda` | Ofertas de Panamá y demanda por habilidad |
| Ofertas (n8n, `X-API-Key`) | `POST /ofertas/ingestar`, `POST /ofertas/lote`, `POST /ofertas/reextraer` | Carga semanal |

## Ejemplo: Asistente IA
```http
POST /api/agentes/coordinar
{ "mensaje": "Quiero ser ingeniero de MLOps, tengo 10 h a la semana",
  "contexto": { "objetivos": ["mlops"], "horasSemana": 10, "nivel": "principiante" } }
```
Respuesta: intención detectada, resultado del Analista y del Planificador, y el id de la corrida para ver su traza.

## Servidor MCP
`backend/app/mcp_servidor.py` (stdio), registrado en `.mcp.json`. Herramientas de **solo lectura**:
`listar_puestos`, `ver_puesto`, `ver_habilidad`, `calcular_ruta`, `ordenar_habilidades`, `buscar_conocimiento`,
`recursos_para`, `preguntas_de_habilidad`, `demanda_en_ofertas`.
