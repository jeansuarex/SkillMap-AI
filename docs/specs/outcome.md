# Outcome: qué problema resuelve SkillMap AI

## Problema
En Panamá, quien quiere entrar o crecer en un puesto de datos y tecnología (científico de datos, ingeniero de datos,
MLOps, analista, etc.) no sabe **qué estudiar, en qué orden ni cuánto le falta**. Las ofertas piden listas largas de
habilidades sin decir cuáles son la base común y cuáles son extra, y practicar entrevistas con feedback real cuesta.

## Para quién
Estudiantes universitarios y profesionales que cambian de área, con pocas horas a la semana para estudiar.

## Resultado esperado
1. La persona elige **hasta 3 puestos meta** y ve el **mapa de habilidades**: las **base** (las comparten todos sus
   puestos), las **compartidas** y las **complementarias**.
2. Recibe una **ruta de estudio** que respeta prerrequisitos, con horas y semanas según su tiempo disponible.
3. **Practica**: tarjetas de repaso, pareo, «Explícamelo» y **entrevistas simuladas** calificadas por IA con una rúbrica fija.
4. Ve **qué piden las ofertas reales de Panamá** (Google Jobs, cada semana) para priorizar.
5. Puede pedirle al **Asistente IA** (multiagente) que analice cualquier puesto u oferta y le arme un plan semanal.

## Cómo se mide
| Indicador | Meta |
|---|---|
| Ruta calculada | Igual a la del front en el 100 % de los casos (prueba `test_igual_que_el_front`) |
| Disponibilidad de la IA | La app nunca se rompe sin IA: Groq → Ollama → modo aproximado |
| Tiempo del Asistente (Analista + Planificador) | < 15 s (medido: 9,6 s) |
| Evaluación justa | Una respuesta fuera de tema saca 0; una inyección de prompt no da puntos |
| Calidad | Pruebas y lint en verde en cada push (GitHub Actions) |

## Fuera de alcance (por ahora)
Voz (Whisper/TTS), taxonomía ESCO/O*NET, recuperar contraseña y la app móvil. Estaban en la arquitectura original;
ver [architecture.md](architecture.md).
