---
name: agregar-habilidad
description: Agrega una habilidad nueva al catálogo de SkillMap AI (o a un puesto) en todos los lugares donde vive, y la deja cargada en la base y en el RAG. Úsala cuando pidan agregar, sumar o crear una habilidad o un tema de estudio.
---

# Agregar una habilidad al catálogo

Una habilidad vive en varios archivos del front que el backend copia. Si falta uno, el modal, las preguntas o el
RAG quedan incompletos.

## Pasos
1. **Catálogo** `src/data/catalogo.json` → en `habilidades`, una entrada con id corto en minúsculas
   (`"docker"`), `nombre`, `cat`, `nivel` (1 fundamentos · 2 intermedio · 3 avanzado), `horas` y `req`
   (ids de prerrequisitos que **ya existen**; sin ciclos). Agrégala a la lista `habilidades` de cada puesto que la pida.
2. **Temas** `src/data/temas.js` → `resumen` y `ramas` con sus `temas` (3 a 5 ramas).
3. **Tarjetas** `src/data/preguntas.js` → 6 tarjetas de repaso (pregunta y respuesta cortas).
4. **Glosario** `src/data/glosario.js` (opcional) → términos clave.
5. **Preguntas de entrevista**: si se agregan, cada una con `puntos` clave, `errores` comunes y la `habilidad` de su puesto
   (lo exige `test_todas_las_preguntas_tienen_habilidad_de_su_posicion`).
6. **Llevarlo al backend** (desde la raíz y luego `backend/`):
   ```
   node scripts/exportar-datos.mjs
   cd backend
   uv run python -m app.cargar_datos
   uv run python -m app.indexar_rag     (con Ollama abierto; solo embebe lo nuevo)
   ```
7. **Verificar**: `uv run python -m pytest` (sobre todo `test_igual_que_el_front` y `test_ruta_respeta_prerrequisitos`)
   y `npm run build`. Abre el Mapa con un puesto que la tenga y revisa que salga en la ruta después de sus prerrequisitos.
8. Anotar en `CHANGELOG.md` y hacer commit en una rama.

## No hacer
- No inventar prerrequisitos que no existen ni crear ciclos.
- No escribir el contenido en inglés: la app es en español.
