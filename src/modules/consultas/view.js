/**
 * Módulo 2: consultas paso a paso.
 * Editor → explicación de cada cláusula → animación en el orden real de ejecución → resultado.
 */
import './consultas.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml, prefersReducedMotion } from '../../ui/dom.js';
import { createSchemaPanel } from '../../ui/components/schemaPanel.js';
import { createSqlEditor } from '../../ui/components/sqlEditor.js';
import { createExplainPanel, CLAUSE_COLORS } from '../../ui/components/explainPanel.js';
import { renderResult } from '../../ui/components/resultView.js';
import { buildPipeline } from '../../core/sql/pipeline.js';
import { createStage } from './stage.js';
import { t } from '../../i18n/index.js';

const EXAMPLE_TABS = [
  ['select', 'SELECT'],
  ['where', 'WHERE'],
  ['orderBy', 'ORDER BY + LIMIT'],
  ['groupBy', 'GROUP BY'],
];

function caption(step, p) {
  const body = (type) => escapeHtml(p.query.clauses.find((c) => c.type === type)?.body ?? '');
  const c = (key, vars) => t(`consultas.caption.${key}`, vars);
  switch (step.kind) {
    case 'from': return c('from', { table: escapeHtml(p.query.table), count: step.count });
    case 'where': return c('where', { body: body('WHERE'), count: step.count, total: step.total });
    case 'group': return step.implicit ? c('groupImplicit') : c('group', { body: body('GROUP BY'), n: step.groups.length });
    case 'select': return c('select', {
      cols: step.columns.map((col) => `<code>${escapeHtml(col)}</code>`).join(', ') || t('consultas.computed'),
      computed: step.computed, empty: Boolean(p.result && !p.result.rows.length),
    });
    case 'aggregate': return step.clause === 'SELECT DISTINCT' ? c('distinct', { n: step.rows.length }) : c('aggregate', { n: step.rows.length });
    case 'having': return c('having', { body: body('HAVING'), count: step.count, total: step.total });
    case 'order': return c('order', { body: body('ORDER BY') });
    case 'limit': return c('limit', { body: body('LIMIT'), count: step.count });
    default: return '';
  }
}

/** Nombre visible de un paso: 'AGG' es el agrupado implícito (sin GROUP BY). */
const stepLabel = (clause) => (clause === 'AGG' ? t('sql.pipeline.aggregate') : clause);

export function mount(el, { store, db, getDataset, progress }) {
  const fromUrl = new URLSearchParams(location.hash.split('?')[1] ?? '').get('q');
  let tab = fromUrl ? null : 'where';
  let pipeline = null;
  let k = 0;
  let timer = 0;
  let destroyed = false;

  el.innerHTML = `
    <section class="page consultas">
      <header class="page-head">
        <span class="eyebrow">${t('consultas.eyebrow')}</span>
        <h1>${t('consultas.title')}</h1>
        <p class="lead">${t('consultas.lead')}</p>
      </header>

      <div class="tabs" role="tablist" aria-label="${t('consultas.examples')}">
        ${EXAMPLE_TABS.map(([id, label]) => `<button type="button" role="tab" class="tab" data-tab="${id}">${label}</button>`).join('')}
      </div>

      <div class="lab">
        <div class="lab__left">
          <div class="editor-slot"></div>
          <div class="schema-slot"></div>
        </div>

        <div class="lab__right glass">
          <header class="lab__head">
            <h2 class="lab__title">${t('consultas.runTitle')}</h2>
            <p class="lab__help">${t('consultas.runHelp')}</p>
          </header>
          <div class="stepper" aria-label="${t('consultas.order')}"></div>
          <div class="stage__controls">
            <div class="stage__progress" aria-hidden="true"><i></i></div>
            <span class="stage__count"></span>
            <div class="stage__buttons">
              <button type="button" class="btn btn--ghost btn--sm" data-act="prev"><span class="flip">${icon('arrow', { size: 14 })}</span>${t('consultas.prev')}</button>
              <button type="button" class="btn btn--primary btn--sm" data-act="play"></button>
              <button type="button" class="btn btn--ghost btn--sm" data-act="next">${t('consultas.next')} ${icon('arrow', { size: 14 })}</button>
            </div>
          </div>
          <p class="stage__caption" aria-live="polite"></p>
          <div class="stage"></div>
        </div>
      </div>

      <section class="block">
        <h2 class="block__title">${icon('check', { size: 18 })} ${t('consultas.result')}</h2>
        <div class="result"></div>
      </section>

      <section class="block">
        <h2 class="block__title">${icon('bulb', { size: 18 })} ${t('consultas.parts')}</h2>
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

  const schema = createSchemaPanel({ collapsible: true, open: false, onInsert: (text) => editor.insert(text) });
  $('.schema-slot').append(schema.el);
  const renderSchema = () => schema.update(getDataset(store.get().datasetId));

  const syncTabs = () => el.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));

  const STEP_MS = 2200;
  // El botón central cambia según el estado: reproducir, pausar o repetir desde el inicio.
  function paintPlay() {
    const btn = $('[data-act="play"]');
    if (!btn) return;
    const atEnd = pipeline && k >= pipeline.steps.length - 1;
    btn.innerHTML = timer
      ? `${icon('pause', { size: 14 })} ${t('consultas.pause')}`
      : atEnd ? `${icon('replay', { size: 14 })} ${t('consultas.replay')}` : `${icon('play', { size: 14 })} ${t('consultas.play')}`;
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
    $('.stage__count').textContent = t('consultas.count', { n: k + 1, total: pipeline.steps.length });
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
    if (!pipeline.error) progress?.mark('consultas', pipeline.steps.map((s) => s.kind));
    stage.load(pipeline);
    $('.result').innerHTML = renderResult(pipeline.error ? { error: pipeline.error } : pipeline.result, { sql });

    const ok = pipeline.supported && !pipeline.error && pipeline.steps.length;
    el.querySelector('.lab__right').classList.toggle('is-empty', !ok);
    if (!ok) {
      stage.clear();
      $('.stepper').innerHTML = '';
      $('.stage__caption').innerHTML = pipeline.error
        ? t('consultas.fixError')
        : `${escapeHtml(pipeline.reason ?? '')}${pipeline.reasonCode === 'join' ? ` <a href="#/joins">${t('consultas.goJoin')}</a>` : ''}`;
      return;
    }
    $('.stepper').innerHTML = pipeline.steps
      .map((s, i) => `<button type="button" class="stepper__step" data-step="${i}" style="--c:${CLAUSE_COLORS[s.clause.replace('SELECT DISTINCT', 'SELECT').replace('AGG', 'GROUP BY')] ?? '#f4f1ea'}"><span>${i + 1}</span>${escapeHtml(stepLabel(s.clause))}</button>`)
      .join('');
    go(0);
    if (!prefersReducedMotion()) play();
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.tab) {
      tab = b.dataset.tab;
      syncTabs();
      editor.setValue(getDataset(store.get().datasetId).examples[tab]);
      run(editor.getValue());
    }
    if (b.dataset.step) { stopPlay(); go(Number(b.dataset.step)); }
    if (b.dataset.act === 'prev') { stopPlay(); go(k - 1); }
    if (b.dataset.act === 'next') { stopPlay(); go(k + 1); }
    if (b.dataset.act === 'play') play();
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
