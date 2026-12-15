/**
 * Tabla «antes → después» para ver qué cambió una sentencia que modifica datos.
 * Recibe dos resultados cuya primera columna es el rowid (__rid) y marca:
 *   filas nuevas (is-new), borradas (is-deleted) y celdas cambiadas (is-changed, con el valor viejo tachado).
 */
import { escapeHtml } from '../dom.js';
import { formatCell } from './dataTable.js';

export function diffRows(before, after) {
  const old = new Map(before.rows.map((r) => [r[0], r]));
  const now = new Set(after.rows.map((r) => r[0]));
  const out = [];
  let added = 0, changed = 0, deleted = 0;
  // filas borradas: se muestran en su lugar original, justo antes de la siguiente que sigue existiendo
  const pendingDeleted = before.rows.filter((r) => !now.has(r[0]));
  deleted = pendingDeleted.length;
  const deletedAt = new Map(); // rid siguiente → [filas borradas antes de ella]
  before.rows.forEach((r, i) => {
    if (now.has(r[0])) return;
    const next = before.rows.slice(i + 1).find((x) => now.has(x[0]));
    const key = next ? next[0] : '__end';
    if (!deletedAt.has(key)) deletedAt.set(key, []);
    deletedAt.get(key).push(r);
  });
  for (const r of after.rows) {
    (deletedAt.get(r[0]) ?? []).forEach((d) => out.push({ kind: 'deleted', cells: d.slice(1).map((v) => ({ v })) }));
    const prev = old.get(r[0]);
    if (!prev) { added++; out.push({ kind: 'new', cells: r.slice(1).map((v) => ({ v })) }); continue; }
    const cells = r.slice(1).map((v, i) => (prev[i + 1] === v ? { v } : { v, old: prev[i + 1] }));
    if (cells.some((c) => 'old' in c)) changed++;
    out.push({ kind: cells.some((c) => 'old' in c) ? 'changed' : 'same', cells });
  }
  (deletedAt.get('__end') ?? []).forEach((d) => out.push({ kind: 'deleted', cells: d.slice(1).map((v) => ({ v })) }));
  return { rows: out, added, changed, deleted };
}

export function renderDiffTable(before, after) {
  const diff = diffRows(before, after);
  const columns = after.columns.slice(1);
  const html = `<div class="table-wrap diff-table" tabindex="0"><table class="data-table">
    <thead><tr>${columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
    <tbody>${diff.rows.map((r, i) => `<tr class="is-${r.kind}" style="--d:${Math.min(i, 20) * 30}ms">${r.cells
      .map((c) => ('old' in c ? `<td class="is-changed"><s>${formatCell(c.old)}</s> ${formatCell(c.v)}</td>` : `<td>${formatCell(c.v)}</td>`))
      .join('')}</tr>`).join('')}</tbody>
  </table></div>`;
  return { html, ...diff };
}
