/** Muestra el resultado de una consulta: tabla, "sin filas" (con una pista) o error. */
import { renderDataTable } from './dataTable.js';
import { icon } from '../icons.js';
import { escapeHtml } from '../dom.js';
import { t } from '../../i18n/index.js';

/** Pista para entender por qué una consulta devolvió 0 filas. */
export function emptyHint(sql = '') {
  const q = sql.toUpperCase();
  if (/\bWHERE\b/.test(q) && /\bAND\b/.test(q)) return t('common.result.hintAnd');
  if (/\bWHERE\b/.test(q)) return t('common.result.hintWhere');
  if (/\bHAVING\b/.test(q)) return t('common.result.hintHaving');
  return t('common.result.hintOther');
}

export function renderResult(res, { caption, sql } = {}) {
  if (!res) return '';
  if (res.error) return `<div class="error-box" role="alert">${icon('bulb', { size: 16 })} ${escapeHtml(res.error)}</div>`;
  if (!res.columns?.length) return `<p class="muted">${t('common.result.noTable')}</p>`;
  const count = t('common.table.rows', { n: res.rows.length });
  const cap = caption ? `${caption} · ${count}` : count;
  if (!res.rows.length) {
    return `${renderDataTable({ columns: res.columns, rows: [], caption: cap })}
      <div class="empty-box">${icon('bulb', { size: 16 })}<div><b>${t('common.result.emptyTitle')}</b><br>${emptyHint(sql)}</div></div>`;
  }
  return renderDataTable({ columns: res.columns, rows: res.rows, caption: cap });
}
