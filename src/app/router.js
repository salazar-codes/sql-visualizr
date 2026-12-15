import { t } from '../i18n/index.js';

/**
 * Router por hash (#/ruta). Funciona en GitHub Pages sin configurar el servidor.
 * Cada ruta apunta a un módulo del registro; su vista se carga bajo demanda.
 */
export function createRouter({ modules, outlet, context, onChange }) {
  let current = null; // { module, cleanup }
  let navToken = 0;

  const parse = () => {
    const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
    return modules.find((m) => m.route === path) ?? modules.find((m) => m.route === '/');
  };

  async function render({ keepScroll = false } = {}) {
    const token = ++navToken;
    const mod = parse();
    onChange?.(mod);

    const swap = async () => {
      current?.cleanup?.();
      current = null;
      outlet.replaceChildren();
      outlet.dataset.module = mod.id;
      outlet.setAttribute('aria-busy', 'true');
      try {
        const view = await mod.load();
        if (token !== navToken) return; // el usuario navegó a otra parte mientras cargaba
        const cleanup = await view.mount(outlet, { ...context, module: mod });
        if (token !== navToken) {
          cleanup?.(); // la vista terminó de montarse tarde: la liberamos enseguida
          return;
        }
        current = { module: mod, cleanup };
      } catch (err) {
        console.error(err);
        outlet.innerHTML = `<div class="page"><p class="error-box">${t('common.app.loadError')}</p></div>`;
      } finally {
        outlet.removeAttribute('aria-busy');
      }
      if (!keepScroll) window.scrollTo({ top: 0, behavior: 'instant' });
      document.title = mod.route === '/' ? t('common.app.title') : t('common.app.pageTitle', { title: mod.title });
    };

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && current && !reduce) {
      const transition = document.startViewTransition(swap);
      transition.ready.catch(() => {}); // abortada (p. ej. al rotar el móvil): no es un error
    } else {
      await swap();
    }
  }

  return {
    start() {
      addEventListener('hashchange', () => render());
      render();
    },
    navigate: (route) => {
      location.hash = route;
    },
    /** Vuelve a montar la vista actual (p. ej. al cambiar de idioma) sin mover el scroll. */
    reload: () => render({ keepScroll: true }),
  };
}
