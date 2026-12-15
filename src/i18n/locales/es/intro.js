/**
 * Textos del módulo «Bases de datos». Los conceptos son funciones: reciben los nombres reales
 * del set elegido (v = { child, parent, childRows, parentRows, label, numCol, types, fk, parentKey }).
 */
export default {
  eyebrow: 'Módulo 1',
  title: '¿Qué es una base de datos relacional?',
  lead: ({ name }) => `Una base de datos relacional guarda la información en <b>tablas</b> que se conectan entre sí mediante <b>llaves</b>. Toca cada concepto y míralo sobre los datos reales de «${name}».`,
  pathLabel: 'Ruta de conceptos',
  step: ({ n, total }) => `Paso ${n} de ${total}`,
  prev: 'Anterior',
  next: ({ name }) => `Siguiente: ${name}`,
  see: 'Así se ve',
  rows: ({ n }) => `${n} filas`,
  typeAlias: 'tipo',
  concepts: {
    tabla: {
      name: 'Tabla',
      text: (v) => `Una <b>tabla</b> guarda un solo tipo de cosa. Este set tiene dos: <code>${v.child}</code> (${v.childRows} filas) y <code>${v.parent}</code> (${v.parentRows} filas). Se parece a una hoja de cálculo, pero con reglas estrictas.`,
      more: (v) => `Piénsalo como un cajón con etiqueta: en <code>${v.parent}</code> solo hay ${v.parent}, nunca otra cosa. Separar los datos en tablas evita repetir información: los datos de cada fila de <code>${v.parent}</code> se escriben una sola vez y las demás tablas solo los señalan.`,
      highlight: 'Cada recuadro es una tabla.',
    },
    fila: {
      name: 'Fila',
      text: (v) => `Cada <b>fila</b> (o registro) es UNA cosa concreta. La fila resaltada es «${v.label}». Toca otra fila para cambiarla.`,
      more: () => 'Todas las filas de una tabla tienen la misma forma (las mismas columnas), pero distintos valores. Cuando una consulta «filtra», lo que hace es quedarse con algunas filas y descartar otras.',
      highlight: 'La fila resaltada es un solo registro. Toca otra para cambiarla.',
    },
    columna: {
      name: 'Columna',
      text: (v) => `Cada <b>columna</b> (o campo) es un dato que tienen todas las filas. Por ejemplo, <code>${v.numCol}</code>: cada fila tiene su propio valor.`,
      more: () => 'Si la fila es «una cosa», la columna es «una pregunta» que le haces a todas: ¿cuál es tu nombre?, ¿cuánto mides? Con SELECT eliges qué columnas quieres ver.',
      highlight: 'La columna resaltada tiene un valor en cada fila.',
    },
    tipo: {
      name: 'Tipo de dato',
      text: (v) => `Cada columna tiene un <b>tipo</b>: ${v.types}. <code>NULL</code> no es un tipo: significa «aquí no hay dato».`,
      more: () => 'El tipo decide qué puedes hacer con el dato: con números puedes sumar, promediar o comparar con &gt; y &lt;; con texto puedes buscar palabras. Por eso no se mezclan tipos en una columna.',
      highlight: 'Debajo del nombre de cada columna está su tipo.',
    },
    pk: {
      name: 'Llave primaria',
      text: (v) => `La <b>llave primaria</b> (PK) identifica cada fila y nunca se repite. Aquí es <code>id</code> en ambas tablas: no hay dos ${v.child} con el mismo id.`,
      more: () => 'Es como el número de documento de una persona: dos personas pueden llamarse igual, pero su número es único. Gracias a la PK siempre puedes señalar UNA fila exacta.',
      highlight: 'La columna id (PK) de cada tabla está resaltada.',
    },
    fk: {
      name: 'Llave foránea',
      text: (v) => `La <b>llave foránea</b> (FK) es una columna que apunta a la PK de otra tabla: <code>${v.child}.${v.fk}</code> → <code>${v.parent}.${v.parentKey}</code>. Toca una fila para ver a quién apunta.`,
      more: (v) => `En vez de copiar todos los datos de ${v.parent} dentro de cada fila, se guarda solo su número (id). Es como escribir «ver página 12» en lugar de copiar la página entera.`,
      highlight: 'La línea va de la FK de la fila elegida a la fila que señala en la otra tabla.',
    },
    relacion: {
      name: 'Relación',
      text: (v) => `Gracias a las llaves, las tablas se <b>relacionan</b>: una fila de <code>${v.parent}</code> puede tener muchas filas en <code>${v.child}</code> (relación «uno a muchos»). Si la FK es <code>NULL</code>, la fila no apunta a nadie.`,
      more: () => 'Las líneas muestran cada conexión. Para juntar las dos tablas en un solo resultado se usa JOIN, que tiene su propio módulo más adelante.',
      highlight: 'Cada línea es una conexión. Las filas apagadas no tienen pareja.',
    },
  },
};
