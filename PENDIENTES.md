# SkillMap AI – Estado y pendientes

## Dónde estamos ahora

**Fase actual: backend + IA.** (2026-11-30, 5 a. m.)

Funcionan de punta a punta (backend + página, probado en el navegador):
- **Ofertas en Panamá** (menú Mi plan): 42 ofertas reales de Google Jobs (SerpApi), por fuente, con "qué piden las empresas".
- **Entrevistas simuladas** y **«Explícamelo»** (menú Práctica): Agente Entrevistador + Agente Evaluador con rúbrica, ES/EN,
  guardrails, IA local con Ollama (`qwen2.5:3b`, ~15-30 s por respuesta). Sin IA, evaluación aproximada.

El resto del front (plan, progreso, objetivos) sigue usando `src/data/` y `localStorage`. El registro/inicio de sesión va AL FINAL.
Backend: 67 pruebas que pasan.

**Para correr todo:** terminal 1 `cd backend` → `uv run python -m uvicorn app.main:app --port 8000 --reload`;
terminal 2 `npm run dev`. Ollama tiene que estar abierto para la IA.

La revisión de contenido (preguntas de entrevista, precios) sigue pendiente y se puede hacer en paralelo.

## 0. Necesito algo tuyo (lo dejé listo hasta donde pude)

