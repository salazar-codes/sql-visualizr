/**
 * Convierte la definición declarativa de un set de datos en SQL.
 * Es código puro (sin DOM ni sql.js), por eso se prueba fácilmente.
 *
 * Forma de un dataset: ver src/data/datasets/README.md
 */

const quoteIdent = (name) => `"${String(name).replaceAll('"', '""')}"`;

export function toSqlLiteral(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  return `'${String(value).replaceAll("'", "''")}'`;
}

export function createTableSql(table) {
  const cols = table.columns.map((col) => {
    let def = `${quoteIdent(col.name)} ${col.type}`;
    if (col.pk) def += ' PRIMARY KEY';
    if (col.notNull) def += ' NOT NULL';
    return def;
  });
  const fks = table.columns
    .filter((col) => col.fk)
    .map((col) => `FOREIGN KEY (${quoteIdent(col.name)}) REFERENCES ${quoteIdent(col.fk.table)}(${quoteIdent(col.fk.column)})`);
  return `CREATE TABLE ${quoteIdent(table.name)} (\n  ${[...cols, ...fks].join(',\n  ')}\n);`;
}

export function insertRowsSql(table) {
  if (!table.rows.length) return '';
  const colNames = table.columns.map((c) => quoteIdent(c.name)).join(', ');
  const values = table.rows
    .map((row) => `(${table.columns.map((c) => toSqlLiteral(row[c.name])).join(', ')})`)
    .join(',\n  ');
  return `INSERT INTO ${quoteIdent(table.name)} (${colNames}) VALUES\n  ${values};`;
}

/** Tablas referenciadas primero, para que las claves foráneas tengan sentido. */
export function sortTablesByDependency(tables) {
  const byName = new Map(tables.map((t) => [t.name, t]));
  const sorted = [];
  const visiting = new Set();
  const visit = (t) => {
    if (sorted.includes(t) || visiting.has(t)) return;
    visiting.add(t);
    t.columns.filter((c) => c.fk).forEach((c) => byName.has(c.fk.table) && visit(byName.get(c.fk.table)));
    visiting.delete(t);
    sorted.push(t);
  };
  tables.forEach(visit);
  return sorted;
}

export function datasetToSql(dataset) {
  return sortTablesByDependency(dataset.tables)
    .flatMap((t) => [createTableSql(t), insertRowsSql(t)])
    .filter(Boolean)
    .join('\n\n');
}

/** Relaciones (FK → PK) derivadas de las columnas: útiles para JOIN y diagramas. */
export function relationsOf(dataset) {
  return dataset.tables.flatMap((t) =>
    t.columns
      .filter((c) => c.fk)
      .map((c) => ({ from: { table: t.name, column: c.name }, to: { ...c.fk } })),
  );
}

export function validateDataset(dataset) {
  const errors = [];
  if (!dataset?.id) errors.push('Falta id');
  const names = new Set(dataset.tables?.map((t) => t.name));
  for (const t of dataset.tables ?? []) {
    const colNames = new Set(t.columns.map((c) => c.name));
    t.rows.forEach((row, i) => {
      Object.keys(row).forEach((k) => !colNames.has(k) && errors.push(`${t.name}[${i}]: columna desconocida "${k}"`));
    });
    t.columns.filter((c) => c.fk).forEach((c) => {
      if (!names.has(c.fk.table)) errors.push(`${t.name}.${c.name}: tabla referenciada "${c.fk.table}" no existe`);
    });
  }
  return errors;
}
