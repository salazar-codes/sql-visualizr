/**
 * Hoja de apuntes imprimible. Los ejemplos usan los nombres del set elegido.
 * Para imprimir se usa el diálogo del navegador (window.print) y estilos @media print.
 */
import './apuntes.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { mistakeContext } from '../../core/sql/mistakes.js';
import { t, tx } from '../../i18n/index.js';
import { AUTHOR } from '../../ui/components/shell.js';

export function mount(el, { store, getDataset, progress }) {
  progress?.mark('apuntes', 'visit');

  function render() {
    const ds = getDataset(store.get().datasetId);
    const c = mistakeContext(ds);
    const sections = t('apuntes.sections');
    el.innerHTML = `
      <section class="page apuntes">
        <header class="page-head apuntes__head">
          <div>
            <span class="eyebrow">${t('apuntes.eyebrow')}</span>
            <h1>${t('apuntes.title')}</h1>
            <p class="lead">${t('apuntes.lead')}</p>
          </div>
          <div class="apuntes__actions">
            <button type="button" class="btn btn--primary" data-print>${icon('print', { size: 18 })} ${t('apuntes.print')}</button>
            <p class="muted small">${t('apuntes.printHint')}</p>
          </div>
        </header>
        <div class="sheet">
          <header class="sheet__brand">
            <p><b>SQL<span>V</span></b> · ${escapeHtml(tx(ds.name))}</p>
            <a href="${AUTHOR.url}" target="_blank" rel="noopener"><img src="./techingnotes-logo.png" alt="techingnotes" width="160" height="22"></a>
          </header>
          <section class="sheet__theory">
            <h2>${t('apuntes.theory.title')}</h2>
            ${t('apuntes.theory.paragraphs').map((x) => `<p>${x}</p>`).join('')}
          </section>
          ${sections.map((s, i) => `
            <article class="sheet__section">
              <h2><span>${i + 1}</span>${s.title}</h2>
              <dl>${s.rows.map(([code, text]) => `<div><dt><code>${escapeHtml(code)}</code></dt><dd>${escapeHtml(text)}</dd></div>`).join('')}</dl>
              ${s.example ? `<div class="sheet__example"><span>${t('apuntes.example')}</span><pre>${highlightSql(s.example(c))}</pre></div>` : ''}
            </article>`).join('')}
          <section class="sheet__glossary">
            <h2>${t('apuntes.glossary.title')}</h2>
            <dl>${t('apuntes.glossary.terms').map(([term, def]) => `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(def)}</dd></div>`).join('')}</dl>
          </section>
          <footer class="sheet__foot">
            <p>${t('apuntes.footer')} · ${t('apuntes.free')}</p>
            <p>${t('apuntes.follow')} <a href="${AUTHOR.url}" target="_blank" rel="noopener"><b>@${AUTHOR.name}</b></a> · <span class="sheet__url">instagram.com/${AUTHOR.name}</span></p>
          </footer>
        </div>
      </section>`;
  }

  const onPrint = () => progress?.mark('apuntes', 'print');
  const onClick = (e) => { if (e.target.closest('[data-print]')) window.print(); };
  el.addEventListener('click', onClick);
  addEventListener('beforeprint', onPrint);

  render();
  const off = store.subscribe((s, prev) => s.datasetId !== prev.datasetId && render());
  return () => { off(); el.removeEventListener('click', onClick); removeEventListener('beforeprint', onPrint); };
}
