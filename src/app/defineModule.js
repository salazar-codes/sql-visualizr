/**
 * Contrato de un módulo (una "vista" de la app).
 *
 * defineModule({
 *   id: 'joins',              // único; sus textos están en i18n/locales/<idioma>/modules.js → modules.joins
 *   route: '/joins',          // ruta del hash
 *   icon: 'join',             // ver src/ui/icons.js
 *   group: 'learn',           // 'learn' | 'practice' | null (va suelto en la barra)
 *   order: 40,                // orden dentro de su grupo y en la ruta del inicio
 *   level: 'basic',           // 'basic' | 'intermediate' | 'advanced' (agrupa el menú y la ruta); null = sin nivel
 *   path: true,               // aparece en la ruta de aprendizaje del inicio
 *   status: 'ready' | 'soon', // 'soon' muestra "Próximamente"
 *   nav: true,                // aparece en la navegación
 *   load: () => import('./view.js'),
 * })
 *
 * title, navLabel y summary se leen del idioma actual (getters), así que cambian solos al cambiar de idioma.
 *
 * La vista (view.js) exporta:
 *   mount(el, ctx) -> cleanup?   ctx = { db, createSandbox, store, datasets, getDataset, challengesFor, storage, progress, theme, navigate, module }
 * Todo lo que la vista cree (listeners, timers, WebGL) debe liberarse en cleanup.
 */
import { t } from '../i18n/index.js';

const REQUIRED = ['id', 'route', 'load'];

export function defineModule(manifest) {
  for (const key of REQUIRED) {
    if (!manifest[key]) throw new Error(`Módulo inválido: falta "${key}"`);
  }
  const mod = { status: 'ready', nav: true, group: null, level: null, path: false, order: 100, icon: 'dot', ...manifest };
  Object.defineProperties(mod, {
    title: { get: () => t(`modules.${mod.id}.title`), enumerable: true },
    navLabel: { get: () => { const v = t(`modules.${mod.id}.nav`); return v === `modules.${mod.id}.nav` ? mod.title : v; }, enumerable: true },
    summary: { get: () => { const v = t(`modules.${mod.id}.summary`); return v === `modules.${mod.id}.summary` ? '' : v; }, enumerable: true },
  });
  return Object.freeze(mod);
}
