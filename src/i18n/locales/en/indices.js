/** “Indexes” texts. */
export default {
  eyebrow: 'Speed',
  title: 'Indexes',
  lead: 'An index is like the index of a book: instead of reading every page, you go straight to the one you want. See the difference.',
  column: 'Search in',
  value: 'for the value',
  compare: 'Compare',
  plan: 'SQLite plan',
  reads: ({ n, total }) => `Rows read: ${n} of ${total}`,
  scan: {
    title: 'No index: SCAN',
    text: 'SQLite does not know where the values are, so it reads <b>every</b> row, one by one, and keeps the ones that match.',
  },
  search: {
    title: 'With an index: SEARCH',
    text: 'The index keeps the values <b>sorted</b>, each with its row number. So SQLite jumps to the middle, throws away the half it does not need and repeats: a binary search.',
  },
  create: 'Create index',
  drop: 'Drop index',
  hasIndex: ({ name }) => `The index <code>${name}</code> exists.`,
  scale: {
    title: 'With few rows you barely notice',
    text: ({ n, log, rows }) => `There are ${rows} rows here. With <b>${n}</b>, SQLite would read ${n} without an index; with one, about <b>${log}</b>. That is the difference between waiting seconds and not waiting.`,
  },
  when: {
    title: 'When it is worth it',
    text: 'On columns you use a lot in WHERE, JOIN or ORDER BY and that have many different values. The primary key already has one automatically.',
  },
  cost: {
    title: 'What they cost',
    text: 'They take up space and make INSERT, UPDATE and DELETE slower, because the index has to be updated too. That is why you do not put one on every column.',
  },
};
