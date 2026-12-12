# Tiempos de la app · prueba con Playwright

**Fecha:** 12/12/2026, 12:24:34 · **IA:** openai (openai/gpt-oss-120b) · openai: sí, ollama: no · **Base de datos:** PostgreSQL (Docker)

Navegador Chromium visible, en modo lento (pausa de 2 s entre pasos). El tiempo es solo lo que tarda la app en responder, desde el clic hasta que aparece el resultado: no cuenta las pausas ni lo que tarda en escribirse la respuesta.

| # | Sección | Paso | Tiempo (s) | Estado | Nota |
|---|---|---|---:|---|---|
| 1 | Inicio | Cargar la app (primera vez) | 0.19 | OK |  |
| 2 | Inicio | Recargar con localStorage vacío | 0.22 | OK |  |
| 3 | Registro (maqueta) | Paso 1 → 2 | 0.01 | OK |  |
| 4 | Registro (maqueta) | Elegir un puesto | 0.02 | OK |  |
| 5 | Registro (maqueta) | Paso 2 → 3 | 0.01 | OK |  |
| 6 | Registro (maqueta) | Paso 3 → 4 | 0.01 | OK |  |
| 7 | Registro (maqueta) | Paso 4 → 5 | 0.02 | OK |  |
| 8 | Registro (maqueta) | Me comprometo → Inicio | 0.01 | OK |  |
| 9 | Navegación | Ruta de estudio | 0.05 | OK |  |
| 10 | Navegación | Mapa de habilidades | 0.02 | OK |  |
| 11 | Mapa | Abrir el modal de una habilidad | 0.01 | OK |  |
| 12 | Mapa | Agente de Habilidades: «Explicar» (IA) | 1.89 | OK |  |
| 13 | Navegación | Recursos | 0.02 | OK |  |
| 14 | Navegación | Explorar puestos | 0.03 | OK |  |
| 15 | Navegación | Pareo | 0.04 | OK |  |
| 16 | Navegación | Progreso | 0.04 | OK |  |
| 17 | Navegación | Ajustes | 0.01 | OK |  |
| 18 | Navegación | Ofertas en Panamá | 0.96 | OK |  |
| 19 | Ofertas | Cambiar de puesto (otro del menú) | 0.04 | OK |  |
| 20 | Navegación | Entrevistas | 0.05 | OK |  |
| 21 | Entrevista | Empezar entrevista (3 preguntas) | 0.10 | OK |  |
| 22 | Entrevista | Responder pregunta 1 (Agente Evaluador) | 2.38 | OK | Puntaje 85/100 |
| 23 | Entrevista | Responder pregunta 2 (Agente Evaluador) | 2.37 | OK | Puntaje 75/100 |
| 24 | Entrevista | Responder pregunta 3 (Agente Evaluador) | 1.91 | OK | Puntaje 85/100 |
| 25 | Entrevista | Ver resumen de la entrevista | 0.23 | OK |  |
| 26 | Explícamelo | Cambiar a modo Explícamelo | 0.01 | OK |  |
| 27 | Explícamelo | Empezar (pedir pregunta) | 0.09 | OK |  |
| 28 | Explícamelo | Intento 1 (feedback IA) | 2.41 | OK | Puntaje 90/100 |
| 29 | Explícamelo | Cerrar y ver respuesta modelo | 0.11 | OK |  |
| 30 | Navegación | Asistente IA | 0.01 | OK |  |
| 31 | Asistente IA | «No entiendo qué es Docker» | 9.53 | OK | Agente Habilidades · Decidido por: IA |
| 32 | Asistente IA | «Quiero ser ingeniero de MLOps, tengo 10 horas a la semana» | 9.59 | OK | Agente Analista · Agente Planificador · Decidido por: IA |
| 33 | Asistente IA | «Hazme un plan para mis objetivos» | 21.32 | OK | Agente Planificador · Decidido por: IA |
| 34 | Asistente IA | «Quiero practicar una entrevista» | 1.36 | OK | Decidido por: IA |

**Total de espera:** 55.06 s en 34 pasos · **Fallaron:** 0

