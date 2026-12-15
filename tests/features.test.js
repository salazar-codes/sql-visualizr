import { describe, it, expect } from 'vitest';
import { datasets } from '../src/data/datasets/index.js';
import { MISTAKES, buildMistake } from '../src/core/sql/mistakes.js';
import { computeProgress, addItems, AREAS } from '../src/core/progress.js';
import { DICTS } from '../src/i18n/index.js';
import { openDataset } from './helpers.js';

describe('errores comunes', () => {
  for (const ds of datasets) {
    it(`cada error se comporta como dice su tipo en «${ds.id}»`, async () => {
      const { run } = await openDataset(ds);
      for (const m of MISTAKES) {
        const { wrongSql, rightSql } = buildMistake(m, ds);
        const right = run(rightSql);
        expect(right.ok, `${m.id}: la corrección debe funcionar`).toBe(true);
        const wrong = run(wrongSql);
        if (m.kind === 'error') expect(wrong.ok, `${m.id}: debe fallar`).toBe(false);
        else {
          expect(wrong.ok, `${m.id}: debe ejecutarse`).toBe(true);
          expect(JSON.stringify(wrong.results), `${m.id}: el resultado debe ser distinto`).not.toBe(JSON.stringify(right.results));
        }
      }
    });
  }

  it('cada error tiene textos en ambos idiomas', () => {
    for (const m of MISTAKES) for (const lang of ['es', 'en']) expect(DICTS[lang].errores.items[m.id]?.title).toBeTruthy();
  });
});

describe('hoja de apuntes', () => {
  it('los ejemplos funcionan con todos los sets', async () => {
    const { mistakeContext } = await import('../src/core/sql/mistakes.js');
    for (const ds of datasets) {
      const { run } = await openDataset(ds);
      for (const s of DICTS.es.apuntes.sections.filter((x) => x.example)) {
        expect(run(s.example(mistakeContext(ds))).ok).toBe(true);
      }
    }
  });
});

describe('progreso', () => {
  it('suma ítems sin repetir y calcula porcentajes', () => {
    let state = addItems({}, 'joins', ['INNER', 'LEFT']);
    expect(addItems(state, 'joins', 'INNER')).toBe(state);
    state = addItems(state, 'joins', ['RIGHT', 'FULL']);
    const p = computeProgress(state, [{ id: 'a', solved: 2, total: 8 }]);
    expect(p.areas.find((a) => a.id === 'joins').pct).toBe(100);
    expect(p.areas.find((a) => a.id === 'retos')).toMatchObject({ done: 2, total: 8, pct: 25 });
    expect(p.badges.find((b) => b.id === 'joiner').earned).toBe(true);
    // las áreas opcionales (avanzado) no cuentan para el total
    expect(p.overall).toBe(Math.round((100 + 25) / AREAS.filter((a) => !a.optional).length));
  });

  it('sin datos todo está en cero', () => {
    const p = computeProgress();
    expect(p.overall).toBe(0);
    expect(p.badges.every((b) => !b.earned)).toBe(true);
  });
});
