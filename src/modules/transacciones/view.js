/**
 * Transacciones: dos UPDATE que deben pasar juntos (restar en una fila, sumar en otra).
 * Se ejecutan paso a paso sobre la base de práctica, con o sin BEGIN, terminando en COMMIT o ROLLBACK,
 * y se puede simular un error en el segundo paso para ver por qué existen.
 */
import './transacciones.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml, prefersReducedMotion } from '../../ui/dom.js';
import { formatCell } from '../../ui/components/dataTable.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { useSandbox } from '../../ui/components/sandbox.js';
import { pageHead } from '../../ui/components/labParts.js';
import { transferScript, labContext } from '../../core/sql/lab.js';
import { t } from '../../i18n/index.js';

const STEP_MS = 900;

export function mount(el, ctx) {
  const { getDataset, store, progress, module } = ctx;
  let sb = null;
  let useTx = true;
  let fail = false;
  let timers = [];
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, prefersReducedMotion() ? 0 : ms));

  el.innerHTML = `
    <section class="page transacciones">
      ${pageHead({ area: 'transacciones', level: module.level })}
      <div class="lab-grid">
        <div class="stack">
          <article class="lab-card glass">
            <h2>${t('transacciones.idea.title')}</h2>
            <p class="tx-idea"></p>
            <p class="lab-card__label">${t('transacciones.pattern')}</p>
            <pre class="code-block code-block--sm">${highlightSql(t('transacciones.code'))}</pre>
          </article>
          <article class="lab-card glass tx-controls">
            <label class="switch"><input type="checkbox" data-tx checked><span></span>${t('transacciones.useTx')}</label>
            <label class="switch"><input type="checkbox" data-fail><span></span>${t('transacciones.fail')}</label>
            <div class="tx-buttons"></div>
          </article>
        </div>
        <div class="stack">
          <ol class="tx-timeline" aria-live="polite"></ol>
          <div class="tx-verdict"></div>
        </div>
      </div>
      <h2 class="block__title">${icon('shield', { size: 18 })} ${t('transacciones.acid.title')}</h2>
      <div class="acid">${['A', 'C', 'I', 'D'].map((k) => `
        <article class="lab-card glass acid__item"><span class="acid__letter">${k}</span><h3>${t(`transacciones.acid.${k}.name`)}</h3><p>${t(`transacciones.acid.${k}.text`)}</p></article>`).join('')}
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const script = () => transferScript(getDataset(store.get().datasetId), { fail });
  const watch = () => { const r = sb.query(script().watch); return r.ok ? r.results[0] : { columns: [], rows: [] }; };

  const mini = (snap, prev) => `<table class="mini-table tx-mini"><thead><tr>${snap.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
    <tbody>${snap.rows.map((r, i) => `<tr>${r.map((v, j) => `<td class="${prev && prev.rows[i]?.[j] !== v ? 'is-changed' : ''}">${formatCell(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  function paintButtons() {
    $('.tx-buttons').innerHTML = useTx
      ? `<button type="button" class="btn btn--primary btn--sm" data-run="commit">${icon('check', { size: 14 })} ${t('transacciones.runCommit')}</button>
         <button type="button" class="btn btn--ghost btn--sm" data-run="rollback">${icon('replay', { size: 14 })} ${t('transacciones.runRollback')}</button>`
      : `<button type="button" class="btn btn--primary btn--sm" data-run="none">${icon('play', { size: 14 })} ${t('transacciones.runPlain')}</button>`;
  }

  function paintStart() {
    stop();
    const c = labContext(getDataset(store.get().datasetId));
    $('.tx-idea').innerHTML = t('transacciones.idea.text', c);
    $('.tx-timeline').innerHTML = sb ? `<li class="tx-step is-done"><div class="tx-step__head"><b>${t('transacciones.before')}</b></div>${mini(watch())}</li>` : '';
    $('.tx-verdict').innerHTML = '';
    paintButtons();
  }

  async function run(end) {
    if (!sb) return;
    stop();
    await sb.reset();
    const s = script();
    const plan = [
      ...(useTx ? [{ sql: 'BEGIN;' }] : []),
      { sql: s.steps[0] },
      { sql: s.steps[1] },
      ...(useTx ? [{ sql: end === 'commit' ? 'COMMIT;' : 'ROLLBACK;', end: true }] : []),
    ];
    let prev = watch();
    $('.tx-timeline').innerHTML = `<li class="tx-step is-done"><div class="tx-step__head"><b>${t('transacciones.before')}</b></div>${mini(prev)}</li>`;
    $('.tx-verdict').innerHTML = '';
    el.querySelectorAll('[data-run]').forEach((b) => { b.disabled = true; });

    let failed = false;
    let i = 0;
    const next = () => {
      if (i >= plan.length) return finish();
      let { sql } = plan[i];
      // si un paso falló dentro de la transacción, el final siempre es ROLLBACK
      if (plan[i].end && failed) sql = 'ROLLBACK;';
      const res = sb.query(sql);
      const ok = res.ok;
      if (!ok) failed = true;
      const snap = watch();
      $('.tx-timeline').insertAdjacentHTML('beforeend', `
        <li class="tx-step ${ok ? 'is-done' : 'is-error'}">
          <div class="tx-step__head">${icon(ok ? 'check' : 'x', { size: 15 })}<pre>${highlightSql(sql)}</pre></div>
          ${ok ? '' : `<p class="tx-step__err">${escapeHtml(res.error)}</p>`}
          ${plan[i].end && failed && end === 'commit' ? `<p class="tx-step__note">${t('transacciones.forcedRollback')}</p>` : ''}
          ${mini(snap, prev)}
        </li>`);
      prev = snap;
      i++;
      later(next, STEP_MS);
    };
    const finish = () => {
      const key = !useTx ? (failed ? 'noTxFail' : 'noTxOk') : failed ? 'txFail' : end;
      const good = key !== 'noTxFail';
      $('.tx-verdict').innerHTML = `<div class="${good ? 'ok-box' : 'warn-box'}">${icon(good ? 'check' : 'bulb', { size: 16 })}<span>${t(`transacciones.verdict.${key}`)}</span></div>`;
      el.querySelectorAll('[data-run]').forEach((b) => { b.disabled = false; });
      if (useTx) progress?.mark('transacciones', failed ? 'error' : end);
      else if (failed) progress?.mark('transacciones', 'noTx');
    };
    later(next, STEP_MS / 2);
  }

  el.addEventListener('change', (e) => {
    if (e.target.matches('[data-tx]')) { useTx = e.target.checked; paintButtons(); }
    if (e.target.matches('[data-fail]')) fail = e.target.checked;
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-run]');
    if (b) run(b.dataset.run);
  });

  const off = useSandbox(ctx, (fresh) => { sb = fresh; paintStart(); });
  return () => { stop(); off(); };
}
