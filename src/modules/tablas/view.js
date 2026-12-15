/**
 * Diseñar tablas: CREATE TABLE con sus reglas (PRIMARY KEY, NOT NULL, UNIQUE, CHECK, DEFAULT, REFERENCES)
 * y botones que intentan meter filas inválidas para ver a cada regla frenarlas.
 */
import './tablas.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { createSqlEditor } from '../../ui/components/sqlEditor.js';
import { renderResult } from '../../ui/components/resultView.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { useSandbox } from '../../ui/components/sandbox.js';
import { pageHead, sandboxNote } from '../../ui/components/labParts.js';
import { tableDesign, createdTable, checkRules, RULE_TESTS, NEW_TABLE } from '../../core/sql/lab.js';
import { t } from '../../i18n/index.js';

const RULES = ['pk', 'notNull', 'unique', 'check', 'default', 'fk'];

export function mount(el, ctx) {
  const { getDataset, store, progress, module } = ctx;
  let sb = null;
  let design = null;
  let table = NEW_TABLE;
  let lastCreate = '';

  el.innerHTML = `
    <section class="page tablas">
      ${pageHead({ area: 'tablas', level: module.level })}
      ${sandboxNote()}
      <div class="lab-grid">
        <div class="stack">
          <article class="lab-card glass">
            <h2>${t('tablas.rulesTitle')}</h2>
            <p>${t('tablas.rulesText')}</p>
            <dl class="rules">${RULES.map((r) => `<div class="rules__item"><dt><code>${t(`tablas.rules.${r}.kw`)}</code></dt><dd>${t(`tablas.rules.${r}.text`)}</dd></div>`).join('')}</dl>
          </article>
          <div class="tablas__editor"></div>
          <p class="muted small">${t('tablas.recreate')}</p>
        </div>
        <div class="stack">
          <div class="tablas__status" aria-live="polite"></div>
          <article class="lab-card glass tablas__schema"></article>
          <article class="lab-card glass">
            <h2>${icon('shield', { size: 18 })} ${t('tablas.testTitle')}</h2>
            <p>${t('tablas.testText')}</p>
            <div class="rule-tests">${RULE_TESTS.map((id) => `<button type="button" class="btn btn--ghost btn--sm rule-test" data-test="${id}"><span class="rule-test__mark" aria-hidden="true"></span>${t(`tablas.tests.${id}.label`)}</button>`).join('')}</div>
            <div class="tablas__test" aria-live="polite"></div>
          </article>
          <div class="tablas__rows"></div>
        </div>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const editor = createSqlEditor({ runLabel: t('tablas.create'), onRun: (sql) => create(sql) });
  $('.tablas__editor').append(editor.el);

  const rowsOf = (sql) => { const r = sb.query(sql); return r.ok ? r.results[0]?.rows ?? [] : []; };

  function paintSchema() {
    const cols = rowsOf(`PRAGMA table_info("${table}")`);
    if (!cols.length) {
      $('.tablas__schema').innerHTML = `<h2>${icon('table', { size: 18 })} ${escapeHtml(table)}</h2><p>${t('tablas.noTable')}</p>`;
      $('.tablas__rows').innerHTML = '';
      return;
    }
    const fks = new Map(rowsOf(`PRAGMA foreign_key_list("${table}")`).map((r) => [r[3], `${r[2]}(${r[4]})`]));
    const uniques = new Set();
    for (const idx of rowsOf(`PRAGMA index_list("${table}")`).filter((r) => r[2] === 1 && r[3] === 'u')) {
      rowsOf(`PRAGMA index_info("${idx[1]}")`).forEach((r) => uniques.add(r[2]));
    }
    const checks = new Map(checkRules(lastCreate).map((c) => [c.column, c.rule]));
    const chip = (cls, text) => `<span class="rule-chip rule-chip--${cls}">${escapeHtml(text)}</span>`;
    $('.tablas__schema').innerHTML = `
      <h2>${icon('table', { size: 18 })} ${escapeHtml(table)}</h2>
      <div class="table-wrap"><table class="data-table schema-table">
        <thead><tr><th>${t('tablas.col')}</th><th>${t('tablas.type')}</th><th>${t('tablas.rulesCol')}</th></tr></thead>
        <tbody>${cols.map(([, name, type, notnull, dflt, pk]) => `<tr>
          <td><b>${escapeHtml(name)}</b></td><td><code>${escapeHtml(type || '—')}</code></td>
          <td class="rule-chips">${[
            pk ? chip('pk', 'PRIMARY KEY') : '',
            notnull ? chip('nn', 'NOT NULL') : '',
            uniques.has(name) ? chip('uq', 'UNIQUE') : '',
            checks.has(name) ? chip('ck', `CHECK ${checks.get(name)}`) : '',
            dflt !== null ? chip('df', `DEFAULT ${dflt}`) : '',
            fks.has(name) ? chip('fk', `→ ${fks.get(name)}`) : '',
          ].join('')}</td></tr>`).join('')}</tbody>
      </table></div>`;
    const rows = sb.query(`SELECT * FROM "${table}"`);
    $('.tablas__rows').innerHTML = `<h2 class="block__title">${icon('table', { size: 18 })} ${t('tablas.rows')}</h2>${renderResult(rows.ok ? rows.results[0] : { error: rows.error })}`;
  }

  function create(sql, { silent = false } = {}) {
    if (!sb || !sql.trim()) return;
    const name = createdTable(sql);
    if (name) sb.query(`DROP TABLE IF EXISTS "${name}"`);
    const res = sb.query(sql);
    if (!res.ok) {
      $('.tablas__status').innerHTML = `<div class="error-box" role="alert">${icon('bulb', { size: 16 })} ${escapeHtml(res.error)}</div>`;
      return;
    }
    if (name) { table = name; lastCreate = sql; if (!silent) progress?.mark('tablas', 'create'); }
    el.querySelectorAll('.rule-test').forEach((b) => b.classList.remove('is-ok', 'is-bad'));
    $('.tablas__test').innerHTML = '';
    $('.tablas__status').innerHTML = silent ? '' : `<div class="ok-box">${icon('check', { size: 16 })}<span>${name ? t('tablas.created', { name: escapeHtml(name) }) : t('tablas.ran')}</span></div>`;
    paintSchema();
  }

  function test(id, btn) {
    if (!sb || !design) return;
    if (!rowsOf(`PRAGMA table_info("${table}")`).length) {
      $('.tablas__test').innerHTML = `<p class="muted">${t('tablas.noTable')}</p>`;
      return;
    }
    const sql = design.tests[id].replace(`INSERT INTO ${NEW_TABLE} `, `INSERT INTO ${table} `);
    const res = sb.query(sql);
    const expected = id === 'valid' ? res.ok : !res.ok;
    btn.classList.toggle('is-ok', expected);
    btn.classList.toggle('is-bad', !expected);
    $('.tablas__test').innerHTML = `
      <pre class="code-block code-block--sm">${highlightSql(sql)}</pre>
      ${res.ok
        ? `<div class="ok-box">${icon('check', { size: 16 })}<span>${t('tablas.inserted', { n: res.changes })}</span></div>`
        : `<div class="error-box" role="alert">${icon('shield', { size: 16 })} <span>${escapeHtml(res.error)}</span></div>`}
      <p class="lab-card__tip">${icon('bulb', { size: 16 })}<span>${t(`tablas.tests.${id}.why`)}</span></p>`;
    if (expected) progress?.mark('tablas', id);
    paintSchema();
  }

  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-test]');
    if (b) { test(b.dataset.test, b); return; }
    if (e.target.closest('[data-restore]') && sb) {
      await sb.reset();
      start();
      $('.tablas__status').innerHTML = `<div class="ok-box">${icon('check', { size: 16 })}<span>${t('common.sandbox.restored')}</span></div>`;
    }
  });

  function start() {
    design = tableDesign(getDataset(store.get().datasetId));
    table = NEW_TABLE;
    lastCreate = '';
    editor.setValue(design.create);
    $('.tablas__status').innerHTML = '';
    $('.tablas__test').innerHTML = '';
    el.querySelectorAll('.rule-test').forEach((b) => b.classList.remove('is-ok', 'is-bad'));
    // la tabla de ejemplo ya viene creada: así los botones de prueba funcionan desde el primer toque
    create(design.create, { silent: true });
  }

  return useSandbox(ctx, (fresh) => { sb = fresh; start(); });
}
