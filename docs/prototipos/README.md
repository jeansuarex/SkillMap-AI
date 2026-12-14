# Prototipos

Pantallas sueltas en HTML para diseñar sin tocar la app. No usan Vite ni React: se abren con doble clic en el navegador.

Cuando un diseño guste, se pasa a la app (`src/`) y el prototipo se queda aquí como referencia.

| Archivo | Qué es | Va a |
|---|---|---|
| `landing.html` | Página de inicio: nav con **Iniciar sesión** / **Crear cuenta**, demo interactiva para comparar hasta 3 puestos, cómo funciona, funciones, puestos y llamado final. El inicio de sesión es un modal de maqueta. | Nueva ruta pública (antes del registro) |
| `registro.html` | Registro a pantalla completa en 4 pasos. Solo "Qué quieres ser" es obligatorio y permite **hasta 3 puestos** (el primero es el principal). | `src/pages/Onboarding.jsx` |
| `comun.css` / `comun.js` | Colores, botones, tema igual al de la app (botón ☀/🌙, claro / oscuro gris; automático según Windows) y copia del catálogo. | — |

Notas:
- Las posiciones y habilidades de `comun.js` son una copia de `src/data/catalogo.json`. Si cambia el catálogo, actualizarlas a mano.
- `registro.html?pos=ds` entra directo al paso 2 con ese puesto elegido (así lo usan las tarjetas de la landing).
- `landing.html?login=1` abre el modal de inicio de sesión.
- Al pasarlo a la app: el estado hoy guarda `objetivo` (uno solo); con este registro pasa a `objetivos` (lista de hasta 3).
