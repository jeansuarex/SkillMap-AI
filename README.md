# SkillMap AI

Plataforma web que, con agentes de IA, compara una o varias posiciones de interés, separa las habilidades **base** (las comparten todas) de las **complementarias**, arma una **ruta de estudio** e incluirá **entrevistas simuladas** con feedback.

## Cómo correrlo

**Todo de una vez (Windows):** doble clic en `iniciar.bat`. Abre la página en el navegador y, en ventanas aparte,
levanta Docker Desktop + PostgreSQL y n8n, Ollama y el backend. Mientras arranca, la página muestra «Cargando…»
con lo que falta; cuando todo responde dice «¡Listo!». Una tecla en la ventana de inicio apaga la página y el backend.

Solo la página:

```
npm install      (solo la primera vez)
npm run dev
```

Abre http://localhost:5173

El **backend** (FastAPI) está en `backend/`: ver `backend/README.md`. El front lo usa para Ofertas, Entrevistas, «Explícamelo» y el **Asistente IA** (agentes Coordinador, Analista y Planificador, con RAG y MCP).
PostgreSQL y n8n se levantan con `docker compose up -d` (ver `n8n/README.md`). Pendientes: en Obsidian (`Documentos/Obsidian SkillMap-AI/Pendientes.md`).

## Estructura

```
src/
├─ App.jsx              rutas + layout (barra lateral + barra superior)
├─ components/          Sidebar, Topbar, Icon, EnProceso, Roadmap (SVG), RecursosPanel
├─ pages/               Inicio, Posiciones, Mapa, Ruta, Recursos, Ofertas, Asistente, Entrevistas, Pareo, Progreso, Ajustes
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

