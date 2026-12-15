/** CRUD texts (INSERT, UPDATE, DELETE). */
export default {
  eyebrow: 'Changing data',
  title: 'CRUD: create, change and delete',
  lead: 'So far you only read data with SELECT. Here you change it and see, row by row, what changed.',
  tabsLabel: 'Kind of statement',
  tabs: { insert: 'INSERT', update: 'UPDATE', delete: 'DELETE', danger: 'No WHERE ⚠' },
  pattern: 'How to write it',
  beforeAfter: 'before → after',
  notWrite: 'This query only reads data. This is the place for INSERT, UPDATE and DELETE.',
  affected: ({ n, added, changed, deleted }) => {
    const parts = [added && `${added} new`, changed && `${changed} changed`, deleted && `${deleted} deleted`].filter(Boolean);
    return `<b>${n} row${n === 1 ? '' : 's'} affected</b>${parts.length ? ` (${parts.join(', ')})` : ''}.`;
  },
  legend: { new: 'New row', changed: 'Changed value (old one crossed out)', deleted: 'Deleted row' },
  noWhere: {
    title: 'Careful: there was no WHERE.',
    text: ({ n }) => `Without WHERE the statement applies to <b>every</b> row: you changed ${n}. A real database has no “undo”. That is why many people write the WHERE first and test it with a SELECT.`,
  },
  items: {
    insert: {
      title: 'INSERT: add rows',
      text: 'You write the table name, the columns you will fill and their values, <b>in the same order</b>. Columns you leave out get NULL (or their default value) and the primary key numbers itself.',
      pattern: 'INSERT INTO table (column1, column2)\nVALUES (value1, value2);',
      tip: 'You can insert several rows at once by separating the groups with commas: VALUES (…), (…);',
    },
    update: {
      title: 'UPDATE: change values',
      text: 'SET says which column changes and to what value (it can use the current value, like <code>column + 1</code>). WHERE says <b>which rows</b>. Only the rows that match the WHERE are touched.',
      pattern: 'UPDATE table\nSET column = new_value\nWHERE condition;',
      tip: 'Before an UPDATE, try the same WHERE with a SELECT: you will see which rows you are about to change.',
    },
    delete: {
      title: 'DELETE: remove rows',
      text: 'It removes the whole rows that match the WHERE. If another table points to those rows with a foreign key, SQLite will not let you delete them: it protects the relationships.',
      pattern: 'DELETE FROM table\nWHERE condition;',
      tip: 'DELETE removes rows, not columns or the table. To remove the whole table you use DROP TABLE.',
    },
    danger: {
      title: 'The most expensive mistake: forgetting the WHERE',
      text: 'This UPDATE has no WHERE, so it changes <b>every</b> row in the table. SQL does not ask “are you sure?”. Run it and look at the table: nothing bad happens here, because it is a copy.',
      pattern: 'UPDATE table\nSET column = value;   -- every row!',
      tip: 'Use “Restore data” to start over whenever you want.',
    },
  },
};
