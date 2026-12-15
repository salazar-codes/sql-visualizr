/**
 * Panel con las tablas y columnas del set de datos activo.
 * Tocar un nombre lo escribe en el editor (no hay que memorizar nada).
 *
 *   const panel = createSchemaPanel({ onInsert: (text) => editor.insert(text) });
 *   panel.update(dataset);
 */
import { icon } from '../icons.js';
import { t } from '../../i18n/index.js';

export function createSchemaPanel({ onInsert, collapsible = false, open = true } = {}) {
  const el = document.createElement(collapsible ? 'details' : 'section');
  el.className = 'schema-panel glass';
  if (collapsible && open) el.open = true;
  const head = `${icon('table', { size: 16 })}<span>${t('common.schema.title')}</span>`;
  el.innerHTML = `
    ${collapsible ? `<summary class="schema-panel__head">${head}</summary>` : `<h3 class="schema-panel__head">${head}</h3>`}
    <p class="schema-panel__help">${t('common.schema.help')}</p>
    <div class="schema-panel__body"></div>`;

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-insert]');
    if (b) onInsert?.(b.dataset.insert);
  });

  return {
    el,
    update(dataset) {
      el.querySelector('.schema-panel__body').innerHTML = dataset.tables
        .map((t) => `
          <div class="schema-panel__table">
            <button type="button" class="schema-panel__name" data-insert="${t.name}">${icon('table', { size: 14 })}${t.name}</button>
            <div class="schema-panel__cols">${t.columns
              .map((c) => `<button type="button" class="schema-panel__col" data-insert="${c.name}" title="${c.type}">${c.name}${c.pk ? '<i>PK</i>' : c.fk ? '<i>FK</i>' : ''}</button>`)
              .join('')}</div>
          </div>`)
        .join('');
    },
  };
}
