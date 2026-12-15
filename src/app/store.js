/**
 * Estado global pequeño y observable. Solo guarda lo que comparten varias vistas
 * (por ejemplo, el set de datos elegido). El estado propio de cada vista vive en la vista.
 */
export function createStore(initialState) {
  let state = { ...initialState };
  const listeners = new Set();

  return {
    get: () => state,
    set(patch) {
      const next = { ...state, ...patch };
      if (Object.keys(patch).every((k) => Object.is(state[k], next[k]))) return;
      const prev = state;
      state = next;
      listeners.forEach((fn) => fn(state, prev));
    },
    /** Devuelve una función para desuscribirse: llámala en el cleanup de la vista. */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
