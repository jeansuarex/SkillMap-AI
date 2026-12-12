# Tiempos de la app · prueba con Playwright

**Fecha:** 12/12/2026, 12:36:45 · **IA:** openai (openai/gpt-oss-120b) · openai: sí, ollama: no · **Base de datos:** PostgreSQL (Docker)

Navegador Chromium visible, en modo lento (pausa de 2 s entre pasos). El tiempo es solo lo que tarda la app en responder, desde el clic hasta que aparece el resultado: no cuenta las pausas ni lo que tarda en escribirse la respuesta.

| # | Sección | Paso | Tiempo (s) | Estado | Nota |
|---|---|---|---:|---|---|
| 1 | Inicio | Cargar la app (primera vez) | 0.15 | OK |  |
| 2 | Inicio | Recargar con localStorage vacío | 0.32 | OK |  |
| 3 | Registro (maqueta) | Paso 1 → 2 | 0.02 | OK |  |
| 4 | Registro (maqueta) | Elegir un puesto | 0.01 | OK |  |
| 5 | Registro (maqueta) | Paso 2 → 3 | 0.01 | OK |  |
| 6 | Registro (maqueta) | Paso 3 → 4 | 0.01 | OK |  |
| 7 | Registro (maqueta) | Paso 4 → 5 | 0.01 | OK |  |
| 8 | Registro (maqueta) | Me comprometo → Inicio | 0.01 | OK |  |
| 9 | Navegación | Ruta de estudio | 0.02 | OK |  |
| 10 | Navegación | Mapa de habilidades | 0.01 | OK |  |
| 11 | Mapa | Abrir el modal de una habilidad | 0.01 | OK |  |
| 12 | Mapa | Agente de Habilidades: «Explicar» (IA) | 2.35 | OK |  |
| 13 | Navegación | Recursos | 0.02 | OK |  |
| 14 | Navegación | Explorar puestos | 0.08 | OK |  |
| 15 | Navegación | Pareo | 0.03 | OK |  |
| 16 | Navegación | Progreso | 0.02 | OK |  |
| 17 | Navegación | Ajustes | 0.02 | OK |  |
| 18 | Navegación | Ofertas en Panamá | 0.41 | OK |  |
| 19 | Ofertas | Cambiar de puesto (otro del menú) | 0.04 | OK |  |
| 20 | Navegación | Entrevistas | 0.09 | OK |  |
| 21 | Entrevista | Empezar entrevista (3 preguntas) | 0.21 | OK |  |
| 22 | Entrevista | Responder pregunta 1 (Agente Evaluador) | 2.87 | OK | Puntaje 70/100 |
| 23 | Entrevista | Responder pregunta 2 (Agente Evaluador) | 3.46 | OK | Puntaje 62/100 |
| 24 | Entrevista | Responder pregunta 3 (Agente Evaluador) | 2.87 | OK | Puntaje 0/100 |
| 25 | Entrevista | Ver resumen de la entrevista | 0.15 | OK |  |
| 26 | Entrevista | Ver respuesta modelo con puntos clave | 0.02 | OK |  |
| 27 | Explícamelo | Cambiar a modo Explícamelo | 0.01 | OK |  |
| 28 | Explícamelo | Empezar (pedir pregunta) | 0.21 | OK |  |
| 29 | Explícamelo | Intento 1 (feedback IA) | 2.88 | OK | Puntaje 62/100 |
| 30 | Explícamelo | Cerrar y ver respuesta modelo | 0.10 | OK |  |
| 31 | Navegación | Asistente IA | 0.01 | OK |  |
| 32 | Asistente IA | «No entiendo qué es Docker» | 7.52 | OK | Agente Habilidades · Decidido por: IA |
| 33 | Asistente IA | «Quiero ser ingeniero de MLOps, tengo 10 horas a la semana» | 9.07 | OK | Agente Analista · Agente Planificador · Decidido por: IA |
| 34 | Asistente IA | «Hazme un plan para mis objetivos» | 9.02 | OK | Agente Planificador · Decidido por: IA |
| 35 | Asistente IA | «Quiero practicar una entrevista» | 1.35 | OK | Decidido por: IA |

**Total de espera:** 43.36 s en 35 pasos · **Fallaron:** 0

## Los 5 más lentos
| Paso | Tiempo (s) |
|---|---:|
| Asistente IA · «Quiero ser ingeniero de MLOps, tengo 10 horas a la semana» | 9.07 |
| Asistente IA · «Hazme un plan para mis objetivos» | 9.02 |
| Asistente IA · «No entiendo qué es Docker» | 7.52 |
| Entrevista · Responder pregunta 2 (Agente Evaluador) | 3.46 |
| Explícamelo · Intento 1 (feedback IA) | 2.88 |

