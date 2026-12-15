/**
 * Consultas de ejemplo de los módulos de nivel intermedio y avanzado
 * (CRUD, Diseñar tablas, Normalización, Índices, Consultas avanzadas y Transacciones).
 *
 * Todo se arma con los nombres reales del set (mistakeContext + la estructura de sus tablas),
 * así que funciona con cualquier set que cumpla el contrato de src/data/datasets/README.md.
 * Es código puro: los tests ejecutan cada ejemplo contra todos los sets.
 */
import { mistakeContext } from './mistakes.js';
import { relationsOf } from '../dataset/schema.js';

const byName = (ds, name) => ds.tables.find((tb) => tb.name === name);

/** Nombres y datos extra que necesitan los laboratorios. */
export function labContext(ds) {
  const c = mistakeContext(ds);
  const rels = relationsOf(ds);
  const child = byName(ds, c.tbl);
  const parent = byName(ds, c.parent);
  const referenced = new Set(rels.map((r) => r.to.table));
  // tabla «hoja»: tiene llave foránea pero nadie apunta a ella → se puede borrar sin romper relaciones
  const leafRel = rels.find((r) => !referenced.has(r.from.table)) ?? rels[0];
  const pextra = parent.columns.find((col) => !col.pk && col.name !== parent.labelColumn)?.name ?? parent.labelColumn;
  return {
    ...c,
    pextra,
    childReferenced: referenced.has(child.name),
    leaf: leafRel.from.table,
    leafFk: leafRel.from.column,
    maxId: Math.max(...child.rows.map((r) => r.id)),
    rowCount: child.rows.length,
  };
}

