import Icon from './Icon.jsx'

// Foto de perfil; si no hay, las iniciales del nombre; si tampoco, el icono de usuario.
export default function Avatar({ foto, nombre, size = 36 }) {
  const iniciales = (nombre || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')

  return (
    <span className="avatar-img" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {foto ? <img src={foto} alt="" /> : iniciales || <Icon name="user" size={size * 0.45} />}
    </span>
  )
}

// Reduce la imagen elegida a un cuadrado pequeño (JPEG) para que quepa en localStorage.
export function prepararFoto(archivo, lado = 160) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader()
    lector.onerror = reject
    lector.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const corte = Math.min(img.width, img.height)
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = lado
        canvas
          .getContext('2d')
          .drawImage(img, (img.width - corte) / 2, (img.height - corte) / 2, corte, corte, 0, 0, lado, lado)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.src = lector.result
    }
    lector.readAsDataURL(archivo)
  })
}
