/**
 * Módulo 3: JOIN animado.
 * Dos tablas lado a lado, líneas neón entre las filas que coinciden y el resultado real de SQLite.
 */
import './joins.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { formatCell } from '../../ui/components/dataTable.js';
import { createConnectorLayer } from '../../ui/effects/connectors.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { JOIN_TYPES, joinSummary } from '../../core/sql/joins.js';
import { relationsOf } from '../../core/dataset/schema.js';

let vennSeq = 0;
const short = (name) => (name.length > 11 ? `${name.slice(0, 10)}…` : name);
/** Diagrama de Venn con el nombre de cada tabla y el área que entra en el resultado. */
function venn(type, leftName, rightName) {
  const { keepLeft, keepRight } = JOIN_TYPES[type];
  const id = `venn-${vennSeq++}`;
  return `<svg class="venn" viewBox="0 0 200 118" aria-hidden="true">
    <defs><clipPath id="${id}"><circle cx="76" cy="52" r="44"/></clipPath></defs>
    ${keepLeft ? '<circle cx="76" cy="52" r="44" class="venn__fill"/>' : ''}
    ${keepRight ? '<circle cx="124" cy="52" r="44" class="venn__fill"/>' : ''}
    <circle cx="124" cy="52" r="44" class="venn__fill venn__fill--both" clip-path="url(#${id})"/>
    <circle cx="76" cy="52" r="44" class="venn__ring"/><circle cx="124" cy="52" r="44" class="venn__ring"/>
    <text x="50" y="56" class="venn__in" text-anchor="middle">${keepLeft ? 'sin pareja' : ''}</text>
    <text x="100" y="56" class="venn__in venn__in--both" text-anchor="middle">parejas</text>
    <text x="150" y="56" class="venn__in" text-anchor="middle">${keepRight ? 'sin pareja' : ''}</text>
    <text x="62" y="112" class="venn__name" text-anchor="middle">${short(leftName)}</text>
    <text x="138" y="112" class="venn__name" text-anchor="middle">${short(rightName)}</text>
  </svg>`;
}

const aliasFor = (a, b) => (a[0] === b[0] ? [a.slice(0, 2), b.slice(0, 2)] : [a[0], b[0]]);

