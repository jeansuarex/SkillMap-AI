# SkillMap AI

Plataforma web que, con agentes de IA, compara una o varias posiciones de interés, separa las habilidades **base** (las comparten todas) de las **complementarias**, arma una **ruta de estudio** e incluirá **entrevistas simuladas** con feedback.

## Cómo correrlo

```
npm install      (solo la primera vez)
npm run dev
```

Abre http://localhost:5173

El **backend** (FastAPI) está en `backend/`: ver `backend/README.md`. Todavía no está conectado al front.
PostgreSQL y n8n se levantan con `docker compose up -d` (ver `n8n/README.md`). Estado y pendientes: `PENDIENTES.md`.

## Estructura

```
src/
├─ App.jsx              rutas + layout (barra lateral + barra superior)
├─ components/          Sidebar, Topbar, Icon, EnProceso, Roadmap (SVG), RecursosPanel
├─ pages/               Inicio, Posiciones, Mapa, Ruta, Recursos, Entrevistas, Progreso, Ajustes
├─ data/catalogo.json   10 posiciones y 46 habilidades (revisadas por 5 agentes)
├─ data/temas.js        temas (sub-ramas) de cada habilidad para el modal
├─ data/recursos.js     certificaciones, libros y sitios de práctica por posición
├─ data/preguntas.js    276 tarjetas de repaso (6 por habilidad) y 100 preguntas de entrevista (10 por posición)
└─ lib/
   ├─ skills.js         cálculo del mapa (base / compartidas / complementarias) y de la ruta
   └─ state.jsx         estado global guardado en localStorage
```

## Diseño

Minimalista: fondo crema, tinta casi negra, un acento azul apagado y bordes marcados. Sin gradientes, brillos ni colores neón.

Tiene **modo oscuro** (gris carbón, texto crema). Se cambia con el botón ☀/🌙 de la barra superior o en Ajustes → Tema (Automático / Claro / Oscuro). Automático sigue el tema de Windows. Los colores están en variables CSS en `src/index.css` (`:root` para claro, `[data-theme='dark']` para oscuro).

## Estado

| Función | Estado |
|---|---|
| Elegir posiciones (máximo 3) en la lista de la izquierda y ver sus tecnologías | ✅ Funciona |
| Roadmap a la derecha: tronco común, compartidas (2 de 3) y la rama de cada puesto; con 1 posición, por niveles | ✅ Funciona |
| Clic en una habilidad → modal con la habilidad como raíz, sus ramas y los temas concretos (marcables) | ✅ Funciona |
| Preguntas de repaso en el modal de cada habilidad (clic para ver la respuesta) | ✅ Funciona |
| Preguntas de entrevista por posición en Recursos → Entrevista (7 técnicas + 3 conductuales) | ✅ Funciona |
| Barra lateral que se oculta (botón o Ctrl+B, como en VS Code) | ✅ Funciona |
| Recursos: certificaciones, libros y sitios de práctica por posición | ✅ Funciona (lista curada a mano) |
| Mapa de habilidades (base, compartidas y complementarias) | ✅ Funciona, con el catálogo local |
| Ruta de estudio ordenada por prerrequisitos y fases | ✅ Funciona, con reglas fijas |
| Marcar habilidades aprendidas y ver el progreso | ✅ Funciona con un clic · ⏳ **Pendiente:** decidir cómo se gana el estado "Dominada" (tarjetas, quiz o ambos) en vez del clic |
| Perfil: nivel y horas por semana | ✅ Funciona |
| Buscar cualquier posición | ⏳ En proceso: requiere el Agente Analista + RAG con ESCO/O*NET |
| Ruta personalizada con IA y recursos de estudio | ⏳ En proceso: requiere el Agente Planificador + Ollama + MCP |
| Explicación de cada habilidad | ✅ Resumen fijo en el modal · ⏳ explicación adaptada a tu nivel: requiere el Agente de Habilidades |
| Elegir el idioma de la entrevista (Español / English) | ✅ Funciona el selector (también en Ajustes); en inglés la vista previa agrega la evaluación de gramática, vocabulario técnico y fluidez |
| Entrevistas simuladas con feedback | ⏳ En proceso (por ahora solo el diseño): requiere los agentes Entrevistador y Evaluador, el banco de preguntas y guardrails |
| Cuentas e inicio de sesión | ⏳ En proceso: requiere el backend FastAPI + JWT + PostgreSQL |
| Notificaciones y recordatorios | ⏳ En proceso: requiere n8n |
| Búsqueda en la barra superior | ⏳ En proceso |
