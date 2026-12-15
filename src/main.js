/**
 * Punto de composición: aquí (y solo aquí) se conectan las piezas.
 * Las vistas reciben sus dependencias por `ctx`, nunca importan singletons.
 */
import '@fontsource-variable/archivo';
import '@fontsource/anton';
import '@fontsource/permanent-marker';
import '@fontsource-variable/jetbrains-mono';
import './ui/styles/index.css';

import { createStore } from './app/store.js';
import { createRouter } from './app/router.js';
import { createShell } from './ui/components/shell.js';
import { modules } from './modules/index.js';
import { datasets, defaultDatasetId, getDataset } from './data/datasets/index.js';
import { createSqlEngine } from './infra/db/sqlEngine.js';
import { localStore } from './infra/storage/localStore.js';
import { challengesFor } from './data/challenges/index.js';

const savedDataset = localStore.get('dataset', defaultDatasetId);
const store = createStore({
  datasetId: getDataset(savedDataset).id,
  dbReady: false,
  dbVersion: 0, // aumenta cada vez que la base se recarga: las vistas lo escuchan para refrescarse
});
const db = createSqlEngine();

async function syncDatabase() {
  const { datasetId } = store.get();
  store.set({ dbReady: false });
  await db.loadDataset(getDataset(datasetId));
  if (store.get().datasetId === datasetId) store.set({ dbReady: true, dbVersion: store.get().dbVersion + 1 });
}

store.subscribe((state, prev) => {
  if (state.datasetId !== prev.datasetId) {
    localStore.set('dataset', state.datasetId);
    document.documentElement.style.setProperty('--dataset-accent', getDataset(state.datasetId).accent);
    syncDatabase();
  }
});

const shell = createShell({ root: document.getElementById('app'), modules, datasets, store });
document.documentElement.style.setProperty('--dataset-accent', getDataset(store.get().datasetId).accent);

const router = createRouter({
  modules,
  outlet: shell.outlet,
  context: { db, store, datasets, getDataset, challengesFor, storage: localStore, navigate: (r) => router.navigate(r) },
  onChange: (mod) => shell.setActive(mod),
});

syncDatabase();
router.start();
