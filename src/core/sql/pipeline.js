/**
 * Construye el "paso a paso" visual de una consulta de UNA tabla, siguiendo el orden
 * lógico de ejecución: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.
 *
 * No conoce sql.js: recibe `run(sql) -> { ok, results:[{columns, rows}], error }` (inyectado),
 * así que se prueba en Node con la misma base que usa el navegador.
 *
 * Dos modos de visualización:
 *  - 'rows':   cada fila de la tabla original se sigue hasta el final (consultas sin agrupar).
 *  - 'groups': después de agrupar, se sigue cada fila del resultado (GROUP BY, agregados o DISTINCT).
 */
import { splitClauses, buildSelect } from './clauses.js';
import { tokenize, significant, AGGREGATES } from './tokenizer.js';
import { splitTopLevel, splitAlias } from './explainer.js';

const RID = '__rid__';

const firstResult = (res) => (res.ok && res.results[0]) || { columns: [], rows: [] };

/** Columnas de la tabla base que aparecen en una expresión. */
function referencedColumns(expr, baseColumns) {
  const names = new Set(baseColumns.map((c) => c.toLowerCase()));
  const found = new Set();
  for (const t of significant(tokenize(expr))) {
    const v = t.value.replaceAll('"', '').toLowerCase();
    if (t.type === 'ident' && names.has(v)) found.add(baseColumns.find((c) => c.toLowerCase() === v));
  }
  return [...found];
}

/** Clave estable de una fila de resultado para emparejarla entre dos ejecuciones. */
const rowKey = (row) => JSON.stringify(row);

/** Para cada fila de `subset`, su índice en `all` (respeta duplicados). */
function matchRows(all, subset) {
  const pool = new Map();
  all.forEach((r, i) => {
    const k = rowKey(r);
    if (!pool.has(k)) pool.set(k, []);
    pool.get(k).push(i);
  });
  return subset.map((r) => pool.get(rowKey(r))?.shift() ?? -1);
}

export function analyzeQuery(sql) {
  const { clauses, flags, statement } = splitClauses(sql);
  const get = (type) => clauses.find((c) => c.type === type)?.body || '';
  const parts = {
    select: get('SELECT'), from: get('FROM'), where: get('WHERE'), groupBy: get('GROUP BY'),
    having: get('HAVING'), orderBy: get('ORDER BY'), limit: [get('LIMIT'), get('OFFSET') && `OFFSET ${get('OFFSET')}`].filter(Boolean).join(' '),
  };
  parts.distinct = /^DISTINCT\b/i.test(parts.select);
  if (parts.distinct) parts.select = parts.select.replace(/^DISTINCT\s+/i, '');

  let reason = null;
  if (!clauses.length || clauses[0].type !== 'SELECT') reason = 'La animación paso a paso funciona con consultas que empiezan con SELECT.';
  else if (!parts.from) reason = 'Falta la cláusula FROM: ¿de qué tabla salen los datos?';
  else if (flags.hasJoin || flags.hasComma) reason = 'Esta consulta usa varias tablas. Mírala animada en el módulo JOIN.';
  else if (flags.hasSubquery) reason = 'Las subconsultas todavía no se animan: abajo ves el resultado.';
  else if (flags.hasUnion) reason = 'UNION todavía no se anima: abajo ves el resultado.';
  else if (flags.multipleStatements) reason = 'Escribe una sola consulta a la vez.';

  const fromToks = significant(tokenize(parts.from));
  const table = fromToks[0]?.value.replaceAll('"', '');
  const alias = fromToks.length >= 2 ? fromToks.at(-1).value.replaceAll('"', '') : null;
  const ref = alias || table;
  const usesAggregate = significant(tokenize(parts.select)).some((t) => t.type === 'fn' && AGGREGATES.has(t.upper));
  const mode = parts.groupBy || usesAggregate || parts.distinct ? 'groups' : 'rows';

  return { statement, clauses, parts, table, ref, mode, supported: !reason, reason };
}

