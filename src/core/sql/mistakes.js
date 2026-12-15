/**
 * Catálogo de errores comunes. Cada uno arma su consulta equivocada y su corrección
 * con los nombres reales del set (dataset.teaching + la primera relación), así funciona con cualquier set.
 *
 *  kind 'error':  SQLite rechaza la consulta.
 *  kind 'silent': la consulta funciona, pero devuelve algo distinto de lo que querías (los más peligrosos).
 *
 * Los textos (título, por qué pasa, cómo evitarlo) están en i18n: errores.items.<id>.
 */
import { relationsOf } from '../dataset/schema.js';

/** Nombres que usan las consultas de ejemplo. */
export function mistakeContext(ds) {
  const rel = relationsOf(ds)[0];
  const child = ds.tables.find((tb) => tb.name === rel.from.table);
  const parent = ds.tables.find((tb) => tb.name === rel.to.table);
  const T = ds.teaching;
  return {
    tbl: child.name, label: child.labelColumn, parent: parent.name, plabel: parent.labelColumn,
    fk: rel.from.column, pk: rel.to.column,
    cat: T.category, v1: T.value, v2: T.value2, num: T.number, th: T.threshold, rank: T.rank,
  };
}

const typo = (name) => name.slice(0, -2) + name.slice(-1); // «titulo» → «titlo»

export const MISTAKES = [
  {
    id: 'quotes', kind: 'error',
    wrong: (c) => `SELECT ${c.label} FROM ${c.tbl}\nWHERE ${c.cat} = ${c.v1};`,
    right: (c) => `SELECT ${c.label} FROM ${c.tbl}\nWHERE ${c.cat} = '${c.v1}';`,
  },
  {
    id: 'null', kind: 'silent',
    wrong: (c) => `SELECT ${c.label} FROM ${c.tbl}\nWHERE ${c.fk} = NULL;`,
    right: (c) => `SELECT ${c.label} FROM ${c.tbl}\nWHERE ${c.fk} IS NULL;`,
  },
  {
    id: 'typo', kind: 'error',
    wrong: (c) => `SELECT ${typo(c.label)}, ${c.num}\nFROM ${c.tbl};`,
    right: (c) => `SELECT ${c.label}, ${c.num}\nFROM ${c.tbl};`,
  },
  {
    id: 'order', kind: 'error',
    wrong: (c) => `SELECT ${c.label}, ${c.num} FROM ${c.tbl}\nORDER BY ${c.num}\nWHERE ${c.num} > ${c.th};`,
    right: (c) => `SELECT ${c.label}, ${c.num} FROM ${c.tbl}\nWHERE ${c.num} > ${c.th}\nORDER BY ${c.num};`,
  },
  {
    id: 'aggWhere', kind: 'error',
    wrong: (c) => `SELECT ${c.cat}, COUNT(*) FROM ${c.tbl}\nWHERE COUNT(*) > 1\nGROUP BY ${c.cat};`,
    right: (c) => `SELECT ${c.cat}, COUNT(*) FROM ${c.tbl}\nGROUP BY ${c.cat}\nHAVING COUNT(*) > 1;`,
  },
  {
    id: 'groupCol', kind: 'silent',
    wrong: (c) => `SELECT ${c.cat}, ${c.label}, COUNT(*)\nFROM ${c.tbl}\nGROUP BY ${c.cat};`,
    right: (c) => `SELECT ${c.cat}, COUNT(*)\nFROM ${c.tbl}\nGROUP BY ${c.cat};`,
  },
  {
    id: 'andOr', kind: 'silent',
    wrong: (c) => `SELECT ${c.label}, ${c.cat}, ${c.num} FROM ${c.tbl}\nWHERE ${c.cat} = '${c.v1}' OR ${c.cat} = '${c.v2}'\n  AND ${c.num} > ${c.th};`,
    right: (c) => `SELECT ${c.label}, ${c.cat}, ${c.num} FROM ${c.tbl}\nWHERE (${c.cat} = '${c.v1}' OR ${c.cat} = '${c.v2}')\n  AND ${c.num} > ${c.th};`,
  },
  {
    id: 'limitOrder', kind: 'silent',
    wrong: (c) => `SELECT ${c.label}, ${c.rank}\nFROM ${c.tbl}\nLIMIT 3;`,
    right: (c) => `SELECT ${c.label}, ${c.rank}\nFROM ${c.tbl}\nORDER BY ${c.rank} DESC\nLIMIT 3;`,
  },
  {
    id: 'ambiguous', kind: 'error',
    wrong: (c) => `SELECT id, c.${c.label}, p.${c.plabel}\nFROM ${c.tbl} c\nJOIN ${c.parent} p ON c.${c.fk} = p.${c.pk};`,
    right: (c) => `SELECT c.id, c.${c.label}, p.${c.plabel}\nFROM ${c.tbl} c\nJOIN ${c.parent} p ON c.${c.fk} = p.${c.pk};`,
  },
  {
    id: 'cartesian', kind: 'silent',
    wrong: (c) => `SELECT c.${c.label}, p.${c.plabel}\nFROM ${c.tbl} c, ${c.parent} p;`,
    right: (c) => `SELECT c.${c.label}, p.${c.plabel}\nFROM ${c.tbl} c\nJOIN ${c.parent} p ON c.${c.fk} = p.${c.pk};`,
  },
];

export const MISTAKE_IDS = MISTAKES.map((m) => m.id);

/** Las dos consultas de un error para un set concreto. */
export function buildMistake(mistake, ds) {
  const c = mistakeContext(ds);
  return { ...mistake, wrongSql: mistake.wrong(c), rightSql: mistake.right(c), ctx: c };
}
