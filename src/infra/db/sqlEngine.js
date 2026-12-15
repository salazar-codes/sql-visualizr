/**
 * Adaptador de SQLite (sql.js). Es el ÚNICO archivo que conoce sql.js:
 * el resto de la app usa la interfaz que devuelve createSqlEngine().
 *
 * Interfaz (puerto):
 *   loadDataset(dataset) -> Promise<void>   reemplaza la base por la del set
 *   query(sql)           -> { ok, results: [{ columns, rows }], error? }
 *   tableRows(name)      -> { columns, rows }
 */
import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { datasetToSql } from '../../core/dataset/schema.js';
import { translateSqlError } from '../../core/sql/errors.js';

let sqlJsPromise;
const loadSqlJs = () => (sqlJsPromise ??= initSqlJs({ locateFile: () => wasmUrl }));

export function createSqlEngine() {
  let db = null;
  let currentId = null;

  async function loadDataset(dataset) {
    if (currentId === dataset.id && db) return;
    const SQL = await loadSqlJs();
    db?.close();
    db = new SQL.Database();
    db.run(datasetToSql(dataset));
    currentId = dataset.id;
  }

  function query(sql) {
    if (!db) return { ok: false, results: [], error: 'La base de datos todavía se está cargando.' };
    try {
      const results = db.exec(sql).map(({ columns, values }) => ({ columns, rows: values }));
      return { ok: true, results };
    } catch (err) {
      return { ok: false, results: [], error: translateSqlError(err.message), raw: err.message };
    }
  }

  const tableRows = (name) => query(`SELECT * FROM "${name.replaceAll('"', '""')}"`).results[0] ?? { columns: [], rows: [] };

  return { loadDataset, query, tableRows, get datasetId() { return currentId; } };
}
