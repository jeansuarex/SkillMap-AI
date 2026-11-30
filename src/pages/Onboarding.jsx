import { useState } from 'react'
import Icon from '../components/Icon.jsx'
import { useAppState } from '../lib/state.jsx'
import { POSICIONES, HABILIDADES } from '../data/catalogo.js'
import { calcularRuta, avance, estadoSaber, habilidadesDe, nivelDesde, NIVEL_LABEL } from '../lib/skills.js'
import QueSabes, { ResumenSaber } from '../components/QueSabes.jsx'

export const MOTIVOS = [
  { id: 'primer-empleo', label: 'Conseguir mi primer empleo en tech' },
  { id: 'cambio', label: 'Cambiarme de carrera' },
  { id: 'ascenso', label: 'Crecer o ascender en mi trabajo actual' },
  { id: 'otro', label: 'Otro motivo' },
]
const PASOS = ['Tu perfil', 'Qué quieres ser', 'Lo que ya sabes', 'Tu situación', 'Compromiso']
const ULTIMO = PASOS.length - 1
// Solo "Qué quieres ser" es obligatorio; los demás pasos se pueden omitir (perfil de prueba).
const OBLIGATORIO = 1
const MAX = 3
const BASE = { nombre: '', correo: '', objetivos: [], motivo: '', horasSemana: 8, plazoMeses: 6, completadas: [], saberes: {} }
const MIN_H = 2
const MAX_H = 40

// Lo que ya sabes, aplicado al plan elegido.
const avanceDe = (d) => avance(habilidadesDe(d.objetivos), d.completadas, d.saberes)

