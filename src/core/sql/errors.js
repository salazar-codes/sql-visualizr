/** Traduce los mensajes de error de SQLite a un español amigable. */
const RULES = [
  [/no such table: (\S+)/i, (m) => `No existe la tabla «${m[1]}». Revisa el nombre en el panel de tablas.`],
  [/no such column: (\S+)/i, (m) => `No existe la columna «${m[1]}». ¿Está bien escrita y pertenece a la tabla del FROM?`],
  [/ambiguous column name: (\S+)/i, (m) => `La columna «${m[1]}» existe en varias tablas. Escribe tabla.${m[1]} para aclarar cuál quieres.`],
  [/near "([^"]+)": syntax error/i, (m) => `Error de sintaxis cerca de «${m[1]}». Revisa comas, comillas y el orden de las cláusulas.`],
  [/incomplete input/i, () => 'La consulta está incompleta. ¿Falta cerrar un paréntesis o una comilla?'],
  [/misuse of aggregate/i, () => 'Uso incorrecto de una función de agregado (COUNT, SUM…). Para filtrar grupos usa HAVING en lugar de WHERE.'],
  [/not an error/i, () => 'La consulta no devolvió nada.'],
  [/attempt to write a readonly database|readonly/i, () => 'Esta zona es de solo lectura: usa consultas SELECT.'],
];

export function translateSqlError(message = '') {
  for (const [re, fmt] of RULES) {
    const m = message.match(re);
    if (m) return fmt(m);
  }
  return `SQLite dice: ${message}`;
}
