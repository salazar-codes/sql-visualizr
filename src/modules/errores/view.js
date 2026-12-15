/**
 * Errores comunes: cada tarjeta ejecuta en vivo la consulta equivocada y su corrección
 * con el set de datos elegido. Las consultas salen de core/sql/mistakes.js.
 */
import './errores.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { formatCell } from '../../ui/components/dataTable.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { setupReveal } from '../../ui/effects/reveal.js';
import { MISTAKES, buildMistake } from '../../core/sql/mistakes.js';
import { t } from '../../i18n/index.js';

const MAX_ROWS = 5;

/** Resultado compacto: error amigable o las primeras filas y el total. */
function miniResult(res) {
  if (!res.ok) return `<div class="error-box">${icon('bulb', { size: 16 })} ${escapeHtml(res.error)}</div>`;
  const r = res.results.at(-1) ?? { columns: [], rows: [] };
  const rows = r.rows.slice(0, MAX_ROWS);
  return `<p class="mistake__count">${t('errores.rowsOut', { n: r.rows.length })}</p>
    ${r.columns.length ? `<div class="table-wrap"><table class="mini-table">
      <thead><tr>${r.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((v) => `<td>${formatCell(v)}</td>`).join('')}</tr>`).join('')}
      ${r.rows.length > MAX_ROWS ? `<tr class="mini-table__more"><td colspan="${r.columns.length}">… +${r.rows.length - MAX_ROWS}</td></tr>` : ''}</tbody>
    </table></div>` : ''}`;
}

export function mount(el, { store, db, getDataset, navigate, progress }) {
  let filter = 'all';
  let cleanupReveal = () => {};
  let observer = null;
  let cards = [];

  function render() {
    cleanupReveal();
    observer?.disconnect();
    if (!store.get().dbReady) {
      el.innerHTML = `<div class="page"><p class="muted">${t('common.app.loading')}</p></div>`;
      return;
    }
    const ds = getDataset(store.get().datasetId);
    cards = MISTAKES.map((m) => buildMistake(m, ds));

    el.innerHTML = `
      <section class="page errores">
        <header class="page-head">
          <span class="eyebrow">${t('errores.eyebrow')}</span>
          <h1>${t('errores.title')}</h1>
          <p class="lead">${t('errores.lead')}</p>
        </header>
        <div class="tabs" role="tablist" aria-label="${t('errores.filterLabel')}">
          ${['all', 'error', 'silent'].map((f) => `<button type="button" role="tab" class="tab" data-filter="${f}" aria-selected="${f === filter}">${t(`errores.filters.${f}`)}</button>`).join('')}
        </div>
        <ol class="mistakes">
          ${cards.map((m, i) => `
          <li class="mistake glass mistake--${m.kind}" data-id="${m.id}" data-kind="${m.kind}" data-reveal ${filter !== 'all' && filter !== m.kind ? 'hidden' : ''}>
            <header class="mistake__head">
              <span class="mistake__n">${String(i + 1).padStart(2, '0')}</span>
              <h2 class="mistake__title">${t(`errores.items.${m.id}.title`)}</h2>
              <span class="tag mistake__kind">${icon(m.kind === 'error' ? 'x' : 'bug', { size: 13 })} ${t(`errores.kind.${m.kind}`)}</span>
            </header>
            <div class="mistake__pair">
              <div class="mistake__side mistake__side--wrong">
                <h3>${icon('x', { size: 15 })} ${t('errores.wrong')}</h3>
                <pre class="code-block">${highlightSql(m.wrongSql)}</pre>
                ${miniResult(db.query(m.wrongSql))}
                ${m.kind === 'silent' ? `<p class="mistake__silent">${t('errores.silentNote')}</p>` : ''}
              </div>
              <div class="mistake__side mistake__side--right">
                <h3>${icon('check', { size: 15 })} ${t('errores.right')}</h3>
                <pre class="code-block">${highlightSql(m.rightSql)}</pre>
                ${miniResult(db.query(m.rightSql))}
              </div>
            </div>
            <div class="mistake__why">
              <p><b>${t('errores.why')}:</b> ${t(`errores.items.${m.id}.why`, m.ctx)}</p>
              <p class="mistake__fix">${icon('bulb', { size: 16 })} <span>${t(`errores.items.${m.id}.fix`)}</span></p>
              <button type="button" class="btn btn--ghost btn--sm" data-try="${m.id}">${icon('terminal', { size: 15 })} ${t('errores.tryIt')}</button>
            </div>
          </li>`).join('')}
        </ol>
      </section>`;

    cleanupReveal = setupReveal(el);
    // Una tarjeta cuenta como «vista» cuando se leyó en pantalla un momento.
    observer = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) progress?.mark('errores', e.target.dataset.id);
    }), { threshold: 0.6 });
    el.querySelectorAll('.mistake').forEach((n) => observer.observe(n));
  }

  const onClick = (e) => {
    const f = e.target.closest('[data-filter]');
    if (f) {
      filter = f.dataset.filter;
      el.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-selected', String(b === f)));
      el.querySelectorAll('.mistake').forEach((m) => { m.hidden = filter !== 'all' && m.dataset.kind !== filter; });
      return;
    }
    const tryBtn = e.target.closest('[data-try]');
    if (tryBtn) {
      const m = cards.find((c) => c.id === tryBtn.dataset.try);
      navigate(`/libre?q=${encodeURIComponent(m.wrongSql)}`);
    }
  };
  el.addEventListener('click', onClick);

  render();
  const off = store.subscribe((s, prev) => (s.dbVersion !== prev.dbVersion || s.dbReady !== prev.dbReady) && render());
  return () => { off(); cleanupReveal(); observer?.disconnect(); el.removeEventListener('click', onClick); };
}
