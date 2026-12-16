/**
 * Home: héroe 3D, selector de set de datos, ruta de aprendizaje y orden de ejecución.
 */
import './home.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml, prefersReducedMotion, isSmallScreen } from '../../ui/dom.js';
import { formatCell } from '../../ui/components/dataTable.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { createDatasetPicker } from '../../ui/components/datasetPicker.js';
import { setupReveal } from '../../ui/effects/reveal.js';
import { setupParallax } from '../../ui/effects/parallax.js';
import { setupGlassPointer } from '../../ui/effects/glassPointer.js';
import { modules } from '../index.js';
import { EXECUTION_ORDER } from './executionOrder.js';
import { splatSvg } from '../../ui/effects/spray.js';
import { relationsOf } from '../../core/dataset/schema.js';
import { t } from '../../i18n/index.js';

const node = (s) => {
  const n = EXECUTION_ORDER.indexOf(s) + 1;
  return `<div class="xnode${s.id === 'select' ? ' xnode--select' : ''}" data-step="${s.id}" tabindex="0">
      <span class="xnode__n">${n}</span><code class="xnode__kw">${s.keyword}</code><span class="xnode__text">${t(`home.xorder.steps.${s.id}`)}</span>
    </div>`;
};

export async function mount(el, { store, db, datasets, getDataset }) {
  const path = modules.filter((m) => m.path).sort((a, b) => a.order - b.order);
  // la ruta se divide en tramos: básico → intermedio → avanzado (opcional) → practicar
  const TRAMOS = ['basic', 'intermediate', 'advanced', 'practice'];
  let count = 0;
  const tramos = TRAMOS.map((id) => {
    const items = path.filter((m) => (m.level ?? (m.group === 'practice' ? 'practice' : 'basic')) === id);
    const tr = { id, items, start: count };
    count += items.length;
    return tr;
  }).filter((tr) => tr.items.length);
  const extras = modules.filter((m) => !m.path && m.route !== '/' && m.nav).sort((a, b) => a.order - b.order);
  // `tramo`: color del paso; `starts`: es el primero de su tramo (lleva la etiqueta del nivel)
  const stepCard = (m, i, numbered, starts = null, tramo = null) => `
            <li class="path__step${tramo ? ` tramo tramo--${tramo}` : ''}" data-tramo="${tramo ?? ''}" data-reveal="${i * 80}">
              ${starts ? `<span class="path__tramo">${t(`home.tramos.${starts}.title`)}</span>` : ''}
              <span class="path__node" aria-hidden="true">${numbered ? i + 1 : icon('dot', { size: 12 })}</span>
              <a class="path__card glass" href="#${m.route}">
                <span class="path__icon">${icon(m.icon, { size: 22 })}</span>
                <span class="path__title">${escapeHtml(m.title)}${m.status === 'soon' ? `<span class="tag">${t('common.app.soon')}</span>` : ''}</span>
                <span class="path__summary">${escapeHtml(m.summary)}</span>
              </a>
            </li>`;

  el.innerHTML = `
    <div class="home">
      <section class="hero">
        <canvas class="hero__canvas" aria-hidden="true"></canvas>
        <div class="hero__paint" aria-hidden="true">
          <div class="hero__splat" data-parallax="0.12">${splatSvg({ seed: 42, size: 560, drips: 6, droplets: 60 })}</div>
        </div>
        <div class="hero__fade" aria-hidden="true"></div>
        <div class="hero__content">
          <span class="chip chip--neon" data-reveal>${icon('database', { size: 14 })} ${t('home.chip')}</span>
          <h1 class="hero__title" data-reveal><span>${t('home.title1')}</span> <em>${t('home.title2')}</em></h1>
          <p class="hero__lead" data-reveal>${t('home.lead')}</p>
          <div class="hero__ctas" data-reveal>
            <a class="btn btn--primary" href="#${path[0]?.route ?? '/'}">${t('home.start')} ${icon('arrow', { size: 18 })}</a>
            <a class="btn btn--ghost" href="#/consultas">${t('home.direct')}</a>
          </div>
        </div>
        <aside class="hero__query glass" data-reveal="200" aria-label="${t('home.sampleQuery')}">
          <div class="query-card__bar"><i></i><i></i><i></i><span class="query-card__name"></span></div>
          <pre class="query-card__sql"></pre>
          <div class="query-card__result"></div>
        </aside>
        <a class="hero__scroll" href="#datos" aria-label="${t('home.scrollDown')}"><span></span></a>
      </section>

      <section class="section section--band" id="datos">
        <header class="section__head" data-reveal>
          <span class="eyebrow">${t('home.datasets.eyebrow')}</span>
          <h2>${t('home.datasets.title')}</h2>
          <p class="muted">${t('home.datasets.text')}</p>
        </header>
        <div class="dataset-slot" data-reveal></div>
      </section>

      <section class="section">
        <header class="section__head" data-reveal>
          <span class="eyebrow">${t('home.path.eyebrow')}</span>
          <h2>${t('home.path.title')}</h2>
        </header>
        <ul class="tramo-legend" data-reveal>${tramos.map((tr) => `
          <li class="tramo tramo--${tr.id}"><span class="tramo__dot"></span><b>${t(`home.tramos.${tr.id}.title`)}</b><small>${t(`home.tramos.${tr.id}.text`)}</small></li>`).join('')}
        </ul>
        <ol class="path path--main">${tramos.flatMap((tr) => tr.items.map((m, i) => stepCard(m, tr.start + i, true, i === 0 ? tr.id : null, tr.id))).join('')}</ol>
      </section>

      ${extras.length ? `<section class="section section--more">
        <header class="section__head" data-reveal>
          <span class="eyebrow">${t('home.more.eyebrow')}</span>
          <h2>${t('home.more.title')}</h2>
        </header>
        <ol class="path path--extras">${extras.map((m, i) => stepCard(m, i, false)).join('')}</ol>
      </section>` : ''}

      <section class="section section--order section--light">
        <div class="section__bg" data-parallax="-0.12" aria-hidden="true"><span class="orb orb--c"></span></div>
        <header class="section__head" data-reveal>
          <span class="eyebrow">${t('home.xorder.eyebrow')}</span>
          <h2>${t('home.xorder.title')}</h2>
          <p class="muted">${t('home.xorder.text')}</p>
        </header>
        <div class="xorder" data-reveal>
          <div class="xorder__code">
            <h3 class="xorder__label">${t('home.xorder.written')}</h3>
            <pre class="xcode" aria-label="${t('home.sampleQuery')}"></pre>
            <p class="xorder__note">${t('home.xorder.note')}</p>
          </div>
          <div class="xorder__tree">
            <h3 class="xorder__label">${t('home.xorder.run')}</h3>
            <div class="xtree">
              <div class="xtree__leaves">${EXECUTION_ORDER.filter((s) => s.branch).map(node).join('')}</div>
              <ol class="xtree__trunk">
                ${EXECUTION_ORDER.filter((s) => !s.branch).map((s) => `<li>${node(s)}</li>`).join('')}
                <li><div class="xnode xnode--result">${icon('table', { size: 16 })}<span>${t('home.xorder.result')}</span></div></li>
              </ol>
            </div>
          </div>
        </div>
      </section>

    </div>`;

  const cleanups = [];

  // --- ruta en zigzag: 1→2→3, baja, 6←5←4 … así la línea nunca se corta ------
  const layoutPath = () => el.querySelectorAll('.path--main').forEach(layoutOne);
  const layoutOne = (pathEl) => {
    const cols = innerWidth > 1020 ? 3 : innerWidth > 720 ? 2 : 1;
    const steps = [...pathEl.children];
    pathEl.style.setProperty('--cols', cols);
    steps.forEach((li, i) => {
      const row = Math.floor(i / cols);
      const pos = i % cols;
      const reversed = row % 2 === 1;
      li.style.gridRow = String(row + 1);
      li.style.gridColumn = String((reversed ? cols - 1 - pos : pos) + 1);
      const last = i === steps.length - 1;
      const rowEnd = pos === cols - 1;
      li.dataset.next = last ? '' : cols === 1 || rowEnd ? 'down' : reversed ? 'left' : 'right';
      const nextTramo = steps[i + 1]?.dataset.tramo;
      if (nextTramo) li.style.setProperty('--tramo-next', `var(--tramo-${nextTramo})`);
      if (last) delete li.dataset.next;
    });
  };
  layoutPath();
  addEventListener('resize', layoutPath);
  cleanups.push(() => removeEventListener('resize', layoutPath));
  const picker = createDatasetPicker({ datasets, store, variant: 'cards' });
  el.querySelector('.dataset-slot').append(picker.el);
  cleanups.push(picker.destroy, setupReveal(el), setupParallax(el), setupGlassPointer(el));

  // --- tarjeta de consulta en vivo (usa la base real) ------------------------
  const queryCard = el.querySelector('.hero__query');
  const renderQueryCard = () => {
    const dataset = getDataset(store.get().datasetId);
    const sql = dataset.examples.where;
    queryCard.querySelector('.query-card__name').textContent = `${dataset.id}.db`;
    queryCard.querySelector('.query-card__sql').innerHTML = highlightSql(sql);
    const box = queryCard.querySelector('.query-card__result');
    if (!store.get().dbReady) {
      box.innerHTML = `<p class="muted small">${t('common.app.loading')}</p>`;
      return;
    }
    const { ok, results } = db.query(sql);
    const res = ok && results[0];
    if (!res) return;
    const shown = res.rows.slice(0, 4);
    box.innerHTML = `
      <table class="mini-table"><thead><tr>${res.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
      <tbody>${shown.map((r, i) => `<tr style="--d:${i * 90}ms">${r.map((v) => `<td>${formatCell(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="query-card__foot">${icon('check', { size: 14 })} ${t('home.rowsMatch', { n: res.rows.length })}</p>`;
  };
  renderQueryCard();

  // --- orden de ejecución: código (orden escrito) <-> árbol (orden real) ------
  const order = el.querySelector('.xorder');
  const renderCode = () => {
    const rel = relationsOf(getDataset(store.get().datasetId))[0];
    const tables = { child: rel.from.table, parent: rel.to.table };
    const words = { condition: t('home.xorder.condition'), column: t('home.xorder.column'), columns: t('home.xorder.columns') };
    order.querySelector('.xcode').innerHTML = [...EXECUTION_ORDER]
      .sort((a, b) => a.written - b.written)
      .map((s) => `<span class="xcode__line" data-step="${s.id}"><b class="xcode__n">${EXECUTION_ORDER.indexOf(s) + 1}</b><code>${highlightSql(s.code(tables, words))}</code></span>`)
      .join('');
  };
  renderCode();
  const hot = (id) => order.querySelectorAll('[data-step]').forEach((n) => n.classList.toggle('is-hot', n.dataset.step === id));
  const onHot = (e) => hot(e.target.closest('[data-step]')?.dataset.step);
  order.addEventListener('pointerover', onHot);
  order.addEventListener('focusin', onHot);
  order.addEventListener('pointerleave', () => hot(null));

  let hero = null;
  let wordsFromDataset = () => [];
  // Nos suscribimos ANTES de cualquier await para no perder el aviso de "base lista".
  cleanups.push(
    store.subscribe((s, prev) => {
      if (s.datasetId !== prev.datasetId) hero?.setWords(wordsFromDataset(getDataset(s.datasetId)));
      if (s.dbVersion !== prev.dbVersion || s.datasetId !== prev.datasetId) renderQueryCard();
      if (s.datasetId !== prev.datasetId) renderCode();
    }),
  );

  // --- 3D (decorativo; se carga después de pintar el contenido) --------------
  const canvas = el.querySelector('.hero__canvas');
  const [{ createHero3D, wordsFromDataset: toWords }] = await Promise.all([
    import('./hero3d.js'),
    Promise.all(['64px Anton', '54px "Permanent Marker"', '48px "JetBrains Mono Variable"'].map((f) => document.fonts?.load(f))).catch(() => {}),
  ]);
  wordsFromDataset = toWords;
  if (el.contains(canvas)) {
    hero = createHero3D(canvas, {
      reducedMotion: prefersReducedMotion(),
      small: isSmallScreen(),
      words: wordsFromDataset(getDataset(store.get().datasetId)),
    });
  }


  return () => {
    cleanups.forEach((fn) => fn());
    hero?.destroy();
  };
}
