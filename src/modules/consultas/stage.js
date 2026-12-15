/**
 * Escenario del paso a paso: una tabla cuyas filas y columnas cambian de estado
 * (descartadas, agrupadas, reordenadas…) según el paso actual del pipeline.
 */
import { formatCell } from '../../ui/components/dataTable.js';
import { escapeHtml } from '../../ui/dom.js';
import { flip } from '../../ui/effects/flip.js';

import { GROUP_COLORS } from '../../ui/palette.js';

function tableHtml(columns, rows, ids) {
  return `<div class="table-wrap stage__table"><table class="data-table">
    <thead><tr>${columns.map((c) => `<th data-col="${escapeHtml(c)}">${escapeHtml(c)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r, i) => `<tr data-id="${ids[i]}">${r.map((v, j) => `<td data-col="${escapeHtml(columns[j])}">${formatCell(v)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

/** Estado acumulado hasta el paso k para la vista de filas originales. */
function baseState(pipeline, k) {
  const ids = pipeline.base.ids;
  let order = [...ids];
  const rowCls = new Map(ids.map((id) => [id, '']));
  const colCls = new Map(pipeline.base.columns.map((c) => [c, '']));
  let groupOf = null, groups = [];
  pipeline.steps.slice(0, k + 1).forEach((s, j) => {
    if (s.target !== 'base') return;
    const now = j === k;
    if (s.kind === 'where') ids.forEach((id) => !s.passIds.has(id) && rowCls.set(id, now ? 'is-failing' : 'is-gone'));
    if (s.kind === 'group') {
      groupOf = s.groupOf; groups = s.groups;
      const gi = (id) => (groupOf.has(id) ? groups.indexOf(groupOf.get(id)) : 999);
      order = [...order].sort((a, b) => gi(a) - gi(b));
    }
    if (s.kind === 'select') pipeline.base.columns.forEach((c) => !s.columns.includes(c) && colCls.set(c, now ? 'is-dropping' : 'is-gone'));
    if (s.kind === 'order') order = [...s.orderIds, ...order.filter((id) => !s.orderIds.includes(id))];
    if (s.kind === 'limit') ids.forEach((id) => !s.keepIds.has(id) && rowCls.get(id) !== 'is-gone' && rowCls.set(id, now ? 'is-failing' : 'is-gone'));
  });
  const focus = new Set(pipeline.steps[k]?.columns && pipeline.steps[k].kind !== 'select' ? pipeline.steps[k].columns : []);
  return { order, rowCls, colCls, groupOf, groups, focus };
}

/** Estado acumulado para la vista de resultado (modo grupos). */
function resultState(pipeline, k) {
  const agg = pipeline.steps.find((s) => s.kind === 'aggregate');
  const idx = agg.rows.map((_, i) => i);
  let order = [...idx];
  const rowCls = new Map(idx.map((i) => [i, '']));
  pipeline.steps.slice(0, k + 1).forEach((s, j) => {
    if (s.target !== 'result') return;
    const now = j === k;
    if (s.kind === 'having') idx.forEach((i) => !s.keep.has(i) && rowCls.set(i, now ? 'is-failing' : 'is-gone'));
    if (s.kind === 'order') order = [...s.order, ...order.filter((i) => !s.order.includes(i))];
    if (s.kind === 'limit') idx.forEach((i) => !s.keep.has(i) && rowCls.get(i) !== 'is-gone' && rowCls.set(i, now ? 'is-failing' : 'is-gone'));
  });
  return { agg, order, rowCls };
}

export function createStage(container) {
  let pipeline = null;
  let mounted = null; // 'base' | 'result'

  function show(k) {
    const step = pipeline.steps[k];
    const target = step.target;
    const fresh = mounted !== target;
    if (fresh) {
      if (target === 'base') container.innerHTML = tableHtml(pipeline.base.columns, pipeline.base.rows, pipeline.base.ids);
      else {
        const agg = pipeline.steps.find((s) => s.kind === 'aggregate');
        container.innerHTML = tableHtml(agg.columns, agg.rows, agg.rows.map((_, i) => i));
      }
      container.firstElementChild.animate([{ opacity: 0, transform: 'scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
      mounted = target;
    }
    const tbody = container.querySelector('tbody');
    const rows = () => [...tbody.children];

    flip(rows, () => {
      if (target === 'base') {
        const st = baseState(pipeline, k);
        st.order.forEach((id) => tbody.append(tbody.querySelector(`tr[data-id="${id}"]`)));
        rows().forEach((tr) => {
          const id = Number(tr.dataset.id);
          tr.className = st.rowCls.get(id) ?? '';
          if (st.groupOf?.has(id)) {
            tr.style.setProperty('--g', GROUP_COLORS[st.groups.indexOf(st.groupOf.get(id)) % GROUP_COLORS.length]);
            tr.classList.add('is-grouped');
          } else tr.style.removeProperty('--g');
        });
        container.querySelectorAll('[data-col]').forEach((cell) => {
          const c = cell.dataset.col;
          cell.className = [st.colCls.get(c), st.focus.has(c) ? 'is-focus' : ''].filter(Boolean).join(' ');
        });
      } else {
        const st = resultState(pipeline, k);
        st.order.forEach((i) => tbody.append(tbody.children[[...tbody.children].findIndex((tr) => Number(tr.dataset.id) === i)]));
        rows().forEach((tr) => {
          const i = Number(tr.dataset.id);
          tr.className = st.rowCls.get(i) ?? '';
          const groupStep = pipeline.steps.find((s) => s.kind === 'group');
          const key = st.agg.groupKeys?.[i];
          if (groupStep && key) {
            tr.style.setProperty('--g', GROUP_COLORS[groupStep.groups.indexOf(key) % GROUP_COLORS.length]);
            tr.classList.add('is-grouped');
          }
        });
      }
    });
  }

  return {
    load(p) { pipeline = p; mounted = null; },
    show,
    clear() { container.innerHTML = ''; mounted = null; },
  };
}
