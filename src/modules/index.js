/**
 * Registro de módulos. Para añadir una vista nueva:
 *   1. Crea src/modules/<nombre>/manifest.js con defineModule({...}).
 *   2. Crea su view.js con mount(el, ctx).
 *   3. Agrega sus textos en src/i18n/locales/{es,en}/modules.js (y los de la vista en su propio archivo).
 *   4. Agrega el manifest a esta lista.
 * El router, el menú (agrupado en Aprender / Practicar, y Aprender por nivel) y la ruta del inicio se actualizan solos.
 */
import home from './home/manifest.js';
import intro from './intro/manifest.js';
import consultas from './consultas/manifest.js';
import joins from './joins/manifest.js';
import errores from './errores/manifest.js';
import crud from './crud/manifest.js';
import tablas from './tablas/manifest.js';
import normalizacion from './normalizacion/manifest.js';
import avanzadas from './avanzadas/manifest.js';
import indices from './indices/manifest.js';
import transacciones from './transacciones/manifest.js';
import entrevista from './entrevista/manifest.js';
import retos from './retos/manifest.js';
import libre from './libre/manifest.js';
import apuntes from './apuntes/manifest.js';
import progreso from './progreso/manifest.js';

export const modules = [
  home,
  intro, consultas, joins, errores, // básico
  crud, tablas, normalizacion, // intermedio
  avanzadas, indices, transacciones, // avanzado (opcional)
  retos, libre, apuntes, entrevista, progreso,
];
