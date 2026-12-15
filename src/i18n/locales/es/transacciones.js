/** Textos de «Transacciones». */
export default {
  eyebrow: 'Todo o nada',
  title: 'Transacciones',
  lead: 'Algunos cambios solo tienen sentido juntos. Una transacción garantiza que se guarden todos o ninguno.',
  pattern: 'Cómo se escribe',
  code: 'BEGIN;\n  -- cambio 1\n  -- cambio 2\nCOMMIT;   -- o ROLLBACK;',
  idea: {
    title: 'Pasar 10 de una fila a otra',
    text: ({ tbl, num }) => `Piensa en una transferencia: a la fila 1 de <code>${tbl}</code> le restamos 10 de <code>${num}</code> y a la fila 2 le sumamos 10. Si lo primero pasa y lo segundo falla, desaparecieron 10. Con <b>BEGIN</b> los cambios quedan «en borrador» hasta <b>COMMIT</b> (guardar) o <b>ROLLBACK</b> (descartar).`,
  },
  useTx: 'Usar transacción (BEGIN)',
  fail: 'Simular un error en el segundo paso',
  runCommit: 'Ejecutar y COMMIT',
  runRollback: 'Ejecutar y ROLLBACK',
  runPlain: 'Ejecutar los dos pasos',
  before: 'Antes',
  forcedRollback: 'Un paso falló, así que en vez de COMMIT se hace ROLLBACK: no se guarda nada a medias.',
  verdict: {
    commit: 'COMMIT guardó los dos cambios juntos. Lo que se restó en una fila se sumó en la otra.',
    rollback: 'ROLLBACK descartó todo: los datos quedaron exactamente como antes del BEGIN.',
    txFail: 'El segundo paso falló y ROLLBACK deshizo también el primero. Nada quedó a medias: esa es la gracia.',
    noTxOk: 'Funcionó, pero sin transacción. Prueba a simular el error: verás que el primer cambio queda guardado solo.',
    noTxFail: 'Sin transacción, el primer cambio quedó guardado aunque el segundo falló: se restaron 10 que no se sumaron en ningún lado. Ahora activa «Usar transacción» y repite.',
  },
  acid: {
    title: 'ACID: lo que promete una transacción',
    A: { name: 'Atomicidad', text: 'Todo o nada: o se aplican todos los cambios, o ninguno.' },
    C: { name: 'Consistencia', text: 'Al terminar, se siguen cumpliendo todas las reglas de las tablas (NOT NULL, llaves foráneas…).' },
    I: { name: 'Aislamiento', text: 'Mientras no hagas COMMIT, los demás no ven tus cambios a medias.' },
    D: { name: 'Durabilidad', text: 'Después del COMMIT, los cambios quedan guardados aunque se corte la luz.' },
  },
};
