import { useState } from 'react'
import Icon from './Icon.jsx'
import { api } from '../lib/api.js'
import { useAppState } from '../lib/state.jsx'

// Agente de Habilidades: explica la habilidad según tu nivel (y responde una duda si la escribes).
const NIVELES = [['principiante', 'Desde cero'], ['intermedio', 'Ya sé lo básico'], ['avanzado', 'Quiero lo avanzado']]

export default function AgenteHabilidad({ id }) {
  const { completadas, saberes, idiomaEntrevista } = useAppState()
  const [nivel, setNivel] = useState(completadas.includes(id) ? 'avanzado' : saberes[id] === 'basico' ? 'intermedio' : 'principiante')
  const [duda, setDuda] = useState('')
  const [res, setRes] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const pedir = async () => {
    setCargando(true); setError('')
    try {
      setRes(await api(`/habilidades/${id}/explicar`, { method: 'POST', body: JSON.stringify({ nivel, duda, idioma: idiomaEntrevista || 'es' }) }))
    } catch (e) { setError(e.message) }
    setCargando(false)
  }

  return (
    <section className="modal-qa agente">
      <h3><Icon name="sparkles" size={16} /> Explícamela a mi nivel</h3>
      <div className="agente-ctrl">
        <div className="segmented seg-3" role="radiogroup" aria-label="Tu nivel">
          {NIVELES.map(([k, l]) => (
            <button key={k} role="radio" aria-checked={nivel === k} className={nivel === k ? 'on' : ''} onClick={() => setNivel(k)}>{l}</button>
          ))}
        </div>
        <input className="agente-duda" value={duda} maxLength={1000} placeholder="¿Alguna duda concreta? (opcional)" onChange={(e) => setDuda(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !cargando && pedir()} />
        <button className="btn btn-primary" onClick={pedir} disabled={cargando}>{res ? 'Explicar otra vez' : 'Explicar'}</button>
      </div>
      {cargando && <p className="ent-cargando"><span className="ent-spin" /> El Agente de Habilidades está preparando la explicación…</p>}
      {error && <p className="ent-error">{error}</p>}
      {res && !cargando && (
        <div className="agente-res">
          {res.metodo !== 'ia' && <p className="small ent-aprox">Sin IA: te muestro el resumen y los temas de la habilidad.</p>}
          {res.alertas?.map((a) => <p key={a} className="small ent-error">{a}</p>)}
          {res.respuesta_duda && <p><strong>Tu duda:</strong> {res.respuesta_duda}</p>}
          <p>{res.explicacion}</p>
          {res.analogia && <p className="small ent-pista">💡 <strong>Piénsalo así:</strong> {res.analogia}</p>}
          {res.ejemplo && <p className="small"><strong>En el trabajo:</strong> {res.ejemplo}</p>}
          {res.pasos?.length > 0 && (
            <>
              <p className="small"><strong>Cómo aprenderla, en orden</strong></p>
              <ol className="small agente-lista">{res.pasos.map((x) => <li key={x}>{x}</li>)}</ol>
            </>
          )}
          {res.errores?.length > 0 && (
            <>
              <p className="small"><strong>Errores típicos a este nivel</strong></p>
              <ul className="small agente-lista">{res.errores.map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          )}
        </div>
      )}
    </section>
  )
}
