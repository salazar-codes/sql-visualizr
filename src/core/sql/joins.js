/**
 * Lógica pura de los JOIN: qué filas se emparejan y cuáles entran en el resultado
 * según el tipo de JOIN. NULL nunca coincide con nada (igual que en SQL).
 */
export const JOIN_TYPES = {
  INNER: {
    label: 'INNER JOIN',
    short: 'Solo las parejas',
    text: 'Se queda solo con las filas que encontraron pareja en la otra tabla. Las filas sin pareja desaparecen de ambos lados.',
    keepLeft: false, keepRight: false,
  },
  LEFT: {
    label: 'LEFT JOIN',
    short: 'Toda la izquierda',
    text: 'Conserva TODAS las filas de la tabla izquierda. Si una no tiene pareja, las columnas de la derecha se rellenan con NULL.',
    keepLeft: true, keepRight: false,
  },
  RIGHT: {
    label: 'RIGHT JOIN',
    short: 'Toda la derecha',
    text: 'Conserva TODAS las filas de la tabla derecha. Si una no tiene pareja, las columnas de la izquierda se rellenan con NULL.',
    keepLeft: false, keepRight: true,
  },
  FULL: {
    label: 'FULL JOIN',
    short: 'Todo de ambas',
    text: 'Conserva todas las filas de ambas tablas. Donde no hay pareja, el lado que falta queda en NULL.',
    keepLeft: true, keepRight: true,
  },
};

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
