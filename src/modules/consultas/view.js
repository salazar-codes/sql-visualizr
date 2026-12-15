/**
 * Módulo 2: consultas paso a paso.
 * Editor → explicación de cada cláusula → animación en el orden real de ejecución → resultado.
 */
import './consultas.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml, prefersReducedMotion } from '../../ui/dom.js';
import { createSqlEditor } from '../../ui/components/sqlEditor.js';
import { createExplainPanel, CLAUSE_COLORS } from '../../ui/components/explainPanel.js';
import { renderResult } from '../../ui/components/resultView.js';
import { buildPipeline } from '../../core/sql/pipeline.js';
import { createStage } from './stage.js';

const EXAMPLE_TABS = [
  ['select', 'SELECT'],
  ['where', 'WHERE'],
  ['orderBy', 'ORDER BY + LIMIT'],
  ['groupBy', 'GROUP BY'],
];

function caption(step, p) {
  const b = (type) => escapeHtml(p.query.clauses.find((c) => c.type === type)?.body ?? '');
  switch (step.kind) {
    case 'from': return `<b>FROM ${escapeHtml(p.query.table)}</b>: entran las ${step.count} filas de la tabla. Todavía no se filtra nada.`;
    case 'where': return `<b>WHERE ${b('WHERE')}</b>: se revisa fila por fila. Pasan <b>${step.count}</b> de ${step.total}; las rojas se descartan.`;
    case 'group': return step.implicit
      ? 'Hay una función de agregado sin GROUP BY, así que <b>todas las filas forman un solo grupo</b>.'
      : `<b>GROUP BY ${b('GROUP BY')}</b>: las filas con el mismo valor se juntan. Hay <b>${step.groups.length} grupos</b>; cada color es uno.`;
    case 'select': return `<b>SELECT</b>: de todas las columnas se quedan ${step.columns.map((c) => `<code>${escapeHtml(c)}</code>`).join(', ') || 'las calculadas'}${step.computed ? `, y se calculan ${step.computed} columna(s) nuevas` : ''}. Las demás se apagan.`;
    case 'aggregate': return step.clause === 'SELECT DISTINCT'
      ? `<b>SELECT DISTINCT</b>: se quitan los repetidos y quedan <b>${step.rows.length}</b> filas.`
      : `<b>SELECT</b>: cada grupo se resume en <b>una sola fila</b> usando las funciones de agregado. Quedan ${step.rows.length}.`;
    case 'having': return `<b>HAVING ${b('HAVING')}</b>: se descartan grupos enteros. Quedan <b>${step.count}</b> de ${step.total}.`;
    case 'order': return `<b>ORDER BY ${b('ORDER BY')}</b>: mira cómo las filas cambian de lugar.`;
    case 'limit': return `<b>LIMIT ${b('LIMIT')}</b>: solo se quedan las primeras <b>${step.count}</b>.`;
    default: return '';
  }
}

