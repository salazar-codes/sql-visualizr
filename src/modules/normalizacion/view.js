/**
 * Normalización en 4 pasos: la tabla «plana» con datos repetidos, los problemas que causa,
 * cómo se separa en dos tablas y las formas normales (1FN, 2FN, 3FN).
 * Solo lee datos (base principal). Las consultas salen de core/sql/lab.js (normalization).
 */
import './normalizacion.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { formatCell } from '../../ui/components/dataTable.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { GROUP_COLORS } from '../../ui/palette.js';
import { pageHead } from '../../ui/components/labParts.js';
import { labContext, normalization } from '../../core/sql/lab.js';
import { t } from '../../i18n/index.js';

const STEPS = ['flat', 'problems', 'split', 'forms'];

/** Tabla simple; `colorOf(row)` devuelve el color de las celdas marcadas en `paint`. */
function table({ columns, rows }, { paint = [], colorOf = () => null, hide = [] } = {}) {
  const show = columns.map((c, i) => i).filter((i) => !hide.includes(i));
  return `<div class="table-wrap"><table class="data-table norm-table">
    <thead><tr>${show.map((i) => `<th class="${paint.includes(i) ? 'is-paint' : ''}">${escapeHtml(columns[i])}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${show.map((i) => {
      const color = paint.includes(i) ? colorOf(r) : null;
      return `<td${color ? ` class="is-paint" style="--c:${color}"` : ''}>${formatCell(r[i])}</td>`;
    }).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
}

export function mount(el, { store, db, getDataset, progress, module }) {
  let step = 'flat';

  function render() {
    if (!store.get().dbReady) { el.innerHTML = `<div class="page"><p class="muted">${t('common.app.loading')}</p></div>`; return; }
    const ds = getDataset(store.get().datasetId);
    const c = labContext(ds);
    const q = normalization(ds);
    const flat = db.query(q.flat).results[0];
    const parent = db.query(q.parent).results[0];
    const child = db.query(q.child).results[0];
    const colorOf = (id) => GROUP_COLORS[(id - 1) % GROUP_COLORS.length];

    // el «padre» que más se repite, para los ejemplos
    const counts = new Map();
    flat.rows.forEach((r) => counts.set(r[2], (counts.get(r[2]) ?? 0) + 1));
    const [topName, topCount] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
    const repeated = [...counts.values()].reduce((s, n) => s + (n > 1 ? n - 1 : 0), 0);
    const vars = { ...c, top: escapeHtml(topName), n: topCount, repeated, rows: flat.rows.length };

    const body = {
      flat: () => `
        <div class="lab-grid lab-grid--wide">
          <article class="lab-card glass">
            <h2>${t('normalizacion.flat.title')}</h2>
            <p>${t('normalizacion.flat.text', vars)}</p>
            <pre class="code-block code-block--sm">${highlightSql(q.flat)}</pre>
            <p class="lab-card__tip">${icon('bulb', { size: 16 })}<span>${t('normalizacion.flat.tip', vars)}</span></p>
          </article>
          ${table(flat, { paint: [2, 3], colorOf: (r) => colorOf(r[4]), hide: [4] })}
        </div>`,
      problems: () => `
        <p class="norm-intro">${t('normalizacion.problems.intro', vars)}</p>
        <div class="lab-cards">${['update', 'insert', 'delete'].map((k) => `
          <article class="lab-card glass norm-card">
            <span class="norm-card__tag">${t(`normalizacion.problems.${k}.tag`)}</span>
            <h3>${t(`normalizacion.problems.${k}.title`)}</h3>
            <p>${t(`normalizacion.problems.${k}.text`, vars)}</p>
          </article>`).join('')}
        </div>`,
      split: () => `
        <p class="norm-intro">${t('normalizacion.split.intro', vars)}</p>
        <div class="norm-split">
          <section>
            <h3 class="norm-split__title">${icon('table', { size: 16 })} ${escapeHtml(c.parent)} <small>${t('normalizacion.split.once')}</small></h3>
            ${table(parent, { paint: [0, 1, 2], colorOf: (r) => colorOf(r[0]) })}
          </section>
          <div class="norm-split__arrow" aria-hidden="true">${icon('key', { size: 22 })}</div>
          <section>
            <h3 class="norm-split__title">${icon('table', { size: 16 })} ${escapeHtml(c.tbl)} <small>${t('normalizacion.split.onlyId', vars)}</small></h3>
            ${table(child, { paint: [2], colorOf: (r) => colorOf(r[2]) })}
          </section>
        </div>
        <div class="ok-box">${icon('check', { size: 16 })}<span>${t('normalizacion.split.result', vars)}</span></div>
        <p class="norm-intro">${t('normalizacion.split.join')} <a class="btn btn--ghost btn--sm" href="#/joins">${icon('join', { size: 15 })} JOIN</a></p>`,
      forms: () => `
        <p class="norm-intro">${t('normalizacion.forms.intro')}</p>
        <div class="lab-cards">${['1', '2', '3'].map((n) => `
          <article class="lab-card glass norm-card">
            <span class="norm-card__tag norm-card__tag--nf">${t(`normalizacion.forms.n${n}.tag`)}</span>
            <h3>${t(`normalizacion.forms.n${n}.title`)}</h3>
            <p>${t(`normalizacion.forms.n${n}.text`, vars)}</p>
            <p class="lab-card__label">${t('normalizacion.forms.example')}</p>
            <p class="norm-card__ex">${t(`normalizacion.forms.n${n}.example`, vars)}</p>
          </article>`).join('')}
        </div>
        <p class="lab-card__tip">${icon('bulb', { size: 16 })}<span>${t('normalizacion.forms.tip')}</span></p>`,
    };

    const i = STEPS.indexOf(step);
    el.innerHTML = `
      <section class="page normalizacion">
        ${pageHead({ area: 'normalizacion', level: module.level })}
        <ol class="stepper" role="tablist" aria-label="${t('normalizacion.stepsLabel')}">
          ${STEPS.map((s, k) => `<li><button type="button" role="tab" class="stepper__btn" data-step="${s}" aria-selected="${s === step}"><span>${k + 1}</span>${t(`normalizacion.steps.${s}`)}</button></li>`).join('')}
        </ol>
        <div class="norm-body">${body[step]()}</div>
        <div class="stepper-nav">
          ${i > 0 ? `<button type="button" class="btn btn--ghost" data-step="${STEPS[i - 1]}">${t('normalizacion.prev')}</button>` : '<span></span>'}
          ${i < STEPS.length - 1 ? `<button type="button" class="btn btn--primary" data-step="${STEPS[i + 1]}">${t('normalizacion.next')} ${icon('arrow', { size: 16 })}</button>` : ''}
        </div>
      </section>`;
    progress?.mark('normalizacion', step);
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    step = b.dataset.step;
    render();
    el.querySelector('.stepper')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });

  render();
  return store.subscribe((s, prev) => (s.dbVersion !== prev.dbVersion || s.dbReady !== prev.dbReady) && render());
}
