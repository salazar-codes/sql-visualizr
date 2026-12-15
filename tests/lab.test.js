import { describe, it, expect } from 'vitest';
import initSqlJs from 'sql.js';
import { datasets } from '../src/data/datasets/index.js';
import { datasetToSql } from '../src/core/dataset/schema.js';
import {
  crudExamples, CRUD_TABS, tableDesign, RULE_TESTS, normalization, indexDemo, indexableColumns,
  advancedExamples, ADVANCED_TABS, transferScript, targetTable, missingWhere, createdTable, checkRules, binaryProbes, labContext,
} from '../src/core/sql/lab.js';

async function sandbox(ds) {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run(datasetToSql(ds));
  db.run('PRAGMA foreign_keys = ON;');
  const run = (sql) => { try { const r = db.exec(sql); return { ok: true, r, changes: db.getRowsModified() }; } catch (e) { return { ok: false, error: e.message }; } };
  return { db, run };
}

describe('laboratorios (todos los sets)', () => {
  for (const ds of datasets) {
    it(`CRUD en «${ds.id}»: cada ejemplo cambia filas`, async () => {
      const ex = crudExamples(ds);
      for (const tab of CRUD_TABS) {
        const { run } = await sandbox(ds);
        const res = run(ex[tab]);
        expect(res.ok, `${tab}: ${res.error}`).toBe(true);
        expect(res.changes, tab).toBeGreaterThan(0);
        expect(targetTable(ex[tab])).toBeTruthy();
      }
      expect(missingWhere(ex.danger)).toBe(true);
      expect(missingWhere(ex.update)).toBe(false);
    });

    it(`Diseñar tablas en «${ds.id}»: cada regla se cumple`, async () => {
      const d = tableDesign(ds);
      const { run } = await sandbox(ds);
      expect(run(d.create).ok).toBe(true);
      expect(createdTable(d.create)).toBe('resenas');
      expect(checkRules(d.create)).toEqual([{ column: 'estrellas', rule: 'estrellas BETWEEN 1 AND 5' }]);
      for (const id of RULE_TESTS) {
        const res = run(d.tests[id]);
        expect(res.ok, `${id}: ${res.error}`).toBe(id === 'valid');
      }
    });

    it(`Normalización, índices, avanzadas y transacciones en «${ds.id}»`, async () => {
      const { run } = await sandbox(ds);
      const n = normalization(ds);
      for (const k of ['flat', 'parent', 'child']) expect(run(n[k]).ok, k).toBe(true);

      const c = labContext(ds);
      for (const col of indexableColumns(ds)) {
        const demo = indexDemo(ds, col, col === c.cat ? c.v1 : 1);
        expect(run(`EXPLAIN QUERY PLAN ${demo.query}`).r[0].values.at(-1).at(-1)).toMatch(/SCAN/);
        expect(run(demo.create).ok).toBe(true);
        expect(run(`EXPLAIN QUERY PLAN ${demo.query}`).r[0].values.at(-1).at(-1)).toMatch(/SEARCH/);
        expect(run(demo.drop).ok).toBe(true);
      }

      const adv = advancedExamples(ds);
      for (const tab of ADVANCED_TABS) {
        const res = run(adv[tab].sql);
        expect(res.ok, `${tab}: ${res.error}`).toBe(true);
        expect(res.r[0].values.length, tab).toBeGreaterThan(0);
        if (adv[tab].inner) expect(run(adv[tab].inner).ok, `${tab} inner`).toBe(true);
      }

      const ok = transferScript(ds);
      const fail = transferScript(ds, { fail: true });
      expect(run(ok.watch).r[0].values).toHaveLength(2);
      expect(run(ok.steps[0]).ok).toBe(true);
      expect(run(ok.steps[1]).ok).toBe(true);
      expect(run(fail.steps[1]).ok).toBe(false);
    });
  }

  it('búsqueda binaria', () => {
    const sorted = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    expect(binaryProbes(sorted, 'g')).toEqual([3, 5, 6]);
    expect(binaryProbes(sorted, 'd')).toEqual([3]);
  });
});

describe('preguntas de entrevista', async () => {
  const { INTERVIEW, interviewExamples } = await import('../src/core/sql/interview.js');
  const { DICTS } = await import('../src/i18n/index.js');
  for (const ds of datasets) {
    it(`los ejemplos funcionan en «${ds.id}»`, async () => {
      const { run } = await sandbox(ds);
      for (const [id, sql] of Object.entries(interviewExamples(ds))) {
        const res = run(sql);
        expect(res.ok, `${id}: ${res.error}`).toBe(true);
        expect(res.r[0]?.values.length, id).toBeGreaterThan(0);
      }
    });
  }
  it('cada pregunta tiene texto en ambos idiomas', () => {
    for (const q of INTERVIEW) for (const lang of ['es', 'en']) {
      const item = DICTS[lang].entrevista?.items?.[q.id];
      expect(item?.q && item?.a, `${lang}.${q.id}`).toBeTruthy();
    }
  });
});
