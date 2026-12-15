/** Textos de «Normalización». Variables: tbl, parent, plabel, pextra, fk, cat, v1, v2, top, n, repeated, rows. */
export default {
  eyebrow: 'Ordenar los datos',
  title: 'Normalización',
  lead: 'Por qué los datos se reparten en varias tablas en vez de guardar todo junto. En 4 pasos, con tus datos.',
  stepsLabel: 'Pasos',
  steps: { flat: 'Todo en una tabla', problems: 'Los problemas', split: 'Separar', forms: 'Formas normales' },
  prev: 'Anterior',
  next: 'Siguiente',
  flat: {
    title: 'Imagina una sola tabla con todo',
    text: ({ tbl, parent, rows }) => `Junta las <b>${rows}</b> filas de <code>${tbl}</code> con los datos de <code>${parent}</code> en una sola tabla grande. Parece cómodo: todo a la vista. Fíjate en las columnas de color.`,
    tip: ({ top, n, repeated }) => `«${top}» aparece escrito <b>${n} veces</b>. En total hay <b>${repeated}</b> datos repetidos que podrían estar una sola vez. Cada color es una misma fila de la otra tabla.`,
  },
  problems: {
    intro: ({ top, n }) => 'Los datos repetidos no solo ocupan espacio. Causan tres problemas, llamados <b>anomalías</b>:',
    update: {
      tag: 'Al cambiar', title: 'Cambios a medias',
      text: ({ top, n, pextra }) => `Si «${top}» cambia su ${pextra}, hay que corregirlo en <b>${n} filas</b>. Si se te olvida una, la tabla dice dos cosas distintas y ya no sabes cuál es la verdad.`,
    },
    insert: {
      tag: 'Al agregar', title: 'No puedes guardar algo suelto',
      text: ({ parent, tbl }) => `¿Quieres registrar un nuevo dato de <code>${parent}</code> que aún no tiene nada en <code>${tbl}</code>? En la tabla única no hay dónde: cada fila necesita las dos cosas.`,
    },
    delete: {
      tag: 'Al borrar', title: 'Borras de más',
      text: ({ tbl, parent }) => `Si borras la última fila de <code>${tbl}</code> que menciona a alguien de <code>${parent}</code>, sus datos desaparecen con ella, aunque querías conservarlos.`,
    },
  },
  split: {
    intro: ({ parent, tbl, fk }) => `La solución: cada cosa en su tabla. Los datos de <code>${parent}</code> se escriben <b>una sola vez</b>, y <code>${tbl}</code> solo guarda su número en <code>${fk}</code> (una llave foránea).`,
    once: 'cada uno, una sola vez',
    onlyId: ({ fk }) => `solo guarda ${fk}`,
    result: ({ top, pextra }) => `Ahora cambiar el ${pextra} de «${top}» es cambiar <b>una celda</b>. Puedes agregar datos nuevos en cualquiera de las dos tablas y borrar filas sin perder lo demás.`,
    join: 'Y cuando necesitas verlas juntas otra vez, para eso existe el JOIN.',
  },
  forms: {
    intro: 'Las «formas normales» son reglas para revisar el diseño. Se cumplen en orden: cada una incluye a la anterior. En el día a día, con llegar a la tercera basta.',
    example: 'Ejemplo',
    n1: {
      tag: '1FN', title: 'Un solo valor por celda',
      text: 'Cada celda guarda un dato, no una lista. Y no hay columnas repetidas como «tel1, tel2, tel3».',
      example: ({ cat, v1, v2 }) => `Mal: <code>${cat} = '${v1}, ${v2}'</code>. Bien: una fila por cada valor, o una tabla aparte.`,
    },
    n2: {
      tag: '2FN', title: 'Todo depende de la llave completa',
      text: 'Importa cuando la llave primaria tiene dos columnas: ningún dato puede depender solo de una de ellas.',
      example: ({ tbl, parent }) => `En una tabla con llave (<code>${tbl}_id</code>, <code>${parent}_id</code>), el nombre de ${parent} depende solo de <code>${parent}_id</code>: va en su propia tabla.`,
    },
    n3: {
      tag: '3FN', title: 'Nada depende de otra columna normal',
      text: 'Una columna no puede depender de otra que no es la llave. Es justo lo que arreglamos en el paso 3.',
      example: ({ tbl, parent, pextra }) => `En la tabla única, <code>${pextra}</code> depende de quién es de ${parent}, no de la fila de ${tbl}. Por eso se mudó a <code>${parent}</code>.`,
    },
    tip: 'Normalizar no es una ley absoluta: a veces se repite un dato a propósito para que una consulta sea más rápida. Pero se decide sabiendo lo que cuesta.',
  },
};
