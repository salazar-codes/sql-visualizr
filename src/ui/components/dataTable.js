/**
 * Tabla de datos reutilizable. Marca NULL de forma visible y deja que cada
 * fila lleve data-row para poder animarla (filtrar, ordenar, unir).
 */
import { escapeHtml } from '../dom.js';
import { t } from '../../i18n/index.js';

export function formatCell(value) {
  if (value === null || value === undefined) return '<span class="cell-null">NULL</span>';
  if (typeof value === 'number') return `<span class="cell-num">${value}</span>`;
  return escapeHtml(value);
}

export function renderDataTable({ columns, rows, caption, rowKeys, compact = false, columnMeta = {} }) {
  const head = columns
    .map((c) => {
      const meta = columnMeta[c] ?? {};
      const badge = meta.pk ? `<i class="key key--pk" title="${t('common.table.pk')}">PK</i>` : meta.fk ? `<i class="key key--fk" title="${t('common.table.fk')}">FK</i>` : '';
      return `<th scope="col">${escapeHtml(c)}${badge}</th>`;
    })
    .join('');
  const body = rows
    .map((r, i) => `<tr data-row="${rowKeys?.[i] ?? i}">${r.map((v) => `<td>${formatCell(v)}</td>`).join('')}</tr>`)
    .join('');
  return `<div class="table-wrap${compact ? ' table-wrap--compact' : ''}" tabindex="0">
    <table class="data-table">${caption ? `<caption>${caption}</caption>` : ''}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>
  </div>`;
}

export const columnMetaOf = (table) => Object.fromEntries(table.columns.map((c) => [c.name, c]));
