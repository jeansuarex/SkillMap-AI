# SkillMap AI

Plataforma web que, con agentes de IA, compara una o varias posiciones de interés, separa las habilidades **base** (las comparten todas) de las **complementarias**, arma una **ruta de estudio**, permite practicar con **entrevistas simuladas** calificadas por IA y muestra qué piden las **ofertas reales de Panamá**.

Proyecto final de Tópicos Especiales II (UTP, 1GS-242, 2026).

## Qué tiene
| Parte | Qué hace |
|---|---|
| Mapa y ruta | Hasta 3 puestos meta → habilidades base, compartidas y complementarias; ruta con prerrequisitos, horas y semanas |
| Práctica | Tarjetas, pareo, «Explícamelo» y entrevistas simuladas (ES / EN) con nota por rúbrica |
| Asistente IA | Coordinador multiagente: Analista, Planificador y Habilidades, con RAG, MCP y trazas |
| Ofertas | Google Jobs de Panamá cada lunes (n8n) y demanda por habilidad |
| IA | Groq en la nube → Ollama local → modo sin IA (la app nunca se cae) |

## Documentación
**Índice de la entrega** (cada punto de la guía y dónde está): [docs/README.md](docs/README.md)

| Documento | Contenido |
|---|---|
| [docs/specs/outcome.md](docs/specs/outcome.md) | Problema, para quién y cómo se mide |
| [docs/specs/architecture.md](docs/specs/architecture.md) | Arquitectura final, agentes y cambios respecto a la original |
| [docs/specs/business-rules.md](docs/specs/business-rules.md) | Reglas de negocio |
| [docs/specs/api.md](docs/specs/api.md) | Endpoints y servidor MCP |
| [docs/specs/acceptance-criteria.md](docs/specs/acceptance-criteria.md) | Criterios de aceptación y la prueba que cubre cada uno |
| [docs/specs/data-model.md](docs/specs/data-model.md) | Modelo de datos (diagrama ER) |
| [docs/specs/ai-log.md](docs/specs/ai-log.md) | AI Development Log: cómo se construyó con agentes |
| [CHANGELOG.md](CHANGELOG.md) | Historial de cambios |
| [CLAUDE.md](CLAUDE.md) · [.claude/skills/](.claude/skills/) | Instrucciones y skills para los agentes de desarrollo |
| [docs/arquitectura/original-v2.drawio](docs/arquitectura/original-v2.drawio) | Arquitectura original |

## Cómo correrlo

**Todo de una vez (Windows):** doble clic en `iniciar.bat`. En una sola ventana levanta Docker (PostgreSQL y n8n),
Ollama, el backend y la página, y abre el navegador con la app y otra pestaña con n8n; la página muestra «Cargando…» hasta que todo responde y luego «¡Listo!».
Si algo ya estaba prendido, lo reinicia. Lo que imprime cada servidor queda en `logs/`. Una tecla en la ventana apaga todo.

Solo la página:

```
npm install      (solo la primera vez)
npm run dev
```

Abre http://localhost:5173

El **backend** (FastAPI) está en `backend/`: ver `backend/README.md`. El front lo usa para Ofertas, Entrevistas, «Explícamelo» y el **Asistente IA** (agentes Coordinador, Analista y Planificador, con RAG y MCP).
PostgreSQL y n8n se levantan con `docker compose up -d` (ver `n8n/README.md`).

## Estructura

```
.
├─ src/                 front (React + Vite), detalle abajo
├─ backend/             API FastAPI, agentes, RAG, MCP (ver backend/README.md)
├─ docs/                specs, arquitectura, pruebas, prototipos (índice: docs/README.md)
├─ n8n/                 flujo de ofertas de Panamá
├─ scripts/             arranque y exportación de datos
├─ .claude/skills/      skills para los agentes de desarrollo
├─ CLAUDE.md · CHANGELOG.md
└─ iniciar.bat          doble clic: levanta todo
```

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

