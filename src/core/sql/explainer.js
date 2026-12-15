/**
 * Explica cada cláusula de una consulta en español, al estilo explainshell.
 * explainQuery(sql) -> [{ type, keyword, start, end, title, text, details: [string] }]
 */
import { splitClauses } from './clauses.js';
import { tokenize, significant, AGGREGATES } from './tokenizer.js';

const FN_TEXT = {
  COUNT: 'COUNT cuenta filas',
  SUM: 'SUM suma los valores',
  AVG: 'AVG calcula el promedio',
  MIN: 'MIN busca el valor más pequeño',
  MAX: 'MAX busca el valor más grande',
  ROUND: 'ROUND redondea un número',
  UPPER: 'UPPER pasa el texto a mayúsculas',
  LOWER: 'LOWER pasa el texto a minúsculas',
  LENGTH: 'LENGTH mide cuántos caracteres tiene un texto',
  COALESCE: 'COALESCE usa el primer valor que no sea NULL',
  IFNULL: 'IFNULL reemplaza NULL por otro valor',
};

const code = (s) => `«${s}»`;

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
  const fns = toks.filter((t) => t.type === 'fn').map((t) => t.upper);
  let text;
  if (expr === '*') text = '* significa «todas las columnas»';
  else if (/^COUNT\s*\(\s*\*\s*\)$/i.test(expr)) text = `${code(expr)} cuenta cuántas filas hay (en cada grupo, si hay GROUP BY)`;
  else if (fns.length) text = `${code(expr)}: ${fns.map((f) => FN_TEXT[f] ?? `${f} es una función`).join('; ')}`;
  else if (/^[\wÀ-ÿ]+\.[\wÀ-ÿ*]+$/.test(expr)) {
    const [tbl, col] = expr.split('.');
    text = col === '*' ? `todas las columnas de ${code(tbl)}` : `la columna ${code(col)} de la tabla ${code(tbl)}`;
  } else if (toks.length === 1) text = `la columna ${code(expr)}`;
  else text = `${code(expr)} es un cálculo que se hace en cada fila`;
  return alias ? `${text}, y se mostrará con el nombre ${code(alias)} (un alias)` : text;
}

function describeCondition(body) {
  const details = [];
  const toks = significant(tokenize(body));
  const has = (w) => toks.some((t) => t.upper === w);
  const ops = new Set(toks.filter((t) => t.type === 'op').map((t) => t.value));
  if (ops.has('=') || ops.has('==')) details.push('= compara si dos valores son iguales');
  if (ops.has('!=') || ops.has('<>')) details.push('!= (o <>) significa «distinto de»');
  if (ops.has('>')) details.push('> significa «mayor que»');
  if (ops.has('<')) details.push('< significa «menor que»');
  if (ops.has('>=')) details.push('>= significa «mayor o igual que»');
  if (ops.has('<=')) details.push('<= significa «menor o igual que»');
  if (has('AND')) details.push('AND: se deben cumplir las dos condiciones');
  if (has('OR')) details.push('OR: basta con que se cumpla una de las condiciones');
  if (has('NOT')) details.push('NOT invierte la condición');
  if (has('LIKE')) details.push('LIKE busca un patrón de texto: % es «cualquier cosa» y _ es «un carácter»');
  if (has('IN')) details.push('IN comprueba si el valor está en una lista');
  if (has('BETWEEN')) details.push('BETWEEN a AND b incluye los valores entre a y b (ambos incluidos)');
  if (has('IS') && has('NULL')) details.push('IS NULL / IS NOT NULL revisa si falta el dato. Ojo: «= NULL» nunca es verdadero');
  if (toks.some((t) => t.type === 'str')) details.push("Los textos van entre comillas simples: 'así'");
  return details;
}

