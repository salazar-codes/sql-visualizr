/**
 * Módulo 1: qué es una base de datos relacional.
 * Conceptos (tabla, fila, columna, tipo, PK, FK, relación) resaltados sobre las tablas reales.
 */
import './intro.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml, isSmallScreen } from '../../ui/dom.js';
import { formatCell } from '../../ui/components/dataTable.js';
import { createConnectorLayer } from '../../ui/effects/connectors.js';
import { relationsOf } from '../../core/dataset/schema.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { t, tx } from '../../i18n/index.js';

const META = [
  { id: 'tabla', icon: 'table', sql: (v) => `SELECT * FROM ${v.parent};` },
  { id: 'fila', icon: 'layers', sql: (v) => `SELECT * FROM ${v.child} WHERE id = ${v.sampleId};` },
  { id: 'columna', icon: 'sort', sql: (v) => `SELECT ${v.labelCol}, ${v.numCol} FROM ${v.child};` },
  { id: 'tipo', icon: 'bulb', sql: (v) => `SELECT ${v.labelCol}, typeof(${v.numCol}) AS ${t('intro.typeAlias')} FROM ${v.child};` },
  { id: 'pk', icon: 'target', sql: (v) => `SELECT id, ${v.labelCol} FROM ${v.child};` },
  { id: 'fk', icon: 'arrow', sql: (v) => `SELECT ${v.labelCol}, ${v.fk} FROM ${v.child};` },
  { id: 'relacion', icon: 'join', sql: (v) => `SELECT c.${v.labelCol}, p.${v.parentLabel}\nFROM ${v.child} c\nJOIN ${v.parent} p ON c.${v.fk} = p.${v.parentKey};` },
];

/** Une la estructura (META) con los textos del idioma actual y los nombres reales del set. */
function concepts(child, parent, rel, sample) {
  const numCol = child.columns.find((c) => c.type !== 'TEXT' && !c.pk && !c.fk)?.name ?? child.columns[1].name;
  const v = {
    child: child.name, parent: parent.name, childRows: child.rows.length, parentRows: parent.rows.length,
    label: escapeHtml(sample?.[child.labelColumn]), numCol, fk: rel.from.column, parentKey: rel.to.column,
    labelCol: child.labelColumn, parentLabel: parent.labelColumn, sampleId: sample?.id ?? 1,
    types: [...new Set(child.columns.map((c) => c.type))].map((ty) => `<code>${ty}</code> (${t(`common.types.${ty}`)})`).join(', '),
  };
  return META.map((m) => {
    const k = `intro.concepts.${m.id}`;
    return { ...m, name: t(`${k}.name`), text: t(`${k}.text`, v), more: t(`${k}.more`, v), points: t(`${k}.points`, v), mistake: t(`${k}.mistake`, v), sqlNote: t(`${k}.sqlNote`, v), highlight: t(`${k}.highlight`), sql: m.sql(v), column: m.id === 'columna' ? numCol : undefined };
  });
}