export default function Onboarding() {
  const { registrar } = useAppState()
  const [paso, setPaso] = useState(0)
  const [d, setD] = useState(BASE)
  const set = (c) => setD((x) => ({ ...x, ...c }))

  const correoOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)
  // El correo es opcional, pero si se escribe debe tener buen formato.
  const puede = [!d.correo.trim() || correoOk, d.objetivos.length > 0, true, true, true][paso]
  const valor = (h) => estadoSaber(h, d.completadas, d.saberes)
  const setSaber = (h, v) =>
    setD((x) => {
      const saberes = { ...x.saberes }
      delete saberes[h]
      if (v === 'basico') saberes[h] = 'basico'
      const sin = x.completadas.filter((y) => y !== h)
      return { ...x, saberes, completadas: v === 'domino' ? [...sin, h] : sin }
    })

  // Omitir: deja los valores por defecto de ese paso y avanza.
  const omitir = () => {
    if (paso === 0) set({ nombre: '', correo: '' })
    if (paso === 2) set({ completadas: [], saberes: {} })
    if (paso === 3) set({ motivo: BASE.motivo, horasSemana: BASE.horasSemana, plazoMeses: BASE.plazoMeses })
    if (paso === ULTIMO) return terminar()
    setPaso(paso + 1)
  }
  const terminar = () => {
    // Solo se guarda lo que sabes de las habilidades de tu plan, y el nivel sale de ahí.
    const plan = new Set(habilidadesDe(d.objetivos))
    registrar({
      ...d,
      nombre: d.nombre.trim(),
      correo: d.correo.trim(),
      completadas: d.completadas.filter((h) => plan.has(h)),
      saberes: Object.fromEntries(Object.entries(d.saberes).filter(([h]) => plan.has(h))),
      nivel: nivelDesde(avanceDe(d).pct),
    })
  }

  return (
    <div className="onb">
      <div className="onb-box">
        <header className="onb-head">
          <div className="brand-logo"><Icon name="layers" size={20} /></div>
          <div>
            <strong>SkillMap AI</strong>
            <p className="muted small">Configura tu plan · solo el paso 2 es obligatorio</p>
          </div>
        </header>

        <ol className="onb-steps">
          {PASOS.map((t, i) => (
            <li key={t} className={i === paso ? 'on' : i < paso ? 'done' : ''}>
              <span>{i < paso ? <Icon name="check" size={13} /> : i + 1}</span> {t}

            </li>
          ))}
        </ol>

        <div className="onb-body">
          {paso === 0 && (
            <>
              <h1>Crea tu perfil</h1>
              <p className="muted">SkillMap AI arma un plan para llegar al puesto que quieres. Empecemos por ti.</p>
              <div className="form">
                <label className="field">
                  <span>Nombre (opcional)</span>
                  <input value={d.nombre} onChange={(e) => set({ nombre: e.target.value })} placeholder="¿Cómo te llamas?" autoFocus />
                </label>
                <label className="field">
                  <span>Correo (opcional)</span>
                  <input type="email" value={d.correo} onChange={(e) => set({ correo: e.target.value })} placeholder="tu@correo.com" />
                  {d.correo && !correoOk && <span className="err">Revisa el formato del correo.</span>}
                </label>
                <p className="hint">Perfil de prueba: se guarda solo en este navegador y puedes omitirlo. El inicio de sesión con contraseña llega con el backend.</p>
              </div>
            </>
          )}

          {paso === 1 && (
            <>
              <h1>¿Qué quieres ser?</h1>
              <p className="muted">Elige <strong>hasta {MAX} puestos</strong>. El primero será tu objetivo principal; con los demás aprovechas lo que tienen en común. Después podrás cambiarlos.</p>
              <p className="small muted">{d.objetivos.length} de {MAX} elegidos{d.objetivos.length === MAX ? ' · quita uno para cambiarlo' : ''}</p>
              <p className="hint">Este es el único paso obligatorio.</p>
              <div className="onb-grid">
                {POSICIONES.map((p) => {
                  const horas = p.habilidades.reduce((s, h) => s + HABILIDADES[h].horas, 0)
                  const i = d.objetivos.indexOf(p.id)
                  const lleno = i < 0 && d.objetivos.length >= MAX
                  const alternar = () =>
                    set({ objetivos: i >= 0 ? d.objetivos.filter((x) => x !== p.id) : lleno ? d.objetivos : [...d.objetivos, p.id] })
                  return (
                    <button key={p.id} className={`onb-pos ${i >= 0 ? 'on' : ''}`} style={{ '--c': p.color }} onClick={alternar} disabled={lleno}>
                      <span className="pos-swatch" />
                      <strong>{p.nombre}</strong>
                      <span className="muted small">{p.resumen}</span>
                      <span className="small onb-meta">
                        {p.habilidades.length} habilidades · ~{horas} h{i === 0 && d.objetivos.length > 1 ? ' · principal' : i > 0 ? ` · ${i + 1}.º` : ''}
                      </span>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {paso === 2 && <LoQueSabes d={d} valor={valor} onCambiar={setSaber} />}

          {paso === 3 && (
            <>
              <h1>Tu situación</h1>
              <p className="muted">Con esto calculamos un plan realista.</p>
              <div className="form">
                <div className="field">
                  <span>¿Por qué quieres llegar a este puesto?</span>
                  <div className="opts">
                    {MOTIVOS.map((m) => (
                      <button key={m.id} className={`opt ${d.motivo === m.id ? 'on' : ''}`} onClick={() => set({ motivo: m.id })}>{m.label}</button>
                    ))}
                  </div>
                </div>
                <div className="field">
                  <span>¿Para cuándo quieres estar listo?</span>
                  <div className="segmented seg-3">
                    {[3, 6, 12].map((m) => (
                      <button key={m} className={d.plazoMeses === m ? 'on' : ''} onClick={() => set({ plazoMeses: m })}>{m} meses</button>
                    ))}
                  </div>
                </div>
                <label className="field">
                  <span>Horas de estudio por semana: <strong>{d.horasSemana} h</strong></span>
                  <input type="range" min={MIN_H} max={MAX_H} value={d.horasSemana} onChange={(e) => set({ horasSemana: Number(e.target.value) })} />
                </label>
                <Recomendado d={d} onUsar={(h) => set({ horasSemana: h })} />
              </div>
            </>
          )}

          {paso === ULTIMO && <Compromiso d={d} />}
        </div>

        <footer className="onb-foot">
          <button className="btn" onClick={() => setPaso(paso - 1)} disabled={paso === 0}>Atrás</button>
          <div style={{ display: 'flex', gap: 8 }}>
            {paso !== OBLIGATORIO && (
              <button className="btn" onClick={omitir}>{paso === ULTIMO ? 'Omitir y empezar' : 'Omitir'}</button>
            )}
            {paso < ULTIMO ? (
              <button className="btn btn-primary" onClick={() => setPaso(paso + 1)} disabled={!puede}>
                Continuar <Icon name="arrow" size={16} />
              </button>
            ) : (
              <button className="btn btn-primary" onClick={terminar}>
                <Icon name="check" size={16} /> Me comprometo
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  )
}

function Compromiso({ d }) {
  const ps = d.objetivos.map((id) => POSICIONES.find((x) => x.id === id))
  const p = ps[0]
  const { fases } = calcularRuta(d.objetivos)
  const a = avanceDe(d)
  const horas = a.horasRest
  const semanas = Math.ceil(horas / d.horasSemana)
  const semanasPlazo = Math.round(d.plazoMeses * 4.33)
  const alcanza = semanas <= semanasPlazo
  const horasNecesarias = Math.ceil(horas / semanasPlazo)

  return (
    <>
      <h1>Tu compromiso</h1>
      <p className="muted">Revisa tu plan antes de empezar.</p>
      <div className="onb-summary" style={{ '--c': p.color }}>
        <p className="muted small">{ps.length > 1 ? 'Tus objetivos' : 'Tu objetivo'}</p>
        <h2>{ps.map((x) => x.nombre).join(' + ')}</h2>
        <div className="onb-nums">
          <div><strong>{fases.flatMap((f) => f.habilidades).length - a.hechas}</strong><span>habilidades por aprender</span></div>
          <div><strong>{horas} h</strong><span>{a.horasAhorradas > 0 ? `de estudio (−${a.horasAhorradas} h)` : 'de estudio'}</span></div>
          <div><strong>{semanas} sem</strong><span>a {d.horasSemana} h/sem</span></div>
        </div>
      </div>
      {a.horasAhorradas > 0 && (
        <p className="small">
          Empiezas con <strong>{a.pct}%</strong> del plan hecho gracias a lo que ya sabes · nivel <strong>{NIVEL_LABEL[nivelDesde(a.pct)]}</strong>.
        </p>
      )}
      <div className={`onb-check ${alcanza ? 'ok' : 'warn'}`}>
        {alcanza ? (
          <p><strong>Tu plan es realista.</strong> Con {d.horasSemana} h por semana terminas en unas {semanas} semanas, dentro de tu plazo de {d.plazoMeses} meses.</p>
        ) : (
          <p>
            <strong>Con {d.horasSemana} h por semana no alcanzas tu plazo de {d.plazoMeses} meses</strong> (necesitas unas {semanas} semanas).
            Para lograrlo harían falta unas <strong>{horasNecesarias} h por semana</strong>, o un plazo más largo. Puedes volver atrás y ajustarlo.
          </p>
        )}
      </div>
      <p className="muted small">Al comprometerte, la app se enfoca en {ps.length > 1 ? 'estos objetivos' : 'este objetivo'}. Podrás agregar o cambiar puestos después; para reemplazar uno te pediremos confirmarlo.</p>
    </>
  )
}

// Paso 3: lo que ya sabes, pero de las habilidades que pide TU plan (no un nivel en abstracto).
function LoQueSabes({ d, valor, onCambiar }) {
  const lista = habilidadesDe(d.objetivos)
  const a = avanceDe(d)
  return (
    <>
      <h1>¿Qué ya sabes?</h1>
      <p className="muted">
        Estas son las {lista.length} habilidades que piden {d.objetivos.length > 1 ? 'tus puestos' : 'tu puesto'}. Marca lo que ya sabes:
        <strong> Lo básico</strong> descuenta la mitad de sus horas y <strong>Lo domino</strong> la cuenta como aprendida.
      </p>
      <div className="qs-sticky">
        <ResumenSaber a={a} />
        <p className="small qs-nivel">Tu nivel para este plan: <strong>{NIVEL_LABEL[nivelDesde(a.pct)]}</strong></p>
      </div>
      <QueSabes habilidades={lista} valor={valor} onCambiar={onCambiar} />
      <p className="hint">Sé honesto: si marcas algo que no dominas, tu plan se verá más corto de lo que es. Lo puedes cambiar después en tu perfil.</p>
    </>
  )
}

// Horas por semana recomendadas para llegar en el plazo, con lo que ya sabes descontado.
function Recomendado({ d, onUsar }) {
  const semanasPlazo = Math.round(d.plazoMeses * 4.33)
  const rec = Math.max(MIN_H, Math.ceil(avanceDe(d).horasRest / semanasPlazo))
  if (rec > MAX_H)
    return (
      <div className="onb-check warn">
        Para terminar en {d.plazoMeses} meses harían falta unas <strong>{rec} h por semana</strong>. Es mucho: prueba un plazo más largo
        {d.objetivos.length > 1 ? ' o menos puestos' : ''}.
      </div>
    )
  return (
    <div className="onb-rec">
      <span>
        Recomendado: <strong>{rec} h por semana</strong> para terminar en {d.plazoMeses} meses
        {d.horasSemana === rec ? ' · ya lo tienes' : ''}.
      </span>
      {d.horasSemana !== rec && <button className="btn btn-sm" onClick={() => onUsar(rec)}>Usar {rec} h</button>}
    </div>
  )
}
