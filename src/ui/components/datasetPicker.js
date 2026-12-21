/**
 * Selector de set de datos.
 *  - variant 'cards': tarjetas grandes para el inicio.
 *  - variant 'menu':  botón compacto con menú para la barra superior (crece bien si hay muchos sets).
 * Los textos del set vienen como { es, en } y se resuelven con tx().
 */
import { html, escapeHtml } from '../dom.js';
import { icon } from '../icons.js';
import { t, tx } from '../../i18n/index.js';
import { createPopover } from './popover.js';

// Garabatos decorativos para las tarjetas (como las portadas de cursos del dashboard de inspiración)
const DOODLES = [
  '<path d="M-10 40c30-30 70-28 90 0s60 30 90-6"/><path d="M-10 58c30-30 70-28 90 0s60 30 90-6"/><path d="M150 10l12 12M162 10l-12 12"/>',
  '<circle cx="160" cy="30" r="26"/><circle cx="160" cy="30" r="15"/><path d="M10 70c12-14 24 14 36 0s24 14 36 0 24 14 36 0"/>',
  '<path d="M20 20l14 14M34 20L20 34"/><path d="M60 80c0-40 40-60 70-40s30 50 70 30"/><circle cx="170" cy="22" r="4"/><circle cx="150" cy="12" r="3"/>',
  '<path d="M140 0c-10 20 10 30 0 50s10 30 0 50"/><path d="M160 0c-10 20 10 30 0 50s10 30 0 50"/><path d="M10 26h30M10 40h18"/>',
];
const doodle = (i) => `<svg class="dataset-card__doodle" viewBox="0 0 200 100" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">${DOODLES[i % DOODLES.length]}</svg>`;

const card = (d, i) => `
  <button type="button" role="radio" class="dataset-card glass" data-id="${d.id}" style="--accent:${d.accent}">
    ${doodle(i)}
    <span class="dataset-card__icon">${icon(d.icon, { size: 28 })}</span>
    <span class="dataset-card__name">${escapeHtml(tx(d.name))}</span>
    <span class="dataset-card__tag">${escapeHtml(tx(d.tagline))}</span>
    <span class="dataset-card__meta">${d.tables.map((tb) => `<code>${tb.name}</code>`).join(' + ')}</span>
    <span class="dataset-card__check">${icon('check', { size: 16 })}</span>
  </button>`;

const option = (d) => `
  <button type="button" role="menuitemradio" class="dataset-option" data-id="${d.id}" style="--accent:${d.accent}" data-close>
    <span class="dataset-option__icon">${icon(d.icon, { size: 18 })}</span>
    <span class="dataset-option__text"><b>${escapeHtml(tx(d.name))}</b><small>${escapeHtml(tx(d.tagline))}</small></span>
    <span class="dataset-option__check">${icon('check', { size: 14 })}</span>
  </button>`;

export function createDatasetPicker({ datasets, store, variant = 'menu' }) {
  const byId = (id) => datasets.find((d) => d.id === id) ?? datasets[0];
  let pop = null;
  let el;

  if (variant === 'cards') {
    el = html(`<div class="dataset-picker dataset-picker--cards" role="radiogroup" aria-label="${t('common.nav.datasets')}">${datasets.map(card).join('')}</div>`);
  } else {
    el = html(`
      <div class="dataset-menu">
        <button type="button" class="dataset-menu__btn" aria-label="${t('common.nav.datasets')}"></button>
        <div class="dataset-menu__panel popover" role="menu" aria-label="${t('common.nav.datasets')}">
          <p class="popover__title">${t('common.nav.datasets')}</p>
          ${datasets.map(option).join('')}
        </div>
      </div>`);
    pop = createPopover(el.querySelector('.dataset-menu__btn'), el.querySelector('.dataset-menu__panel'));
  }

  const sync = ({ datasetId }) => {
    el.querySelectorAll('[data-id]').forEach((b) => {
      const active = b.dataset.id === datasetId;
      b.setAttribute('aria-checked', String(active));
      if (variant === 'cards') b.tabIndex = active ? 0 : -1;
    });
    if (variant !== 'cards') {
      const d = byId(datasetId);
      const btn = el.querySelector('.dataset-menu__btn');
      btn.style.setProperty('--accent', d.accent);
      btn.innerHTML = `${icon(d.icon, { size: 16 })}<span>${escapeHtml(tx(d.name))}</span>${icon('chevron', { size: 14 })}`;
      btn.title = tx(d.description);
    }
  };

  el.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-id]');
    if (btn) store.set({ datasetId: btn.dataset.id });
  });
  // Flechas entre tarjetas (patrón accesible de radiogroup).
  if (variant === 'cards') {
    el.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      const ids = datasets.map((d) => d.id);
      const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
      const next = ids[(ids.indexOf(store.get().datasetId) + step + ids.length) % ids.length];
      store.set({ datasetId: next });
      el.querySelector(`[data-id="${next}"]`).focus();
    });
  }

  sync(store.get());
  const unsubscribe = store.subscribe(sync);
  return { el, destroy: () => { unsubscribe(); pop?.destroy(); } };
}
