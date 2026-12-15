/**
 * CRUD: INSERT, UPDATE y DELETE sobre una copia de los datos, con la tabla «antes → después».
 * Las consultas de ejemplo salen de core/sql/lab.js (crudExamples).
 */
import './crud.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { createSqlEditor } from '../../ui/components/sqlEditor.js';
import { renderDiffTable } from '../../ui/components/diffTable.js';
import { renderResult } from '../../ui/components/resultView.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { useSandbox } from '../../ui/components/sandbox.js';
import { pageHead, sandboxNote } from '../../ui/components/labParts.js';
import { CRUD_TABS, crudExamples, targetTable, missingWhere } from '../../core/sql/lab.js';
import { t } from '../../i18n/index.js';

export function mount(el, ctx) {
  const { getDataset, store, progress, module } = ctx;
  let sb = null;
  let tab = 'insert';
  let examples = {};

  el.innerHTML = `
    <section class="page crud">
      ${pageHead({ area: 'crud', level: module.level })}
      ${sandboxNote()}
      <div class="tabs" role="tablist" aria-label="${t('crud.tabsLabel')}">
        ${CRUD_TABS.map((id) => `<button type="button" role="tab" class="tab${id === 'danger' ? ' tab--warn' : ''}" data-tab="${id}">${t(`crud.tabs.${id}`)}</button>`).join('')}
      </div>
      <div class="lab-grid">
        <div class="crud__left">
          <article class="lab-card glass crud__explain"></article>
          <div class="crud__editor"></div>
        </div>
        <div class="crud__right">
          <div class="crud__status" aria-live="polite"></div>
          <h2 class="block__title crud__table-title"></h2>
          <div class="crud__table"></div>
          <ul class="diff-legend">
            <li><i class="lg-new"></i>${t('crud.legend.new')}</li>
            <li><i class="lg-changed"></i>${t('crud.legend.changed')}</li>
            <li><i class="lg-deleted"></i>${t('crud.legend.deleted')}</li>
          </ul>
        </div>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const editor = createSqlEditor({ onRun: (sql) => run(sql) });
  $('.crud__editor').append(editor.el);

  const snapshot = (table) => {
    const res = sb.query(`SELECT rowid AS __rid, * FROM "${table}"`);
    return res.ok ? res.results[0] : null;
  };

  function showTable(table, before, after) {
    $('.crud__table-title').innerHTML = `${icon('table', { size: 18 })} ${escapeHtml(table)}`;
    $('.crud__table').innerHTML = renderDiffTable(before, after ?? before).html;
  }

  function paintTab() {
    el.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('.crud__explain').innerHTML = `
      <h2>${t(`crud.items.${tab}.title`)}</h2>
      <p>${t(`crud.items.${tab}.text`)}</p>
      <p class="lab-card__label">${t('crud.pattern')}</p>
      <pre class="code-block code-block--sm">${highlightSql(t(`crud.items.${tab}.pattern`))}</pre>
      <p class="lab-card__tip">${icon('bulb', { size: 16 })}<span>${t(`crud.items.${tab}.tip`)}</span></p>`;
    editor.setValue(examples[tab]);
    $('.crud__status').innerHTML = '';
    const table = targetTable(examples[tab]);
    const snap = sb && table ? snapshot(table) : null;
    if (snap) showTable(table, snap);
  }

  function run(sql) {
    if (!sb || !sql.trim()) return;
    const table = targetTable(sql);
    if (!table) {
      // no es INSERT/UPDATE/DELETE: se muestra como cualquier consulta
      const res = sb.query(sql);
      $('.crud__status').innerHTML = `<p class="muted">${t('crud.notWrite')}</p>`;
      $('.crud__table').innerHTML = renderResult(res.ok ? res.results.at(-1) ?? { columns: [], rows: [] } : { error: res.error }, { sql });
      return;
    }
    const before = snapshot(table);
    const res = sb.query(sql);
    if (!res.ok) {
      $('.crud__status').innerHTML = `<div class="error-box" role="alert">${icon('bulb', { size: 16 })} ${escapeHtml(res.error)}</div>`;
      return;
    }
    const after = snapshot(table);
    if (!before || !after) return;
    const diff = renderDiffTable(before, after);
    const warn = missingWhere(sql)
      ? `<div class="warn-box">${icon('bulb', { size: 16 })}<div><b>${t('crud.noWhere.title')}</b><br>${t('crud.noWhere.text', { n: res.changes })}</div></div>` : '';
    $('.crud__status').innerHTML = `${warn}<div class="ok-box">${icon('check', { size: 16 })}<span>${t('crud.affected', { n: res.changes, added: diff.added, changed: diff.changed, deleted: diff.deleted })}</span></div>`;
    $('.crud__table-title').innerHTML = `${icon('table', { size: 18 })} ${escapeHtml(table)} · ${t('crud.beforeAfter')}`;
    $('.crud__table').innerHTML = diff.html;
    const kind = /^\s*(\w+)/.exec(sql)[1].toLowerCase();
    progress?.mark('crud', [kind, missingWhere(sql) ? 'noWhere' : null]);
  }

  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-tab]');
    if (b) { tab = b.dataset.tab; paintTab(); return; }
    if (e.target.closest('[data-restore]') && sb) {
      await sb.reset();
      paintTab();
      $('.crud__status').innerHTML = `<div class="ok-box">${icon('check', { size: 16 })}<span>${t('common.sandbox.restored')}</span></div>`;
    }
  });

  return useSandbox(ctx, (fresh) => {
    sb = fresh;
    examples = crudExamples(getDataset(store.get().datasetId));
    paintTab();
  });
}
