/**
 * Guarda el progreso en el almacenamiento y avisa a quien escuche.
 * Los retos resueltos se leen de las claves `retos:<set>` que ya usa el modo reto.
 *
 *   progress.mark('joins', 'LEFT');          progress.mark('consultas', ['where', 'order']);
 *   progress.summary() → { areas, overall, badges }
 */
import { addItems, computeProgress } from '../../core/progress.js';

const KEY = 'progress';

export function createProgressStore(storage, { datasets, challengesFor }) {
  const listeners = new Set();
  let state = storage.get(KEY, {}) ?? {};
  const notify = () => listeners.forEach((fn) => fn());

  const retos = () => datasets.map((d) => {
    const ids = new Set(challengesFor(d.id).map((c) => c.id));
    return { id: d.id, solved: (storage.get(`retos:${d.id}`, []) ?? []).filter((x) => ids.has(x)).length, total: ids.size };
  });

  return {
    mark(area, items) {
      const next = addItems(state, area, items);
      if (next === state) return;
      state = next;
      storage.set(KEY, state);
      notify();
    },
    summary: () => computeProgress(state, retos()),
    refresh: notify,
    reset() {
      state = {};
      storage.set(KEY, state);
      datasets.forEach((d) => storage.set(`retos:${d.id}`, []));
      notify();
    },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