export function mount(el, { store, getDataset, navigate, progress }) {
  let conceptId = 'tabla';
  const visited = new Set(['tabla']);
  let selectedId = null;
  let layer = null;

  const render = () => {
    // Re-render completo: guardamos el scroll de la página y de cada tabla para que nada "salte"
    const pageY = scrollY;
    const wraps = [...el.querySelectorAll('.schema-table')].map((tbl) => {
      const w = tbl.querySelector('.table-wrap');
      return [tbl.dataset.role, w.scrollLeft, w.scrollTop];
    });
    const ds = getDataset(store.get().datasetId);
    const rel = relationsOf(ds)[0];
    const child = ds.tables.find((tb) => tb.name === rel.from.table);
    const parent = ds.tables.find((tb) => tb.name === rel.to.table);
    if (selectedId === null || !child.rows.some((r) => r.id === selectedId)) selectedId = child.rows.find((r) => r[rel.from.column] !== null)?.id;
    const sample = child.rows.find((r) => r.id === selectedId);
    const list = concepts(child, parent, rel, sample);
    const concept = list.find((c) => c.id === conceptId) ?? list[0];
    const idx = list.indexOf(concept);
    visited.add(concept.id);
    progress?.mark('intro', concept.id);

    // Orden de lectura: PK, FK y luego el resto, para que la llave foránea siempre se vea
    const ordered = (tb) => [...tb.columns.filter((c) => c.pk), ...tb.columns.filter((c) => c.fk && !c.pk), ...tb.columns.filter((c) => !c.pk && !c.fk)];
    const table = (tb, role) => `
      <div class="schema-table" data-role="${role}">
        <h3 class="schema-table__name">${icon('table', { size: 16 })}<code>${tb.name}</code><span class="muted small">${t('intro.rows', { n: tb.rows.length })}</span></h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>${ordered(tb)
              .map((c) => `<th data-col="${c.name}" class="${c.pk ? 'is-pk' : ''} ${c.fk ? 'is-fk' : ''}">
                  ${c.name}${c.pk ? '<i class="key key--pk">PK</i>' : ''}${c.fk ? '<i class="key key--fk">FK</i>' : ''}
                  <span class="col-type">${c.type}</span></th>`)
              .join('')}</tr></thead>
            <tbody>${tb.rows
              .map((r) => `<tr data-id="${r.id}" ${role === 'child' ? 'tabindex="0"' : ''}>${ordered(tb).map((c) => `<td data-col="${c.name}">${formatCell(r[c.name])}</td>`).join('')}</tr>`)
              .join('')}</tbody>
          </table>
        </div>
      </div>`;

    el.innerHTML = `
      <section class="page intro" data-concept="${concept.id}">
        <header class="page-head">
          <span class="eyebrow">${t('intro.eyebrow')}</span>
          <h1>${t('intro.title')}</h1>
          <p class="lead">${t('intro.lead', { name: escapeHtml(tx(ds.name)) })}</p>
        </header>

        <ol class="concepts" role="tablist" aria-label="${t('intro.pathLabel')}">
          ${list.map((c, i) => `<li class="concept-step${visited.has(c.id) ? ' is-visited' : ''}" style="--i:${i}">
            <button type="button" role="tab" class="concept-chip" data-concept="${c.id}" aria-selected="${c.id === concept.id}">
              <span class="concept-chip__n">${visited.has(c.id) && c.id !== concept.id ? icon('check', { size: 14 }) : i + 1}</span>
              <span class="concept-chip__name">${c.name}</span>
            </button></li>`).join('')}
        </ol>

        <div class="concept-card glass" role="tabpanel">
          <span class="concept-card__step">${t('intro.step', { n: idx + 1, total: list.length })}</span>
          <h2 class="concept-card__title">${icon(concept.icon, { size: 22 })}${concept.name}</h2>
          <p class="concept-card__lead">${concept.text}</p>
          <div class="concept-card__grid">
            <aside class="concept-note concept-note--analogy">
              <h3>${icon('bulb', { size: 18 })} ${t('intro.labels.analogy')}</h3>
              <p>${concept.more}</p>
            </aside>
            <div class="concept-note concept-note--points">
              <h3>${icon('check', { size: 18 })} ${t('intro.labels.points')}</h3>
              <ul>${(Array.isArray(concept.points) ? concept.points : []).map((p) => `<li>${p}</li>`).join('')}</ul>
            </div>
          </div>
          <p class="concept-note concept-note--mistake"><b>${icon('x', { size: 16 })} ${t('intro.labels.mistake')}:</b> ${concept.mistake}</p>
          <div class="try">
            <span class="try__label">${t('intro.labels.sql')}</span>
            <p class="try__note">${concept.sqlNote}</p>
            <pre class="try__code">${highlightSql(concept.sql)}</pre>
            <button type="button" class="btn btn--primary btn--sm try__btn" data-try>${t('common.actions.tryInQueries')} ${icon('arrow', { size: 16 })}</button>
          </div>
          <div class="concept-card__nav">
            <button type="button" class="btn btn--ghost btn--sm" data-step="-1" ${idx === 0 ? 'disabled' : ''}><span class="flip">${icon('arrow', { size: 16 })}</span> ${t('intro.prev')}</button>
            <button type="button" class="btn btn--ghost btn--sm" data-step="1" ${idx === list.length - 1 ? 'disabled' : ''}>${t('intro.next', { name: list[idx + 1]?.name ?? '' })} ${icon('arrow', { size: 16 })}</button>
          </div>
        </div>

        <header class="intro__see">
          <h2>${t('intro.see')}</h2>
          <p class="muted">${concept.highlight}</p>
        </header>

        <div class="schema">
          ${table(child, 'child')}
          ${table(parent, 'parent')}
        </div>
      </section>`;

    const page = el.querySelector('.intro');
    const childEl = page.querySelector('[data-role="child"]');
    const parentEl = page.querySelector('[data-role="parent"]');

    // Resaltados según el concepto
    const mark = (nodes, cls) => nodes.forEach((n) => n?.classList.add(cls));
    const row = childEl.querySelector(`tr[data-id="${selectedId}"]`);
    const parentId = sample?.[rel.from.column];
    const parentRow = parentEl.querySelector(`tr[data-id="${parentId}"]`);
    if (['fila', 'fk'].includes(concept.id)) mark([row], 'is-selected');
    if (concept.id === 'fk') mark([parentRow], 'is-target');
    if (concept.id === 'columna') mark([...childEl.querySelectorAll(`[data-col="${concept.column}"]`)], 'is-col');
    if (concept.id === 'pk') mark([...page.querySelectorAll('[data-col="id"]')], 'is-col');
    if (concept.id === 'fk') mark([...childEl.querySelectorAll(`[data-col="${rel.from.column}"]`), ...parentEl.querySelectorAll('[data-col="id"]')], 'is-col');
    if (concept.id === 'tabla') mark([childEl, parentEl], 'is-table');

    // Líneas neón FK → PK (solo cuando las tablas están lado a lado)
    layer?.destroy();
    layer = createConnectorLayer(page.querySelector('.schema'));
    const sideBySide = !isSmallScreen() && innerWidth >= 1000;
    const links = [];
    const linkFor = (r, cls) => {
      const from = childEl.querySelector(`tr[data-id="${r.id}"] td[data-col="${rel.from.column}"]`);
      const to = parentEl.querySelector(`tr[data-id="${r[rel.from.column]}"] td[data-col="id"]`);
      if (from && to) links.push({ from, to, className: cls });
    };
    if (sideBySide && concept.id === 'fk' && sample?.[rel.from.column] != null) linkFor(sample, 'is-strong');
    if (sideBySide && concept.id === 'relacion') child.rows.filter((r) => r[rel.from.column] != null).forEach((r) => linkFor(r, ''));
    if (concept.id === 'relacion') {
      const used = new Set(child.rows.map((r) => r[rel.from.column]));
      child.rows.filter((r) => r[rel.from.column] == null).forEach((r) => mark([childEl.querySelector(`tr[data-id="${r.id}"]`)], 'is-orphan'));
      parent.rows.filter((r) => !used.has(r.id)).forEach((r) => mark([parentEl.querySelector(`tr[data-id="${r.id}"]`)], 'is-orphan'));
    }
    for (const [role, left, top] of wraps) {
      const w = page.querySelector(`[data-role="${role}"] .table-wrap`);
      if (w) { w.scrollLeft = left; w.scrollTop = top; }
    }
    if (scrollY !== pageY) scrollTo({ top: pageY, behavior: 'instant' });
    layer.draw(links);

    page.querySelector('[data-try]').addEventListener('click', () => navigate(`/consultas?q=${encodeURIComponent(concept.sql)}`));
  };

  // En móvil la ruta es un carril con scroll: mantenemos visible el paso activo
  const scrollActiveStep = () => {
    const chip = el.querySelector('.concept-chip[aria-selected="true"]');
    const rail = el.querySelector('.concepts');
    if (chip && rail && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: chip.offsetLeft - rail.clientWidth / 2 + chip.offsetWidth / 2, behavior: 'smooth' });
  };

  // Delegación de eventos: sobreviven a cada render
  const onClick = (e) => {
    const chip = e.target.closest('[data-concept]');
    if (chip?.classList.contains('concept-chip')) { conceptId = chip.dataset.concept; render(); scrollActiveStep(); return; }
    const stepBtn = e.target.closest('[data-step]');
    if (stepBtn && !stepBtn.disabled) {
      const ids = [...el.querySelectorAll('.concept-chip')].map((c) => c.dataset.concept);
      conceptId = ids[ids.indexOf(conceptId) + Number(stepBtn.dataset.step)] ?? conceptId;
      render();
      scrollActiveStep();
      return;
    }
    const tr = e.target.closest('[data-role="child"] tbody tr');
    if (tr) {
      selectedId = Number(tr.dataset.id);
      if (!['fila', 'fk'].includes(conceptId)) conceptId = 'fk';
      render();
      el.querySelector(`[data-role="child"] tr[data-id="${selectedId}"]`)?.focus({ preventScroll: true });
    }
  };
  const onKey = (e) => {
    if (e.key === 'Enter' && e.target.matches('[data-role="child"] tbody tr')) e.target.click();
  };
  el.addEventListener('click', onClick);
  el.addEventListener('keydown', onKey);

  render();
  const off = store.subscribe((s, prev) => s.datasetId !== prev.datasetId && (selectedId = null, render()));
  return () => {
    off();
    layer?.destroy();
    el.removeEventListener('click', onClick);
    el.removeEventListener('keydown', onKey);
  };
}