export function mount(el, { store, db, getDataset }) {
  const fromUrl = new URLSearchParams(location.hash.split('?')[1] ?? '').get('q');
  let tab = fromUrl ? null : 'where';
  let pipeline = null;
  let k = 0;
  let timer = 0;
  let destroyed = false;

  el.innerHTML = `
    <section class="page consultas">
      <header class="page-head">
        <span class="eyebrow">Módulo 2</span>
        <h1>Consultas paso a paso</h1>
        <p class="lead">Escribe (o elige) una consulta y mírala ejecutarse en el orden real en que la lee SQLite. Debajo, cada parte explicada en español.</p>
      </header>

      <div class="tabs" role="tablist" aria-label="Ejemplos">
        ${EXAMPLE_TABS.map(([id, label]) => `<button type="button" role="tab" class="tab" data-tab="${id}">${label}</button>`).join('')}
      </div>

      <div class="lab">
        <div class="lab__left">
          <div class="editor-slot"></div>
          <details class="schema-hint glass">
            <summary>${icon('table', { size: 16 })} Tablas y columnas disponibles</summary>
            <div class="schema-hint__body"></div>
          </details>
        </div>

        <div class="lab__right glass">
          <header class="lab__head">
            <h2 class="lab__title">Así la ejecuta SQLite</h2>
            <p class="lab__help">Cada botón es un paso, en el orden <b>real</b> de ejecución. La animación avanza sola; puedes pausarla, o tocar un paso para ir directo a él.</p>
          </header>
          <div class="stepper" aria-label="Orden de ejecución"></div>
          <div class="stage__controls">
            <div class="stage__progress" aria-hidden="true"><i></i></div>
            <span class="stage__count"></span>
            <div class="stage__buttons">
              <button type="button" class="btn btn--ghost btn--sm" data-act="prev"><span class="flip">${icon('arrow', { size: 14 })}</span><span class="hide-sm">Paso</span> anterior</button>
              <button type="button" class="btn btn--primary btn--sm" data-act="play"></button>
              <button type="button" class="btn btn--ghost btn--sm" data-act="next"><span class="hide-sm">Paso</span> siguiente ${icon('arrow', { size: 14 })}</button>
            </div>
          </div>
          <p class="stage__caption" aria-live="polite"></p>
          <div class="stage"></div>
        </div>
      </div>

      <section class="block">
        <h2 class="block__title">${icon('check', { size: 18 })} Resultado</h2>
        <div class="result"></div>
      </section>

      <section class="block">
        <h2 class="block__title">${icon('bulb', { size: 18 })} ¿Qué hace cada parte?</h2>
        <div class="explain-slot glass"></div>
      </section>
    </section>`;

  const $ = (s) => el.querySelector(s);
  const stage = createStage($('.stage'));
  const explain = createExplainPanel();
  $('.explain-slot').append(explain.el);

  const editor = createSqlEditor({
    value: fromUrl ?? getDataset(store.get().datasetId).examples.where,
    onRun: (sql) => run(sql),
  });
  $('.editor-slot').append(editor.el);

  const renderSchema = () => {
    const ds = getDataset(store.get().datasetId);
    $('.schema-hint__body').innerHTML = ds.tables
      .map((t) => `<div><code class="schema-hint__table">${t.name}</code> ${t.columns.map((c) => `<button type="button" class="schema-hint__col" data-insert="${c.name}">${c.name}</button>`).join('')}</div>`)
      .join('');
  };

  const syncTabs = () => el.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));

  const STEP_MS = 2200;
  // El botón central cambia según el estado: reproducir, pausar o repetir desde el inicio.
  function paintPlay() {
    const btn = $('[data-act="play"]');
    if (!btn) return;
    const atEnd = pipeline && k >= pipeline.steps.length - 1;
    btn.innerHTML = timer
      ? `${icon('pause', { size: 14 })} Pausar animación`
      : atEnd ? `${icon('replay', { size: 14 })} Ver de nuevo` : `${icon('play', { size: 14 })} Reproducir animación`;
    el.querySelector('.lab__right')?.classList.toggle('is-playing', Boolean(timer));
  }

  function stopPlay() {
    clearInterval(timer);
    timer = 0;
    paintPlay();
  }

  function go(n) {
    if (destroyed) return stopPlay();
    if (!pipeline?.steps.length) return;
    k = Math.max(0, Math.min(n, pipeline.steps.length - 1));
    stage.show(k);
    $('.stage__caption').innerHTML = caption(pipeline.steps[k], pipeline);
    el.querySelectorAll('.stepper__step').forEach((s, i) => {
      s.classList.toggle('is-current', i === k);
      s.classList.toggle('is-done', i < k);
    });
    $('[data-act="prev"]').disabled = k === 0;
    $('[data-act="next"]').disabled = k === pipeline.steps.length - 1;
    $('.stage__count').textContent = `Paso ${k + 1} de ${pipeline.steps.length}`;
    $('.stage__progress i').style.setProperty('--p', `${(k / Math.max(1, pipeline.steps.length - 1)) * 100}%`);
    if (k === pipeline.steps.length - 1) stopPlay();
    else paintPlay();
  }

  function play() {
    if (destroyed) return;
    if (timer) return stopPlay();
    if (k >= pipeline.steps.length - 1) go(0);
    timer = setInterval(() => go(k + 1), STEP_MS);
    paintPlay();
  }

  function run(sql) {
    stopPlay();
    if (!store.get().dbReady) return;
    explain.update(sql);
    pipeline = buildPipeline(sql, db.query);
    stage.load(pipeline);
    $('.result').innerHTML = renderResult(pipeline.error ? { error: pipeline.error } : pipeline.result);

    const ok = pipeline.supported && !pipeline.error && pipeline.steps.length;
    el.querySelector('.lab__right').classList.toggle('is-empty', !ok);
    if (!ok) {
      stage.clear();
      $('.stepper').innerHTML = '';
      $('.stage__caption').innerHTML = pipeline.error
        ? 'Corrige el error para ver la animación.'
        : `${escapeHtml(pipeline.reason ?? '')}${pipeline.reason?.includes('JOIN') ? ' <a href="#/joins">Ir a JOIN →</a>' : ''}`;
      return;
    }
    $('.stepper').innerHTML = pipeline.steps
      .map((s, i) => `<button type="button" class="stepper__step" data-step="${i}" style="--c:${CLAUSE_COLORS[s.clause.replace('SELECT DISTINCT', 'SELECT').replace('Agregado', 'GROUP BY')] ?? '#f4f1ea'}"><span>${i + 1}</span>${escapeHtml(s.clause)}</button>`)
      .join('');
    go(0);
    if (!prefersReducedMotion()) play();
  }

  el.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.tab) {
      tab = t.dataset.tab;
      syncTabs();
      editor.setValue(getDataset(store.get().datasetId).examples[tab]);
      run(editor.getValue());
    }
    if (t.dataset.step) { stopPlay(); go(Number(t.dataset.step)); }
    if (t.dataset.act === 'prev') { stopPlay(); go(k - 1); }
    if (t.dataset.act === 'next') { stopPlay(); go(k + 1); }
    if (t.dataset.act === 'play') play();
    if (t.dataset.insert) editor.insert(t.dataset.insert);
  });

  syncTabs();
  renderSchema();
  if (store.get().dbReady) run(editor.getValue());

  const off = store.subscribe((s, prev) => {
    if (s.datasetId !== prev.datasetId) {
      renderSchema();
      tab = tab ?? 'where';
      syncTabs();
      editor.setValue(getDataset(s.datasetId).examples[tab]);
    }
    if (s.dbVersion !== prev.dbVersion) run(editor.getValue());
  });

  return () => {
    destroyed = true;
    stopPlay();
    off();
    explain.destroy();
  };
}
