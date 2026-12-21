/**
 * Temas de color: oscuro (vidrio marino), papel (hoja crema, el intermedio) y claro (planner blanco).
 * El tema vive en <html data-theme="…">; los colores están en styles/tokens.css.
 * index.html aplica el tema guardado antes de pintar, para que no haya parpadeo.
 */
export const THEMES = [
  { id: 'oscuro', label: 'Oscuro', icon: 'moon', meta: '#0a1220', tone: 'dark' },
  { id: 'papel', label: 'Papel', icon: 'contrast', meta: '#e6dcc8', tone: 'light' },
  { id: 'claro', label: 'Claro', icon: 'sun', meta: '#d4e3eb', tone: 'light' },
];

export function createTheme(storage) {
  const prefersLight = () => matchMedia?.('(prefers-color-scheme: light)').matches;
  // «medio» era un tema de versiones anteriores: ahora es «papel», el intermedio
  const saved = storage.get('theme');
  let current = (saved === 'medio' ? 'papel' : saved) ?? (prefersLight() ? 'claro' : 'oscuro');
  const listeners = new Set();

  function apply(id) {
    current = THEMES.some((t) => t.id === id) ? id : 'oscuro';
    document.documentElement.dataset.theme = current;
    // «tono» claro u oscuro: los estilos que solo dependen de si el fondo es claro usan data-tone
    document.documentElement.dataset.tone = THEMES.find((t) => t.id === current).tone;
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
