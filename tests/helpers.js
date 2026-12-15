import initSqlJs from 'sql.js';
import { datasetToSql } from '../src/core/dataset/schema.js';

/** Base sql.js con un set cargado y una función run() igual a la del navegador. */
export async function openDataset(dataset) {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run(datasetToSql(dataset));
  const run = (sql) => {
    try {
      return { ok: true, results: db.exec(sql).map(({ columns, values }) => ({ columns, rows: values })) };
    } catch (e) {
      return { ok: false, results: [], error: e.message };
    }
  };
  return { db, run };
}