/** Tabla a la que apunta una sentencia INSERT / UPDATE / DELETE (o null). */
export function targetTable(sql) {
  const m = /^\s*(?:insert\s+(?:or\s+\w+\s+)?into|update|delete\s+from)\s+["`[]?(\w+)/i.exec(sql);
  return m ? m[1] : null;
}

/** ¿UPDATE o DELETE sin WHERE? (afectan a TODAS las filas). */
export const missingWhere = (sql) => /^\s*(update|delete)\b/i.test(sql) && !/\bwhere\b/i.test(sql);

// --- CRUD --------------------------------------------------------------------
export const CRUD_TABS = ['insert', 'update', 'delete', 'danger'];

export function crudExamples(ds) {
  const c = labContext(ds);
  return {
    insert: `INSERT INTO ${c.tbl} (${c.label}, ${c.cat}, ${c.num}, ${c.fk})\nVALUES ('SQLV demo', '${c.v1}', ${c.th}, 1);`,
    update: `UPDATE ${c.tbl}\nSET ${c.num} = ${c.num} + 1\nWHERE ${c.cat} = '${c.v1}';`,
    delete: c.childReferenced
      ? `DELETE FROM ${c.leaf}\nWHERE ${c.leafFk} = 1;`
      : `DELETE FROM ${c.tbl}\nWHERE ${c.fk} IS NULL;`,
    danger: `UPDATE ${c.tbl}\nSET ${c.cat} = '${c.v2}';`,
  };
}

// --- Diseñar tablas ----------------------------------------------------------
export const NEW_TABLE = 'resenas';
export const RULE_TESTS = ['valid', 'notNull', 'unique', 'check', 'fk'];

export function tableDesign(ds) {
  const c = labContext(ds);
  const ref = `${c.tbl}_id`;
  const cols = `(${ref}, autor, email, estrellas)`;
  const ins = (values) => `INSERT INTO ${NEW_TABLE} ${cols}\nVALUES ${values};`;
  return {
    ref,
    create: `CREATE TABLE ${NEW_TABLE} (\n  id INTEGER PRIMARY KEY,\n  ${ref} INTEGER NOT NULL REFERENCES ${c.tbl}(id),\n  autor TEXT NOT NULL,\n  email TEXT UNIQUE,\n  estrellas INTEGER CHECK (estrellas BETWEEN 1 AND 5),\n  creada TEXT DEFAULT CURRENT_DATE\n);`,
    tests: {
      valid: ins(`(1, 'Ana', 'ana@mail.com', 5)`),
      notNull: ins(`(1, NULL, 'luis@mail.com', 4)`),
      unique: ins(`(2, 'Ana', 'ana@mail.com', 5),\n       (3, 'Eva', 'ana@mail.com', 3)`),
      check: ins(`(1, 'Leo', 'leo@mail.com', 7)`),
      fk: ins(`(999, 'Mia', 'mia@mail.com', 4)`),
    },
  };
}

/** Nombre de la tabla de un CREATE TABLE (o null). */
export function createdTable(sql) {
  const m = /create\s+table\s+(?:if\s+not\s+exists\s+)?["`[]?(\w+)/i.exec(sql);
  return m ? m[1] : null;
}

/** Reglas CHECK escritas en un CREATE TABLE: [{ column, rule }]. */
export function checkRules(createSql = '') {
  const out = [];
  const re = /(\w+)[^,(]*?\bCHECK\s*\(/gi;
  let m;
  while ((m = re.exec(createSql))) {
    let depth = 1, i = re.lastIndex;
    while (i < createSql.length && depth) { if (createSql[i] === '(') depth++; if (createSql[i] === ')') depth--; i++; }
    out.push({ column: m[1], rule: createSql.slice(re.lastIndex, i - 1).trim() });
  }
  return out;
}

// --- Normalización -----------------------------------------------------------
export function normalization(ds) {
  const c = labContext(ds);
  return {
    flat: `SELECT h.${c.label}, h.${c.cat}, p.${c.plabel} AS ${c.parent}_${c.plabel}, p.${c.pextra} AS ${c.parent}_${c.pextra}, p.${c.pk} AS ${c.parent}_${c.pk}\nFROM ${c.tbl} h\nJOIN ${c.parent} p ON h.${c.fk} = p.${c.pk}\nORDER BY p.${c.pk};`,
    parent: `SELECT ${c.pk}, ${c.plabel}, ${c.pextra} FROM ${c.parent} ORDER BY ${c.pk};`,
    child: `SELECT ${c.label}, ${c.cat}, ${c.fk} FROM ${c.tbl} WHERE ${c.fk} IS NOT NULL ORDER BY ${c.fk};`,
  };
}

// --- Índices -----------------------------------------------------------------
export const indexName = (table, column) => `idx_${table}_${column}`;

export function indexDemo(ds, column, value) {
  const c = labContext(ds);
  const v = typeof value === 'number' ? value : `'${String(value).replaceAll("'", "''")}'`;
  return {
    query: `SELECT * FROM ${c.tbl}\nWHERE ${column} = ${v};`,
    create: `CREATE INDEX ${indexName(c.tbl, column)}\nON ${c.tbl} (${column});`,
    drop: `DROP INDEX IF EXISTS ${indexName(c.tbl, column)};`,
  };
}

/** Columnas buenas para el ejemplo de índices: texto o número, sin la llave primaria. */
export function indexableColumns(ds) {
  const c = labContext(ds);
  return byName(ds, c.tbl).columns.filter((col) => !col.pk && col.name !== c.label).map((col) => col.name);
}

/** Pasos de una búsqueda binaria sobre valores ordenados: índices que se miran hasta dar con `value`. */
export function binaryProbes(sorted, value, cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0)) {
  const probes = [];
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    probes.push(mid);
    const d = cmp(sorted[mid], value);
    if (d === 0) break;
    if (d < 0) lo = mid + 1; else hi = mid - 1;
  }
  return probes;
}

// --- Consultas avanzadas -----------------------------------------------------
export const ADVANCED_TABS = ['subquery', 'cte', 'union', 'case', 'window'];

export function advancedExamples(ds) {
  const c = labContext(ds);
  const inner = {
    subquery: `SELECT AVG(${c.num}) FROM ${c.tbl}`,
    cte: `SELECT ${c.cat}, COUNT(*) AS cuantos\n  FROM ${c.tbl}\n  GROUP BY ${c.cat}`,
  };
  return {
    subquery: { sql: `SELECT ${c.label}, ${c.num}\nFROM ${c.tbl}\nWHERE ${c.num} > (${inner.subquery});`, inner: `${inner.subquery};` },
    cte: { sql: `WITH por_${c.cat} AS (\n  ${inner.cte}\n)\nSELECT * FROM por_${c.cat}\nWHERE cuantos > 1\nORDER BY cuantos DESC;`, inner: `${inner.cte.replace(/\n {2}/g, '\n')};` },
    union: { sql: `SELECT ${c.label} AS nombre, '${c.tbl}' AS origen FROM ${c.tbl}\nUNION ALL\nSELECT ${c.plabel}, '${c.parent}' FROM ${c.parent};` },
    case: { sql: `SELECT ${c.label}, ${c.num},\n  CASE\n    WHEN ${c.num} >= ${c.th} THEN '${c.th}+'\n    WHEN ${c.num} IS NULL THEN '?'\n    ELSE '< ${c.th}'\n  END AS grupo\nFROM ${c.tbl};` },
    window: { sql: `SELECT ${c.label}, ${c.cat}, ${c.rank},\n  RANK() OVER (\n    PARTITION BY ${c.cat}\n    ORDER BY ${c.rank} DESC\n  ) AS puesto\nFROM ${c.tbl};` },
  };
}

// --- Transacciones -----------------------------------------------------------
export function transferScript(ds, { fail = false } = {}) {
  const c = labContext(ds);
  return {
    watch: `SELECT id, ${c.label}, ${c.num} FROM ${c.tbl} WHERE id IN (1, 2) ORDER BY id;`,
    steps: [
      `UPDATE ${c.tbl} SET ${c.num} = ${c.num} - 10 WHERE id = 1;`,
      fail
        ? `UPDATE ${c.tbl} SET ${c.label} = NULL WHERE id = 2;`
        : `UPDATE ${c.tbl} SET ${c.num} = ${c.num} + 10 WHERE id = 2;`,
    ],
  };
}
