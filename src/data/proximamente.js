// Puestos que se mostrarán en "Explorar puestos" pero que todavía no tienen contenido
// (habilidades, temas, recursos ni preguntas). Cuando uno esté listo, se pasa a catalogo.json
// con sus habilidades y se quita de aquí.
//
// [id, nombre, área]
const LISTA = [
  // Desarrollo de software
  ['fullstack', 'Desarrollador Full Stack', 'Desarrollo de software'],
  ['android', 'Desarrollador Android', 'Desarrollo de software'],
  ['ios', 'Desarrollador iOS', 'Desarrollo de software'],
  ['game', 'Desarrollador de videojuegos', 'Desarrollo de software'],
  ['game-server', 'Desarrollador de videojuegos (servidor)', 'Desarrollo de software'],
  ['blockchain', 'Desarrollador Blockchain', 'Desarrollo de software'],
  ['qa', 'Ingeniero QA', 'Desarrollo de software'],
  ['arquitecto', 'Arquitecto de software', 'Desarrollo de software'],
  ['fde', 'Forward Deployed Engineer', 'Desarrollo de software'],

  // IA y datos
  ['ai-eng', 'Ingeniero de IA', 'IA y datos'],
  ['mlops', 'Ingeniero MLOps', 'IA y datos'],
  ['inferencia', 'Ingeniero de inferencia', 'IA y datos'],
  ['bi', 'Analista de BI', 'IA y datos'],
  ['dba', 'Administrador de bases de datos (PostgreSQL)', 'IA y datos'],

  // Infraestructura y seguridad
  ['redes', 'Ingeniero de redes', 'Infraestructura y seguridad'],
  ['devsecops', 'Ingeniero DevSecOps', 'Infraestructura y seguridad'],

  // Producto y diseño
  ['pm', 'Product Manager', 'Producto y diseño'],
  ['ux', 'Diseñador UX', 'Producto y diseño'],
  ['product-design', 'Diseñador de producto', 'Producto y diseño'],
  ['seo', 'Especialista SEO', 'Producto y diseño'],

  // Liderazgo y comunicación
  ['em', 'Engineering Manager', 'Liderazgo y comunicación'],
  ['tech-writer', 'Technical Writer', 'Liderazgo y comunicación'],
  ['devrel', 'Developer Relations (DevRel)', 'Liderazgo y comunicación'],
]

export const PROXIMAMENTE = LISTA.map(([id, nombre, area]) => ({ id, nombre, area }))

// Agrupados por área, en el orden de arriba.
export const PROXIMAMENTE_POR_AREA = PROXIMAMENTE.reduce((acc, p) => {
  ;(acc[p.area] ||= []).push(p)
  return acc
}, {})
