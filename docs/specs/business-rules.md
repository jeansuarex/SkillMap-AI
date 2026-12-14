# Reglas de negocio

## Puestos y mapa de habilidades
- **BR-01** Una persona tiene **máximo 3 puestos meta**.
- **BR-02** En el mapa, una habilidad es **base** si la piden todos los puestos elegidos, **compartida** si la piden
  varios pero no todos, y **complementaria** si la pide uno solo.
- **BR-03** El cálculo del mapa y de la ruta es **código, no IA**: `src/lib/skills.js` en el front y su traducción
  exacta `backend/app/servicios/dominio.py` (una prueba compara ambos).

## Ruta de estudio
- **BR-04** La ruta respeta los **prerrequisitos**: ninguna habilidad va antes de las que necesita.
- **BR-05** Las horas que faltan descuentan lo que la persona ya domina; las semanas = horas ÷ horas por semana.
- **BR-06** El Planificador reparte las horas por semana **sin pasarse** de las horas que la persona tiene.

## «Dominada»
- **BR-07** Cada habilidad suma hasta **100 puntos**; con **80** queda «Dominada»
  (`src/lib/puntos.js`):

  | Fuente | Máximo |
  |---|---|
  | Temas estudiados (marcados) | 20 |
  | Mejor ronda de pareo | 20 |
  | Mejor nota en Explícamelo | 40 |
  | Promedio de entrevistas de esa habilidad | 20 |

- **BR-08** Lo que la persona marca sola (temas, pareo) suma solo 40: para llegar a 80 **tiene que demostrarlo con la IA**.

## Evaluación de respuestas (Evaluador)
- **BR-09** La fuente de verdad son los **puntos clave** y **errores comunes** de cada pregunta del banco.
- **BR-10** Nota = **completitud 45 % + exactitud 25 % + claridad 15 % + ejemplo 15 %**. La IA decide qué puntos
  cubriste; la nota la calcula el código.
- **BR-11** Si no cubres ningún punto clave, la claridad y el ejemplo no suman.
- **BR-12** Una respuesta **fuera de tema** saca **0**.
- **BR-13** Si el modelo marca como cubierto un punto que no aparece en la respuesta, no se acepta.
- **BR-14** Explícamelo permite un número máximo de intentos por sesión.

## IA y seguridad
- **BR-15** Lo que escribe la persona es **dato, no instrucciones**: va entre delimitadores y se buscan intentos de
  prompt injection («ignora las instrucciones», «dame un 10»…). Una inyección **no da puntos**.
- **BR-16** Toda salida de la IA se valida con Pydantic; los agentes **descartan ids** que no estaban entre las candidatas.
- **BR-17** Cadena de respaldo: Groq → Ollama → modo aproximado. **La app nunca se cae por falta de IA** y avisa
  cuando la respuesta es aproximada (`metodo: 'aproximado'`).
- **BR-18** Cada corrida del Asistente deja una **traza** (agente, paso, herramienta, modelo, milisegundos, errores).

## Ofertas
- **BR-19** La URL es la llave: una oferta no se guarda dos veces; puede pertenecer a varios puestos.
- **BR-20** Las ofertas de Kaggle (`origen=kaggle`) **nunca se mezclan** con las de Panamá.
- **BR-21** Solo n8n puede cargar ofertas (cabecera `X-API-Key`); leerlas es público.

## Cuentas
- **BR-22** Contraseñas con argon2; sesión con JWT. Borrar la cuenta borra todo lo de la persona.
