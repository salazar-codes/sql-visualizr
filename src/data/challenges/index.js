/** Retos por set de datos. Para agregar retos, edita el archivo del set (las pruebas validan las soluciones). */
import peliculas from './peliculas.js';
import pokemon from './pokemon.js';
import canciones from './canciones.js';

export const challengesByDataset = { peliculas, pokemon, canciones };
export const challengesFor = (datasetId) => challengesByDataset[datasetId] ?? [];
