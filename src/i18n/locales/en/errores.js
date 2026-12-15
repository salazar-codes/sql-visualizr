/** Texts for the "Common mistakes" module. */
export default {
  eyebrow: 'Learn',
  title: 'Common mistakes',
  lead: 'Everybody gets it wrong at first. Here each mistake runs live on your data: see what SQLite answers, why it happens and how to fix it.',
  filters: { all: 'All', error: 'Throw an error', silent: 'Silent ones' },
  filterLabel: 'Filter mistakes',
  kind: { error: 'SQLite rejects it', silent: 'It runs… but wrong' },
  wrong: 'How it fails',
  right: 'How to fix it',
  why: 'Why it happens',
  rowsOut: ({ n }) => `Returns ${n} row${n === 1 ? '' : 's'}`,
  tryIt: 'Try it in Free SQL',
  seen: 'Seen',
  silentNote: 'Careful: SQLite does not warn you. The query runs, but the result is not what you wanted.',
  items: {
    quotes: {
      title: 'Text without quotes',
      why: ({ v1 }) => `Without quotes, SQLite thinks <code>${v1}</code> is a column name and looks for it. Since it does not exist, it complains.`,
      fix: 'Text always goes between single quotes: <code>\'like this\'</code>. Numbers do not need them.',
    },
    null: {
      title: 'Comparing with = NULL',
      why: () => '<code>NULL</code> means “unknown”. Comparing anything with “unknown” is neither true nor false, it is <code>NULL</code>, so no row passes the filter.',
      fix: 'To find empty values use <code>IS NULL</code> (or <code>IS NOT NULL</code> for the opposite).',
    },
    typo: {
      title: 'Misspelled column name',
      why: () => 'One missing letter is enough for the column to “not exist”. SQLite does not guess what you meant.',
      fix: 'Check the tables and columns panel, or tap a name to insert it without typos.',
    },
    order: {
      title: 'Clauses out of order',
      why: () => 'SQL requires a fixed writing order: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. WHERE after ORDER BY is a syntax error.',
      fix: 'Always write them in that order. Mnemonic: “Some Friendly Wolves Go Hunting On Lakes”.',
    },
    aggWhere: {
      title: 'Using COUNT or SUM inside WHERE',
      why: () => 'WHERE runs BEFORE grouping: at that point the groups do not exist yet, so nothing can be counted.',
      fix: 'To filter by an aggregated result use <code>HAVING</code>, which runs after <code>GROUP BY</code>.',
    },
    groupCol: {
      title: 'Loose columns with GROUP BY',
      why: ({ label }) => `Each group is summarized into one row, but a group has many different <code>${label}</code> values. SQLite silently picks any one of them (other databases throw an error).`,
      fix: 'With GROUP BY, only put the GROUP BY columns and aggregate functions (COUNT, SUM, AVG, MIN, MAX) in the SELECT.',
    },
    andOr: {
      title: 'Mixing AND and OR without parentheses',
      why: ({ v1, num, th }) => `AND is evaluated before OR (like multiplication before addition). Without parentheses, the condition <code>${num} > ${th}</code> only applies to the second value, and every “${v1}” row passes.`,
      fix: 'When you mix AND and OR, wrap what belongs together in parentheses.',
    },
    limitOrder: {
      title: 'LIMIT without ORDER BY',
      why: () => 'Without ORDER BY, rows come out in the order they are stored. LIMIT 3 gives you “the first three”, not “the best three”.',
      fix: 'For a top N, sort first with <code>ORDER BY … DESC</code> and then trim with <code>LIMIT</code>.',
    },
    ambiguous: {
      title: 'Ambiguous column in a JOIN',
      why: () => 'Both tables have an <code>id</code> column. After joining them, SQLite does not know which one you mean.',
      fix: 'Prefix it with the table alias: <code>c.id</code> or <code>p.id</code>.',
    },
    cartesian: {
      title: 'Joining tables without a condition',
      why: ({ tbl, parent }) => `Without ON, every row of <code>${tbl}</code> is combined with ALL rows of <code>${parent}</code> (a Cartesian product). The result blows up and almost every pair is fake.`,
      fix: 'Always join with <code>JOIN … ON</code> and say which columns must match.',
    },
  },
};
