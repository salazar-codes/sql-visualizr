/**
 * Preguntas de entrevista de SQL. Aquí solo va lo que no es texto: el nivel y, si la pregunta lo permite,
 * una consulta de ejemplo armada con los nombres del set elegido (los tests la ejecutan en todos los sets).
 * La pregunta, la respuesta y el consejo viven en i18n: entrevista.items.<id>.
 */
import { labContext } from './lab.js';

export const INTERVIEW_LEVELS = ['basic', 'intermediate', 'advanced'];

export const INTERVIEW = [
  { id: 'whereHaving', level: 'basic', example: (c) => `SELECT ${c.cat}, COUNT(*) AS total\nFROM ${c.tbl}\nWHERE ${c.num} > ${c.th}      -- filtra filas\nGROUP BY ${c.cat}\nHAVING COUNT(*) >= 1;   -- filtra grupos` },
  { id: 'null', level: 'basic', example: (c) => `SELECT COUNT(*) AS con_null\nFROM ${c.tbl}\nWHERE ${c.fk} IS NULL;` },
  { id: 'count', level: 'basic', example: (c) => `SELECT COUNT(*) AS filas,\n       COUNT(${c.fk}) AS con_valor,\n       COUNT(DISTINCT ${c.cat}) AS distintos\nFROM ${c.tbl};` },
  { id: 'keys', level: 'basic' },
  { id: 'joins', level: 'basic', example: (c) => `SELECT h.${c.label}, p.${c.plabel}\nFROM ${c.tbl} h\nLEFT JOIN ${c.parent} p ON h.${c.fk} = p.${c.pk};` },
  { id: 'deleteDrop', level: 'basic' },
  { id: 'order', level: 'intermediate' },
  { id: 'union', level: 'intermediate', example: (c) => `SELECT ${c.cat} FROM ${c.tbl}\nUNION\nSELECT ${c.cat} FROM ${c.tbl};` },
  { id: 'second', level: 'intermediate', example: (c) => `SELECT MAX(${c.num}) AS segundo\nFROM ${c.tbl}\nWHERE ${c.num} < (SELECT MAX(${c.num}) FROM ${c.tbl});` },
  { id: 'duplicates', level: 'intermediate', example: (c) => `SELECT ${c.cat}, COUNT(*) AS veces\nFROM ${c.tbl}\nGROUP BY ${c.cat}\nHAVING COUNT(*) > 1;` },
  { id: 'normalize', level: 'intermediate' },
  { id: 'index', level: 'advanced' },
  { id: 'ranks', level: 'advanced', example: (c) => `SELECT ${c.label}, ${c.cat},\n  ROW_NUMBER() OVER (ORDER BY ${c.cat}) AS row_number,\n  RANK()       OVER (ORDER BY ${c.cat}) AS rank,\n  DENSE_RANK() OVER (ORDER BY ${c.cat}) AS dense_rank\nFROM ${c.tbl};` },
  { id: 'acid', level: 'advanced' },
  { id: 'correlated', level: 'advanced', example: (c) => `SELECT h.${c.label}, h.${c.cat}, h.${c.rank}\nFROM ${c.tbl} h\nWHERE h.${c.rank} = (\n  SELECT MAX(x.${c.rank}) FROM ${c.tbl} x\n  WHERE x.${c.cat} = h.${c.cat}\n);` },
];

/** Ejemplos listos para el set elegido: { id: sql }. */
export function interviewExamples(ds) {
  const c = labContext(ds);
  return Object.fromEntries(INTERVIEW.filter((q) => q.example).map((q) => [q.id, q.example(c)]));
}
