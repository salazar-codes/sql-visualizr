/**
 * Temas de color: oscuro (pared de noche) y claro (crema, estilo editor).
 * El tema vive en <html data-theme="…">; los colores están en styles/tokens.css.
 * index.html aplica el tema guardado antes de pintar, para que no haya parpadeo.
 */
export const THEMES = [
  { id: 'oscuro', label: 'Oscuro', icon: 'moon', meta: '#0c0c0e' },
  { id: 'claro', label: 'Claro', icon: 'sun', meta: '#f3e9cc' },
];

export function createTheme(storage) {
  const prefersLight = () => matchMedia?.('(prefers-color-scheme: light)').matches;
  // «medio» y «papel» eran temas de versiones anteriores: ahora son el claro
  const saved = storage.get('theme');
  let current = (saved === 'medio' || saved === 'papel' ? 'claro' : saved) ?? (prefersLight() ? 'claro' : 'oscuro');
  const listeners = new Set();

  function apply(id) {
    current = THEMES.some((t) => t.id === id) ? id : 'oscuro';
    document.documentElement.dataset.theme = current;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEMES.find((t) => t.id === current).meta);
    listeners.forEach((fn) => fn(current));
  }
  apply(current);

  return {
    get: () => THEMES.find((t) => t.id === current),
    set(id) { storage.set('theme', id); apply(id); },
    next() {
      const i = THEMES.findIndex((t) => t.id === current);
      this.set(THEMES[(i + 1) % THEMES.length].id);
    },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
