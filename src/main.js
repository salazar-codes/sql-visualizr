/**
 * Punto de composición: aquí (y solo aquí) se conectan las piezas.
 * Las vistas reciben sus dependencias por `ctx`, nunca importan singletons.
 */
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource/patrick-hand';
import '@fontsource-variable/jetbrains-mono';
import './ui/styles/index.css';

import { createStore } from './app/store.js';
import { createRouter } from './app/router.js';
import { createShell } from './ui/components/shell.js';
import { createTheme } from './ui/theme.js';
import { setupScrollHints } from './ui/effects/scrollHints.js';
import { modules } from './modules/index.js';
import { datasets, defaultDatasetId, getDataset } from './data/datasets/index.js';
import { createSqlEngine } from './infra/db/sqlEngine.js';
import { localStore } from './infra/storage/localStore.js';
import { challengesFor } from './data/challenges/index.js';
import { createProgressStore } from './infra/progress/progressStore.js';
import { setLocale, getLocale, LOCALES, t } from './i18n/index.js';

// Idioma: el guardado, o el del navegador la primera vez.
const browserLang = (navigator.language ?? 'es').slice(0, 2);
setLocale(localStore.get('locale') ?? (LOCALES.some((l) => l.id === browserLang) ? browserLang : 'es'));
const applyDocumentLocale = () => {
  document.documentElement.lang = getLocale();
  const skip = document.querySelector('.skip-link');
  if (skip) skip.textContent = t('common.app.skip');
};
applyDocumentLocale();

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
    progress.mark('datasets', state.datasetId);
    syncDatabase();
  }
});

const progress = createProgressStore(localStore, { datasets, challengesFor });
progress.mark('datasets', store.get().datasetId);

const theme = createTheme(localStore);
const shell = createShell({
  root: document.getElementById('app'), modules, datasets, store, theme,
  onLocale(id) {
    setLocale(id);
    localStore.set('locale', id);
    applyDocumentLocale();
    shell.repaint();
    router.reload();
  },
});
document.documentElement.style.setProperty('--dataset-accent', getDataset(store.get().datasetId).accent);

const router = createRouter({
  modules,
  outlet: shell.outlet,
  context: {
    db, store,
    // base de práctica aparte: ahí se insertan, cambian y borran filas sin tocar la base principal
    createSandbox: async (datasetId = store.get().datasetId) => {
      const engine = createSqlEngine({ foreignKeys: true });
      await engine.loadDataset(getDataset(datasetId));
      return engine;
    },
    theme, datasets, getDataset, challengesFor, storage: localStore, progress, navigate: (r) => router.navigate(r) },
  onChange: (mod) => shell.setActive(mod),
});

syncDatabase();
router.start();
setupScrollHints(document.getElementById('app'));
