/**
 * Progreso global (puro, sin DOM ni localStorage).
 *
 * `state` es lo que se guarda: { intro: ['tabla', …], joins: ['INNER', …], … }.
 * `retos` llega aparte porque cada set guarda sus retos resueltos: { solved, total }.
 * Para medir un módulo nuevo: agrégalo a AREAS con la lista de cosas que hay que ver o hacer.
 */
import { MISTAKE_IDS } from './sql/mistakes.js';
import { INTERVIEW } from './sql/interview.js';

export const AREAS = [
  { id: 'intro', route: '/intro', items: ['tabla', 'fila', 'columna', 'tipo', 'pk', 'fk', 'relacion'] },
  { id: 'consultas', route: '/consultas', items: ['where', 'group', 'having', 'order', 'limit'] },
  { id: 'joins', route: '/joins', items: ['INNER', 'LEFT', 'RIGHT', 'FULL'] },
  { id: 'errores', route: '/errores', items: MISTAKE_IDS },
  { id: 'crud', route: '/crud', items: ['insert', 'update', 'delete', 'noWhere'] },
  { id: 'tablas', route: '/tablas', items: ['create', 'valid', 'notNull', 'unique', 'check', 'fk'] },
  { id: 'normalizacion', route: '/normalizacion', items: ['flat', 'problems', 'split', 'forms'] },
  { id: 'avanzadas', route: '/avanzadas', items: ['subquery', 'cte', 'union', 'case', 'window'], optional: true },
  { id: 'indices', route: '/indices', items: ['scan', 'search'], optional: true },
  { id: 'transacciones', route: '/transacciones', items: ['commit', 'rollback', 'error'], optional: true },
  { id: 'retos', route: '/retos', items: null }, // se cuenta con los retos resueltos
  { id: 'libre', route: '/libre', items: ['run', 'join', 'share'] },
  { id: 'apuntes', route: '/apuntes', items: ['visit', 'print'] },
  { id: 'entrevista', route: '/entrevista', items: INTERVIEW.map((q) => q.id) },
];

export const BADGES = [
  { id: 'basics', icon: 'table', test: (a) => a.intro.pct === 100 },
  { id: 'animator', icon: 'play', test: (a) => a.consultas.pct === 100 },
  { id: 'joiner', icon: 'join', test: (a) => a.joins.pct === 100 },
  { id: 'debugger', icon: 'bug', test: (a) => a.errores.pct === 100 },
  { id: 'challenger', icon: 'target', test: (a) => a.retos.done >= 5 },
  { id: 'master', icon: 'trophy', test: (a, x) => x.retosPerDataset.some((r) => r.total && r.solved === r.total) },
  { id: 'explorer', icon: 'database', test: (a, x) => (x.state.datasets?.length ?? 0) >= 4 },
  { id: 'editor', icon: 'edit', test: (a) => a.crud.pct === 100 },
  { id: 'architect', icon: 'key', test: (a) => a.tablas.pct === 100 && a.normalizacion.pct === 100 },
  { id: 'advanced', icon: 'spark', test: (a) => a.avanzadas.pct === 100 && a.indices.pct === 100 && a.transacciones.pct === 100 },
  { id: 'interview', icon: 'bulb', test: (a) => a.entrevista.pct === 100 },
  { id: 'free', icon: 'terminal', test: (a) => a.libre.pct === 100 },
];

const pct = (done, total) => (total ? Math.round((done / total) * 100) : 0);

/**
 * @param state            progreso guardado
 * @param retosPerDataset  [{ id, solved, total }]
 */
export function computeProgress(state = {}, retosPerDataset = []) {
  const areas = {};
  for (const area of AREAS) {
    if (area.items === null) {
      const done = retosPerDataset.reduce((s, r) => s + r.solved, 0);
      const total = retosPerDataset.reduce((s, r) => s + r.total, 0);
      areas[area.id] = { ...area, done, total, pct: pct(done, total) };
    } else {
      const seen = new Set(state[area.id] ?? []);
      const done = area.items.filter((i) => seen.has(i)).length;
      areas[area.id] = { ...area, done, total: area.items.length, pct: pct(done, area.items.length) };
    }
  }
  const list = AREAS.map((a) => areas[a.id]);
  // Cada área pesa lo mismo en el total, sin importar cuántos ítems tenga.
  // Las áreas opcionales (nivel avanzado) no cuentan para el total: no castigan a quien no llega ahí.
  const core = list.filter((a) => !a.optional);
  const overall = Math.round(core.reduce((s, a) => s + a.pct, 0) / core.length);
  const extra = { state, retosPerDataset };
  const badges = BADGES.map((b) => ({ id: b.id, icon: b.icon, earned: Boolean(b.test(areas, extra)) }));
  return { areas: list, overall, badges };
}

/** Agrega ítems sin repetir. Devuelve el mismo estado si no cambió nada. */
export function addItems(state, area, items) {
  const list = (Array.isArray(items) ? items : [items]).filter(Boolean);
  const current = state[area] ?? [];
  const fresh = list.filter((i) => !current.includes(i));
  return fresh.length ? { ...state, [area]: [...current, ...fresh] } : state;
}
