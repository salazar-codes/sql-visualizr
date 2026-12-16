/** Nombre y resumen de cada módulo (menú, ruta del inicio, título de la pestaña). */
export default {
  home: { title: 'Inicio' },
  intro: { title: 'Bases de datos', nav: 'Bases', summary: 'Tablas, filas, columnas, tipos de datos y llaves primarias y foráneas.' },
  consultas: { title: 'Consultas', summary: 'SELECT, WHERE, ORDER BY, GROUP BY y LIMIT paso a paso, con cada cláusula explicada.' },
  joins: { title: 'JOIN', summary: 'Dos tablas lado a lado y líneas que unen las filas que coinciden: INNER, LEFT, RIGHT y FULL.' },
  errores: { title: 'Errores comunes', nav: 'Errores', summary: 'Los tropiezos típicos de quien empieza, ejecutados en vivo y con su corrección.' },
  crud: { title: 'CRUD: crear, cambiar y borrar', nav: 'CRUD', summary: 'INSERT, UPDATE y DELETE con la tabla antes y después de cada cambio.' },
  tablas: { title: 'Diseñar tablas', nav: 'Diseñar tablas', summary: 'CREATE TABLE y sus reglas: NOT NULL, UNIQUE, CHECK y llaves foráneas, puestas a prueba.' },
  normalizacion: { title: 'Normalización', summary: 'Por qué se separan los datos en varias tablas: los problemas de repetir y las formas normales.' },
  avanzadas: { title: 'Consultas avanzadas', nav: 'Avanzadas', summary: 'Subconsultas, WITH, UNION, CASE y funciones de ventana con ejemplos paso a paso.' },
  indices: { title: 'Índices', summary: 'Por qué una búsqueda con índice lee unas pocas filas y una sin índice las lee todas.' },
  transacciones: { title: 'Transacciones', summary: 'BEGIN, COMMIT y ROLLBACK: cambios que se guardan todos juntos o ninguno.' },
  entrevista: { title: 'Preguntas de entrevista', nav: 'Entrevista', summary: 'Las preguntas de SQL más comunes en entrevistas, con su respuesta y un ejemplo con tus datos.' },
  retos: { title: 'Retos', summary: 'Te mostramos un resultado: escribe la consulta que lo devuelve.' },
  libre: { title: 'SQL libre', summary: 'Un editor sin guía para probar lo que quieras y compartir tu consulta con un link.' },
  apuntes: { title: 'Hoja de apuntes', nav: 'Apuntes', summary: 'Todo lo esencial de SQL en pocas páginas, lista para imprimir o guardar en PDF.' },
  progreso: { title: 'Mi progreso', nav: 'Progreso', summary: 'Qué viste, qué practicaste y las insignias que ganaste.' },
};
