# Historial de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Fechas en AAAA-MM-DD.

## [Sin publicar]
### Agregado
- Specs de la entrega en `docs/specs/`: outcome, architecture, business-rules, api, acceptance-criteria, data-model y ai-log.
- `CLAUDE.md` y la skill `agregar-habilidad` para trabajar con agentes.
- `iniciar.bat` abre también una pestaña con n8n, directo en el flujo de ofertas, cuando está listo.
- n8n: la sesión dura un año (antes 7 días), así que no pide iniciar sesión cada vez.

## 2026-12-14
### Cambiado
- `iniciar.bat` abre una sola ventana: página, backend y Ollama corren ocultos (salida en `logs/`); Ollama arranca
  sin su app; Docker sin su panel; reinicia la página y el backend si ya estaban prendidos.
- Inicio: se quitó la tarjeta «Recomendaciones personalizadas» en proceso.
### Arreglado
- El backend no arrancaba: Smart App Control bloquea `cryptography` 51; fijada `cryptography<46`.

## 2026-12-13
### Agregado
- `iniciar.bat` levanta todo (página, Docker con PostgreSQL y n8n, Ollama, backend).
- Pantalla «Cargando… / ¡Listo!» y `GET /api/estado`.

## 2026-12-12
### Cambiado
- Nota del Evaluador: completitud 45 %, exactitud 25 %, claridad 15 %, ejemplo 15 %. Fuera de tema = 0.
- La entrevista muestra la respuesta modelo con sus puntos clave.
### Arreglado
- Con Ollama cerrado, el RAG y la IA ya no lo reintentan en cada llamada (Asistente: 32,6 s → 9,6 s).
### Agregado
- Prueba de tiempos con Playwright (`docs/pruebas/`).

## 2026-12-09
### Agregado
- PostgreSQL + pgvector en Docker; copia desde SQLite sin reindexar.
- GitHub Actions: pytest, ruff, oxlint y build.
- Flujo de n8n para ofertas de Panamá.
### Cambiado
- Precios de certificaciones revisados.

## 2026-12-07
### Agregado
- Fase 2: RAG, servidor MCP, agentes Analista, Planificador y Coordinador con trazas; página «Asistente IA».
- Fase 1: habilidad de cada pregunta, Agente de Habilidades y «Dominada» por puntos.

## 2026-11-30
### Agregado
- Front-end en React (11 páginas) y diagrama de arquitectura v2.
- Backend FastAPI: catálogo, plan, cuentas JWT, progreso y ofertas de Panamá.
- Entrevistas simuladas y Explícamelo con agentes Entrevistador y Evaluador, guardrails y LLM intercambiable.
- Cadena de IA: Groq → Ollama → evaluación aproximada.
