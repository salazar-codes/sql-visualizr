/** Muestra el resultado de una consulta: tabla, "sin filas" o error en español. */
import { renderDataTable } from './dataTable.js';
import { icon } from '../icons.js';
import { escapeHtml } from '../dom.js';

export function renderResult(res, { caption } = {}) {
  if (!res) return '';
  if (res.error) return `<div class="error-box" role="alert">${icon('bulb', { size: 16 })} ${escapeHtml(res.error)}</div>`;
  if (!res.columns?.length) return '<p class="muted">La consulta se ejecutó, pero no devolvió ninguna tabla.</p>';
  const count = `${res.rows.length} fila${res.rows.length === 1 ? '' : 's'}`;
  return renderDataTable({ columns: res.columns, rows: res.rows, caption: caption ? `${caption} · ${count}` : count });
}