## Por sección
| Sección | Tiempo (s) |
|---|---:|
| Inicio | 0.47 |
| Registro (maqueta) | 0.06 |
| Navegación | 0.70 |
| Mapa | 2.35 |
| Ofertas | 0.04 |
| Entrevista | 9.57 |
| Explícamelo | 3.20 |
| Asistente IA | 26.95 |

## Hallazgos y arreglos (2026-12-12)

Se corrió el recorrido 4 veces. Esta tabla es la última, con todo arreglado y 30 s entre pedidos del Asistente (como en una demo).

| Paso | 1.ª corrida (s) | Última (s) |
|---|---:|---:|
| Asistente · «Quiero ser ingeniero de MLOps…» (Analista + Planificador) | 32.56 | 9.07 |
| Asistente · «Hazme un plan para mis objetivos» | 23.97 | 9.02 |
| Total de espera del recorrido | 78.98 | 43.36 |

### 1. Arreglado: la app esperaba a Ollama cerrado en cada búsqueda
Con Ollama cerrado, Windows tarda **~2,2 s** en rechazar cada conexión. El RAG lo intentaba en cada búsqueda (el Planificador hace 8: ~17 s perdidos por plan) y la IA de respaldo también, cada vez que Groq fallaba.
Ahora, tras un fallo de conexión, durante 60 s se va directo a palabras clave (`rag.py`) o se salta Ollama (`llm.py`). El estado del RAG sí prueba de verdad.

### 2. Sin cambio de código: límite gratis de Groq (8000 tokens/min)
Pedidos grandes del Asistente casi seguidos agotan el límite: Groq responde 429, la app espera y, si no alcanza, el plan sale **sin IA**. Con ~30 s entre pedidos no pasó. Con Ollama abierto hay respaldo real.

### 3. Arreglado: la nota no distinguía cuánto cubrías
Las 4 notas pesaban igual y «exactitud» da 5/5 si no dices nada incorrecto, aunque digas poco: cubrir 2 de 5 puntos daba **80/100**, igual que 4 de 5.
Ahora pesa **completitud 45 %** (fracción real de puntos cubiertos), exactitud 25 %, claridad 15 %, ejemplo 15 % (`PESOS` en `evaluador.py`). Fuera de tema = **0** (antes 20). Todo perfecto = 100.

| Caso | Antes | Ahora |
|---|---:|---:|
| 2 de 5 puntos, sin errores, claridad 4, con ejemplo | 80 | 66 |
| 4 de 5 puntos, igual | 85 | 84 |
| Todo cubierto, claridad 5, ejemplo 4 | 95 | 96 |
| Fuera de tema | 20 | 0 |

Ojo con «Dominada» (meta 80 puntos): ahora hace falta responder bien de verdad en Explícamelo y entrevistas.

### 4. Arreglado: «Ver respuesta modelo» no enseñaba lo que pide una respuesta completa
Por diseño, cada pregunta tiene una **respuesta** corta y aparte **«Lo que el entrevistador espera oír»** (los puntos clave que usa el Evaluador); así salen en el modal y en el PDF. En la entrevista solo se mostraba la respuesta corta, así que parecía completa y no sacaba 100 (por palabras clave, solo 8 de 750 cubren todos sus puntos). Ahora la entrevista muestra la respuesta modelo **y** los puntos clave, como ya hacía Explícamelo. No se reescribieron las 750 respuestas: se repetirían en el modal y el PDF.

### 5. Evaluación revisada: correcta
- Respuestas que no tienen que ver con la pregunta: aviso «habla de otro tema» y 0/100.
- Conductuales: la «respuesta modelo» es una guía STAR; repetirla no da puntos (bien). Una historia STAR que no contesta lo que se pregunta (p. ej. hablar de un modelo de churn cuando preguntan cómo priorizas stakeholders) saca 0–30; una que sí, 85.

### Notas sobre las mediciones
- Navegar entre páginas tarda menos de 0,05 s: el catálogo viene en el front. Solo Ofertas, Entrevistas, Explícamelo, el Agente de Habilidades y el Asistente llaman al backend.
- El registro es la maqueta (solo `localStorage`).
- Las preguntas técnicas se responden con su respuesta modelo; las conductuales, con una historia STAR fija (por eso a veces no encaja con la pregunta).
- Script: `docs/pruebas/prueba-playwright.mjs`. Necesita Playwright aparte (`npm i playwright` + `npx playwright install chromium`), el backend y el front corriendo: `node prueba-playwright.mjs <carpeta de salida> backend/app/seed/datos.json`.
