/**
 * Adaptador de SQLite (sql.js). Es el ÚNICO archivo que conoce sql.js:
 * el resto de la app usa la interfaz que devuelve createSqlEngine().
 *
 * Interfaz (puerto):
 *   loadDataset(dataset) -> Promise<void>   reemplaza la base por la del set
 *   query(sql)           -> { ok, results: [{ columns, rows }], error? }
 *   tableRows(name)      -> { columns, rows }
 *   reset()              -> Promise<void>     vuelve a cargar el set desde cero (base de práctica)
 *   close()                                   libera la memoria de la base
 *
 * Con { foreignKeys: true } SQLite hace cumplir las llaves foráneas (para la base de práctica,
 * donde se insertan, cambian y borran filas). query() devuelve además `changes`: filas afectadas.
 */
import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { datasetToSql } from '../../core/dataset/schema.js';
import { translateSqlError } from '../../core/sql/errors.js';
import { t } from '../../i18n/index.js';

let sqlJsPromise;
const loadSqlJs = () => (sqlJsPromise ??= initSqlJs({ locateFile: () => wasmUrl }));

export function createSqlEngine({ foreignKeys = false } = {}) {
  let db = null;
  let currentId = null;
  let currentDataset = null;

  async function loadDataset(dataset) {
    if (currentId === dataset.id && db) return;
    const SQL = await loadSqlJs();
    db?.close();
    db = new SQL.Database();
    db.run(datasetToSql(dataset));
    if (foreignKeys) db.run('PRAGMA foreign_keys = ON;');
    currentId = dataset.id;
    currentDataset = dataset;
  }

  async function reset() {
    if (!currentDataset) return;
    currentId = null;
    await loadDataset(currentDataset);
  }

  function query(sql) {
    if (!db) return { ok: false, results: [], error: t('sql.errors.loading') };
    try {
      const results = db.exec(sql).map(({ columns, values }) => ({ columns, rows: values }));
      // sql.js no devuelve nada cuando un SELECT tiene 0 filas: recuperamos sus columnas
      // para poder mostrar «0 filas» con encabezados en vez de «no hubo tabla».
      if (!results.length) {
        const stmt = db.prepare(sql);
        const columns = stmt.getColumnNames();
        stmt.free();
        if (columns.length) results.push({ columns, rows: [] });
      }
      return { ok: true, results, changes: db.getRowsModified() };
    } catch (err) {
      return { ok: false, results: [], error: translateSqlError(err.message), raw: err.message };
    }
  }

  const tableRows = (name) => query(`SELECT * FROM "${name.replaceAll('"', '""')}"`).results[0] ?? { columns: [], rows: [] };

  function close() {
    db?.close();
    db = null;
    currentId = null;
  }

  return { loadDataset, query, tableRows, reset, close, get datasetId() { return currentId; } };
}
