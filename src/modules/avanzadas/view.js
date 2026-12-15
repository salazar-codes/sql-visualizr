/**
 * Consultas avanzadas: subconsultas, WITH (CTE), UNION, CASE y funciones de ventana.
 * Cada pestaña explica la idea, trae un ejemplo con el set elegido y, en subconsultas y WITH,
 * muestra primero el resultado de la consulta de adentro (paso 1) y luego el final (paso 2).
 */
import './avanzadas.css';
import { icon } from '../../ui/icons.js';
import { createSqlEditor } from '../../ui/components/sqlEditor.js';
import { renderResult } from '../../ui/components/resultView.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { pageHead } from '../../ui/components/labParts.js';
import { ADVANCED_TABS, advancedExamples, labContext } from '../../core/sql/lab.js';
import { t } from '../../i18n/index.js';

export function mount(el, { store, db, getDataset, progress, module }) {
  let tab = 'subquery';
  let examples = {};

  el.innerHTML = `
    <section class="page avanzadas">
      ${pageHead({ area: 'avanzadas', level: module.level })}
      <div class="tabs" role="tablist" aria-label="${t('avanzadas.tabsLabel')}">
        ${ADVANCED_TABS.map((id) => `<button type="button" role="tab" class="tab" data-tab="${id}">${t(`avanzadas.items.${id}.tab`)}</button>`).join('')}
      </div>
      <div class="lab-grid">
        <article class="lab-card glass adv__explain"></article>
        <div class="stack">
          <div class="adv__editor"></div>
          <div class="adv__out"></div>
        </div>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const editor = createSqlEditor({ onRun: (sql) => run(sql) });
  $('.adv__editor').append(editor.el);

  const result = (sql) => {
    const res = db.query(sql);
    return renderResult(res.ok ? res.results.at(-1) ?? { columns: [], rows: [] } : { error: res.error }, { sql });
  };

  function run(sql) {
    if (!store.get().dbReady || !sql.trim()) return;
    const ex = examples[tab];
    const stepped = ex.inner && sql.trim() === ex.sql.trim();
    $('.adv__out').innerHTML = stepped
      ? `<section class="adv-step"><h3 class="adv-step__title"><span>1</span>${t(`avanzadas.items.${tab}.step1`)}</h3>
           <pre class="code-block code-block--sm">${highlightSql(ex.inner)}</pre>${result(ex.inner)}</section>
         <section class="adv-step"><h3 class="adv-step__title"><span>2</span>${t(`avanzadas.items.${tab}.step2`)}</h3>${result(sql)}</section>`
      : `<section class="adv-step"><h3 class="adv-step__title">${icon('check', { size: 16 })} ${t('avanzadas.result')}</h3>${result(sql)}</section>`;
    if (db.query(sql).ok) progress?.mark('avanzadas', tab);
  }

  function paint() {
    if (!store.get().dbReady) { $('.adv__out').innerHTML = `<p class="muted">${t('common.app.loading')}</p>`; return; }
    const ds = getDataset(store.get().datasetId);
    examples = advancedExamples(ds);
    const vars = labContext(ds);
    el.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('.adv__explain').innerHTML = `
      <h2>${t(`avanzadas.items.${tab}.title`)}</h2>
      <p>${t(`avanzadas.items.${tab}.text`, vars)}</p>
      <p class="lab-card__label">${t('avanzadas.howTo')}</p>
      <ol class="lab-steps">${t(`avanzadas.items.${tab}.read`, vars).map((s) => `<li><span>${s}</span></li>`).join('')}</ol>
      <p class="lab-card__label">${t('avanzadas.pattern')}</p>
      <pre class="code-block code-block--sm">${highlightSql(t(`avanzadas.items.${tab}.pattern`))}</pre>
      <p class="lab-card__tip">${icon('bulb', { size: 16 })}<span>${t(`avanzadas.items.${tab}.tip`)}</span></p>`;
    editor.setValue(examples[tab].sql);
    run(examples[tab].sql);
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) { tab = b.dataset.tab; paint(); }
  });

  paint();
  return store.subscribe((s, prev) => (s.dbVersion !== prev.dbVersion || s.dbReady !== prev.dbReady) && paint());
}
