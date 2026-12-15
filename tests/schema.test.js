import { describe, it, expect } from 'vitest';
import initSqlJs from 'sql.js';
import { datasetToSql, toSqlLiteral, relationsOf, validateDataset, sortTablesByDependency } from '../src/core/dataset/schema.js';
import { datasets } from '../src/data/datasets/index.js';

describe('toSqlLiteral', () => {
  it('escapa comillas simples y representa NULL', () => {
    expect(toSqlLiteral("Don't Stop Me Now")).toBe("'Don''t Stop Me Now'");
    expect(toSqlLiteral(null)).toBe('NULL');
    expect(toSqlLiteral(8.5)).toBe('8.5');
  });
});

describe('sortTablesByDependency', () => {
  it('crea primero las tablas referenciadas por claves foráneas', () => {
    const order = sortTablesByDependency(datasets[0].tables).map((t) => t.name);
    expect(order.indexOf('directores')).toBeLessThan(order.indexOf('peliculas'));
  });
});

describe.each(datasets)('set de datos «$name»', (dataset) => {
  it('es válido', () => {
    expect(validateDataset(dataset)).toEqual([]);
  });

  it('se carga en SQLite con todas sus filas', async () => {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    db.run(datasetToSql(dataset));
    for (const t of dataset.tables) {
      const [{ values }] = db.exec(`SELECT COUNT(*) FROM "${t.name}"`);
      expect(values[0][0]).toBe(t.rows.length);
    }
    db.close();
  });

  it('sus consultas de ejemplo funcionan', async () => {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    db.run(datasetToSql(dataset));
    for (const key of ['select', 'where', 'orderBy', 'groupBy']) {
      expect(() => db.exec(dataset.examples[key]), key).not.toThrow();
      expect(db.exec(dataset.examples[key])[0].values.length).toBeGreaterThan(0);
    }
    db.close();
  });

  it('tiene filas sin pareja para que LEFT, RIGHT y FULL JOIN se vean distintos', () => {
    const [rel] = relationsOf(dataset);
    const child = dataset.tables.find((t) => t.name === rel.from.table);
    const parent = dataset.tables.find((t) => t.name === rel.to.table);
    const used = new Set(child.rows.map((r) => r[rel.from.column]));
    expect(child.rows.some((r) => r[rel.from.column] === null)).toBe(true);
    expect(parent.rows.some((r) => !used.has(r[rel.to.column]))).toBe(true);
  });
});
