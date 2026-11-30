import EnProceso from '../components/EnProceso.jsx'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppState, MAX_OBJETIVOS } from '../lib/state.jsx'
import { calcularRuta, avance, estadoSaber, habilidadesDe, nivelDesde, NIVEL_LABEL } from '../lib/skills.js'
import AjustarObjetivo from '../components/AjustarObjetivo.jsx'
import QueSabes, { ResumenSaber } from '../components/QueSabes.jsx'
import { porId, POSICIONES } from '../data/catalogo.js'
import CambiarObjetivo from '../components/CambiarObjetivo.jsx'
import Avatar, { prepararFoto } from '../components/Avatar.jsx'

export default function Ajustes() {
  const {
    horasSemana, nombre, correo, foto, idiomaEntrevista, tema, actualizar, reiniciar, plazoMeses, historial,
    objetivos, hacerPrincipal, completadas, saberes, setSaber,
  } = useAppState()
  const [cambiarA, setCambiarA] = useState(null)
  const [ajuste, setAjuste] = useState(null) // { modo: 'agregar' | 'quitar', id }
  const [verSaber, setVerSaber] = useState(false)
  const lista = habilidadesDe(objetivos)
  const a = avance(lista, completadas, saberes)
  const nivel = nivelDesde(a.pct)
  const [errorFoto, setErrorFoto] = useState('')

  const elegirFoto = async (e) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    if (!archivo.type.startsWith('image/')) return setErrorFoto('Elige un archivo de imagen (JPG, PNG…).')
    try {
      actualizar({ foto: await prepararFoto(archivo) })
      setErrorFoto('')
    } catch {
      setErrorFoto('No se pudo leer la imagen. Prueba con otra.')
    }
  }
  const [seguro, setSeguro] = useState(false)
  const metas = objetivos.map((id) => porId[id]).filter(Boolean)
  const cambios = historial.filter((h) => h.de && h.a).length // reemplazos (los registros viejos no tienen `accion`)
  const horasPlan = calcularRuta(objetivos).horas
  const libres = MAX_OBJETIVOS - objetivos.length

  return (
    <div className="stack">
      {/* Cabecera de perfil a todo el ancho */}
      <div className="card perfil-hero">
        <Avatar foto={foto} nombre={nombre} size={84} />
        <div className="perfil-hero-txt">
          <p className="perfil-hero-nombre">{nombre || 'Sin nombre'}</p>
          <p className="muted small">
            {[correo, `Nivel ${NIVEL_LABEL[nivel].toLowerCase()} (${a.pct}% del plan)`].filter(Boolean).join(' · ')}
          </p>
          {metas.length > 0 && (
            <p className="small">
              {metas.length > 1 ? 'Objetivos' : 'Objetivo'}:{' '}
              {metas.map((m, i) => (
                <span key={m.id}>
                  {i > 0 && ', '}
                  <strong className="pos-text" style={{ '--c': m.color }}>{m.nombre}</strong>
                </span>
              ))}{' '}
              · plazo de {plazoMeses} meses
            </p>
          )}
          {errorFoto && <p className="err">{errorFoto}</p>}
        </div>
        <div className="perfil-hero-acc">
          <label className="btn btn-sm">
            {foto ? 'Cambiar foto' : 'Subir foto'}
            <input type="file" accept="image/*" hidden onChange={elegirFoto} />
          </label>
          {foto && <button className="btn btn-sm" onClick={() => actualizar({ foto: '' })}>Quitar</button>}
        </div>
      </div>

      <div className="grid-2 ajustes-grid">
        <div className="card">
          <div className="card-head"><h3>Datos personales</h3></div>
          <div className="form">
            <label className="field">
              <span>Nombre</span>
              <input value={nombre} onChange={(e) => actualizar({ nombre: e.target.value })} placeholder="¿Cómo te llamamos?" />
            </label>
            <div className="field">
              <span>Nivel actual</span>
              <p className="small">
                <strong>{NIVEL_LABEL[nivel]}</strong>
                <span className="muted"> · sale de lo que ya sabes de tu plan ({a.pct}%)</span>
              </p>
            </div>
          </div>
        </div>

        {metas.length > 0 && (
          <div className="card">
            <div className="card-head">
              <h3>{metas.length > 1 ? 'Tus objetivos' : 'Tu objetivo'}</h3>
              <span className="muted small">
                {metas.length} de {MAX_OBJETIVOS} · {horasPlan} h en total
                {cambios ? ` · cambiaste ${cambios} ${cambios === 1 ? 'vez' : 'veces'}` : ''}
              </span>
            </div>
            <div className="goal-list">
              {metas.map((m, i) => (
                <div key={m.id} className="goal-item" style={{ '--c': m.color }}>
                  <span className="pos-text" style={{ '--c': m.color }}>{m.nombre}</span>
                  {i === 0 && metas.length > 1 && <span className="pill pill-ok goal-pill">Principal</span>}
                  <span className="ml-auto">
                    {i > 0 && <button className="btn btn-sm" onClick={() => hacerPrincipal(m.id)}>Hacer principal</button>}
                    {metas.length > 1 && <button className="btn btn-sm" onClick={() => setAjuste({ modo: 'quitar', id: m.id })}>Quitar</button>}
                  </span>
                </div>
              ))}
            </div>
            <div className="form">
              {libres > 0 ? (
                <label className="field">
                  <span>Agregar otro objetivo ({libres} {libres === 1 ? 'lugar libre' : 'lugares libres'})</span>
                  <select value="" onChange={(e) => e.target.value && setAjuste({ modo: 'agregar', id: e.target.value })}>
                    <option value="">Elegir un puesto…</option>
                    {POSICIONES.filter((p) => !objetivos.includes(p.id)).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} (+{calcularRuta([...objetivos, p.id]).horas - horasPlan} h)
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="field">
                  <span>Reemplazar uno de tus objetivos</span>
                  <select value="" onChange={(e) => e.target.value && setCambiarA(e.target.value)}>
                    <option value="">Elegir el puesto nuevo…</option>
                    {POSICIONES.filter((p) => !objetivos.includes(p.id)).map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                  </select>
                </label>
              )}
              <label className="field">
                <span>Plazo</span>
                <select value={plazoMeses} onChange={(e) => actualizar({ plazoMeses: Number(e.target.value) })}>
                  <option value={3}>3 meses</option>
                  <option value={6}>6 meses</option>
                  <option value={12}>12 meses</option>
                </select>
              </label>
              <span className="muted small">Antes de decidir puedes <Link to="/posiciones" className="link">explorar y comparar puestos</Link>.</span>
            </div>
          </div>
        )}

        <div className="card">
          <div className="card-head"><h3>Preferencias</h3></div>
          <div className="form">
            <label className="field">
              <span>Tema</span>
              <select value={tema} onChange={(e) => actualizar({ tema: e.target.value })}>
                <option value="auto">Automático (según Windows)</option>
                <option value="claro">Claro</option>
                <option value="oscuro">Oscuro</option>
              </select>
            </label>
            <label className="field">
              <span>Idioma de las entrevistas</span>
              <select value={idiomaEntrevista} onChange={(e) => actualizar({ idiomaEntrevista: e.target.value })}>
                <option value="es">Español</option>
                <option value="en">English (también evalúa tu inglés)</option>
              </select>
            </label>
            <label className="field">
              <span>Horas de estudio por semana: <strong>{horasSemana} h</strong></span>
              <input type="range" min="2" max="40" value={horasSemana} onChange={(e) => actualizar({ horasSemana: Number(e.target.value) })} />
            </label>
          </div>
        </div>

        <div className="card danger">
          <div className="card-head"><h3>Reiniciar datos</h3></div>
          <p className="muted small">Borra tu perfil, tus objetivos y todo tu progreso en este navegador, y vuelve al registro inicial.</p>
          {seguro ? (
            <div className="toolbar">
              <span className="small">¿Seguro? No se puede deshacer.</span>
              <button className="btn" onClick={() => setSeguro(false)}>Cancelar</button>
              <button className="btn btn-danger" onClick={reiniciar}>Sí, borrar todo</button>
            </div>
          ) : (
            <button className="btn btn-danger" onClick={() => setSeguro(true)}>Reiniciar todo</button>
          )}
        </div>
      </div>

      {cambiarA && <CambiarObjetivo nuevo={cambiarA} onClose={() => setCambiarA(null)} />}
      {ajuste && <AjustarObjetivo {...ajuste} onClose={() => setAjuste(null)} />}

      {lista.length > 0 && (
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Lo que ya sabes</h3>
              <p className="muted small">Descuenta horas de tu plan: lo básico la mitad, lo que dominas todo.</p>
            </div>
            <button className="btn btn-sm" onClick={() => setVerSaber(!verSaber)}>{verSaber ? 'Cerrar' : 'Editar'}</button>
          </div>
          <ResumenSaber a={a} />
          {verSaber && (
            <QueSabes habilidades={lista} valor={(h) => estadoSaber(h, completadas, saberes)} onCambiar={setSaber} />
          )}
        </div>
      )}

      <div className="grid-2">
        <EnProceso
          titulo="Cuenta e inicio de sesión"
          razon="Hoy todo se guarda en este navegador (localStorage). Las cuentas con JWT y guardar en PostgreSQL llegan cuando esté el backend con FastAPI."
          requiere={['FastAPI', 'JWT', 'PostgreSQL']}
        />
        <EnProceso
          titulo="Modelo de IA"
          razon="Aquí se podrá elegir el modelo (Ollama local con qwen2.5) y ver si los agentes están conectados."
          requiere={['Ollama', 'Orquestador']}
        />
      </div>
    </div>
  )
}