const EXPLAIN = {
  SELECT(body) {
    const distinct = /^DISTINCT\b/i.test(body);
    const list = distinct ? body.replace(/^DISTINCT\s+/i, '') : body;
    const items = splitTopLevel(list);
    const usesAgg = significant(tokenize(list)).some((t) => t.type === 'fn' && AGGREGATES.has(t.upper));
    const details = items.map(describeSelectItem);
    if (distinct) details.unshift('DISTINCT quita las filas repetidas del resultado');
    if (usesAgg) details.push('Las funciones de agregado resumen muchas filas en un solo valor');
    return {
      title: 'Elige qué columnas mostrar',
      text: `SELECT define las columnas del resultado. Aunque se escribe primero, se ejecuta casi al final, después de FROM, WHERE y GROUP BY.`,
      details,
    };
  },
  FROM(body) {
    const [table, alias] = body.split(/\s+(?:AS\s+)?/i);
    return {
      title: 'De qué tabla salen los datos',
      text: `FROM indica la tabla ${code(table)}. Es lo primero que lee la base de datos: todas sus filas entran al proceso.`,
      details: alias ? [`${code(alias)} es un alias: un apodo corto para la tabla`] : [],
    };
  },
  JOIN(body, keyword) {
    const kind = keyword.replace(/\s*OUTER/, '').replace(' JOIN', '').trim();
    const texts = {
      JOIN: 'JOIN (igual que INNER JOIN) junta filas de dos tablas y se queda solo con las que tienen pareja.',
      INNER: 'INNER JOIN junta filas de dos tablas y se queda solo con las que tienen pareja.',
      LEFT: 'LEFT JOIN conserva todas las filas de la tabla izquierda; si no tienen pareja, las columnas de la derecha quedan en NULL.',
      RIGHT: 'RIGHT JOIN conserva todas las filas de la tabla derecha; si no tienen pareja, las de la izquierda quedan en NULL.',
      FULL: 'FULL JOIN conserva todas las filas de ambas tablas, tengan o no pareja.',
      CROSS: 'CROSS JOIN combina cada fila de una tabla con cada fila de la otra (producto cartesiano).',
    };
    return { title: 'Une otra tabla', text: texts[kind] ?? texts.JOIN, details: [`Tabla que se une: ${code(body.split(/\s+/)[0])}`] };
  },
  ON(body) {
    return {
      title: 'Cómo se emparejan las filas',
      text: `ON dice qué columnas deben coincidir: ${code(body)}. Normalmente una llave foránea con la llave primaria de la otra tabla.`,
      details: [],
    };
  },
  WHERE(body) {
    return {
      title: 'Filtra filas',
      text: `WHERE revisa cada fila y solo deja pasar las que cumplen ${code(body)}. Las demás se descartan antes de agrupar u ordenar.`,
      details: describeCondition(body),
    };
  },
  'GROUP BY'(body) {
    return {
      title: 'Agrupa filas',
      text: `GROUP BY junta en un mismo grupo las filas que tienen el mismo valor en ${code(body)}. Cada grupo termina siendo una sola fila del resultado.`,
      details: ['Usa funciones como COUNT, SUM o AVG en el SELECT para resumir cada grupo'],
    };
  },
  HAVING(body) {
    return {
      title: 'Filtra grupos',
      text: `HAVING es como WHERE, pero para grupos: se queda con los grupos que cumplen ${code(body)}.`,
      details: ['WHERE filtra filas antes de agrupar; HAVING filtra grupos después', ...describeCondition(body)],
    };
  },
  'ORDER BY'(body) {
    const items = splitTopLevel(body).map((it) => {
      const desc = /\bDESC\b/i.test(it);
      const col = it.replace(/\s+(ASC|DESC)\b.*/i, '');
      return `${code(col)} ${desc ? 'de mayor a menor (DESC)' : 'de menor a mayor (ASC, el valor por defecto)'}`;
    });
    return {
      title: 'Ordena el resultado',
      text: 'ORDER BY ordena las filas del resultado. Sin ORDER BY, el orden no está garantizado.',
      details: items.length > 1 ? [`Primero por ${items[0]}`, ...items.slice(1).map((s) => `y si empatan, por ${s}`)] : items,
    };
  },
  LIMIT(body) {
    return { title: 'Recorta el resultado', text: `LIMIT ${body} se queda solo con las primeras ${body} filas. Va al final de todo.`, details: [] };
  },
  OFFSET(body) {
    return { title: 'Salta filas', text: `OFFSET ${body} se salta las primeras ${body} filas antes de aplicar LIMIT.`, details: [] };
  },
  UNION() {
    return { title: 'Une dos consultas', text: 'UNION pega debajo el resultado de otra consulta y quita duplicados.', details: [] };
  },
};

export function explainQuery(sql) {
  const { clauses } = splitClauses(sql);
  return clauses.map((c) => ({ ...c, ...(EXPLAIN[c.type]?.(c.body, c.keyword) ?? { title: c.keyword, text: '', details: [] }) }));
}
