/**
 * Contrato de un módulo (una "vista" de la app).
 *
 * defineModule({
 *   id: 'joins',              // único
 *   route: '/joins',          // ruta del hash
 *   title: 'JOIN',            // nombre corto (menú)
 *   summary: '…',             // una línea para la tarjeta del home
 *   icon: 'join',             // ver src/ui/icons.js
 *   order: 40,                // orden en la ruta de aprendizaje
 *   status: 'ready' | 'soon', // 'soon' muestra "Próximamente"
 *   nav: true,                // aparece en la barra de navegación
 *   load: () => import('./view.js'),
 * })
 *
 * La vista (view.js) exporta:
 *   mount(el, ctx) -> cleanup?   ctx = { db, store, datasets, navigate, module }
 * Todo lo que la vista cree (listeners, timers, WebGL) debe liberarse en cleanup.
 */
const REQUIRED = ['id', 'route', 'title', 'load'];

export function defineModule(manifest) {
  for (const key of REQUIRED) {
    if (!manifest[key]) throw new Error(`Módulo inválido: falta "${key}"`);
  }
  return Object.freeze({ status: 'ready', nav: true, order: 100, icon: 'dot', summary: '', ...manifest });
}
