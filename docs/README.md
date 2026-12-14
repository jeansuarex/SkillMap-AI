# Documentación de SkillMap AI

Índice de la entrega del Proyecto Final (Tópicos Especiales II, UTP, 1GS-242, 2026).
Cada punto de la guía y dónde encontrarlo.

## Entregables
| Lo que pide la guía | Dónde está |
|---|---|
| Repositorio Git (con uso de branch) | [GitHub](https://github.com/jeansuarex/SkillMap-AI) · ramas `main` y `docs/…`, `feat/…`, `fix/…` |
| Issues | [Issues en GitHub](https://github.com/jeansuarex/SkillMap-AI/issues) |
| Commits identificables (humano, agente) | `git log`: los del agente empiezan con `[agente]` (antes del 14-dic llevan `Co-Authored-By: Claude`). Ver [ai-log](specs/ai-log.md#cómo-se-identifica-quién-hizo-qué) |
| PRs | [Pull requests en GitHub](https://github.com/jeansuarex/SkillMap-AI/pulls) |
| Pruebas automatizadas | [GitHub Actions](https://github.com/jeansuarex/SkillMap-AI/actions) ([`ci.yml`](../.github/workflows/ci.yml)) · recorrido con Playwright en [pruebas/](pruebas/tiempos.md) |
| Pruebas unitarias | [`backend/tests/`](../backend/tests/): 108 pruebas con pytest |
| Historial de cambios | [CHANGELOG.md](../CHANGELOG.md) |
| Modelo de datos | [specs/data-model.md](specs/data-model.md) |
| Diagrama de arquitectura (final) | [specs/architecture.md](specs/architecture.md) · la original: [arquitectura/original-v2.drawio](arquitectura/original-v2.drawio) |
| README | [README.md](../README.md) |
| AI Development Log | [specs/ai-log.md](specs/ai-log.md) |
| Specs | [outcome](specs/outcome.md) · [architecture](specs/architecture.md) · [business-rules](specs/business-rules.md) · [api](specs/api.md) · [acceptance-criteria](specs/acceptance-criteria.md) · [data-model](specs/data-model.md) · [ai-log](specs/ai-log.md) |
| Skills / Markdowns | [CLAUDE.md](../CLAUDE.md) · [.claude/skills/](../.claude/skills/) |
| MCP | [specs/api.md#servidor-mcp](specs/api.md#servidor-mcp) · [`.mcp.json`](../.mcp.json) |

## Carpetas de `docs/`
```
docs/
├─ README.md          este índice
├─ specs/             outcome, architecture, business-rules, api, acceptance-criteria, data-model, ai-log
├─ arquitectura/      diagrama original (draw.io)
├─ pruebas/           recorrido de toda la app con Playwright y sus tiempos
└─ prototipos/        pantallas en HTML para diseñar (UX/UI) antes de pasarlas a React
```

## Dónde está el código
| Carpeta | Qué hay |
|---|---|
| [`src/`](../src/) | Front en React (páginas, componentes, datos del catálogo) |
| [`backend/`](../backend/) | API en FastAPI, agentes, RAG, servidor MCP, migraciones y pruebas ([README](../backend/README.md)) |
| [`n8n/`](../n8n/) | Flujo que trae ofertas de Panamá cada lunes |
| [`scripts/`](../scripts/) | Arranque (`iniciar.ps1`) y exportación de datos del front al backend |
| `iniciar.bat` | Doble clic: levanta todo |
