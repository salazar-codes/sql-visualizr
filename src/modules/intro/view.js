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

const TYPE_TEXT = { INTEGER: 'número entero', REAL: 'número decimal', TEXT: 'texto' };

function concepts(ds, child, parent, rel, sample) {
  const fk = rel.from.column;
  const label = sample?.[child.labelColumn];
  const numCol = child.columns.find((c) => c.type !== 'TEXT' && !c.pk && !c.fk)?.name ?? child.columns[1].name;
  return [
    {
      id: 'tabla', name: 'Tabla', icon: 'table',
      text: `Una <b>tabla</b> guarda un solo tipo de cosa. Este set tiene dos: <code>${child.name}</code> (${child.rows.length} filas) y <code>${parent.name}</code> (${parent.rows.length} filas). Se parece a una hoja de cálculo, pero con reglas estrictas.`,
      more: `Piénsalo como un cajón con etiqueta: en <code>${parent.name}</code> solo hay ${parent.name}, nunca otra cosa. Separar los datos en tablas evita repetir información: los datos de cada fila de <code>${parent.name}</code> se escriben una sola vez y las demás tablas solo los señalan.`,
      sql: `SELECT * FROM ${parent.name};`,
    },
    {
      id: 'fila', name: 'Fila', icon: 'layers',
      text: `Cada <b>fila</b> (o registro) es UNA cosa concreta. La fila resaltada es «${escapeHtml(label)}». Toca otra fila para cambiarla.`,
      more: 'Todas las filas de una tabla tienen la misma forma (las mismas columnas), pero distintos valores. Cuando una consulta «filtra», lo que hace es quedarse con algunas filas y descartar otras.',
      sql: `SELECT * FROM ${child.name} WHERE id = ${sample?.id ?? 1};`,
    },
    {
      id: 'columna', name: 'Columna', icon: 'sort',
      text: `Cada <b>columna</b> (o campo) es un dato que tienen todas las filas. Por ejemplo, <code>${numCol}</code>: cada fila tiene su propio valor.`,
      more: 'Si la fila es «una cosa», la columna es «una pregunta» que le haces a todas: ¿cuál es tu nombre?, ¿cuánto mides? Con SELECT eliges qué columnas quieres ver.',
      sql: `SELECT ${child.labelColumn}, ${numCol} FROM ${child.name};`,
      column: numCol,
    },
    {
      id: 'tipo', name: 'Tipo de dato', icon: 'bulb',
      text: `Cada columna tiene un <b>tipo</b>: ${[...new Set(child.columns.map((c) => c.type))].map((t) => `<code>${t}</code> (${TYPE_TEXT[t] ?? t})`).join(', ')}. <code>NULL</code> no es un tipo: significa «aquí no hay dato».`,
      more: 'El tipo decide qué puedes hacer con el dato: con números puedes sumar, promediar o comparar con &gt; y &lt;; con texto puedes buscar palabras. Por eso no se mezclan tipos en una columna.',
      sql: `SELECT ${child.labelColumn}, typeof(${numCol}) AS tipo FROM ${child.name};`,
    },
    {
      id: 'pk', name: 'Llave primaria', icon: 'target',
      text: `La <b>llave primaria</b> (PK) identifica cada fila y nunca se repite. Aquí es <code>id</code> en ambas tablas: no hay dos ${child.name} con el mismo id.`,
      more: 'Es como el número de documento de una persona: dos personas pueden llamarse igual, pero su número es único. Gracias a la PK siempre puedes señalar UNA fila exacta.',
      sql: `SELECT id, ${child.labelColumn} FROM ${child.name};`,
    },
    {
      id: 'fk', name: 'Llave foránea', icon: 'arrow',
      text: `La <b>llave foránea</b> (FK) es una columna que apunta a la PK de otra tabla: <code>${child.name}.${fk}</code> → <code>${parent.name}.${rel.to.column}</code>. Toca una fila para ver a quién apunta.`,
      more: `En vez de copiar todos los datos de ${parent.name} dentro de cada fila, se guarda solo su número (id). Es como escribir «ver página 12» en lugar de copiar la página entera.`,
      sql: `SELECT ${child.labelColumn}, ${fk} FROM ${child.name};`,
    },
    {
      id: 'relacion', name: 'Relación', icon: 'join',
      text: `Gracias a las llaves, las tablas se <b>relacionan</b>: una fila de <code>${parent.name}</code> puede tener muchas filas en <code>${child.name}</code> (relación «uno a muchos»). Si la FK es <code>NULL</code>, la fila no apunta a nadie.`,
      more: 'Las líneas muestran cada conexión. Para juntar las dos tablas en un solo resultado se usa JOIN, que tiene su propio módulo más adelante.',
      sql: `SELECT c.${child.labelColumn}, p.${parent.labelColumn}\nFROM ${child.name} c\nJOIN ${parent.name} p ON c.${fk} = p.${rel.to.column};`,
    },
  ];
}

