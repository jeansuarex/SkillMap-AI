import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import QueSabes from './QueSabes.jsx'
import { useAppState } from '../lib/state.jsx'
import { porId, HABILIDADES } from '../data/catalogo.js'
import { avance, estadoSaber, habilidadesDe } from '../lib/skills.js'

const MOTIVOS_QUITAR = [
  'Es demasiado para mi tiempo',
  'Quiero enfocarme en mis otros objetivos',
  'Ya no me interesa ese puesto',
  'Otro motivo',
]

// Confirmación para AGREGAR o QUITAR un objetivo. Antes era un clic; ahora muestra el impacto real
// en tu plan (horas, semanas y si sigues llegando al plazo) y, al agregar, qué sabes de lo nuevo.
export default function AjustarObjetivo({ modo, id, onClose }) {
  const app = useAppState()
  const { objetivos, completadas, saberes, horasSemana, plazoMeses } = app
  const p = porId[id]
  const agregar = modo === 'agregar'

  // Lo que marques aquí solo se guarda al confirmar.
  const [loc, setLoc] = useState({ completadas, saberes })
  const [horas, setHoras] = useState(horasSemana)
  const [plazo, setPlazo] = useState(plazoMeses)
  const [motivo, setMotivo] = useState('')
  const [acepto, setAcepto] = useState(false)

  useEffect(() => {
    const tecla = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', tecla)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', tecla)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const despuesIds = agregar ? [...objetivos, id] : objetivos.filter((x) => x !== id)
  const antes = habilidadesDe(objetivos)
  const despues = habilidadesDe(despuesIds)
  const nuevas = despues.filter((h) => !antes.includes(h)) // al agregar
  const salen = antes.filter((h) => !despues.includes(h)) // al quitar
  const aA = avance(antes, completadas, saberes)
  const aD = avance(despues, loc.completadas, loc.saberes)
  const semanasPlazo = Math.round(plazo * 4.33)
  const semA = Math.ceil(aA.horasRest / Math.max(horasSemana, 1))
  const semD = Math.ceil(aD.horasRest / Math.max(horas, 1))
  const llega = semD <= semanasPlazo
  const necesarias = Math.ceil(aD.horasRest / semanasPlazo)
  const hechasQueSalen = salen.filter((h) => completadas.includes(h))

  const setSaber = (h, v) =>
    setLoc((x) => {
      const s = { ...x.saberes }
      delete s[h]
      if (v === 'basico') s[h] = 'basico'
      const sin = x.completadas.filter((y) => y !== h)
      return { saberes: s, completadas: v === 'domino' ? [...sin, h] : sin }
    })

  const listo = agregar ? llega || acepto : !!motivo
  const confirmar = () => {
    if (agregar) {
      nuevas.forEach((h) => app.setSaber(h, estadoSaber(h, loc.completadas, loc.saberes)))
      app.agregarObjetivo(id, { horasSemana: horas, plazoMeses: plazo })
    } else {
      app.quitarObjetivo(id, motivo)
    }
    onClose()
  }

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="ao-title">
        <header className="modal-head">
          <div>
            <p className="muted small">{agregar ? 'Agregar a tus objetivos' : 'Quitar de tus objetivos'}</p>
            <h2 id="ao-title"><span className="pos-text" style={{ '--c': p.color }}>{p.nombre}</span></h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar"><Icon name="x" /></button>
        </header>

        <div className="modal-body">
          <div className="ao-impacto">
            <Cifra label="Habilidades" antes={antes.length} despues={despues.length} />
            <Cifra label="Horas que faltan" antes={aA.horasRest} despues={aD.horasRest} sufijo=" h" />
            <Cifra label="Semanas" antes={semA} despues={semD} />
          </div>

          {agregar ? (
            <>
              <p className="small">
                {nuevas.length === 0
                  ? <>No suma habilidades: todo lo que pide ya está en tu plan.</>
                  : <>Suma <strong>{nuevas.length} habilidades nuevas</strong>. Marca lo que ya sabes de ellas y se descuenta:</>}
              </p>
              {nuevas.length > 0 && (
                <QueSabes compacto habilidades={nuevas} valor={(h) => estadoSaber(h, loc.completadas, loc.saberes)} onCambiar={setSaber} />
              )}
            </>
          ) : (
            <div className="co-grid">
              <div className="co-box">
                <p className="meta-title">Lo que sale de tu plan</p>
                <p>
                  {salen.length
                    ? <>{salen.length} {salen.length === 1 ? 'habilidad' : 'habilidades'} que solo pedía este puesto: {salen.map((h) => HABILIDADES[h].nombre).join(', ')}.</>
                    : <>Ninguna habilidad: todo lo que pedía lo comparten tus otros objetivos.</>}
                </p>
              </div>
              {objetivos[0] === id && despuesIds[0] && (
                <div className="co-box co-warn">
                  <p className="meta-title">Es tu objetivo principal</p>
                  <p><strong>{porId[despuesIds[0]].nombre}</strong> pasa a ser tu objetivo principal.</p>
                </div>
              )}
              {hechasQueSalen.length > 0 && (
                <div className="co-box co-ok">
                  <p className="meta-title">No pierdes progreso</p>
                  <p>{hechasQueSalen.map((h) => HABILIDADES[h].nombre).join(', ')} {hechasQueSalen.length === 1 ? 'queda guardada' : 'quedan guardadas'} por si vuelves.</p>
                </div>
              )}
              <div className="field">
                <span>¿Por qué lo quitas?</span>
                <div className="opts">
                  {MOTIVOS_QUITAR.map((m) => (
                    <button key={m} className={`opt ${motivo === m ? 'on' : ''}`} onClick={() => setMotivo(m)}>{m}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className={`onb-check ${llega ? 'ok' : 'warn'}`}>
            {llega ? (
              <p><strong>Llegas a tu plazo.</strong> Con {horas} h por semana terminas en unas {semD} semanas de las {semanasPlazo} de tu plazo de {plazo} meses.</p>
            ) : (
              <p>
                <strong>Con {horas} h por semana no llegas en {plazo} meses</strong>: necesitas unas {semD} semanas y tienes {semanasPlazo}.
                Para llegar harían falta unas <strong>{necesarias} h por semana</strong>.
              </p>
            )}
          </div>

          {agregar && !llega && (
            <div className="ao-ajustes">
              {necesarias <= 40 && necesarias !== horas && (
                <button className="btn btn-sm" onClick={() => setHoras(necesarias)}>Subir a {necesarias} h/semana</button>
              )}
              {plazo < 12 && <button className="btn btn-sm" onClick={() => setPlazo(plazo === 3 ? 6 : 12)}>Ampliar plazo a {plazo === 3 ? 6 : 12} meses</button>}
              <label className="co-confirm">
                <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} />
                <span>Lo agrego igual, entiendo que no llego a mi plazo.</span>
              </label>
            </div>
          )}
        </div>

        <footer className="modal-foot">
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button className={`btn ${agregar ? 'btn-primary' : 'btn-danger'}`} disabled={!listo} onClick={confirmar}>
            {agregar ? <><Icon name="plus" size={15} /> Agregar a mi plan</> : 'Quitar de mi plan'}
          </button>
        </footer>
      </div>
    </div>
  )
}

function Cifra({ label, antes, despues, sufijo = '' }) {
  const d = despues - antes
  return (
    <div className="ao-cifra">
      <span className="muted small">{label}</span>
      <p>
        <span className="muted">{antes}{sufijo}</span>
        <Icon name="arrow" size={14} className="co-arrow" />
        <strong>{despues}{sufijo}</strong>
      </p>
      {d !== 0 && <span className={`ao-delta ${d > 0 ? 'mas' : 'menos'}`}>{d > 0 ? '+' : ''}{d}{sufijo}</span>}
    </div>
  )
}
