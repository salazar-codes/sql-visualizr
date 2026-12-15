/**
 * Selector de set de datos (Películas / Pokémon / Canciones).
 * variant 'pill': compacto para la barra superior. variant 'cards': grande para el home.
 */
import { html, escapeHtml } from '../dom.js';
import { icon } from '../icons.js';

export function createDatasetPicker({ datasets, store, variant = 'pill' }) {
  const el = html(`<div class="dataset-picker dataset-picker--${variant}" role="radiogroup" aria-label="Set de datos"></div>`);

  el.innerHTML = datasets
    .map((d) =>
      variant === 'cards'
        ? `<button type="button" role="radio" class="dataset-card glass" data-id="${d.id}" style="--accent:${d.accent}">
             <span class="dataset-card__icon">${icon(d.icon, { size: 28 })}</span>
             <span class="dataset-card__name">${escapeHtml(d.name)}</span>
             <span class="dataset-card__tag">${escapeHtml(d.tagline)}</span>
             <span class="dataset-card__meta">${d.tables.map((t) => `<code>${t.name}</code>`).join(' + ')}</span>
             <span class="dataset-card__check">${icon('check', { size: 16 })}</span>
           </button>`
        : `<button type="button" role="radio" class="dataset-pill" data-id="${d.id}" style="--accent:${d.accent}" title="${escapeHtml(d.description)}">
             ${icon(d.icon, { size: 16 })}<span>${escapeHtml(d.name)}</span>
           </button>`,
    )
    .join('');

  const sync = ({ datasetId }) => {
    el.querySelectorAll('[data-id]').forEach((b) => {
      const active = b.dataset.id === datasetId;
      b.setAttribute('aria-checked', String(active));
      b.tabIndex = active ? 0 : -1;
    });
  };

  el.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-id]');
    if (btn) store.set({ datasetId: btn.dataset.id });
  });
  // Flechas para moverse entre opciones (patrón accesible de radiogroup).
  el.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const ids = datasets.map((d) => d.id);
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    const next = ids[(ids.indexOf(store.get().datasetId) + step + ids.length) % ids.length];
    store.set({ datasetId: next });
    el.querySelector(`[data-id="${next}"]`).focus();
  });

  sync(store.get());
  const unsubscribe = store.subscribe(sync);
  return { el, destroy: unsubscribe };
}
