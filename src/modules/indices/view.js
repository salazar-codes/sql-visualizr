/**
 * Índices: la misma búsqueda sin índice (SQLite lee fila por fila: SCAN) y con índice
 * (valores ordenados + búsqueda binaria: SEARCH). Usa EXPLAIN QUERY PLAN de verdad sobre la base de práctica.
 */
import './indices.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml, prefersReducedMotion } from '../../ui/dom.js';
import { formatCell } from '../../ui/components/dataTable.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { useSandbox } from '../../ui/components/sandbox.js';
import { pageHead, sandboxNote } from '../../ui/components/labParts.js';
import { labContext, indexDemo, indexableColumns, indexName, binaryProbes } from '../../core/sql/lab.js';
import { t, getLocale } from '../../i18n/index.js';

const SCAN_MS = 160;
const PROBE_MS = 520;

export function mount(el, ctx) {
  const { getDataset, store, progress, module } = ctx;
  let sb = null;
  let c = null;
  let column = null;
  let values = [];
  let value = null;
  let timers = [];

  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, prefersReducedMotion() ? 0 : ms));
  const rows = (sql) => { const r = sb.query(sql); return r.ok ? r.results[0]?.rows ?? [] : []; };
  const plan = (sql) => rows(`EXPLAIN QUERY PLAN ${sql}`).map((r) => r.at(-1)).join(' · ');
  const hasIndex = () => rows(`SELECT 1 FROM sqlite_master WHERE type = 'index' AND name = '${indexName(c.tbl, column)}'`).length > 0;
  const fmt = (n) => n.toLocaleString(getLocale());

  el.innerHTML = `
    <section class="page indices">
      ${pageHead({ area: 'indices', level: module.level })}
      ${sandboxNote()}
      <div class="idx-controls glass">
        <label>${t('indices.column')} <select class="select" data-col></select></label>
        <label>${t('indices.value')} <select class="select" data-val></select></label>
        <button type="button" class="btn btn--primary btn--sm" data-play>${icon('play', { size: 14 })} ${t('indices.compare')}</button>
      </div>
      <pre class="code-block code-block--sm idx-query"></pre>
      <div class="idx-lanes">
        <article class="lab-card glass idx-lane idx-lane--scan">
          <h2>${t('indices.scan.title')}</h2>
          <p>${t('indices.scan.text')}</p>
          <p class="idx-plan" data-plan-scan></p>
          <div class="idx-strip" data-strip-scan></div>
          <p class="idx-count" data-count-scan></p>
        </article>
        <article class="lab-card glass idx-lane idx-lane--search">
          <h2>${t('indices.search.title')}</h2>
          <p>${t('indices.search.text')}</p>
          <div data-index-box></div>
          <p class="idx-plan" data-plan-search></p>
          <div class="idx-strip idx-strip--sorted" data-strip-search></div>
          <p class="idx-count" data-count-search></p>
        </article>
      </div>
      <div class="lab-cards idx-more">
        <article class="lab-card glass"><h3>${icon('zap', { size: 18 })} ${t('indices.scale.title')}</h3><p class="idx-scale"></p></article>
        <article class="lab-card glass"><h3>${icon('bulb', { size: 18 })} ${t('indices.when.title')}</h3><p>${t('indices.when.text')}</p></article>
        <article class="lab-card glass"><h3>${icon('shield', { size: 18 })} ${t('indices.cost.title')}</h3><p>${t('indices.cost.text')}</p></article>
      </div>
    </section>`;

  const $ = (s) => el.querySelector(s);

  function paint() {
    stop();
    const demo = indexDemo(getDataset(store.get().datasetId), column, value);
    const indexed = hasIndex();
    $('.idx-query').innerHTML = highlightSql(demo.query);
    $('[data-plan-scan]').innerHTML = `${t('indices.plan')}: <code>${escapeHtml(indexed ? `SCAN ${c.tbl}` : plan(demo.query))}</code>`;

    const table = rows(`SELECT rowid, "${column}" FROM ${c.tbl} ORDER BY rowid`);
    $('[data-strip-scan]').innerHTML = table.map(([id, v]) => `<span class="idx-chip${v === value ? ' is-match-target' : ''}" data-id="${id}"><small>#${id}</small>${formatCell(v)}</span>`).join('');
    $('[data-count-scan]').textContent = t('indices.reads', { n: 0, total: table.length });

    $('[data-index-box]').innerHTML = indexed
      ? `<div class="ok-box">${icon('check', { size: 16 })}<span>${t('indices.hasIndex', { name: indexName(c.tbl, column) })}</span>
           <button type="button" class="btn btn--ghost btn--sm" data-drop>${t('indices.drop')}</button></div>`
      : `<pre class="code-block code-block--sm">${highlightSql(demo.create)}</pre>
         <button type="button" class="btn btn--primary btn--sm" data-create>${icon('zap', { size: 14 })} ${t('indices.create')}</button>`;
    $('[data-plan-search]').innerHTML = indexed ? `${t('indices.plan')}: <code>${escapeHtml(plan(demo.query))}</code>` : '';
    const sorted = indexed ? rows(`SELECT "${column}", rowid FROM ${c.tbl} WHERE "${column}" IS NOT NULL ORDER BY "${column}", rowid`) : [];
    $('[data-strip-search]').innerHTML = sorted.map(([v, id]) => `<span class="idx-chip" data-id="${id}"><small>#${id}</small>${formatCell(v)}</span>`).join('');
    $('[data-strip-search]').hidden = !indexed;
    $('[data-count-search]').textContent = indexed ? t('indices.reads', { n: 0, total: sorted.length }) : '';

    const big = 1_000_000;
    $('.idx-scale').innerHTML = t('indices.scale.text', { n: fmt(big), log: Math.ceil(Math.log2(big)), rows: table.length });
  }

  function animate() {
    stop();
    paint();
    const scanChips = [...el.querySelectorAll('[data-strip-scan] .idx-chip')];
    const total = scanChips.length;
    scanChips.forEach((chip, i) => later(() => {
      chip.classList.add('is-read');
      if (chip.classList.contains('is-match-target')) chip.classList.add('is-match');
      $('[data-count-scan]').textContent = t('indices.reads', { n: i + 1, total });
      if (i === total - 1) progress?.mark('indices', 'scan');
    }, SCAN_MS * (i + 1)));

    if (!hasIndex()) return;
    const sortedChips = [...el.querySelectorAll('[data-strip-search] .idx-chip')];
    const sortedVals = rows(`SELECT "${column}" FROM ${c.tbl} WHERE "${column}" IS NOT NULL ORDER BY "${column}", rowid`).map((r) => r[0]);
    const probes = binaryProbes(sortedVals, value);
    let reads = 0;
    probes.forEach((p, k) => later(() => {
      sortedChips.forEach((ch) => ch.classList.remove('is-probe'));
      sortedChips[p].classList.add('is-probe', 'is-read');
      reads++;
      $('[data-count-search]').textContent = t('indices.reads', { n: reads, total: sortedChips.length });
    }, PROBE_MS * (k + 1)));
    later(() => {
      const hit = probes.at(-1);
      if (sortedVals[hit] !== value) return;
      let lo = hit, hi = hit;
      while (lo > 0 && sortedVals[lo - 1] === value) lo--;
      while (hi < sortedVals.length - 1 && sortedVals[hi + 1] === value) hi++;
      for (let i = lo; i <= hi; i++) sortedChips[i].classList.add('is-match', 'is-read');
      reads += hi - lo;
      $('[data-count-search]').textContent = t('indices.reads', { n: reads, total: sortedChips.length });
      progress?.mark('indices', 'search');
    }, PROBE_MS * (probes.length + 1));
  }

  function fillValues() {
    values = rows(`SELECT DISTINCT "${column}" FROM ${c.tbl} WHERE "${column}" IS NOT NULL ORDER BY 1`).map((r) => r[0]);
    if (!values.includes(value)) value = column === c.cat && values.includes(c.v1) ? c.v1 : values[Math.floor(values.length / 2)];
    $('[data-val]').innerHTML = values.map((v, i) => `<option value="${i}"${v === value ? ' selected' : ''}>${escapeHtml(v)}</option>`).join('');
  }

  function start() {
    const ds = getDataset(store.get().datasetId);
    c = labContext(ds);
    const cols = indexableColumns(ds);
    column = cols.includes(c.cat) ? c.cat : cols[0];
    $('[data-col]').innerHTML = cols.map((n) => `<option${n === column ? ' selected' : ''}>${escapeHtml(n)}</option>`).join('');
    fillValues();
    paint();
  }

  el.addEventListener('change', (e) => {
    if (e.target.matches('[data-col]')) { column = e.target.value; fillValues(); paint(); }
    if (e.target.matches('[data-val]')) { value = values[Number(e.target.value)]; paint(); }
  });
  el.addEventListener('click', async (e) => {
    if (!sb) return;
    const demo = () => indexDemo(getDataset(store.get().datasetId), column, value);
    if (e.target.closest('[data-play]')) animate();
    else if (e.target.closest('[data-create]')) { sb.query(demo().create); animate(); }
    else if (e.target.closest('[data-drop]')) { sb.query(demo().drop); paint(); }
    else if (e.target.closest('[data-restore]')) { await sb.reset(); paint(); }
  });

  const off = useSandbox(ctx, (fresh) => { sb = fresh; start(); });
  return () => { stop(); off(); };
}
