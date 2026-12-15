/** Textos de «Índices». */
export default {
  eyebrow: 'Velocidad',
  title: 'Índices',
  lead: 'Un índice es como el índice de un libro: en vez de leer todas las páginas, vas directo a la que buscas. Mira la diferencia.',
  column: 'Buscar en',
  value: 'el valor',
  compare: 'Comparar',
  plan: 'Plan de SQLite',
  reads: ({ n, total }) => `Filas leídas: ${n} de ${total}`,
  scan: {
    title: 'Sin índice: SCAN',
    text: 'SQLite no sabe dónde están los valores, así que lee <b>todas</b> las filas, una por una, y se queda con las que coinciden.',
  },
  search: {
    title: 'Con índice: SEARCH',
    text: 'El índice guarda los valores <b>ordenados</b>, cada uno con el número de su fila. Así SQLite salta a la mitad, descarta la mitad que no sirve y repite: una búsqueda binaria.',
  },
  create: 'Crear índice',
  drop: 'Borrar índice',
  hasIndex: ({ name }) => `Existe el índice <code>${name}</code>.`,
  scale: {
    title: 'Con pocas filas casi no se nota',
    text: ({ n, log, rows }) => `Aquí hay ${rows} filas. Con <b>${n}</b>, sin índice SQLite leería ${n}; con índice, unas <b>${log}</b>. Esa es la diferencia entre esperar segundos y no esperar.`,
  },
  when: {
    title: 'Cuándo conviene',
    text: 'En columnas que usas mucho en WHERE, JOIN u ORDER BY y que tienen muchos valores distintos. La llave primaria ya tiene uno automático.',
  },
  cost: {
    title: 'Lo que cuestan',
    text: 'Ocupan espacio y hacen más lentos INSERT, UPDATE y DELETE, porque el índice también se actualiza. Por eso no se pone uno en cada columna.',
  },
};
