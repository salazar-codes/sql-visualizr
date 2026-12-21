/**
 * Módulo 4: modo reto. Te mostramos un resultado; escribe la consulta que lo devuelve.
 * El progreso se guarda por set de datos (a través de ctx.storage).
 */
import './retos.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { createSchemaPanel } from '../../ui/components/schemaPanel.js';
import { createSqlEditor } from '../../ui/components/sqlEditor.js';
import { renderResult } from '../../ui/components/resultView.js';
import { compareResults, usesOrderBy } from '../../core/challenges/checker.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { t } from '../../i18n/index.js';

export function mount(el, { store, db, getDataset, challengesFor, storage, progress }) {
  let current = 0;
  let attempts = 0;
  let hintsShown = 0;

  const progressKey = () => `retos:${store.get().datasetId}`;
  const solved = () => new Set(storage.get(progressKey(), []));
  const markSolved = (id) => {
    storage.set(progressKey(), [...solved().add(id)]);
    progress?.refresh();
  };

  el.innerHTML = `
    <section class="page retos">
      <header class="page-head">
        <span class="eyebrow">${t('retos.eyebrow')}</span>
        <h1>${t('retos.title')}</h1>
        <p class="lead">${t('retos.lead')}</p>
      </header>
      <div class="retos__layout">
        <aside class="retos__list" aria-label="${t('retos.list')}"></aside>
        <div class="retos__main"></div>
      </div>
    </section>`;

  const listEl = el.querySelector('.retos__list');
  const mainEl = el.querySelector('.retos__main');
  let editor = null;

  function renderList() {
    const list = challengesFor(store.get().datasetId);
    const done = solved();
    listEl.innerHTML = `
      <div class="retos__progress"><span>${done.size}/${list.length}</span><i style="--p:${(done.size / list.length) * 100}%"></i></div>
      <ol>${list
        .map((c, i) => `<li><button type="button" class="reto-item ${i === current ? 'is-current' : ''} ${done.has(c.id) ? 'is-done' : ''}" data-reto="${i}">
            <span class="reto-item__n">${done.has(c.id) ? icon('check', { size: 14 }) : i + 1}</span>
            <span class="reto-item__title">${escapeHtml(c.title)}</span>
            <span class="reto-item__concept">${escapeHtml(c.concept)}</span>
          </button></li>`)
        .join('')}</ol>`;
  }

  function renderChallenge() {
    const list = challengesFor(store.get().datasetId);
    const ch = list[current];
    attempts = 0;
    hintsShown = 0;
    const expected = db.query(ch.solution);
    const exp = expected.ok ? expected.results[0] : null;
    mainEl.innerHTML = `
      <article class="reto glass">
        <div class="reto__meta"><span class="tag">${t(`common.levels.${ch.level}`)}</span><span class="tag tag--concept">${escapeHtml(ch.concept)}</span></div>
        <h2 class="reto__title">${escapeHtml(ch.title)}</h2>
        <p class="reto__prompt">${escapeHtml(ch.prompt)}</p>
        <h3 class="reto__label">${icon('target', { size: 16 })} ${t('retos.expected')}</h3>
        <div class="reto__expected">${renderResult(exp)}</div>
      </article>
      <div class="reto__work">
        <div class="reto__editor"></div>
        <div class="reto__schema"></div>
      </div>
      <div class="reto__actions">
        <button type="button" class="btn btn--primary btn--sm" data-check>${icon('check', { size: 16 })} ${t('retos.check')}</button>
        <button type="button" class="btn btn--ghost btn--sm" data-hint>${icon('bulb', { size: 16 })} ${t('retos.hint')}</button>
        <button type="button" class="btn btn--ghost btn--sm" data-solution hidden>${t('retos.solution')}</button>
        <button type="button" class="btn btn--ghost btn--sm" data-next hidden>${t('retos.next')} ${icon('arrow', { size: 16 })}</button>
      </div>
      <div class="reto__feedback" aria-live="polite"></div>
      <div class="reto__mine"></div>`;
    const tables = getDataset(store.get().datasetId).tables.map((tb) => tb.name).join(t('retos.or'));
    editor = createSqlEditor({ placeholder: t('retos.placeholder', { tables }), onRun: check, runLabel: t('retos.check') });
    mainEl.querySelector('.reto__editor').append(editor.el);
    const schema = createSchemaPanel({ onInsert: (text) => editor.insert(text) });
    schema.update(getDataset(store.get().datasetId));
    mainEl.querySelector('.reto__schema').append(schema.el);
  }

  function check() {
    const ch = challengesFor(store.get().datasetId)[current];
    const sql = editor.getValue();
    const fb = mainEl.querySelector('.reto__feedback');
    if (!sql.trim()) {
      fb.innerHTML = `<div class="feedback feedback--bad">${t('retos.empty')}</div>`;
      return;
    }
    const mine = db.query(sql);
    attempts++;
    if (!mine.ok) {
      fb.innerHTML = `<div class="feedback feedback--bad">${escapeHtml(mine.error)}</div>`;
      mainEl.querySelector('.reto__mine').innerHTML = '';
    } else {
      const res = mine.results.at(-1);
      const verdict = compareResults(res, db.query(ch.solution).results[0], { ordered: usesOrderBy(ch.solution) });
      fb.innerHTML = `<div class="feedback ${verdict.ok ? 'feedback--good' : 'feedback--bad'}">${verdict.ok ? `<span class="sticker feedback__sticker">${t('retos.good')}</span>` : ''}${escapeHtml(verdict.message)}</div>`;
      mainEl.querySelector('.reto__mine').innerHTML = res ? `<h3 class="reto__label">${t('retos.mine')}</h3>${renderResult(res, { sql })}` : '';
      if (verdict.ok) {
        markSolved(ch.id);
        renderList();
        mainEl.querySelector('[data-next]').hidden = current >= challengesFor(store.get().datasetId).length - 1;
        el.querySelector('.reto')?.classList.add('is-solved');
      }
    }
    if (attempts >= 2) mainEl.querySelector('[data-solution]').hidden = false;
  }

  function hint() {
    const ch = challengesFor(store.get().datasetId)[current];
    const fb = mainEl.querySelector('.reto__feedback');
    const text = ch.hints[Math.min(hintsShown, ch.hints.length - 1)];
    hintsShown++;
    fb.innerHTML = `<div class="feedback feedback--hint"><span class="feedback__tag">${t('retos.hintN', { n: Math.min(hintsShown, ch.hints.length), total: ch.hints.length })}</span>${escapeHtml(text)}</div>`;
    if (hintsShown >= ch.hints.length) mainEl.querySelector('[data-solution]').hidden = false;
  }

  function select(i) {
    current = i;
    renderList();
    renderChallenge();
  }

  const onClick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.reto) select(Number(b.dataset.reto));
    if ('check' in b.dataset) check();
    if ('hint' in b.dataset) hint();
    if ('next' in b.dataset) select(current + 1);
    if ('solution' in b.dataset) {
      const ch = challengesFor(store.get().datasetId)[current];
      mainEl.querySelector('.reto__feedback').innerHTML = `<div class="feedback feedback--hint"><span class="feedback__tag">${t('retos.solutionTag')}</span><pre class="code-inline">${highlightSql(ch.solution)}</pre></div>`;
    }
  };
  el.addEventListener('click', onClick);

  const ready = () => {
    if (!store.get().dbReady) { mainEl.innerHTML = `<p class="muted">${t('common.app.loading')}</p>`; return; }
    renderList();
    renderChallenge();
  };
  ready();
  const off = store.subscribe((s, prev) => {
    if (s.datasetId !== prev.datasetId) current = 0;
    if (s.dbVersion !== prev.dbVersion) ready();
  });
  return () => { off(); el.removeEventListener('click', onClick); };
}
