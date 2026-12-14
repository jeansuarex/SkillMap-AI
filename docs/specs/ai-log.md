# AI Development Log

Cómo se usó la IA para **construir** SkillMap AI (no confundir con los agentes que corren **dentro** de la app,
descritos en [architecture.md](architecture.md#agentes)).

## Equipo
| Rol | Quién | Qué hizo |
|---|---|---|
| **Director del proyecto** | Jean Suarez (humano) | Idea, prioridades, decisiones de producto, revisión y pruebas en el navegador, aprobación de cada commit |
| **Desarrollador** | Claude Code (Claude Opus 5.5) | Código del front y del backend, pruebas, migraciones, CI, scripts, documentación |
| **Redactores de contenido** | 5 subagentes de Claude, uno por grupo de habilidades | Temas, tarjetas, bancos de preguntas y glosario (`src/data/temas.js`, `preguntas.js`, `glosario.js`) |
| **Revisores de contenido** | 5 subagentes de Claude | Revisaron el catálogo de 10 puestos y 46 habilidades |
| **Etiquetador** | Groq (`openai/gpt-oss-120b`) | Asignó la habilidad de cada una de las 750 preguntas (`app/asignar_habilidades.py`) |
| **Tester** | Playwright (script escrito por Claude) | Recorrió la app completa y midió tiempos (`docs/pruebas/`) |
| **Revisor automático** | GitHub Actions | pytest, ruff, oxlint y build en cada push |
| **Investigador** | Claude con búsqueda web | Revisó precios de 80 certificaciones |

**Herramientas de apoyo:** MCP (el servidor de SkillMap también está conectado a Claude Code, `.mcp.json`),
memoria de Claude Code con reglas del proyecto, `CLAUDE.md` y una skill propia (`.claude/skills/`), y el backlog en
[GitHub Issues](https://github.com/jeansuarex/SkillMap-AI/issues).

## Cómo se identifica quién hizo qué
- Commits hasta el 2026-12-13: los hechos con el agente llevan `Co-Authored-By: Claude Opus 5.5`.
- Desde el 2026-12-14: el autor es siempre la persona y los commits hechos por el agente empiezan con `[agente]`.

## Bitácora
| Fecha | Fase | Qué se le pidió a la IA | Resultado | Qué corrigió o decidió el humano |
|---|---|---|---|---|
| 2026-11-30 | Idea, UX/UI, arquitectura | Front completo y diagrama de arquitectura v2 | 11 páginas en React, prototipos HTML, diagrama draw.io | Estilo minimalista sin gradientes ni neón; 10 puestos de datos para Panamá |
| 2026-11-30 | Contenido | Temas, 276 tarjetas y 100 preguntas de entrevista por 5 agentes | Contenido por grupo de habilidades | Revisión del catálogo con otros 5 agentes |
| 2026-11-30 | Desarrollo | Backend FastAPI: catálogo, plan, JWT, progreso, ofertas | API con pruebas; ruta idéntica a la del front | Ofertas reales de Panamá (Google Jobs) en vez de solo Kaggle |
| 2026-11-30 | Desarrollo | Entrevistas y Explícamelo con agentes Entrevistador y Evaluador | Rúbrica fija + guardrails | El modelo chico inventaba puntos cubiertos → el código los verifica (`c2e9d14`) |
| 2026-11-30 | Arquitectura | IA que no dependa de un solo proveedor | Cadena Groq → Ollama → sin IA | Elegir Groq como nube y Ollama como local |
| 2026-12-06 | Desarrollo | Asignar habilidad a 750 preguntas | Groq etiquetó todas; prueba que lo verifica | — |
| 2026-12-06 | Reglas | ¿Cómo se gana «Dominada»? | Propuesta de puntos | Decisión: temas 20 + pareo 20 + Explícamelo 40 + entrevista 20, meta 80 |
| 2026-12-06 | Mantenimiento | — | `llama-3.3-70b` ya no existía en Groq | Cambio a `openai/gpt-oss-120b` |
| 2026-12-07 | Desarrollo | Fase 2: RAG, servidor MCP, Analista, Planificador, Coordinador con trazas | 104 pruebas; página «Asistente IA» | Que el calendario lo haga el código, no la IA |
| 2026-12-07 | Problema | MCP v2 necesita `cryptography` y Windows bloquea su DLL | Se usó `mcp<2` | — |
| 2026-12-09 | Deployment | PostgreSQL + pgvector en Docker y GitHub Actions | Migración desde SQLite sin reindexar; CI en verde | Docker local (no en la nube) |
| 2026-12-09 | Automatización | Flujo de n8n para ofertas | Flujo importado y probado | — |
| 2026-12-09 | Investigación | Revisar precios de certificaciones | 80 revisadas; Tableau y DataCamp cambiaron | — |
| 2026-12-12 | Testing | Prueba de toda la app con Playwright | 34 pasos, 0 fallos; detectó 2,2 s perdidos por búsqueda | — |
| 2026-12-12 | Mejora | Arreglar la lentitud con Ollama cerrado | Asistente de 32,6 s a 9,6 s | — |
| 2026-12-12 | Feedback | Revisar la evaluación con respuestas reales | Nota con más peso a la completitud (45/25/15/15) | Fuera de tema debe sacar 0, no 20 |
| 2026-12-13 | Deployment | Un clic para levantar todo | `iniciar.bat` + pantalla «Cargando… / ¡Listo!» | — |
| 2026-12-14 | Mejora | Simplificar el arranque | Una sola ventana; Ollama sin su app; reinicia servidores | Pidió que no se abrieran tantas ventanas |
| 2026-12-14 | Problema | El backend no arrancaba | Smart App Control bloqueaba `cryptography` 51 → fijada `<46` | — |
| 2026-12-14 | Entrega | Specs, AI Log, modelo de datos, CHANGELOG, CLAUDE.md | Esta carpeta | Revisión de la guía del proyecto final |

## Lecciones
1. **La IA decide poco y el código verifica mucho.** Los modelos chicos inventan: el Evaluador solo dice qué puntos
   cubriste y el código calcula la nota; los agentes descartan ids que no existen.
2. **Siempre un plan B.** Groq gratis tiene un límite de 8000 tokens por minuto; sin la cadena de respaldo la demo se cae.
3. **Medir antes de optimizar.** La prueba con Playwright encontró una espera de 2,2 s que nadie había visto.
4. **El humano dirige.** Las reglas de negocio (puntos, nota, qué entra en la ruta) las decidió la persona; la IA propuso y programó.
