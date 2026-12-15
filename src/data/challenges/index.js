/** Retos por set de datos. Para agregar retos, edita el archivo del set (las pruebas validan las soluciones). */
import peliculas from './peliculas.js';
import pokemon from './pokemon.js';
import canciones from './canciones.js';
import tienda from './tienda.js';

export const challengesByDataset = { peliculas, pokemon, canciones, tienda };
import { getLocale } from '../../i18n/index.js';

/** Retos del set en el idioma actual (los campos de `en` reemplazan a los españoles). */
export const challengesFor = (datasetId) =>
  (challengesByDataset[datasetId] ?? []).map((c) => (getLocale() === 'en' && c.en ? { ...c, ...c.en } : c));
