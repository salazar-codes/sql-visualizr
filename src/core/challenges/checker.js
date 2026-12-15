/**
 * Compara el resultado del usuario con el esperado y da pistas en español.
 * Los nombres de columna no importan (puede usar otros alias); el orden de las filas
 * solo importa si la solución usa ORDER BY.
 */
const norm = (v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v);
const key = (row) => JSON.stringify(row.map(norm));

export function compareResults(user, expected, { ordered = false } = {}) {
  if (!user) return { ok: false, message: 'Tu consulta no devolvió ninguna tabla.' };
  if (user.columns.length !== expected.columns.length) {
    return {
      ok: false,
      message: `Tu resultado tiene ${user.columns.length} columna(s) y se esperaban ${expected.columns.length}: ${expected.columns.join(', ')}.`,
    };
  }
  if (user.rows.length !== expected.rows.length) {
    const more = user.rows.length > expected.rows.length;
    return {
      ok: false,
      message: `Devuelves ${user.rows.length} fila(s) y se esperaban ${expected.rows.length}. ${more ? '¿Falta un filtro (WHERE, HAVING o LIMIT)?' : '¿Tu filtro es demasiado estricto?'}`,
    };
  }
  const u = user.rows.map(key);
  const e = expected.rows.map(key);
  const sameSet = [...u].sort().join('|') === [...e].sort().join('|');
  if (!sameSet) return { ok: false, message: 'La cantidad de filas coincide, pero algunos valores no. Revisa columnas y condiciones.' };
  if (ordered && u.join('|') !== e.join('|')) return { ok: false, message: 'Las filas son correctas, pero el orden no. Revisa tu ORDER BY.' };
  return { ok: true, message: '¡Exacto! Tu consulta devuelve justo lo que se pedía.' };
}

export const usesOrderBy = (sql) => /\bORDER\s+BY\b/i.test(sql);
