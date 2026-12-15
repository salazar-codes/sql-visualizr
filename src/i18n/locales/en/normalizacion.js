/** “Normalization” texts. Variables: tbl, parent, plabel, pextra, fk, cat, v1, v2, top, n, repeated, rows. */
export default {
  eyebrow: 'Organizing data',
  title: 'Normalization',
  lead: 'Why data is split into several tables instead of keeping everything together. In 4 steps, with your data.',
  stepsLabel: 'Steps',
  steps: { flat: 'All in one table', problems: 'The problems', split: 'Split', forms: 'Normal forms' },
  prev: 'Back',
  next: 'Next',
  flat: {
    title: 'Picture a single table with everything',
    text: ({ tbl, parent, rows }) => `Put the <b>${rows}</b> rows of <code>${tbl}</code> together with the data of <code>${parent}</code> in one big table. It looks handy: everything in sight. Look at the colored columns.`,
    tip: ({ top, n, repeated }) => `“${top}” is written <b>${n} times</b>. In total there are <b>${repeated}</b> repeated values that could be stored just once. Each color is the same row of the other table.`,
  },
  problems: {
    intro: () => 'Repeated data does not only take up space. It causes three problems, called <b>anomalies</b>:',
    update: {
      tag: 'On change', title: 'Half-made changes',
      text: ({ top, n, pextra }) => `If “${top}” changes its ${pextra}, you have to fix it in <b>${n} rows</b>. Miss one and the table says two different things, and you no longer know which is true.`,
    },
    insert: {
      tag: 'On insert', title: 'You cannot store something on its own',
      text: ({ parent, tbl }) => `Want to record a new <code>${parent}</code> entry that has nothing in <code>${tbl}</code> yet? The single table has no place for it: every row needs both things.`,
    },
    delete: {
      tag: 'On delete', title: 'You delete too much',
      text: ({ tbl, parent }) => `If you delete the last row of <code>${tbl}</code> that mentions someone from <code>${parent}</code>, their data disappears with it, even though you wanted to keep it.`,
    },
  },
  split: {
    intro: ({ parent, tbl, fk }) => `The fix: each thing in its own table. The data of <code>${parent}</code> is written <b>only once</b>, and <code>${tbl}</code> just stores its number in <code>${fk}</code> (a foreign key).`,
    once: 'each one, only once',
    onlyId: ({ fk }) => `only stores ${fk}`,
    result: ({ top, pextra }) => `Now changing the ${pextra} of “${top}” means changing <b>one cell</b>. You can add new data to either table and delete rows without losing anything else.`,
    join: 'And when you need to see them together again, that is what JOIN is for.',
  },
  forms: {
    intro: '“Normal forms” are rules for checking a design. They build on each other: each one includes the previous one. Day to day, reaching the third one is enough.',
    example: 'Example',
    n1: {
      tag: '1NF', title: 'One value per cell',
      text: 'Each cell stores one piece of data, not a list. And there are no repeated columns like “phone1, phone2, phone3”.',
      example: ({ cat, v1, v2 }) => `Wrong: <code>${cat} = '${v1}, ${v2}'</code>. Right: one row per value, or a separate table.`,
    },
    n2: {
      tag: '2NF', title: 'Everything depends on the whole key',
      text: 'It matters when the primary key has two columns: no data can depend on just one of them.',
      example: ({ tbl, parent }) => `In a table keyed by (<code>${tbl}_id</code>, <code>${parent}_id</code>), the name from ${parent} depends only on <code>${parent}_id</code>: it goes in its own table.`,
    },
    n3: {
      tag: '3NF', title: 'Nothing depends on another plain column',
      text: 'A column cannot depend on another column that is not the key. That is exactly what we fixed in step 3.',
      example: ({ tbl, parent, pextra }) => `In the single table, <code>${pextra}</code> depends on who the ${parent} entry is, not on the ${tbl} row. That is why it moved to <code>${parent}</code>.`,
    },
    tip: 'Normalizing is not an absolute law: sometimes data is repeated on purpose to make a query faster. But that is a decision made knowing the cost.',
  },
};
