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

const node = (s) => {
  const n = EXECUTION_ORDER.indexOf(s) + 1;
  return `<div class="xnode${s.id === 'select' ? ' xnode--select' : ''}" data-step="${s.id}" tabindex="0">
      <span class="xnode__n">${n}</span><code class="xnode__kw">${s.keyword}</code><span class="xnode__text">${s.text}</span>
    </div>`;
};

export async function mount(el, { store, db, datasets, getDataset }) {
  const path = modules.filter((m) => m.route !== '/').sort((a, b) => a.order - b.order);

  el.innerHTML = `
    <div class="home">
      <section class="hero">
        <canvas class="hero__canvas" aria-hidden="true"></canvas>
        <div class="hero__paint" aria-hidden="true">
          <div class="hero__splat" data-parallax="0.12">${splatSvg({ seed: 42, size: 560, drips: 6, droplets: 60 })}</div>
        </div>
        <div class="hero__fade" aria-hidden="true"></div>
        <div class="hero__content">
          <span class="chip chip--neon" data-reveal>${icon('database', { size: 14 })} SQLite real, dentro de tu navegador</span>
          <h1 class="hero__title" data-reveal><span>Aprende SQL</span> <em>viéndolo</em></h1>
          <p class="hero__lead" data-reveal>Escribe una consulta y mira cómo las filas se filtran, se ordenan, se agrupan y se unen en vivo. Todo explicado en español, con datos que sí dan ganas de consultar.</p>
          <div class="hero__ctas" data-reveal>
            <a class="btn btn--primary" href="#${path[0]?.route ?? '/'}">Empezar la ruta ${icon('arrow', { size: 18 })}</a>
            <a class="btn btn--ghost" href="#/consultas">Ir directo a las consultas</a>
          </div>
        </div>
        <aside class="hero__query glass" data-reveal="200" aria-label="Consulta de ejemplo">
          <div class="query-card__bar"><i></i><i></i><i></i><span class="query-card__name"></span></div>
          <pre class="query-card__sql"></pre>
          <div class="query-card__result"></div>
        </aside>
        <a class="hero__scroll" href="#datos" aria-label="Bajar a elegir datos"><span></span></a>
      </section>

      <section class="section section--band" id="datos">
        <header class="section__head" data-reveal>
          <span class="eyebrow">Paso 0</span>
          <h2>Elige con qué datos aprender</h2>
          <p class="muted">Todos los ejercicios funcionan con cualquiera de los tres. Puedes cambiarlo cuando quieras desde la barra superior.</p>
        </header>
        <div class="dataset-slot" data-reveal></div>
      </section>

      <section class="section">
        <header class="section__head" data-reveal>
          <span class="eyebrow">La ruta</span>
          <h2>Desde qué es una tabla hasta los JOIN, paso a paso</h2>
        </header>
        <ol class="path">
          ${path
            .map(
              (m, i) => `
            <li class="path__step" data-reveal="${i * 80}">
              <span class="path__node" aria-hidden="true">${i + 1}</span>
              <a class="path__card glass" href="#${m.route}">
                <span class="path__icon">${icon(m.icon, { size: 22 })}</span>
                <span class="path__title">${escapeHtml(m.title)}${m.status === 'soon' ? '<span class="tag">Próximamente</span>' : ''}</span>
                <span class="path__summary">${escapeHtml(m.summary)}</span>
              </a>
            </li>`,
            )
            .join('')}
        </ol>
      </section>

      <section class="section section--order section--light">
        <div class="section__bg" data-parallax="-0.12" aria-hidden="true"><span class="orb orb--c"></span></div>
        <header class="section__head" data-reveal>
          <span class="eyebrow">Un secreto</span>
          <h2>SQL no lee tu consulta en el orden en que la escribes</h2>
          <p class="muted">Escribes SELECT primero, pero la base de datos empieza por FROM. Entender este orden explica casi todos los errores de principiante.</p>
        </header>
        <div class="xorder" data-reveal>
          <div class="xorder__code">
            <h3 class="xorder__label">Así la escribes</h3>
            <pre class="xcode" aria-label="Consulta de ejemplo"></pre>
            <p class="xorder__note">El número de cada línea es su turno real. Pasa el cursor por una línea o por el árbol para ver su pareja.</p>
          </div>
          <div class="xorder__tree">
            <h3 class="xorder__label">Así la ejecuta SQL</h3>
            <div class="xtree">
              <div class="xtree__leaves">${EXECUTION_ORDER.filter((s) => s.branch).map(node).join('')}</div>
              <ol class="xtree__trunk">
                ${EXECUTION_ORDER.filter((s) => !s.branch).map((s) => `<li>${node(s)}</li>`).join('')}
                <li><div class="xnode xnode--result">${icon('table', { size: 16 })}<span>Resultado</span></div></li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <footer class="footer">
        <p>Hecho para aprender jugando. Los datos son aproximados y solo con fines didácticos.</p>
      </footer>
    </div>`;

  const cleanups = [];
  const picker = createDatasetPicker({ datasets, store, variant: 'cards' });
  el.querySelector('.dataset-slot').append(picker.el);
  cleanups.push(picker.destroy, setupReveal(el), setupParallax(el), setupGlassPointer(el));

  // --- tarjeta de consulta en vivo (usa la base real) ------------------------
  const queryCard = el.querySelector('.hero__query');
  const renderQueryCard = () => {
    const dataset = getDataset(store.get().datasetId);
    const sql = dataset.examples.where;
    queryCard.querySelector('.query-card__name').textContent = `${dataset.name.toLowerCase()}.db`;
    queryCard.querySelector('.query-card__sql').innerHTML = highlightSql(sql);
    const box = queryCard.querySelector('.query-card__result');
    if (!store.get().dbReady) {
      box.innerHTML = '<p class="muted small">Cargando SQLite…</p>';
      return;
    }
    const { ok, results } = db.query(sql);
    const res = ok && results[0];
    if (!res) return;
    const shown = res.rows.slice(0, 4);
    box.innerHTML = `
      <table class="mini-table"><thead><tr>${res.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
      <tbody>${shown.map((r, i) => `<tr style="--d:${i * 90}ms">${r.map((v) => `<td>${formatCell(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="query-card__foot">${icon('check', { size: 14 })} ${res.rows.length} filas cumplen la condición</p>`;
  };
  renderQueryCard();

  // --- orden de ejecución: código (orden escrito) <-> árbol (orden real) ------
  const order = el.querySelector('.xorder');
  const renderCode = () => {
    const rel = relationsOf(getDataset(store.get().datasetId))[0];
    const tables = { child: rel.from.table, parent: rel.to.table };
    order.querySelector('.xcode').innerHTML = [...EXECUTION_ORDER]
      .sort((a, b) => a.written - b.written)
      .map((s) => `<span class="xcode__line" data-step="${s.id}"><b class="xcode__n">${EXECUTION_ORDER.indexOf(s) + 1}</b><code>${highlightSql(s.code(tables))}</code></span>`)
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
