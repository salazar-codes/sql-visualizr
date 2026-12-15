/** Persistencia mínima en localStorage, tolerante a modo privado o cuotas llenas. */
const PREFIX = 'sqlviz:';

export const localStore = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* sin persistencia: la app sigue funcionando */
    }
  },
};
