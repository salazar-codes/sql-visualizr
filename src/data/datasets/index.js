/**
 * Catálogo de sets de datos. Para añadir uno nuevo:
 *   1. Crea un archivo junto a este con la misma forma que peliculas.js.
 *   2. Impórtalo y agrégalo a la lista de abajo.
 */
import peliculas from './peliculas.js';
import pokemon from './pokemon.js';
import canciones from './canciones.js';
import tienda from './tienda.js';

export const datasets = [peliculas, pokemon, canciones, tienda];
export const defaultDatasetId = peliculas.id;
export const getDataset = (id) => datasets.find((d) => d.id === id) ?? datasets[0];
