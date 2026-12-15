/**
 * Explica cada cláusula de una consulta (es/en), al estilo explainshell. Los textos viven en i18n/locales/<idioma>/sql.js.
 * explainQuery(sql) -> [{ type, keyword, start, end, title, text, details: [string] }]
 */
import { splitClauses } from './clauses.js';
import { tokenize, significant, AGGREGATES } from './tokenizer.js';
import { t } from '../../i18n/index.js';

const code = (s) => t('sql.quote', { s });

/** Separa por comas de primer nivel: "a, COUNT(b), c" -> ['a', 'COUNT(b)', 'c'] */
export function splitTopLevel(text) {
  const parts = [];
  let depth = 0, last = 0;
  for (const t of tokenize(text)) {
    if (t.value === '(') depth++;
    if (t.value === ')') depth--;
    if (t.value === ',' && depth === 0) {
      parts.push(text.slice(last, t.start).trim());
      last = t.end;
    }
  }
  parts.push(text.slice(last).trim());
  return parts.filter(Boolean);
}

/** "expr AS alias" o "expr alias" -> { expr, alias } */
export function splitAlias(item) {
  const toks = significant(tokenize(item));
  const last = toks.at(-1), prev = toks.at(-2);
  if (toks.length >= 3 && prev?.upper === 'AS' && last.type === 'ident') {
    return { expr: item.slice(0, prev.start).trim(), alias: last.value.replaceAll('"', '') };
  }
  if (toks.length >= 2 && last.type === 'ident' && prev && (prev.value === ')' || prev.type === 'ident' || prev.type === 'num' || prev.type === 'str')) {
    return { expr: item.slice(0, last.start).trim(), alias: last.value.replaceAll('"', '') };
  }
  return { expr: item.trim(), alias: null };
}

function describeSelectItem(item) {
  const { expr, alias } = splitAlias(item);
  const toks = significant(tokenize(expr));
  const fns = toks.filter((x) => x.type === 'fn').map((x) => x.upper);
  let text;
  if (expr === '*') text = t('sql.item.star');
  else if (/^COUNT\s*\(\s*\*\s*\)$/i.test(expr)) text = t('sql.item.countStar', { e: expr });
  else if (fns.length) text = t('sql.item.fns', { e: expr, list: fns.map((f) => (t(`sql.fn.${f}`) !== `sql.fn.${f}` ? t(`sql.fn.${f}`) : t('sql.fn.other', { f }))).join('; ') });
  else if (/^[\wÀ-ÿ]+\.[\wÀ-ÿ*]+$/.test(expr)) {
    const [tbl, col] = expr.split('.');
    text = col === '*' ? t('sql.item.allOf', { t: tbl }) : t('sql.item.colOf', { c: col, t: tbl });
  } else if (toks.length === 1) text = t('sql.item.col', { c: expr });
  else text = t('sql.item.calc', { e: expr });
  return alias ? t('sql.item.alias', { text, a: alias }) : text;
}

function describeCondition(body) {
  const details = [];
  const toks = significant(tokenize(body));
  const has = (w) => toks.some((x) => x.upper === w);
  const ops = new Set(toks.filter((x) => x.type === 'op').map((x) => x.value));
  const add = (k) => details.push(t(`sql.cond.${k}`));
  if (ops.has('=') || ops.has('==')) add('eq');
  if (ops.has('!=') || ops.has('<>')) add('ne');
  if (ops.has('>')) add('gt');
  if (ops.has('<')) add('lt');
  if (ops.has('>=')) add('ge');
  if (ops.has('<=')) add('le');
  if (has('AND')) add('and');
  if (has('OR')) add('or');
  if (has('NOT')) add('not');
  if (has('LIKE')) add('like');
  if (has('IN')) add('in');
  if (has('BETWEEN')) add('between');
  if (has('IS') && has('NULL')) add('isNull');
  if (toks.some((x) => x.type === 'str')) add('str');
  return details;
}

const EXPLAIN = {
  SELECT(body) {
    const distinct = /^DISTINCT\b/i.test(body);
    const list = distinct ? body.replace(/^DISTINCT\s+/i, '') : body;
    const items = splitTopLevel(list);
    const usesAgg = significant(tokenize(list)).some((x) => x.type === 'fn' && AGGREGATES.has(x.upper));
    const details = items.map(describeSelectItem);
    if (distinct) details.unshift(t('sql.explain.select.distinct'));
    if (usesAgg) details.push(t('sql.explain.select.agg'));
    return { title: t('sql.explain.select.title'), text: t('sql.explain.select.text'), details };
  },
  FROM(body) {
    const [table, alias] = body.split(/\s+(?:AS\s+)?/i);
    return {
      title: t('sql.explain.from.title'),
      text: t('sql.explain.from.text', { t: table }),
      details: alias ? [t('sql.explain.from.alias', { a: alias })] : [],
    };
  },
  JOIN(body, keyword) {
    const kind = keyword.replace(/\s*OUTER/, '').replace(' JOIN', '').trim();
    const known = ['JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS'].includes(kind) ? kind : 'JOIN';
    return { title: t('sql.explain.join.title'), text: t(`sql.explain.join.${known}`), details: [t('sql.explain.join.table', { t: body.split(/\s+/)[0] })] };
  },
  ON(body) {
    return { title: t('sql.explain.on.title'), text: t('sql.explain.on.text', { b: body }), details: [] };
  },
  WHERE(body) {
    return { title: t('sql.explain.where.title'), text: t('sql.explain.where.text', { b: body }), details: describeCondition(body) };
  },
  'GROUP BY'(body) {
    return { title: t('sql.explain.group.title'), text: t('sql.explain.group.text', { b: body }), details: [t('sql.explain.group.tip')] };
  },
  HAVING(body) {
    return { title: t('sql.explain.having.title'), text: t('sql.explain.having.text', { b: body }), details: [t('sql.explain.having.tip'), ...describeCondition(body)] };
  },
  'ORDER BY'(body) {
    const items = splitTopLevel(body).map((it) => {
      const col = it.replace(/\s+(ASC|DESC)\b.*/i, '');
      return /\bDESC\b/i.test(it) ? t('sql.explain.order.desc', { c: col }) : t('sql.explain.order.asc', { c: col });
    });
    return {
      title: t('sql.explain.order.title'),
      text: t('sql.explain.order.text'),
      details: items.length > 1 ? [t('sql.explain.order.first', { s: items[0] }), ...items.slice(1).map((s) => t('sql.explain.order.then', { s }))] : items,
    };
  },
  LIMIT(body) {
    return { title: t('sql.explain.limit.title'), text: t('sql.explain.limit.text', { b: body }), details: [] };
  },
  OFFSET(body) {
    return { title: t('sql.explain.offset.title'), text: t('sql.explain.offset.text', { b: body }), details: [] };
  },
  UNION() {
    return { title: t('sql.explain.union.title'), text: t('sql.explain.union.text'), details: [] };
  },
};

export function explainQuery(sql) {
  const { clauses } = splitClauses(sql);
  return clauses.map((c) => ({ ...c, ...(EXPLAIN[c.type]?.(c.body, c.keyword) ?? { title: c.keyword, text: '', details: [] }) }));
}
