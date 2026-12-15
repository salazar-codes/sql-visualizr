/**
 * Compara el resultado del usuario con el esperado y da pistas (es/en).
 * Los nombres de columna no importan (puede usar otros alias); el orden de las filas
 * solo importa si la solución usa ORDER BY.
 */
import { t } from '../../i18n/index.js';

const norm = (v) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v);
const key = (row) => JSON.stringify(row.map(norm));

export function compareResults(user, expected, { ordered = false } = {}) {
  if (!user) return { ok: false, message: t('sql.check.noTable') };
  if (user.columns.length !== expected.columns.length) {
    return {
      ok: false,
      message: t('sql.check.columns', { got: user.columns.length, want: expected.columns.length, list: expected.columns.join(', ') }),
    };
  }
  if (user.rows.length !== expected.rows.length) {
    const more = user.rows.length > expected.rows.length;
    return {
      ok: false,
      message: `${t('sql.check.rows', { got: user.rows.length, want: expected.rows.length })} ${t(more ? 'sql.check.tooMany' : 'sql.check.tooFew')}`,
    };
  }
  const u = user.rows.map(key);
  const e = expected.rows.map(key);
  const sameSet = [...u].sort().join('|') === [...e].sort().join('|');
  if (!sameSet) return { ok: false, message: t('sql.check.values') };
  if (ordered && u.join('|') !== e.join('|')) return { ok: false, message: t('sql.check.order') };
  return { ok: true, message: t('sql.check.ok') };
}

export const usesOrderBy = (sql) => /\bORDER\s+BY\b/i.test(sql);