export function buildPipeline(sql, run) {
  const q = analyzeQuery(sql);
  const finalRes = run(q.statement || sql);
  const result = finalRes.ok ? firstResult(finalRes) : null;
  const out = { query: q, supported: q.supported, reason: q.reason, error: finalRes.ok ? null : finalRes.error, result, steps: [] };
  if (!q.supported || !finalRes.ok) return out;

  const { parts, ref } = q;
  const r = (s) => run(s);
  const ridExpr = `${ref}.rowid AS ${RID}`;

  // FROM: todas las filas de la tabla, con su rowid para poder seguirlas.
  const base = firstResult(r(`SELECT ${ridExpr}, * FROM ${parts.from}`));
  const baseColumns = base.columns.slice(1);
  const baseIds = base.rows.map((row) => row[0]);
  out.base = { columns: baseColumns, ids: baseIds, rows: base.rows.map((row) => row.slice(1)) };
  out.steps.push({ kind: 'from', clause: 'FROM', target: 'base', count: baseIds.length });

  // WHERE: qué filas pasan.
  let passIds = baseIds;
  if (parts.where) {
    const res = r(`SELECT ${ref}.rowid FROM ${parts.from} WHERE ${parts.where}`);
    passIds = firstResult(res).rows.map((row) => row[0]);
    out.steps.push({
      kind: 'where', clause: 'WHERE', target: 'base', passIds: new Set(passIds), count: passIds.length, total: baseIds.length,
      columns: referencedColumns(parts.where, baseColumns),
    });
  }

  if (q.mode === 'rows') {
    // SELECT: qué columnas sobreviven.
    const items = splitTopLevel(parts.select).map(splitAlias);
    const all = items.some((i) => i.expr === '*' || i.expr.endsWith('.*'));
    const used = all ? baseColumns : [...new Set(items.flatMap((i) => referencedColumns(i.expr, baseColumns)))];
    const computed = items.filter((i) => i.expr !== '*' && !(significant(tokenize(i.expr)).length === 1 && used.includes(i.expr))).length;
    out.steps.push({ kind: 'select', clause: 'SELECT', target: 'base', columns: used, computed });

    // ORDER BY y LIMIT: seguimos el rowid agregándolo al SELECT del usuario (así los alias siguen funcionando).
    const withRid = (extra) => buildSelect({ ...parts, extraSelect: ridExpr, ...extra });
    if (parts.orderBy) {
      const res = r(withRid({ limit: '' }));
      if (res.ok) {
        out.steps.push({
          kind: 'order', clause: 'ORDER BY', target: 'base', orderIds: firstResult(res).rows.map((row) => row[0]),
          columns: referencedColumns(parts.orderBy, baseColumns),
        });
      }
    }
    if (parts.limit) {
      const res = r(withRid({}));
      if (res.ok) {
        const keepIds = firstResult(res).rows.map((row) => row[0]);
        out.steps.push({ kind: 'limit', clause: 'LIMIT', target: 'base', keepIds: new Set(keepIds), orderIds: keepIds, count: keepIds.length });
      }
    }
  } else {
    // GROUP BY: a qué grupo va cada fila.
    if (parts.groupBy || !parts.distinct) {
      const groupExpr = parts.groupBy || "'todas'";
      const res = r(`SELECT ${ref}.rowid, ${groupExpr} FROM ${parts.from}${parts.where ? ` WHERE ${parts.where}` : ''}`);
      if (res.ok) {
        const groupOf = new Map(firstResult(res).rows.map(([id, ...key]) => [id, JSON.stringify(key)]));
        const groups = [...new Set(groupOf.values())];
        out.steps.push({
          kind: 'group', clause: parts.groupBy ? 'GROUP BY' : 'Agregado', target: 'base', groupOf, groups,
          columns: parts.groupBy ? referencedColumns(parts.groupBy, baseColumns) : [], implicit: !parts.groupBy,
        });
      }
    }

    // SELECT (con agregados): una fila por grupo.
    const pre = r(buildSelect({ ...parts, having: '', orderBy: '', limit: '' }));
    if (!pre.ok) return out;
    const preRes = firstResult(pre);
    // Grupo de cada fila del resultado (misma consulta + las columnas del GROUP BY al inicio).
    let groupKeys = null;
    if (parts.groupBy || !parts.distinct) {
      const width = parts.groupBy ? splitTopLevel(parts.groupBy).length : 1;
      const keyed = r(buildSelect({ ...parts, having: '', orderBy: '', limit: '', extraSelect: parts.groupBy || "'todas'" }));
      if (keyed.ok) groupKeys = firstResult(keyed).rows.map((row) => JSON.stringify(row.slice(0, width)));
    }
    const selectStep = {
      kind: 'aggregate', clause: parts.distinct && !parts.groupBy ? 'SELECT DISTINCT' : 'SELECT', target: 'result',
      columns: preRes.columns, rows: preRes.rows, groupKeys,
    };

    // HAVING se ejecuta antes que SELECT, pero se ve mejor sobre la tabla de grupos.
    let current = preRes.rows.map((_, i) => i);
    out.steps.push(selectStep);
    if (parts.having) {
      const res = r(buildSelect({ ...parts, orderBy: '', limit: '' }));
      if (res.ok) {
        const kept = matchRows(preRes.rows, firstResult(res).rows);
        current = kept;
        out.steps.push({ kind: 'having', clause: 'HAVING', target: 'result', keep: new Set(kept), count: kept.length, total: preRes.rows.length });
      }
    }
    if (parts.orderBy) {
      const res = r(buildSelect({ ...parts, limit: '' }));
      if (res.ok) {
        current = matchRows(preRes.rows, firstResult(res).rows);
        out.steps.push({ kind: 'order', clause: 'ORDER BY', target: 'result', order: current });
      }
    }
    if (parts.limit) {
      const kept = matchRows(preRes.rows, result.rows);
      out.steps.push({ kind: 'limit', clause: 'LIMIT', target: 'result', keep: new Set(kept), order: current, count: kept.length });
    }
  }
  return out;
}
