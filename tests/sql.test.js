import { describe, it, expect } from 'vitest';
import { tokenize } from '../src/core/sql/tokenizer.js';
import { splitClauses } from '../src/core/sql/clauses.js';
import { explainQuery, splitAlias } from '../src/core/sql/explainer.js';
import { buildPipeline } from '../src/core/sql/pipeline.js';
import { joinSummary, JOIN_TYPES } from '../src/core/sql/joins.js';
import { relationsOf } from '../src/core/dataset/schema.js';
import { compareResults } from '../src/core/challenges/checker.js';
import { datasets, getDataset } from '../src/data/datasets/index.js';
import { challengesFor } from '../src/data/challenges/index.js';
import { openDataset } from './helpers.js';

describe('tokenizer y cláusulas', () => {
  it('reconoce palabras clave, textos, números y funciones', () => {
    const types = tokenize("SELECT COUNT(*) FROM t WHERE a = 'x' AND b > 2.5").filter((t) => t.type !== 'ws').map((t) => t.type);
    expect(types).toEqual(['kw', 'fn', 'punct', 'op', 'punct', 'kw', 'ident', 'kw', 'ident', 'op', 'str', 'kw', 'ident', 'op', 'num']);
  });
  it('divide en cláusulas e ignora subconsultas', () => {
    const { clauses, flags } = splitClauses('SELECT a FROM t LEFT OUTER JOIN u ON t.id = u.id WHERE a IN (SELECT 1) ORDER BY a DESC LIMIT 3;');
    expect(clauses.map((c) => c.type)).toEqual(['SELECT', 'FROM', 'JOIN', 'ON', 'WHERE', 'ORDER BY', 'LIMIT']);
    expect(clauses[2].keyword).toBe('LEFT OUTER JOIN');
    expect(flags).toMatchObject({ hasJoin: true, hasSubquery: true });
  });
  it('separa alias', () => {
    expect(splitAlias('COUNT(*) AS total')).toEqual({ expr: 'COUNT(*)', alias: 'total' });
    expect(splitAlias('anio * 2 doble')).toEqual({ expr: 'anio * 2', alias: 'doble' });
    expect(splitAlias('p.titulo')).toEqual({ expr: 'p.titulo', alias: null });
  });
  it('explica cada cláusula en español', () => {
    const ex = explainQuery("SELECT titulo FROM peliculas WHERE genero LIKE 'D%' ORDER BY anio DESC");
    expect(ex.map((e) => e.type)).toEqual(['SELECT', 'FROM', 'WHERE', 'ORDER BY']);
    expect(ex[2].details.join(' ')).toMatch(/LIKE/);
    expect(ex[3].details[0]).toMatch(/de mayor a menor/);
  });
});

describe('pipeline paso a paso', async () => {
  const { run } = await openDataset(getDataset('peliculas'));
  it('WHERE + ORDER BY + LIMIT siguen a cada fila', () => {
    const p = buildPipeline('SELECT titulo AS t FROM peliculas WHERE anio > 2010 ORDER BY t LIMIT 3', run);
    expect(p.steps.map((s) => s.kind)).toEqual(['from', 'where', 'select', 'order', 'limit']);
    expect(p.steps[1].count).toBe(10);
    expect(p.steps[4].count).toBe(3);
    expect(p.result.rows).toHaveLength(3);
  });
  it('GROUP BY + HAVING trabajan sobre los grupos', () => {
    const p = buildPipeline('SELECT genero, COUNT(*) c FROM peliculas GROUP BY genero HAVING c > 2 ORDER BY c DESC', run);
    expect(p.query.mode).toBe('groups');
    expect(p.steps.map((s) => s.kind)).toEqual(['from', 'group', 'aggregate', 'having', 'order']);
    expect(p.steps[3].count).toBe(3);
    const agg = p.steps[2];
    expect(agg.groupKeys).toHaveLength(agg.rows.length);
  });
  it('no anima JOIN pero sí devuelve el resultado', () => {
    const p = buildPipeline('SELECT * FROM peliculas p JOIN directores d ON p.director_id = d.id', run);
    expect(p.supported).toBe(false);
    expect(p.result.rows.length).toBe(14);
  });
  it('devuelve el error de SQLite (el motor lo traduce)', () => {
    expect(buildPipeline('SELECT * FROM pelis', run).error).toMatch(/no such table/);
  });
});

describe.each(datasets)('JOIN en «$name» coincide con SQLite', (dataset) => {
  it.each(Object.keys(JOIN_TYPES))('%s', async (type) => {
    const { run } = await openDataset(dataset);
    const rel = relationsOf(dataset)[0];
    const child = dataset.tables.find((t) => t.name === rel.from.table);
    const parent = dataset.tables.find((t) => t.name === rel.to.table);
    const summary = joinSummary(child.rows.map((r) => r[rel.from.column]), parent.rows.map((r) => r[rel.to.column]), type);
    const res = run(`SELECT * FROM ${child.name} a ${JOIN_TYPES[type].label} ${parent.name} b ON a.${rel.from.column} = b.${rel.to.column}`);
    expect(res.results[0].rows.length).toBe(summary.rows);
  });
});

describe('retos', () => {
  it.each(datasets)('las soluciones de «$name» funcionan y devuelven filas', async (dataset) => {
    const { run } = await openDataset(dataset);
    for (const ch of challengesFor(dataset.id)) {
      const res = run(ch.solution);
      expect(res.ok, ch.id).toBe(true);
      expect(res.results[0].rows.length, ch.id).toBeGreaterThan(0);
      expect(ch.hints.length, ch.id).toBeGreaterThan(0);
    }
  });
  it('el corrector acepta otros alias y detecta errores comunes', () => {
    const expected = { columns: ['a', 'n'], rows: [['x', 1], ['y', 2]] };
    expect(compareResults({ columns: ['b', 'm'], rows: [['y', 2], ['x', 1]] }, expected).ok).toBe(true);
    expect(compareResults({ columns: ['b', 'm'], rows: [['y', 2], ['x', 1]] }, expected, { ordered: true }).message).toMatch(/orden/);
    expect(compareResults({ columns: ['a'], rows: [['x'], ['y']] }, expected).message).toMatch(/columna/);
    expect(compareResults({ columns: ['a', 'n'], rows: [['x', 1]] }, expected).message).toMatch(/1 fila/);
  });
});