export function mount(el, { store, getDataset, navigate }) {
  let conceptId = 'tabla';
  const visited = new Set(['tabla']);
  let selectedId = null;
  let layer = null;

  const render = () => {
    // Re-render completo: guardamos el scroll de la página y de cada tabla para que nada "salte"
    const pageY = scrollY;
    const wraps = [...el.querySelectorAll('.schema-table')].map((t) => {
      const w = t.querySelector('.table-wrap');
      return [t.dataset.role, w.scrollLeft, w.scrollTop];
    });
    const ds = getDataset(store.get().datasetId);
    const rel = relationsOf(ds)[0];
    const child = ds.tables.find((t) => t.name === rel.from.table);
    const parent = ds.tables.find((t) => t.name === rel.to.table);
    if (selectedId === null || !child.rows.some((r) => r.id === selectedId)) selectedId = child.rows.find((r) => r[rel.from.column] !== null)?.id;
    const sample = child.rows.find((r) => r.id === selectedId);
    const list = concepts(ds, child, parent, rel, sample);
    const concept = list.find((c) => c.id === conceptId) ?? list[0];
    const idx = list.indexOf(concept);
    visited.add(concept.id);
    const HIGHLIGHT = {
      tabla: 'Cada recuadro es una tabla.',
      fila: 'La fila resaltada es un solo registro. Toca otra para cambiarla.',
      columna: 'La columna resaltada tiene un valor en cada fila.',
      tipo: 'Debajo del nombre de cada columna está su tipo.',
      pk: 'La columna id (PK) de cada tabla está resaltada.',
      fk: 'La línea va de la FK de la fila elegida a la fila que señala en la otra tabla.',
      relacion: 'Cada línea es una conexión. Las filas apagadas no tienen pareja.',
    };

    // Orden de lectura: PK, FK y luego el resto, para que la llave foránea siempre se vea
    const ordered = (t) => [...t.columns.filter((c) => c.pk), ...t.columns.filter((c) => c.fk && !c.pk), ...t.columns.filter((c) => !c.pk && !c.fk)];
    const table = (t, role) => `
      <div class="schema-table" data-role="${role}">
        <h3 class="schema-table__name">${icon('table', { size: 16 })}<code>${t.name}</code><span class="muted small">${t.rows.length} filas</span></h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>${ordered(t)
              .map((c) => `<th data-col="${c.name}" class="${c.pk ? 'is-pk' : ''} ${c.fk ? 'is-fk' : ''}">
                  ${c.name}${c.pk ? '<i class="key key--pk">PK</i>' : ''}${c.fk ? '<i class="key key--fk">FK</i>' : ''}
                  <span class="col-type">${c.type}</span></th>`)
              .join('')}</tr></thead>
            <tbody>${t.rows
              .map((r) => `<tr data-id="${r.id}" ${role === 'child' ? 'tabindex="0"' : ''}>${ordered(t).map((c) => `<td data-col="${c.name}">${formatCell(r[c.name])}</td>`).join('')}</tr>`)
              .join('')}</tbody>
          </table>
        </div>
      </div>`;

    el.innerHTML = `
      <section class="page intro" data-concept="${concept.id}">
        <header class="page-head">
          <span class="eyebrow">Módulo 1</span>
          <h1>¿Qué es una base de datos relacional?</h1>
          <p class="lead">Una base de datos relacional guarda la información en <b>tablas</b> que se conectan entre sí mediante <b>llaves</b>. Toca cada concepto y míralo sobre los datos reales de «${escapeHtml(ds.name)}».</p>
        </header>

        <ol class="concepts" role="tablist" aria-label="Ruta de conceptos">
          ${list.map((c, i) => `<li class="concept-step${visited.has(c.id) ? ' is-visited' : ''}" style="--i:${i}">
            <button type="button" role="tab" class="concept-chip" data-concept="${c.id}" aria-selected="${c.id === concept.id}">
              <span class="concept-chip__n">${visited.has(c.id) && c.id !== concept.id ? icon('check', { size: 14 }) : i + 1}</span>
              <span class="concept-chip__name">${c.name}</span>
            </button></li>`).join('')}
        </ol>

        <div class="concept-card glass" role="tabpanel">
          <span class="concept-card__step">Paso ${idx + 1} de ${list.length}</span>
          <h2 class="concept-card__title">${icon(concept.icon, { size: 22 })}${concept.name}</h2>
          <p>${concept.text}</p>
          <p class="concept-card__more">${concept.more}</p>
          <div class="try">
            <span class="try__label">SQL</span>
            <pre class="try__code">${highlightSql(concept.sql)}</pre>
            <button type="button" class="btn btn--primary btn--sm try__btn" data-try>Abrir en Consultas ${icon('arrow', { size: 16 })}</button>
          </div>
          <div class="concept-card__nav">
            <button type="button" class="btn btn--ghost btn--sm" data-step="-1" ${idx === 0 ? 'disabled' : ''}><span class="flip">${icon('arrow', { size: 16 })}</span> Anterior</button>
            <button type="button" class="btn btn--ghost btn--sm" data-step="1" ${idx === list.length - 1 ? 'disabled' : ''}>Siguiente: ${list[idx + 1]?.name ?? ''} ${icon('arrow', { size: 16 })}</button>
          </div>
        </div>

        <header class="intro__see">
          <h2>Así se ve</h2>
          <p class="muted">${HIGHLIGHT[concept.id]}</p>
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
