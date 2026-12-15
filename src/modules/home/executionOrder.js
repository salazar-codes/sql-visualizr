/**
 * Orden lógico en que SQLite evalúa una consulta.
 *  - `written`: posición en la que la ESCRIBES (1 = primera línea).
 *  - `code(t)`: la línea de ejemplo; recibe los nombres de las tablas del set de datos.
 *  - `branch`: true para las fuentes de datos (hojas del árbol: FROM y JOIN).
 * El índice dentro del arreglo es el orden en que SQL la EJECUTA.
 */
export const EXECUTION_ORDER = [
  { id: 'from', keyword: 'FROM', branch: true, written: 2, code: (t) => `FROM ${t.child}`, text: 'Toma la tabla principal.' },
  { id: 'join', keyword: 'JOIN … ON', branch: true, written: 3, code: (t) => `JOIN ${t.parent} ON …`, text: 'Une las filas de otra tabla que coinciden.' },
  { id: 'where', keyword: 'WHERE', written: 4, code: () => 'WHERE condición', text: 'Descarta las filas que no cumplen la condición.' },
  { id: 'group', keyword: 'GROUP BY', written: 5, code: () => 'GROUP BY columna', text: 'Junta en grupos las filas con el mismo valor.' },
  { id: 'having', keyword: 'HAVING', written: 6, code: () => 'HAVING condición', text: 'Descarta grupos completos.' },
  { id: 'select', keyword: 'SELECT', written: 1, code: () => 'SELECT columnas', text: 'Recién aquí elige qué columnas mostrar.' },
  { id: 'order', keyword: 'ORDER BY', written: 7, code: () => 'ORDER BY columna', text: 'Ordena el resultado.' },
  { id: 'limit', keyword: 'LIMIT', written: 8, code: () => 'LIMIT n', text: 'Se queda con las primeras N filas.' },
];