- [ ] **Elegir dónde corre PostgreSQL.** Recomendado: instalar **Docker Desktop** y correr `docker compose up -d` (levanta PostgreSQL con pgvector y n8n). Mientras tanto el backend usa **SQLite** y funciona igual. Otras opciones: PostgreSQL instalado en Windows (+ ChromaDB para el RAG) o Neon/Supabase en la nube
- [x] ~~Clave de Google Jobs~~: SerpApi listo (plan gratis, 250 búsquedas/mes; van 13). La clave está en `backend/.env`. JSearch sigue sin probar
- [ ] **¿Modelo en la nube para la IA?** `qwen2.5:3b` en la laptop sirve para la demo, pero a veces no ve puntos que sí están (ya lo corrige el código con las palabras clave). Para mejor calidad y velocidad: crear una clave gratis en **Groq** (console.groq.com) y poner en `backend/.env`: `LLM_PROVEEDOR=openai`, `LLM_BASE_URL=https://api.groq.com/openai/v1`, `LLM_API_KEY=...`, `LLM_MODELO=llama-3.3-70b-versatile`. No hay que cambiar código
- [ ] **Abrir el diagrama nuevo** `docs/SkillMap_AI_Arquitectura_v2.drawio` (copia también en Descargas) en draw.io y acomodar lo que haga falta: lo generé con un script y no pude verlo. Las flechas nuevas (servicio de ofertas → Google Jobs y → PostgreSQL) cruzan varias columnas. El original quedó igual. Falta copiarlo a `Universidad\Topicos\Proyecto_SkillMap\` si ese es el oficial
- [ ] **Subir a GitHub**: el repositorio local ya existe (rama `main`). Falta crear el repositorio en GitHub y hacer `git push`
- [ ] **n8n**: con Docker listo, importar `n8n/ofertas-panama.json` y probarlo (instrucciones en `n8n/README.md`). No se ha probado en un n8n real
- [ ] **Kaggle (respaldo global)**: elegir y descargar un dataset de ofertas. Se carga con `POST /api/ofertas/lote` y `origen: "kaggle"`; falta un script que lea el CSV
- [ ] **Decidir cómo se gana "Dominada"** (sigue en la sección 2). El backend ya guarda `fuente` y `puntaje` para cualquiera de las opciones

---

## 0b. IA: lo que falta (en orden)

- [x] Simulador de entrevistas (backend `routers/practica.py` + página `Entrevistas.jsx`): elige preguntas variadas por área, traduce al inglés con IA, evalúa con rúbrica (exactitud, completitud, claridad, ejemplo) + inglés, resumen con "para repasar"
- [x] «Explícamelo»: una pregunta, hasta 5 intentos, comparación con el intento anterior, pista sin respuesta, cierre con evolución y respuesta modelo
- [x] Guardrails (Lab 11): detección de prompt injection, respuesta delimitada como DATO, salida JSON validada con Pydantic y recortada a rango; si hay inyección la nota máxima es 2
- [x] Proveedor de LLM intercambiable (`servicios/llm.py`): Ollama, API compatible con OpenAI (Groq/Gemini) o ninguno
- [ ] **Servidor MCP** (Labs 7 y 16): `catalogo_habilidades`, `buscar_ofertas`, `recursos_estudio`, `banco_preguntas` (solo lectura)
- [ ] **Agente de Habilidades**: explica una habilidad según tu nivel (botón en el modal de cada habilidad)
- [ ] **RAG** (Lab 6): embeddings con `nomic-embed-text` (ya está en Ollama) sobre preguntas, temas y ofertas
- [ ] **Agente Planificador** (ruta con recursos concretos) y **Agente Analista** (cualquier puesto que escriba el usuario)
- [ ] Coordinador multiagente (Labs 8 y 16) y trazas de los agentes (hoy se guarda la duración de cada llamada en `turnos.duracion_ia`)
- [ ] Historial de entrevistas en Progreso (hoy las sesiones son anónimas porque no hay inicio de sesión en el front)
- [ ] Ofertas: Ingeniero Cloud falló 2 veces por tiempo de espera de SerpApi (solo hay 1) y Quant Developer devolvió 0. Probar consultas en inglés ("Cloud Engineer Panama", "Quantitative Developer Panama")
- [ ] Botón «Practicar con Explícamelo» desde el modal de cada habilidad o desde "Para repasar" del resumen

## 1. Lo que sigue (en orden)

- [ ] **Revisar las preguntas de Data Science** (75: 20 básicas, 30 intermedias, 25 avanzadas)
  - [x] Formato: preguntas directas, sin casos (2026-11-28). Se quitó el tipo "caso" y se reemplazó la pregunta repetida de tamaño de muestra por una del MDE. Cada pregunta tiene un campo `area` y la lista se agrupa por área (y de básica a avanzada dentro de cada una), con filtro por área y por nivel. **Aplicar este mismo formato (directas + `area`) a las otras posiciones.**
  - [ ] Leer una muestra de cada bloque: estadística, ML, SQL/Pandas, experimentos, deep learning/LLMs + conductuales
  - [ ] Decidir si el nivel, la cantidad y el formato (respuesta, puntos clave, ejemplo, errores comunes, seguimiento) están bien
  - [ ] Anotar lo que haya que corregir y pedírselo a los agentes
- [ ] **Hacer lo mismo con las otras 9 posiciones** (5 agentes por posición, unas 75 preguntas cada una, de lo básico a lo avanzado):
  - [x] Analista de datos (75 preguntas + 8/8/7 recursos · 2026-11-28 · por revisar)
  - [x] Ingeniero de datos (75 preguntas + 8/8/7 recursos · 2026-11-28 · por revisar)
  - [x] Ingeniero de Machine Learning (75 + 8/8/7 · 2026-11-28 · por revisar)
  - [x] Desarrollador backend (75 + 8/8/7 · 2026-11-28 · por revisar)
  - [x] Desarrollador frontend (75 + 8/8/7 · 2026-11-28 · por revisar)
  - [x] Ingeniero DevOps (75 + 8/8/7 · 2026-11-28 · por revisar)
  - [x] Ingeniero Cloud (75 + 8/8/7 · 2026-11-28 · por revisar)
  - [x] Analista de ciberseguridad (75 + 8/8/7 · 2026-11-28 · por revisar)
  - [x] Quant Developer (75 + 8/8/7 · 2026-11-29 · por revisar)
- [ ] **Revisar lo que escribieron los agentes para Ingeniero de datos y Analista de datos**
  - [ ] En Analista de datos hay dos preguntas casi iguales: "Causa raíz de caída" (Estadística, conversión −15%) y "Caída de una métrica" (Python y casos, ventas −15%). Dejar una o cambiar el enfoque de la otra
  - [ ] Precios por confirmar: IBM Data Engineering (Coursera), Fabric DP-700, Excel Expert MO-211, PL-300/DP-600 (165 USD de terceros), DataCamp (25 USD/mes) y si dbt Learn es gratis
  - [ ] Precios por confirmar (ML y backend): Machine Learning in Production y Deep Learning Specialization (Coursera), AI-103 (165 USD supuesto), PCAP, GitHub Foundations GH-900 y GitHub Actions GH-200
  - [ ] Precios por confirmar (frontend y DevOps): Scrimba, W3Cx (edX), IAAP CPACC y WAS (385–540 USD según fuente), GitHub Actions GH-200 y LFCS (copiados de backend)
  - [ ] Precios por confirmar (cloud y ciberseguridad): AZ-900 y AZ-104 (terceros), Security+ V8 y CySA+ V4 (439 USD de revendedores), eJPT (249 USD + suscripción INE), BTL1 (399 GBP ≈ 500 USD)
  - [ ] Cifras de memoria en Cloud (Arquitectura): descuentos 66/72/90 %, cuotas por defecto y el costo estimado del pipeline de imágenes
  - [ ] Precios por confirmar (quant): PCAP, C++ Institute CPA (295 USD estimado) y CPP (325–345 USD), Columbia FERM en Coursera (duración estimada) y CQF (~24 000 USD)
  - [ ] Quant: los ejemplos de C++ (C++ y baja latencia, libro de órdenes) no se compilaron porque no hay g++/clang; compilarlos en otra máquina. El ejemplo de GARCH usa `arch_model` sin probar
  - [ ] Quant: "DP con comisión" (intermedia) y "DP con k transacciones y comisión" (avanzada) se parecen; decidir si quedan las dos. La significancia del Sharpe aparece en Probabilidad (múltiples pruebas) y en Backtesting (Sharpe deflactado): revisar que no se repitan
  - [ ] Datos que cambiaron en 2026 y ya están aplicados (revisar si siguen así): AWS MLA-C02 en beta (también corregido en Científico de datos), AI-102 → AI-103, AZ-204 retirado, AWS DVA-C03 desde el 1-12-2026, AZ-400 se retira el 1-2-2027, JSNAD retirada, Terraform Associate 004, ingress-nginx retirado (marzo 2026), Lambda con timeout de 30 min, AWS SAP-C03 desde el 17-11-2026, ANS-C01 se retira el 31-12-2026, ISC2 CC ya no es gratis (199 USD), Security+ V8 / CySA+ V4, CISA BOD 26-04 reemplaza a BOD 22-01
  - [ ] Opcional: cambiar alguna certificación de Ingeniero de datos por SnowPro Core (175 USD) o SnowPro Advanced Data Engineer (375 USD)
- [ ] **Revisar las tarjetas de repaso** (276: 6 por habilidad, en el modal de cada habilidad). ¿Hacen falta más o más profundas?
- [ ] **Revisar los temas (ramas) de cada habilidad** del modal, sobre todo los de tu área

## 1b. Registro y objetivo (idea aprobada · para mañana)

Problema: elegir posiciones es solo un clic. Se puede cambiar de Data Science a otra cosa por aburrimiento y la app no pregunta nada. No se siente serio.

Idea:
- [ ] **Registro la primera vez** (4 pasos): perfil (nombre, correo) → **qué quieres ser** (UNA posición como objetivo) → tu situación (motivo, nivel, horas por semana, plazo de 3, 6 o 12 meses) → **compromiso** (resumen de horas y semanas, y si el plazo es realista).
- [ ] Después del registro, **la app solo muestra tu objetivo**: Inicio, Ruta, Mapa, Recursos, Progreso y Entrevistas giran alrededor de él. En la barra lateral aparece "Tu objetivo: …".
- [ ] **"Explorar puestos"** queda aparte (la vista actual de Posiciones): comparar es libre y no cambia tu objetivo.
- [ ] **Cambiar de objetivo pide confirmación con datos**: lo que llevas (semanas y % de avance), lo que **conservas** (habilidades compartidas y % del nuevo plan ya hecho), lo que dejas en pausa (no se borra), **por qué cambias** y una casilla de "entiendo".
- [ ] Ajustes: ver o cambiar el objetivo y el plazo. "Reiniciar todo" pide confirmar y vuelve al registro.
- [ ] No bloquear cambios ni poner tiempos de espera: basta la confirmación con datos.

> ⚠️ Nota: ya se escribió un **primer borrador de esto en el código** (sin probar en el navegador): `src/pages/Onboarding.jsx`, `src/components/CambiarObjetivo.jsx` y cambios en `App.jsx`, `state.jsx`, `Sidebar.jsx`, `Inicio.jsx`, `Ajustes.jsx`, `Posiciones.jsx` e `index.css`. Compila, pero al abrir la app ahora aparece el registro primero. Mañana: revisarlo y probarlo, o quitarlo y empezar de cero.

## 1b-2. Objetivos con peso y "lo que ya sabes" (hecho 2026-11-29 · por revisar)

- [x] Registro con 5 pasos: nuevo paso **"¿Qué ya sabes?"** con las habilidades de los puestos elegidos (No lo sé / Lo básico / Lo domino). Lo básico descuenta la mitad de las horas y "Lo domino" la cuenta como aprendida. El **nivel ya no se pregunta**: sale de ese % (`nivelDesde` en `src/lib/skills.js`). "Tu situación" recomienda horas por semana según el plazo.
- [x] Avance pesado por horas en Inicio, Ruta, Progreso y Perfil (`avance()` en `skills.js`). Estado nuevo: `saberes` (habilidad → 'basico').
- [x] Agregar o quitar un objetivo ya no es un clic: `src/components/AjustarObjetivo.jsx` muestra antes → después (habilidades, horas, semanas), si llegas al plazo, qué sabes de lo nuevo (al agregar) y pide motivo (al quitar).
- [x] Perfil: tarjeta "Lo que ya sabes" para editarlo.
- [x] Dashboard con varios objetivos: una fila con barra por objetivo; las "Compartidas" del roadmap en cuadrícula (antes zigzag).
- [x] Recursos → Entrevista: botón **PDF** por puesto (con respuestas o solo preguntas con espacio para notas). Usa el diálogo de impresión del navegador → "Guardar como PDF" (`src/lib/pdfPreguntas.js`).
- [ ] `prototypes/registro.html` sigue con 4 pasos: pasarle el paso "¿Qué ya sabes?" si se quiere mantener igual a la app.

## 1c. Pareo (hecho 2026-11-28)

- [x] Juego de pareo en Práctica → Pareo (`src/pages/Pareo.jsx`): 10 definiciones + 12 términos (A–L), rondas al azar sin repetir la anterior, puntuación, récord e "Intentar de nuevo".
- [x] Glosario de Científico de datos: 320 términos en 11 habilidades (`src/data/glosario.js`), definiciones de máx. 12 palabras.
- [ ] Glosario para las otras 9 posiciones.
- [ ] Idea: usar el pareo por habilidad (≥ 8/10) para ganar el estado "Dominada".

## 2. Decisiones pendientes

- [ ] **Cómo se gana el estado "Dominada"** de una habilidad. Hoy basta un clic, y eso no demuestra nada. Opciones:
  - Tarjetas autoevaluadas (ver la respuesta y decir si la sabías; ≥ 80% = dominada)
  - Quiz de opción múltiple (la app califica sola)
  - Las dos
- [ ] ¿La página **Mapa de habilidades** sigue siendo necesaria o se junta con Posiciones?
- [ ] ¿Modelo de IA para la demo? Ollama local (lento en esta laptop, solo CPU) o un plan gratis en la nube (Gemini / Groq)

## 3. Front-end que falta

- [ ] **Simulador de entrevistas** (hoy solo es el diseño). Usará el banco de preguntas de entrevista y el idioma ES/EN
- [ ] **Recursos por habilidad** en la Ruta de estudio (hoy el botón "Recursos" de cada paso está en proceso)
- [x] ~~Buscador de la barra superior~~: se quitó (2026-11-28) a pedido; no hace falta por ahora
- [ ] **Notificaciones** (campana de la barra superior)
- [ ] **Buscar cualquier posición** (hoy son 10 posiciones fijas)
- [ ] Revisar la vista en celular
- [ ] Verificar en las páginas oficiales los precios y la vigencia de las certificaciones de Recursos

## 4. Back-end (hecho 2026-11-30 · falta conectar el front)

Detalles y cómo correrlo: `backend/README.md`.

- [x] **API con FastAPI** (30 rutas, documentación en http://localhost:8000/docs)
  - [x] Catálogo: posiciones, habilidades (con temas y tarjetas), preguntas con filtros, recursos, glosario, próximamente
  - [x] Datos de `src/data/` → `node scripts/exportar-datos.mjs` → `uv run python -m app.cargar_datos` (se puede repetir sin duplicar)
- [x] **Servicio de dominio** (`servicios/dominio.py`): mapa, ruta, avance y semanas, traducción de `src/lib/skills.js`. Una prueba compara 7 combinaciones con el resultado real del front (`node scripts/casos-dominio.mjs`) y dan exactamente igual
- [x] **Base de datos**: SQLAlchemy 2 + Alembic. SQLite para desarrollar, PostgreSQL (pg8000) para producción. Tablas: catálogo, usuarios, objetivos, progreso (`estado`, `fuente`, `puntaje`), temas marcados, historial de objetivos, récords de pareo, ofertas y sus habilidades
- [x] **Cuentas** con JWT y contraseñas argon2. El registro recibe lo mismo que el Onboarding (objetivos, motivo, plazo, horas y "¿qué ya sabes?")
- [x] Reglas de objetivos iguales a `state.jsx`: máximo 3, siempre queda uno, cambiar reinicia la fecha y se guarda con su motivo
- [x] **Ofertas de Panamá**: ingesta desde Google Jobs (JSearch o SerpApi), sin repetir, fuente normalizada (LinkedIn, Glassdoor, BeBee, Computrabajo, Konzerta, Indeed, otros), habilidades detectadas por alias y **demanda por puesto** ("el 67 % pide Python"). Kaggle va aparte con `origen=kaggle`
- [x] **Pruebas**: 43 con pytest + ruff sin errores
- [ ] **Conectar el front-end a la API** (lo siguiente):
  - [ ] `src/lib/api.js` con `fetch` y el token; `state.jsx` lee y guarda en la API en vez de `localStorage`
  - [ ] Pedir preguntas, temas y glosario a la API cuando se necesiten → el JS del front baja de 2,3 MB
  - [ ] Pasar lo que ya está en `localStorage` a la cuenta nueva la primera vez
- [ ] **Página "Ofertas en Panamá"** en el front: pestañas LinkedIn · Glassdoor · BeBee · Otros y la demanda de habilidades del puesto
- [ ] Revisar los alias de `servicios/extraccion.py` con ofertas reales (falsos positivos y habilidades que no detecta). Después: `POST /ofertas/reextraer`
- [ ] Agente Analista para las ofertas que los alias no entienden (cuando llegue la IA)
- [ ] Registro y trazas (Lab 16), límite de peticiones en login
- [ ] **AL FINAL (decisión del 2026-11-30):** registro con cuenta e inicio de sesión en el front. El backend ya lo tiene; el front no lo usa hasta el final

## 5. IA y agentes (no se ha empezado)

- [ ] **Ollama** con qwen2.5 (o el modelo que se decida)
- [ ] **Orquestador multiagente** (Labs 8 y 16):
  - [ ] Agente Analista de Posiciones: interpreta cualquier puesto que escriba el usuario
  - [ ] Agente de Habilidades: explica cada habilidad según tu nivel
  - [ ] Agente Planificador: ruta personalizada y recursos concretos
  - [ ] Agente Entrevistador: hace las preguntas
  - [ ] Agente Evaluador: califica con rúbrica (y el inglés, si la entrevista es en English)
- [ ] **RAG** (Lab 6): embeddings con nomic-embed-text + ChromaDB o pgvector, con perfiles de ESCO / O*NET
- [ ] **Servidor MCP** (Labs 7 y 16) con herramientas de solo lectura: `catalogo_habilidades`, `buscar_ofertas`, `recursos_estudio`, `banco_preguntas`
- [ ] **Guardrails** (Lab 11): defensas contra prompt injection, allowlist, salida JSON validada
- [ ] Voz para las entrevistas (opcional): Whisper + TTS

### 5b. Práctica «Explícamelo» (idea aprobada · para después, cuando toque IA)

Como una entrevista, pero de **una sola pregunta** que se mejora en varios intentos hasta dejarla bien.

- [ ] Ciclo: pregunta ("Explica qué es el overfitting como si yo no supiera nada") → intento → feedback → nuevo intento → cierre
- [ ] Feedback de cada intento: ✅ lo que quedó bien · ⚠️ lo que faltó · ❌ lo que está mal · una pista (sin dar la respuesta)
- [ ] Desde el 2.º intento, comparar con el anterior ("ahora sí mencionas X; te falta un ejemplo")
- [ ] Rúbrica fija: **exactitud, completitud, claridad, ejemplo**
- [ ] Fuente de verdad: los puntos clave y errores comunes del banco de preguntas (no inventar)
- [ ] Cierre: evolución del intento 1 al último + respuesta modelo para comparar
- [ ] Conexiones: aprobar la rúbrica cuenta para "Dominada" · en English evalúa también el inglés · lo que más cuesta va a repaso
- [ ] Agentes: Habilidades (pregunta) + Evaluador (rúbrica). Sin arquitectura nueva
- [ ] Opcional antes de la IA: maqueta en `prototypes/explicame.html` con feedback simulado
- Ya está en el diagrama de arquitectura v2 (caja punteada = fase posterior). En la copia de Descargas del 30-11 no estaba; se agregó

## 6. Automatización (n8n · Lab 14)

- [x] Flujo `n8n/ofertas-panama.json`: cada lunes 6 a. m. llama a `POST /api/ofertas/ingestar` y arma un resumen (sin probar en n8n real)
- [x] `docker-compose.yml` con n8n (y PostgreSQL)
- [ ] Mandar el resumen semanal por correo (configurar SMTP o Gmail en n8n)
- [ ] Recordatorios de estudio y resumen de progreso por correo
- [ ] Reporte por correo al terminar una entrevista (webhook)

## 7. Proyecto y entrega

- [x] **Repositorio Git** local creado (2026-11-30, rama `main`)
- [ ] Subirlo a GitHub (ver sección 0)
- [ ] **GitHub Actions** (Lab 16): CI con `uv run pytest`, `ruff`, `npm run build` y `oxlint`
- [ ] Mover el proyecto fuera de OneDrive, o excluir `node_modules` de la sincronización
- [x] Diagrama de arquitectura v2 (`docs/SkillMap_AI_Arquitectura_v2.drawio`): módulos nuevos del front, servicio de dominio, ofertas de Panamá, «Explícamelo», Docker Compose. El Agente de Habilidades ya no calcula la intersección (lo hace el código)
- [ ] Revisarlo en draw.io (ver sección 0)
- [ ] Preparar la presentación y la demo

---

## Ya hecho (front-end)

- Layout con barra lateral que se oculta (botón o Ctrl+B) y barra superior
- Diseño minimalista con bordes marcados y **modo oscuro** (automático, claro u oscuro)
- **Posiciones**: lista a la izquierda (máximo 3) y roadmap a la derecha con el tronco común, las compartidas y la rama de cada puesto
- 10 posiciones y 46 habilidades revisadas por 5 agentes (incluye **Ingeniero Cloud** y **Quant Developer**)
- **Modal de cada habilidad**: resumen, ramas con temas que se pueden marcar, preguntas de repaso, requisitos y qué puestos la piden
- **Recursos**: certificaciones, libros, sitios de práctica y preguntas de entrevista
- **Data Science**: 75 preguntas profundas, ordenadas por nivel, con modal de respuesta completa y navegación anterior/siguiente
- Mapa de habilidades, Ruta de estudio por fases, Progreso, Ajustes
- Entrevistas: diseño de la vista previa con selector de idioma Español / English
- Diagrama de arquitectura en draw.io
