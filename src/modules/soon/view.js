/**
 * Vista provisional para módulos que aún no se construyen. Ya muestra las tablas
 * del set elegido (leídas desde SQLite), para que sea útil desde el primer día.
 */
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { renderDataTable, columnMetaOf } from '../../ui/components/dataTable.js';

export function mount(el, { module, store, db, getDataset }) {
  const render = () => {
    const dataset = getDataset(store.get().datasetId);
    const ready = store.get().dbReady;
    el.innerHTML = `
      <section class="page">
        <header class="page-head">
          <span class="chip">${icon(module.icon, { size: 16 })} Próximamente</span>
          <h1>${escapeHtml(module.title)}</h1>
          <p class="lead">${escapeHtml(module.summary)}</p>
        </header>
        <div class="glass panel">
          <h2 class="panel__title">${icon('table', { size: 18 })} Tablas del set «${escapeHtml(dataset.name)}»</h2>
          <p class="muted">Mientras tanto, así se ven los datos con los que vas a practicar. Cambia el set arriba.</p>
          <div class="stack">
            ${ready
              ? dataset.tables.map((t) => {
                  const { columns, rows } = db.tableRows(t.name);
                  return renderDataTable({ columns, rows, caption: `<code>${t.name}</code> · ${rows.length} filas`, columnMeta: columnMetaOf(t) });
                }).join('')
              : '<p class="muted">Cargando SQLite…</p>'}
          </div>
        </div>
      </section>`;
  };
  render();
  return store.subscribe((s, prev) => (s.dbVersion !== prev.dbVersion || s.dbReady !== prev.dbReady) && render());
}
