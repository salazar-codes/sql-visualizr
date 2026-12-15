/**
 * Tokenizador de SQL pequeño y tolerante (no valida: solo separa en piezas).
 * Sirve para resaltar sintaxis, dividir en cláusulas y explicar la consulta.
 *
 * token = { type, value, start, end, upper }
 * type: 'kw' | 'fn' | 'ident' | 'str' | 'num' | 'op' | 'punct' | 'ws' | 'comment'
 */
export const KEYWORDS = new Set([
  'SELECT', 'DISTINCT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET',
  'AS', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE', 'BETWEEN', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL',
  'OUTER', 'CROSS', 'ON', 'USING', 'UNION', 'ALL', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'EXISTS', 'TRUE',
  'FALSE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'DROP', 'ALTER', 'WITH', 'GLOB',
  'COLLATE', 'NOCASE', 'NULLS', 'FIRST', 'LAST',
]);

export const FUNCTIONS = new Set([
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'UPPER', 'LOWER', 'LENGTH', 'ABS', 'COALESCE', 'IFNULL',
  'SUBSTR', 'TRIM', 'REPLACE', 'CAST', 'TOTAL', 'GROUP_CONCAT', 'RANDOM', 'INSTR', 'TYPEOF', 'NULLIF',
]);
export const AGGREGATES = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'TOTAL', 'GROUP_CONCAT']);

const RULES = [
  ['ws', /\s+/y],
  ['comment', /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
  ['str', /'(?:[^']|'')*'?/y],
  ['ident', /"(?:[^"]|"")*"?|`[^`]*`?|\[[^\]]*\]?/y],
  ['num', /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|\.\d+/y],
  ['word', /[A-Za-zÀ-ÿ_][\wÀ-ÿ$]*/y],
  ['op', /<>|!=|>=|<=|\|\||==|[=<>+\-*/%]/y],
  ['punct', /[(),;.]/y],
];

export function tokenize(sql = '') {
  const tokens = [];
  let i = 0;
  while (i < sql.length) {
    let matched = false;
    for (const [type, re] of RULES) {
      re.lastIndex = i;
      const m = re.exec(sql);
      if (!m || !m[0]) continue;
      const value = m[0];
      const upper = value.toUpperCase();
      let t = type;
      if (type === 'word') {
        const next = sql.slice(i + value.length).match(/^\s*\(/);
        t = KEYWORDS.has(upper) ? 'kw' : FUNCTIONS.has(upper) && next ? 'fn' : 'ident';
      }
      tokens.push({ type: t, value, start: i, end: i + value.length, upper });
      i += value.length;
      matched = true;
      break;
    }
    if (!matched) {
      tokens.push({ type: 'punct', value: sql[i], start: i, end: i + 1, upper: sql[i] });
      i += 1;
    }
  }
  return tokens;
}

/** Tokens sin espacios ni comentarios. */
export const significant = (tokens) => tokens.filter((t) => t.type !== 'ws' && t.type !== 'comment');
