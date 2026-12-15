/**
 * Registro de módulos. Para añadir una vista nueva:
 *   1. Crea src/modules/<nombre>/manifest.js con defineModule({...}).
 *   2. Crea su view.js con mount(el, ctx).
 *   3. Agrega el manifest a esta lista.
 * El router, la navegación y el home se actualizan solos.
 */
import home from './home/manifest.js';
import intro from './intro/manifest.js';
import consultas from './consultas/manifest.js';
import joins from './joins/manifest.js';
import retos from './retos/manifest.js';

export const modules = [home, intro, consultas, joins, retos];
