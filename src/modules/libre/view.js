/**
 * SQL libre: editor sin guía, resultado, explicación, historial y link para compartir (#/libre?q=…).
 */
import './libre.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { createSqlEditor } from '../../ui/components/sqlEditor.js';
import { createSchemaPanel } from '../../ui/components/schemaPanel.js';
import { createExplainPanel } from '../../ui/components/explainPanel.js';
import { renderResult } from '../../ui/components/resultView.js';
import { relationsOf } from '../../core/dataset/schema.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { t } from '../../i18n/index.js';

const HISTORY_KEY = 'libre:history';
const HISTORY_MAX = 8;

/** Consultas de ejemplo armadas con los nombres del set elegido. */
function ideas(ds) {
  const rel = relationsOf(ds)[0];
  const child = ds.tables.find((tb) => tb.name === rel.from.table);
  const parent = ds.tables.find((tb) => tb.name === rel.to.table);
  const T = ds.teaching;
  return [
    ['all', `SELECT * FROM ${child.name};`],
    ['count', `SELECT ${T.category}, COUNT(*) AS total\nFROM ${child.name}\nGROUP BY ${T.category}\nORDER BY total DESC;`],
    ['join', `SELECT c.${child.labelColumn}, p.${parent.labelColumn}\nFROM ${child.name} c\nJOIN ${parent.name} p ON c.${rel.from.column} = p.${rel.to.column};`],
    ['top', `SELECT ${child.labelColumn}, ${T.rank}\nFROM ${child.name}\nORDER BY ${T.rank} DESC\nLIMIT 5;`],
  ];
}

export function mount(el, { store, db, getDataset, storage, progress }) {
  // la última consulta se recuerda por set: al cambiar de set no queda una consulta de otras tablas
  const lastKey = () => `libre:last:${store.get().datasetId}`;
  const fromUrl = new URLSearchParams(location.hash.split('?')[1] ?? '').get('q');

  el.innerHTML = `
    <section class="page libre">
      <header class="page-head">
        <span class="eyebrow">${t('libre.eyebrow')}</span>
        <h1>${t('libre.title')}</h1>
        <p class="lead">${t('libre.lead')}</p>
      </header>
      <div class="libre__ideas" aria-label="${t('libre.ideas')}"></div>
      <div class="libre__work">
        <div class="libre__main">
          <div class="libre__editor"></div>
          <div class="libre__bar">
            <button type="button" class="btn btn--ghost btn--sm" data-share>${icon('link', { size: 15 })} ${t('libre.share')}</button>
            <span class="libre__note" aria-live="polite"></span>
          </div>
          <section class="block">
            <h2 class="block__title">${icon('check', { size: 18 })} ${t('libre.result')}</h2>
            <div class="libre__result"></div>
          </section>
          <section class="block">
            <h2 class="block__title">${icon('bulb', { size: 18 })} ${t('libre.parts')}</h2>
            <div class="libre__explain glass"></div>
          </section>
        </div>
        <aside class="libre__side">
          <div class="libre__schema"></div>
          <section class="libre__history glass">
            <h3 class="libre__side-title">${icon('history', { size: 16 })} ${t('libre.history')}</h3>
            <ol class="libre__list"></ol>
            <button type="button" class="btn btn--ghost btn--sm" data-clear>${t('libre.clear')}</button>
          </section>
        </aside>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const explain = createExplainPanel();
  $('.libre__explain').append(explain.el);
  const editor = createSqlEditor({
    value: fromUrl ?? storage.get(lastKey(), '') ?? '',
    placeholder: t('libre.placeholder'),
    onRun: (sql) => run(sql),
  });
  $('.libre__editor').append(editor.el);
  const schema = createSchemaPanel({ onInsert: (text) => editor.insert(text) });
  $('.libre__schema').append(schema.el);

  const history = () => storage.get(HISTORY_KEY, []) ?? [];
  function renderHistory() {
    const list = history();
    $('.libre__list').innerHTML = list.length
      ? list.map((q, i) => `<li><button type="button" class="libre__item" data-history="${i}"><pre>${highlightSql(q)}</pre></button></li>`).join('')
      : `<li class="muted small">${t('libre.historyEmpty')}</li>`;
    $('[data-clear]').hidden = !list.length;
  }
  function remember(sql) {
    const q = sql.trim();
    storage.set(HISTORY_KEY, [q, ...history().filter((x) => x !== q)].slice(0, HISTORY_MAX));
    storage.set(lastKey(), q);
    renderHistory();
  }

  function renderIdeas() {
    $('.libre__ideas').innerHTML = `<span class="libre__ideas-label">${t('libre.ideas')}:</span>${ideas(getDataset(store.get().datasetId))
      .map(([id, sql]) => `<button type="button" class="tab" data-idea="${escapeHtml(sql)}">${t(`libre.idea.${id}`)}</button>`).join('')}`;
  }

  function run(sql) {
    if (!sql.trim() || !store.get().dbReady) return;
    explain.update(sql);
    const res = db.query(sql);
    $('.libre__result').innerHTML = renderResult(res.ok ? res.results.at(-1) ?? { columns: [], rows: [] } : { error: res.error }, { sql });
    if (res.ok) {
      remember(sql);
      progress?.mark('libre', /\bjoin\b/i.test(sql) ? ['run', 'join'] : 'run');
    }
  }

  async function share() {
    const sql = editor.getValue().trim();
    const url = `${location.origin}${location.pathname}#/libre?q=${encodeURIComponent(sql)}`;
    window.history.replaceState(null, '', url);
    const note = $('.libre__note');
    try {
      await navigator.clipboard.writeText(url);
      note.textContent = t('libre.shared');
      progress?.mark('libre', 'share');
    } catch {
      note.textContent = t('libre.shareFail');
    }
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.idea) { editor.setValue(b.dataset.idea); run(b.dataset.idea); }
    if (b.dataset.history) { const q = history()[Number(b.dataset.history)]; editor.setValue(q); run(q); }
    if ('clear' in b.dataset) { storage.set(HISTORY_KEY, []); renderHistory(); }
    if ('share' in b.dataset) share();
  });

  const refresh = () => {
    schema.update(getDataset(store.get().datasetId));
    renderIdeas();
    if (!editor.getValue().trim()) editor.setValue(ideas(getDataset(store.get().datasetId))[0][1]);
    run(editor.getValue());
  };
  renderHistory();
  refresh();
  const off = store.subscribe((s, prev) => {
    if (s.datasetId !== prev.datasetId) {
      // set nuevo: se recupera su última consulta o se arranca con la consulta base de ese set
      editor.setValue(storage.get(lastKey(), '') || ideas(getDataset(s.datasetId))[0][1]);
      $('.libre__result').innerHTML = '';
    }
    if (s.dbVersion !== prev.dbVersion) refresh();
  });
  return () => { off(); explain.destroy(); };
}
