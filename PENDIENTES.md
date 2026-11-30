# SkillMap AI – Estado y pendientes

## Dónde estamos ahora

**Fase actual: front-end, revisando las preguntas de entrevista.**

Estamos revisando las **75 preguntas de entrevista de Data Science** (Recursos → Entrevista → Científico de datos).
Cuando el nivel, la cantidad y el formato estén bien, se hace lo mismo con las otras 9 posiciones.

Todavía **no hay backend ni IA conectada**: todo corre en el navegador con datos fijos (archivos en `src/data/`) y se guarda en `localStorage`.

---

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

## 4. Back-end (no se ha empezado)

- [ ] **API con FastAPI** (Python)
  - [ ] Endpoints: posiciones, habilidades, temas, preguntas, recursos, progreso del usuario
  - [ ] Pasar los datos de `src/data/` a la base de datos
- [ ] **Base de datos PostgreSQL**: usuarios, posiciones elegidas, progreso, temas marcados, historial de entrevistas
- [ ] **Cuentas e inicio de sesión** con JWT (hoy todo se guarda solo en este navegador)
- [ ] Conectar el front-end a la API (en vez de `localStorage`)
- [ ] Pruebas automáticas del backend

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
- Ya está en el diagrama de arquitectura (caja punteada = fase posterior)

## 6. Automatización (no se ha empezado)

- [ ] **n8n** (Lab 14): ingesta semanal de ofertas, recordatorios de estudio, reporte por correo al terminar una entrevista

## 7. Proyecto y entrega

- [ ] **Crear el repositorio Git** (todavía no existe) y subirlo a GitHub
- [ ] **GitHub Actions** (Lab 16): CI con pruebas y build
- [ ] Mover el proyecto fuera de OneDrive, o excluir `node_modules` de la sincronización
- [ ] Actualizar el diagrama de arquitectura (`Universidad\Topicos\Proyecto_SkillMap\SkillMap_AI_Arquitectura.drawio`) si cambia algo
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