export function mount(el, { store, db, getDataset }) {
  let type = 'INNER';
  let swapped = false;
  let layer = null;

  function setup() {
    const ds = getDataset(store.get().datasetId);
    const rel = relationsOf(ds)[0];
    const child = ds.tables.find((t) => t.name === rel.from.table);
    const parent = ds.tables.find((t) => t.name === rel.to.table);
    const sideChild = { table: child, key: rel.from.column, label: child.labelColumn };
    const sideParent = { table: parent, key: rel.to.column, label: parent.labelColumn };
    const [L, R] = swapped ? [sideParent, sideChild] : [sideChild, sideParent];
    [L.alias, R.alias] = aliasFor(L.table.name, R.table.name);
    return { ds, L, R };
  }

  function render() {
    const { ds, L, R } = setup();
    const summary = joinSummary(L.table.rows.map((r) => r[L.key]), R.table.rows.map((r) => r[R.key]), type);
    const spec = JOIN_TYPES[type];
    const cols = [`${L.alias}.${L.label}`, `${L.alias}.${L.key}`, `${R.alias}.${R.key}`, `${R.alias}.${R.label}`];
    const on = `${L.alias}.${L.key} = ${R.alias}.${R.key}`;
    const displaySql = `SELECT ${cols.join(', ')}\nFROM ${L.table.name} ${L.alias}\n${spec.label} ${R.table.name} ${R.alias}\n  ON ${on};`;
    const res = db.query(`SELECT ${L.alias}.id AS __l, ${R.alias}.id AS __r, ${cols.join(', ')} FROM ${L.table.name} ${L.alias} ${spec.label} ${R.table.name} ${R.alias} ON ${on}`);
    const result = res.ok ? res.results[0] ?? { columns: ['__l', '__r', ...cols], rows: [] } : null;

    const status = (side, i) => {
      const matched = side === 'L' ? summary.leftMatched.has(i) : summary.rightMatched.has(i);
      if (matched) return 'is-match';
      const kept = side === 'L' ? spec.keepLeft : spec.keepRight;
      return kept ? 'is-kept' : 'is-dropped';
    };
    // La columna llave queda pegada al hueco central, donde nacen las líneas.
    const sideTable = (side, s) => {
      const order = side === 'L' ? [s.label, s.key] : [s.key, s.label];
      const mandatory = side === 'L' ? spec.keepLeft : spec.keepRight;
      return `<div class="join-side${mandatory ? ' is-mandatory' : ''}" data-side="${side}">
        <h3 class="join-side__name"><code>${s.table.name}</code> <span class="muted small">${side === 'L' ? 'izquierda' : 'derecha'}</span>${mandatory ? '<span class="must">se conservan todas sus filas</span>' : ''}</h3>
        <div class="table-wrap join-table"><table class="data-table">
          <thead><tr>${order.map((c) => `<th>${c}${c === s.key ? `<i class="key ${s.table.columns.find((x) => x.name === c)?.pk ? 'key--pk">PK' : 'key--fk">FK'}</i>` : ''}</th>`).join('')}</tr></thead>
          <tbody>${s.table.rows
            .map((r, i) => `<tr data-side="${side}" data-id="${r.id}" data-i="${i}" class="${status(side, i)}" tabindex="0">${order
              .map((c) => `<td class="${c === s.key ? 'is-key' : 'is-label'}">${formatCell(r[c])}</td>`)
              .join('')}</tr>`)
            .join('')}</tbody>
        </table></div>
      </div>`;
    };

    const leftOrph = summary.leftOrphans.length;
    const rightOrph = summary.rightOrphans.length;
    const fate = (keep) => (keep ? '<span class="t-kept">se conservan</span> (lo que falta se rellena con NULL)' : '<span class="t-drop">se descartan</span>');
    const steps = [
      `SQL compara cada fila de <code>${L.table.name}</code> con cada fila de <code>${R.table.name}</code> usando la condición <code>ON ${escapeHtml(on)}</code>.`,
      `Encuentra <b>${summary.links.length} parejas</b>: cada pareja es una fila del resultado.`,
      leftOrph ? `${leftOrph} fila(s) de <code>${L.table.name}</code> no tienen pareja: ${fate(spec.keepLeft)}.` : `Todas las filas de <code>${L.table.name}</code> tienen pareja.`,
      rightOrph ? `${rightOrph} fila(s) de <code>${R.table.name}</code> no tienen pareja: ${fate(spec.keepRight)}.` : `Todas las filas de <code>${R.table.name}</code> tienen pareja.`,
    ];
    const sum = [
      `<span class="eq eq--match">${summary.links.length} parejas</span>`,
      spec.keepLeft && leftOrph ? `<span class="eq__op">+</span><span class="eq eq--kept">${leftOrph} de la izquierda</span>` : '',
      spec.keepRight && rightOrph ? `<span class="eq__op">+</span><span class="eq eq--kept">${rightOrph} de la derecha</span>` : '',
      `<span class="eq__op">=</span><span class="eq eq--total">${summary.rows} filas</span>`,
    ].join('');

    el.innerHTML = `
      <section class="page joins" data-join="${type}">
        <header class="page-head">
          <span class="eyebrow">Módulo 3</span>
          <h1>JOIN: unir dos tablas</h1>
          <p class="lead">Un JOIN junta filas de dos tablas cuando una columna coincide. Las líneas muestran qué filas se emparejan. Cambia el tipo de JOIN y mira qué filas sobreviven.</p>
        </header>

        <div class="join-types" role="radiogroup" aria-label="Tipo de JOIN">
          ${Object.entries(JOIN_TYPES).map(([id, t]) => `
            <button type="button" role="radio" class="join-type glass" data-type="${id}" aria-checked="${id === type}">
              ${venn(id, L.table.name, R.table.name)}<span class="join-type__label">${t.label}</span><span class="join-type__short">${t.short}</span>
            </button>`).join('')}
        </div>

        <div class="join-story glass">
          <div class="join-story__what">
            <h2 class="join-story__title">${spec.label}</h2>
            <p>${spec.text}</p>
          </div>
          <div class="join-story__how">
            <h3 class="join-story__sub">Paso a paso con estos datos</h3>
            <ol class="join-steps">${steps.map((t) => `<li><span>${t}</span></li>`).join('')}</ol>
            <div class="eqline" aria-label="Cuenta del resultado">${sum}</div>
          </div>
        </div>

        <div class="join-toolbar">
          <ul class="join-legend" aria-label="Cómo leer las tablas">
            <li><span class="lg lg--match"><i></i></span>Con pareja (unida por una línea)</li>
            ${spec.keepLeft || spec.keepRight ? '<li><span class="lg lg--kept">NULL</span>Sin pareja, pero se conserva</li>' : ''}
            ${spec.keepLeft && spec.keepRight ? '' : '<li><span class="lg lg--drop">abc</span>Sin pareja, se descarta</li>'}
          </ul>
          <button type="button" class="btn btn--ghost btn--sm" data-swap>${icon('sort', { size: 14 })} Intercambiar tablas</button>
        </div>

        <div class="join-board glass">
          ${sideTable('L', L)}
          <div class="join-gap" aria-hidden="true"></div>
          ${sideTable('R', R)}
        </div>

        <div class="join-bottom">
          <section class="block">
            <h2 class="block__title">${icon('database', { size: 18 })} La consulta</h2>
            <pre class="code-block glass">${highlightSql(displaySql)}</pre>
          </section>
          <section class="block">
            <h2 class="block__title">${icon('check', { size: 18 })} Resultado <span class="muted small">${result ? `${result.rows.length} filas` : ''}</span></h2>
            ${result ? `<div class="table-wrap join-result"><table class="data-table">
              <thead><tr>${result.columns.slice(2).map((c, i) => `<th class="${i < 2 ? 'from-l' : 'from-r'}">${escapeHtml(cols[i])}</th>`).join('')}</tr></thead>
              <tbody>${result.rows.map(([l, r, ...vals], i) => `<tr data-l="${l ?? ''}" data-r="${r ?? ''}" class="${l != null && r != null ? 'is-match' : 'is-kept'}" style="--d:${i * 35}ms">${vals.map((v) => `<td>${formatCell(v)}</td>`).join('')}</tr>`).join('')}</tbody>
            </table></div>` : `<p class="error-box">${escapeHtml(res.error)}</p>`}
          </section>
        </div>
      </section>`;

    layer?.destroy();
    const board = el.querySelector('.join-board');
    layer = createConnectorLayer(board);
    const keyCell = (side, i) => board.querySelector(`tr[data-side="${side}"][data-i="${i}"] .is-key`);
    layer.draw(summary.links.map(([li, ri]) => ({
      from: keyCell('L', li), to: keyCell('R', ri), id: `${L.table.rows[li].id}-${R.table.rows[ri].id}`,
    })));
    // Si las tablas tienen scroll propio, las líneas se recalculan al desplazarse.
    board.querySelectorAll('.table-wrap').forEach((w) => w.addEventListener('scroll', layer.redraw, { passive: true }));
  }

  // Resaltado cruzado: tabla izquierda ↔ líneas ↔ tabla derecha ↔ resultado.
  function focus(l, r) {
    el.querySelectorAll('.is-hot').forEach((n) => n.classList.remove('is-hot'));
    const board = el.querySelector('.join-board');
    board?.classList.toggle('has-focus', l != null || r != null);
    if (l == null && r == null) return;
    const sel = [];
    if (l != null) sel.push(`tr[data-side="L"][data-id="${l}"]`, `.join-result tr[data-l="${l}"]`, `.connector[data-id^="${l}-"]`);
    if (r != null) sel.push(`tr[data-side="R"][data-id="${r}"]`, `.join-result tr[data-r="${r}"]`, `.connector[data-id$="-${r}"]`);
    el.querySelectorAll(sel.join(',')).forEach((n) => n.classList.add('is-hot'));
    // la pareja de la fila también se ilumina
    el.querySelectorAll('.connector.is-hot').forEach((c) => {
      const [a, b] = c.dataset.id.split('-');
      el.querySelectorAll(`tr[data-side="L"][data-id="${a}"], tr[data-side="R"][data-id="${b}"]`).forEach((n) => n.classList.add('is-hot'));
    });
  }
  const onOver = (e) => {
    const tr = e.target.closest('tr');
    if (!tr) return focus(null, null);
    if (tr.dataset.side) return tr.dataset.side === 'L' ? focus(tr.dataset.id, null) : focus(null, tr.dataset.id);
    if (tr.closest('.join-result')) {
      const l = tr.dataset.l || null, r = tr.dataset.r || null;
      return l && r ? focus(l, null) : focus(l, r);
    }
    focus(null, null);
  };
  const onClick = (e) => {
    const typeBtn = e.target.closest('[data-type]');
    if (typeBtn) { type = typeBtn.dataset.type; render(); return; }
    if (e.target.closest('[data-swap]')) { swapped = !swapped; render(); }
  };
  el.addEventListener('pointerover', onOver);
  el.addEventListener('focusin', onOver);
  el.addEventListener('click', onClick);

  const ready = () => (store.get().dbReady ? render() : (el.innerHTML = '<div class="page"><p class="muted">Cargando SQLite…</p></div>'));
  ready();
  const off = store.subscribe((s, prev) => (s.dbVersion !== prev.dbVersion || s.dbReady !== prev.dbReady) && ready());
  return () => {
    off();
    layer?.destroy();
    el.removeEventListener('pointerover', onOver);
    el.removeEventListener('focusin', onOver);
    el.removeEventListener('click', onClick);
  };
}
