# Arquitectura

- **Original** (la que se envió al profesor): [`docs/arquitectura/original-v2.drawio`](../arquitectura/original-v2.drawio)
- **Final** (lo que está construido): el diagrama de abajo.

## Arquitectura final

```mermaid
flowchart LR
    U([Usuario]) --> FE

    subgraph FE[Front · React 19 + Vite]
        P1[Posiciones · Mapa · Ruta]
        P2[Entrevistas · Explícamelo · Pareo · Tarjetas]
        P3[Ofertas en Panamá]
        P4[Asistente IA]
    end

    FE -- HTTPS / JSON --> API

    subgraph API[Backend · FastAPI]
        R[Routers /api<br/>catálogo · plan · auth JWT · yo · práctica · ofertas · agentes · rag]
        G[Guardrails<br/>entrada · prompt delimitado · salida validada]
        subgraph AG[Multiagente]
            CO[Coordinador]
            AN[Analista]
            PL[Planificador]
            HA[Habilidades]
            EN[Entrevistador]
            EV[Evaluador]
        end
        TR[Trazas de cada corrida]
        MC[Cliente MCP]
    end

    R --> G --> AG
    CO --> AN & PL & HA
    AG --> TR
    AN & PL --> MC
    MC -- MCP --> MS[Servidor MCP<br/>9 herramientas de solo lectura]
    MS --> RAG[RAG<br/>pgvector · BM25 sin Ollama]

    AG --> LLM{Cadena de IA}
    LLM -->|1| GROQ[Groq nube<br/>gpt-oss-120b]
    LLM -->|2| OLL[Ollama local<br/>qwen2.5:3b · nomic-embed-text]
    LLM -->|3| SIN[Modo sin IA<br/>reglas y palabras clave]

    API --> DB[(PostgreSQL + pgvector<br/>Docker · respaldo SQLite)]
    RAG --> DB

    N8N[n8n · cada lunes] -- X-API-Key --> R
    R --> GJ[Google Jobs<br/>SerpApi / JSearch]

    CC[Claude Code / Claude Desktop] -- MCP stdio --> MS
    GH[GitHub Actions<br/>pytest · ruff · oxlint · build] -.-> API
```

## Capas
| Capa | Tecnología | Notas |
|---|---|---|
| Presentación | React 19, React Router, Vite | Estado en `localStorage` mientras no se conecte el registro (Fase 5) |
| API | FastAPI, Pydantic, SQLAlchemy 2, Alembic | Responde en camelCase. Docs en `/docs` |
| Agentes | Python, httpx | 6 agentes, ver [agentes](#agentes) |
| IA | Groq (nube) → Ollama (local) → sin IA | Si uno falla pasa al siguiente; Ollama cerrado no se reintenta durante 60 s |
| Conocimiento | RAG con `nomic-embed-text` + pgvector | 1674 fragmentos (habilidades, temas, preguntas, recursos, ofertas) |
| Integración | MCP (SDK 1.x, FastMCP) | Los agentes usan las herramientas por MCP; Claude Code también (`.mcp.json`) |
| Datos | PostgreSQL 17 + pgvector en Docker | Si Docker no arranca, SQLite y los vectores se guardan como JSON |
| Automatización | n8n en Docker | Trae ofertas de Panamá cada lunes |
| DevOps | GitHub Actions, `iniciar.bat` | CI en cada push; un clic levanta todo en local |

## Agentes
| Agente | Rol | Qué hace la IA | Qué hace el código |
|---|---|---|---|
| Coordinador | Jefe: decide a quién llamar | Clasifica la intención en un esquema cerrado | Encadena agentes, guarda la traza; sin IA usa reglas |
| Analista | Analiza cualquier puesto u oferta | Elige habilidades de las candidatas y explica por qué | RAG por MCP + detección por alias; descarta ids inventados |
| Planificador | Plan semana a semana | Objetivo, actividades y recurso por habilidad | Orden, horas y calendario (la IA no los toca) |
| Habilidades | Explica según tu nivel | Explicación a partir del temario | Da el temario del catálogo como fuente de verdad |
| Entrevistador | Arma la entrevista | Traduce al inglés | Elige preguntas variadas por área y nivel |
| Evaluador | Califica respuestas | Decide qué puntos clave cubriste, errores y claridad | Calcula la nota con la rúbrica (ver [business-rules](business-rules.md)) |

## Cambios respecto a la arquitectura original
| Original | Final | Por qué |
|---|---|---|
| Orquestador multiagente genérico | Coordinador + 5 agentes con rol fijo | Cada agente tiene una tarea chica y verificable |
| Un solo LLM | Cadena Groq → Ollama → sin IA | La demo no puede depender de internet ni del límite gratis de Groq |
| Voz (Whisper STT · TTS) | Siguiente versión | Primero, que las entrevistas por texto se califiquen bien |
| ESCO / O*NET | Catálogo propio (10 puestos, 46 habilidades) revisado por agentes; ESCO/O*NET en la siguiente versión | Más chico y adaptado a Panamá |
| Base de datos sin definir | PostgreSQL + pgvector en Docker, respaldo SQLite | Vectores del RAG en la misma base |
| — | Servidor MCP propio | Las herramientas sirven a los agentes y a Claude Code |
| — | RAG | Los agentes responden con el contenido del catálogo, no inventan |
| Correo al terminar la entrevista | n8n trae ofertas cada lunes (correo pendiente) | Las ofertas reales aportan más a la ruta |
