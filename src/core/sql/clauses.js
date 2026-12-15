/**
 * Divide una consulta en cláusulas de primer nivel (ignora lo que está entre paréntesis).
 * clause = { type, keyword, start, end, bodyStart, body }
 *   type: 'SELECT' | 'FROM' | 'JOIN' | 'ON' | 'WHERE' | 'GROUP BY' | 'HAVING' | 'ORDER BY' | 'LIMIT' | 'OFFSET' | 'UNION'
 *   start/end: posiciones en el texto original (sirven para resaltar)
 */
import { tokenize } from './tokenizer.js';

const JOIN_PREFIX = new Set(['INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS']);

export function splitClauses(sql = '') {
  const tokens = tokenize(sql);
  const clauses = [];
  const flags = { hasSubquery: false, multipleStatements: false, hasJoin: false, hasUnion: false, hasComma: false };
  let depth = 0;
  let endOfStatement = sql.length;

  const nextSig = (idx) => {
    for (let j = idx + 1; j < tokens.length; j++) if (tokens[j].type !== 'ws' && tokens[j].type !== 'comment') return j;
    return -1;
  };

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.value === '(') depth++;
    if (t.value === ')') depth = Math.max(0, depth - 1);
    if (t.value === ';' && depth === 0) {
      endOfStatement = t.start;
      if (tokens.slice(i + 1).some((x) => x.type !== 'ws' && x.type !== 'comment')) flags.multipleStatements = true;
      break;
    }
    if (t.type !== 'kw') continue;
    if (depth > 0) {
      if (t.upper === 'SELECT') flags.hasSubquery = true;
      continue;
    }

    let type = null;
    let lastIdx = i;
    const n1 = nextSig(i);
    const u1 = n1 >= 0 ? tokens[n1].upper : '';
    if (['SELECT', 'FROM', 'WHERE', 'HAVING', 'LIMIT', 'OFFSET', 'ON'].includes(t.upper)) type = t.upper;
    else if ((t.upper === 'GROUP' || t.upper === 'ORDER') && u1 === 'BY') { type = `${t.upper} BY`; lastIdx = n1; }
    else if (t.upper === 'UNION') { type = 'UNION'; flags.hasUnion = true; }
    else if (t.upper === 'JOIN') type = 'JOIN';
    else if (JOIN_PREFIX.has(t.upper)) {
      // LEFT [OUTER] JOIN, INNER JOIN, CROSS JOIN…
      let j = n1;
      if (j >= 0 && tokens[j].upper === 'OUTER') j = nextSig(j);
      if (j >= 0 && tokens[j].upper === 'JOIN') { type = 'JOIN'; lastIdx = j; }
    }
    if (!type) continue;
    if (type === 'JOIN') flags.hasJoin = true;
    // si el JOIN venía con prefijo, el token JOIN siguiente no abre otra cláusula
    const keyword = sql.slice(t.start, tokens[lastIdx].end).replace(/\s+/g, ' ').toUpperCase();
    clauses.push({ type, keyword, start: t.start, bodyStart: tokens[lastIdx].end });
    i = lastIdx;
  }

  clauses.forEach((c, idx) => {
    c.end = idx + 1 < clauses.length ? clauses[idx + 1].start : endOfStatement;
    c.body = sql.slice(c.bodyStart, c.end).trim();
  });

  const from = clauses.find((c) => c.type === 'FROM');
  if (from) {
    let d = 0;
    for (const t of tokenize(from.body)) {
      if (t.value === '(') d++;
      if (t.value === ')') d--;
      if (t.value === ',' && d === 0) flags.hasComma = true;
    }
  }
  return { clauses, flags, statement: sql.slice(0, endOfStatement).trim() };
}

/** Une las piezas de una consulta simple en un SQL válido. */
export function buildSelect({ distinct = false, select, from, where, groupBy, having, orderBy, limit, extraSelect }) {
  const cols = extraSelect ? `${extraSelect}, ${select}` : select;
  return [
    `SELECT ${distinct ? 'DISTINCT ' : ''}${cols}`,
    `FROM ${from}`,
    where && `WHERE ${where}`,
    groupBy && `GROUP BY ${groupBy}`,
    having && `HAVING ${having}`,
    orderBy && `ORDER BY ${orderBy}`,
    limit && `LIMIT ${limit}`,
  ].filter(Boolean).join('\n');
}
