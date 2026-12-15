/**
 * Orden lógico en que SQLite evalúa una consulta.
 *  - `written`: posición en la que la ESCRIBES (1 = primera línea).
 *  - `code(t, w)`: la línea de ejemplo; recibe los nombres de las tablas y las palabras traducidas.
 *  - `branch`: true para las fuentes de datos (hojas del árbol: FROM y JOIN).
 * El índice dentro del arreglo es el orden en que SQL la EJECUTA. Su explicación está en i18n (home.xorder.steps.<id>).
 */
export const EXECUTION_ORDER = [
  { id: 'from', keyword: 'FROM', branch: true, written: 2, code: (t) => `FROM ${t.child}` },
  { id: 'join', keyword: 'JOIN … ON', branch: true, written: 3, code: (t) => `JOIN ${t.parent} ON …` },
  { id: 'where', keyword: 'WHERE', written: 4, code: (t, w) => `WHERE ${w.condition}` },
  { id: 'group', keyword: 'GROUP BY', written: 5, code: (t, w) => `GROUP BY ${w.column}` },
  { id: 'having', keyword: 'HAVING', written: 6, code: (t, w) => `HAVING ${w.condition}` },
  { id: 'select', keyword: 'SELECT', written: 1, code: (t, w) => `SELECT ${w.columns}` },
  { id: 'order', keyword: 'ORDER BY', written: 7, code: (t, w) => `ORDER BY ${w.column}` },
  { id: 'limit', keyword: 'LIMIT', written: 8, code: () => 'LIMIT n' },
];
