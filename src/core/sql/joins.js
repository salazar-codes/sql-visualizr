/**
 * Lógica pura de los JOIN: qué filas se emparejan y cuáles entran en el resultado
 * según el tipo de JOIN. NULL nunca coincide con nada (igual que en SQL).
 */
import { t } from '../../i18n/index.js';

/** Tipos de JOIN. `short` y `text` se leen del idioma actual (i18n/locales/<idioma>/sql.js). */
const withText = (id, spec) => Object.defineProperties(spec, {
  short: { get: () => t(`sql.joins.${id}.short`), enumerable: true },
  text: { get: () => t(`sql.joins.${id}.text`), enumerable: true },
});

const SPECS = {
  INNER: {
    label: 'INNER JOIN',
    keepLeft: false, keepRight: false,
  },
  LEFT: {
    label: 'LEFT JOIN',
    keepLeft: true, keepRight: false,
  },
  RIGHT: {
    label: 'RIGHT JOIN',
    keepLeft: false, keepRight: true,
  },
  FULL: {
    label: 'FULL JOIN',
    keepLeft: true, keepRight: true,
  },
};
export const JOIN_TYPES = Object.fromEntries(Object.entries(SPECS).map(([id, spec]) => [id, withText(id, spec)]));

/** Parejas [iIzq, iDer] cuyas llaves son iguales (y no NULL). */
export function findLinks(leftKeys, rightKeys) {
  const index = new Map();
  rightKeys.forEach((k, i) => {
    if (k === null || k === undefined) return;
    if (!index.has(k)) index.set(k, []);
    index.get(k).push(i);
  });
  const links = [];
  leftKeys.forEach((k, i) => (index.get(k) ?? []).forEach((j) => links.push([i, j])));
  return links;
}

/** Cuántas filas tendrá el resultado y qué filas de cada lado aparecen. */
export function joinSummary(leftKeys, rightKeys, type) {
  const spec = JOIN_TYPES[type];
  const links = findLinks(leftKeys, rightKeys);
  const leftMatched = new Set(links.map(([l]) => l));
  const rightMatched = new Set(links.map(([, r]) => r));
  const leftOrphans = leftKeys.map((_, i) => i).filter((i) => !leftMatched.has(i));
  const rightOrphans = rightKeys.map((_, i) => i).filter((i) => !rightMatched.has(i));
  const rows = links.length + (spec.keepLeft ? leftOrphans.length : 0) + (spec.keepRight ? rightOrphans.length : 0);
  return { links, leftMatched, rightMatched, leftOrphans, rightOrphans, rows, spec };
}
