/** Textos de CRUD (INSERT, UPDATE, DELETE). */
export default {
  eyebrow: 'Modificar datos',
  title: 'CRUD: crear, cambiar y borrar',
  lead: 'Hasta ahora solo leíste datos con SELECT. Aquí los modificas y ves, fila por fila, qué cambió.',
  tabsLabel: 'Tipo de sentencia',
  tabs: { insert: 'INSERT', update: 'UPDATE', delete: 'DELETE', danger: 'Sin WHERE ⚠' },
  pattern: 'Cómo se escribe',
  beforeAfter: 'antes → después',
  notWrite: 'Esta consulta solo lee datos. Aquí brillan INSERT, UPDATE y DELETE.',
  affected: ({ n, added, changed, deleted }) => {
    const parts = [added && `${added} nueva${added === 1 ? '' : 's'}`, changed && `${changed} cambiada${changed === 1 ? '' : 's'}`, deleted && `${deleted} borrada${deleted === 1 ? '' : 's'}`].filter(Boolean);
    return `<b>${n} fila${n === 1 ? '' : 's'} afectada${n === 1 ? '' : 's'}</b>${parts.length ? ` (${parts.join(', ')})` : ''}.`;
  },
  legend: { new: 'Fila nueva', changed: 'Valor cambiado (el viejo, tachado)', deleted: 'Fila borrada' },
  noWhere: {
    title: 'Ojo: no tenía WHERE.',
    text: ({ n }) => `Sin WHERE la sentencia se aplica a <b>todas</b> las filas: cambiaste ${n}. En una base real no hay «deshacer». Por eso muchos escriben primero el WHERE y prueban con un SELECT.`,
  },
  items: {
    insert: {
      title: 'INSERT: agregar filas',
      text: 'Pones el nombre de la tabla, las columnas que vas a llenar y sus valores, <b>en el mismo orden</b>. Las columnas que no nombres quedan en NULL (o con su valor por defecto) y la llave primaria se numera sola.',
      pattern: 'INSERT INTO tabla (columna1, columna2)\nVALUES (valor1, valor2);',
      tip: 'Puedes insertar varias filas de una vez separando los grupos con comas: VALUES (…), (…);',
    },
    update: {
      title: 'UPDATE: cambiar valores',
      text: 'SET dice qué columna cambia y a qué valor (puede usar el valor actual, como <code>columna + 1</code>). WHERE dice <b>en qué filas</b>. Solo se tocan las filas que cumplen el WHERE.',
      pattern: 'UPDATE tabla\nSET columna = nuevo_valor\nWHERE condición;',
      tip: 'Antes de un UPDATE, prueba el mismo WHERE con un SELECT: así ves qué filas vas a cambiar.',
    },
    delete: {
      title: 'DELETE: borrar filas',
      text: 'Borra las filas completas que cumplen el WHERE. Si otra tabla apunta a esas filas con una llave foránea, SQLite no te deja borrarlas: protege las relaciones.',
      pattern: 'DELETE FROM tabla\nWHERE condición;',
      tip: 'DELETE borra filas, no columnas ni la tabla. Para borrar la tabla entera se usa DROP TABLE.',
    },
    danger: {
      title: 'El error más caro: olvidar el WHERE',
      text: 'Este UPDATE no tiene WHERE, así que cambia <b>todas</b> las filas de la tabla. SQL no pregunta «¿estás seguro?». Ejecútalo y mira la tabla: aquí no pasa nada, porque es una copia.',
      pattern: 'UPDATE tabla\nSET columna = valor;   -- ¡todas las filas!',
      tip: 'Usa «Restaurar datos» para volver a empezar cuando quieras.',
    },
  },
};
