import Icon from '../components/Icon.jsx'
import EnProceso from '../components/EnProceso.jsx'
import { useAppState } from '../lib/state.jsx'
import { porId } from '../data/catalogo.js'

// Textos de la vista previa en cada idioma.
const TEXTOS = {
  es: {
    entrevistador: 'Entrevistador',
    tu: 'Tú',
    feedback: 'Feedback',
    pregunta: 'Cuéntame la diferencia entre un JOIN interno y un LEFT JOIN, y cuándo usarías cada uno.',
    respuesta: 'Un INNER JOIN solo devuelve las filas que coinciden en ambas tablas…',
    comentario: 'Bien explicado. Te faltó un ejemplo concreto con datos.',
    rubrica: [['Exactitud', 4], ['Claridad', 3], ['Profundidad', 2], ['Ejemplos', 2]],
    placeholder: 'Escribe tu respuesta… (en proceso)',
    tecnica: 'Técnica',
    conductual: 'Conductual',
    texto: 'Texto',
    voz: 'Voz (Whisper)',
  },
  en: {
    entrevistador: 'Interviewer',
    tu: 'You',
    feedback: 'Feedback',
    pregunta: 'Tell me the difference between an INNER JOIN and a LEFT JOIN, and when you would use each one.',
    respuesta: 'An INNER JOIN only returns the rows that match in both tables…',
    comentario: 'Good explanation. You were missing a concrete example with data.',
    rubrica: [['Accuracy', 4], ['Clarity', 3], ['Depth', 2], ['Examples', 2]],
    placeholder: 'Type your answer… (in progress)',
    tecnica: 'Technical',
    conductual: 'Behavioral',
    texto: 'Text',
    voz: 'Voice (Whisper)',
  },
}

export default function Entrevistas() {
  const { plan, idiomaEntrevista, actualizar } = useAppState()
  const posiciones = plan.map((id) => porId[id])
  const en = idiomaEntrevista === 'en'
  const t = TEXTOS[idiomaEntrevista] || TEXTOS.es

  return (
    <div className="stack">
      <EnProceso
        titulo="Simulador de entrevistas"
        razon="Es la parte que más tiempo lleva: el Agente Entrevistador genera preguntas por posición y nivel, y el Agente Evaluador califica cada respuesta con una rúbrica. Necesita los dos agentes, el banco de preguntas y defensas contra prompt injection, porque la respuesta del usuario va directo al modelo."
        requiere={['Agente Entrevistador', 'Agente Evaluador', 'Banco de preguntas', 'Guardrails']}
      />

      <div className="card preview">
        <div className="card-head">
          <h3>Vista previa</h3>
          <span className="pill pill-soon"><Icon name="clock" size={12} /> Solo diseño</span>
        </div>

        <div className="interview">
          <div className="interview-side">
            <div className="field">
              <span>Idioma de la entrevista</span>
              <div className="segmented" role="radiogroup" aria-label="Idioma de la entrevista">
                <button
                  role="radio"
                  aria-checked={!en}
                  className={!en ? 'on' : ''}
                  onClick={() => actualizar({ idiomaEntrevista: 'es' })}
                >
                  Español
                </button>
                <button
                  role="radio"
                  aria-checked={en}
                  className={en ? 'on' : ''}
                  onClick={() => actualizar({ idiomaEntrevista: 'en' })}
                >
                  English
                </button>
              </div>
              {en && (
                <span className="hint">
                  Se evaluará también tu inglés: gramática, vocabulario técnico y fluidez.
                </span>
              )}
            </div>
            <label className="field">
              <span>Posición</span>
              <select disabled>
                {posiciones.length ? posiciones.map((p) => <option key={p.id}>{p.nombre}</option>) : <option>Elige una posición</option>}
              </select>
            </label>
            <label className="field">
              <span>Tipo</span>
              <select disabled><option>{t.tecnica}</option><option>{t.conductual}</option></select>
            </label>
            <label className="field">
              <span>Modo</span>
              <select disabled><option>{t.texto}</option><option>{t.voz}</option></select>
            </label>
            <button className="btn btn-primary" disabled>
              <Icon name="mic" size={16} /> Empezar entrevista
            </button>
          </div>

          <div className="chat">
            <div className="chat-lang">
              <span className="pill pill-brand">{en ? 'EN · English' : 'ES · Español'}</span>
            </div>
            <div className="msg bot">
              <span className="who">{t.entrevistador}</span>
              {t.pregunta}
            </div>
            <div className="msg me">
              <span className="who">{t.tu}</span>
              {t.respuesta}
            </div>
            <div className="msg feedback">
              <span className="who">{t.feedback}</span>
              <div className="rubric">
                {t.rubrica.map(([k, v]) => (
                  <div key={k}>
                    <span className="small">{k}</span>
                    <div className="progress"><div style={{ width: `${v * 20}%` }} /></div>
                  </div>
                ))}
              </div>
              {t.comentario}
              {en && (
                <div className="lang-feedback">
                  <span className="who">English</span>
                  <div className="rubric">
                    {[['Grammar', 4], ['Technical vocabulary', 3], ['Fluency', 3]].map(([k, v]) => (
                      <div key={k}>
                        <span className="small">{k}</span>
                        <div className="progress"><div style={{ width: `${v * 20}%` }} /></div>
                      </div>
                    ))}
                  </div>
                  <p className="small">
                    Tip: <em>“returns the rows that match”</em> ✓ — try also <em>“the matching rows”</em>.
                  </p>
                </div>
              )}
            </div>
            <div className="chat-input">
              <input placeholder={t.placeholder} disabled />
              <button className="btn" disabled><Icon name="arrow" size={16} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