## Los 5 más lentos
| Paso | Tiempo (s) |
|---|---:|
| Asistente IA · «Hazme un plan para mis objetivos» | 21.32 |
| Asistente IA · «Quiero ser ingeniero de MLOps, tengo 10 horas a la semana» | 9.59 |
| Asistente IA · «No entiendo qué es Docker» | 9.53 |
| Explícamelo · Intento 1 (feedback IA) | 2.41 |
| Entrevista · Responder pregunta 1 (Agente Evaluador) | 2.38 |

## Por sección
| Sección | Tiempo (s) |
|---|---:|
| Inicio | 0.42 |
| Registro (maqueta) | 0.07 |
| Navegación | 1.23 |
| Mapa | 1.90 |
| Ofertas | 0.04 |
| Entrevista | 6.98 |
| Explícamelo | 2.62 |
| Asistente IA | 41.80 |

## Hallazgos

### Corregido: el RAG esperaba a Ollama en cada búsqueda
Con Ollama cerrado, en Windows cada intento de conexión tarda **~2,2 s** en fallar, y el RAG lo volvía a intentar en cada búsqueda. El Planificador hace 8 búsquedas (`recursos_para`), así que se perdían ~17 s por plan.
Arreglo en `backend/app/servicios/rag.py`: tras un fallo de conexión, durante 60 s se va directo a palabras clave (el estado del RAG sí prueba de verdad). Prueba nueva en `tests/test_agentes.py`; pasan las 105.

| Paso | Antes (s) | Después (s) |
|---|---:|---:|
| Asistente · «Quiero ser ingeniero de MLOps…» (Analista + Planificador) | 32.56 | 9.59 |
| Total de espera de todo el recorrido | 78.98 | 55.06 |

### Sin cambio de código: límite gratis de Groq (8000 tokens/min)
«Hazme un plan» tardó 21 s porque la prueba manda los pedidos grandes del Asistente casi seguidos: Groq respondió 429, el Coordinador esperó 11,5 s y reintentó; el Planificador volvió a chocar con el límite, probó Ollama (cerrado) y armó el plan **sin IA**. En una demo con pausas entre pedidos es menos probable; con Ollama abierto hay respaldo real.

### Evaluación: funciona, pero conviene decidir dos cosas
- **La respuesta modelo no saca 100.** Respondiendo con la respuesta modelo exacta salen 70-85/100, porque los puntos clave de cada pregunta piden más de lo que dice su propia respuesta modelo (p. ej. self-attention pide multi-head y positional encodings, y la respuesta modelo no los menciona). Por palabras clave, solo 8 de 750 respuestas modelo cubren todos sus puntos. Es contenido (tarea «Revisar preguntas»).
- **La nota distingue poco.** Cubrir 2 de 5 puntos sacó 80/100, igual que cubrir 4 de 5. Las 4 notas de la rúbrica pesan igual y «exactitud» da 5/5 si no dices nada incorrecto, aunque digas poco. Si se le da más peso a la completitud, hay que arreglar antes las respuestas modelo (si no, también bajan) y revisar la meta de «Dominada» (80).
- **Conductuales:** la respuesta modelo es una guía STAR, no una respuesta; el Evaluador la califica 20/100 (bien hecho). Una historia STAR que no responde a lo que se pregunta sacó 30/100 y una que sí, 85/100. El aviso «habla de otro tema» en la guía STAR es algo duro, pero la nota es correcta.
- **Fuera de tema:** respuestas que no tienen que ver con la pregunta dan 20/100 con aviso. Correcto.

### Notas sobre las mediciones
- Navegar entre páginas tarda menos de 0,05 s: los datos del catálogo vienen en el front. Solo Ofertas, Entrevistas, Explícamelo, el Agente de Habilidades y el Asistente llaman al backend.
- El registro es la maqueta (solo `localStorage`).
- El script está en `docs/pruebas/prueba-playwright.mjs`. Para correrlo hay que instalar Playwright aparte (`npm i playwright` + `npx playwright install chromium`) y tener el backend y el front corriendo.
