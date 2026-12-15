/** Texts for the "Databases" module. Concepts receive the real names of the chosen set. */
export default {
  eyebrow: 'Module 1',
  title: 'What is a relational database?',
  lead: ({ name }) => `A relational database stores information in <b>tables</b> that connect to each other through <b>keys</b>. Tap each concept and see it on the real “${name}” data.`,
  pathLabel: 'Concept path',
  step: ({ n, total }) => `Step ${n} of ${total}`,
  prev: 'Previous',
  next: ({ name }) => `Next: ${name}`,
  see: 'This is how it looks',
  rows: ({ n }) => `${n} rows`,
  typeAlias: 'type',
  concepts: {
    tabla: {
      name: 'Table',
      text: (v) => `A <b>table</b> stores a single kind of thing. This set has two: <code>${v.child}</code> (${v.childRows} rows) and <code>${v.parent}</code> (${v.parentRows} rows). It looks like a spreadsheet, but with strict rules.`,
      more: (v) => `Think of it as a labeled drawer: <code>${v.parent}</code> only holds ${v.parent}, nothing else. Splitting data into tables avoids repeating information: each row of <code>${v.parent}</code> is written once and the other tables just point to it.`,
      highlight: 'Each box is a table.',
    },
    fila: {
      name: 'Row',
      text: (v) => `Each <b>row</b> (or record) is ONE concrete thing. The highlighted row is “${v.label}”. Tap another row to change it.`,
      more: () => 'All rows in a table have the same shape (the same columns) but different values. When a query “filters”, it keeps some rows and drops others.',
      highlight: 'The highlighted row is a single record. Tap another one to change it.',
    },
    columna: {
      name: 'Column',
      text: (v) => `Each <b>column</b> (or field) is a piece of data every row has. For example, <code>${v.numCol}</code>: each row has its own value.`,
      more: () => 'If a row is “one thing”, a column is “one question” you ask all of them: what is your name? how tall are you? SELECT picks which columns you want to see.',
      highlight: 'The highlighted column has a value in every row.',
    },
    tipo: {
      name: 'Data type',
      text: (v) => `Each column has a <b>type</b>: ${v.types}. <code>NULL</code> is not a type: it means “there is no data here”.`,
      more: () => 'The type decides what you can do with the data: numbers can be added, averaged or compared with &gt; and &lt;; text can be searched. That is why types are not mixed in a column.',
      highlight: 'Each column’s type is shown under its name.',
    },
    pk: {
      name: 'Primary key',
      text: (v) => `The <b>primary key</b> (PK) identifies each row and never repeats. Here it is <code>id</code> in both tables: no two ${v.child} share the same id.`,
      more: () => 'It is like a person’s ID number: two people can share a name, but their number is unique. Thanks to the PK you can always point to ONE exact row.',
      highlight: 'The id column (PK) of each table is highlighted.',
    },
    fk: {
      name: 'Foreign key',
      text: (v) => `A <b>foreign key</b> (FK) is a column that points to another table’s PK: <code>${v.child}.${v.fk}</code> → <code>${v.parent}.${v.parentKey}</code>. Tap a row to see what it points to.`,
      more: (v) => `Instead of copying all the ${v.parent} data into each row, only its number (id) is stored. It is like writing “see page 12” instead of copying the whole page.`,
      highlight: 'The line goes from the chosen row’s FK to the row it points to in the other table.',
    },
    relacion: {
      name: 'Relationship',
      text: (v) => `Thanks to keys, tables are <b>related</b>: one row in <code>${v.parent}</code> can have many rows in <code>${v.child}</code> (a “one to many” relationship). If the FK is <code>NULL</code>, the row points to nothing.`,
      more: () => 'The lines show each connection. To combine both tables into one result you use JOIN, which has its own module later on.',
      highlight: 'Each line is a connection. Dimmed rows have no match.',
    },
  },
};
