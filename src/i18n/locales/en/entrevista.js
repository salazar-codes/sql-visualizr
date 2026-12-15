/** “Interview questions” texts. Each item: q (question), a (answer, may contain HTML) and tip (what they look for). */
export default {
  eyebrow: 'Get ready',
  title: 'Interview questions',
  lead: 'The SQL questions that come up most in technical interviews. Try to answer before opening the answer.',
  filterLabel: 'Level',
  all: 'All',
  show: 'Show answer',
  hide: 'Hide answer',
  seen: ({ n, total }) => `You reviewed ${n} of ${total}`,
  look: 'What they look for with this question',
  example: 'Example with your data',
  open: 'Open in Free SQL',
  run: 'Run here',
  howTo: 'How to practice: read the question, answer out loud as if you were in the interview, and only then open the answer.',
  items: {
    whereHaving: {
      q: 'What is the difference between WHERE and HAVING?',
      a: '<b>WHERE</b> filters <b>rows</b> before grouping. <b>HAVING</b> filters <b>groups</b> after GROUP BY, which is why it can use functions like COUNT or SUM. You cannot write <code>COUNT(*) &gt; 1</code> in WHERE, because there are no groups yet at that point.',
      tip: 'That you understand the order a query runs in, not just the syntax.',
    },
    null: {
      q: 'What is NULL and why does “= NULL” not work?',
      a: 'NULL means “no data” (it is not 0 or empty text). Any comparison with NULL gives “unknown”, neither true nor false, so <code>= NULL</code> never finds anything. You use <code>IS NULL</code> or <code>IS NOT NULL</code>.',
      tip: 'It is the most common trap: they want to know if you know it.',
    },
    count: {
      q: 'What is the difference between COUNT(*), COUNT(column) and COUNT(DISTINCT column)?',
      a: '<code>COUNT(*)</code> counts rows. <code>COUNT(column)</code> counts only the rows where that column is <b>not</b> NULL. <code>COUNT(DISTINCT column)</code> counts the distinct values, without NULL.',
      tip: 'A fine detail about NULL: the example shows the three different numbers.',
    },
    keys: {
      q: 'What is a primary key and what is a foreign key?',
      a: 'The <b>primary key</b> identifies each row of a table: it is unique and cannot be NULL. A <b>foreign key</b> is a column that stores the primary key of <b>another</b> table; that is how tables relate, and the database stops you from pointing to something that does not exist.',
      tip: 'The basis of the relational model. Mentioning that foreign keys protect data integrity earns points.',
    },
    joins: {
      q: 'What is the difference between INNER JOIN and LEFT JOIN?',
      a: '<b>INNER JOIN</b> returns only the rows that have a match in both tables. <b>LEFT JOIN</b> returns <b>every</b> row of the left table; when there is no match, the right-hand columns come out as NULL. With LEFT JOIN + <code>WHERE right.id IS NULL</code> you find the rows without a match.',
      tip: 'That you can pick the right JOIN for the question. Drawing two circles helps a lot.',
    },
    deleteDrop: {
      q: 'What is the difference between DELETE, TRUNCATE and DROP?',
      a: '<b>DELETE</b> removes rows (all of them or the ones in the WHERE) and the table still exists. <b>TRUNCATE</b> empties the whole table at once, faster and without WHERE (SQLite does not have it: you use DELETE without WHERE). <b>DROP TABLE</b> removes the whole table: structure and data.',
      tip: 'That you do not mix up “emptying” with “removing the table”. Mentioning transactions helps.',
    },
    order: {
      q: 'In what order does the database run a SELECT?',
      a: 'FROM (and JOIN) → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. That is why an alias created in SELECT cannot be used in WHERE, but can be used in ORDER BY.',
      tip: 'It explains many strange errors. It is on the SQLV home page, as a tree.',
    },
    union: {
      q: 'What is the difference between UNION and UNION ALL?',
      a: 'Both put the result of two SELECTs one below the other. <b>UNION</b> also removes repeated rows (which makes it slower). <b>UNION ALL</b> keeps everything. Both SELECTs must have the same number of columns.',
      tip: 'That you do not use UNION “out of habit” when there are no duplicates to remove.',
    },
    second: {
      q: 'How do you get the second highest value of a column?',
      a: 'A classic way: the maximum of the values below the maximum, with a subquery. Others: <code>ORDER BY column DESC LIMIT 1 OFFSET 1</code> (careful with ties) or <code>DENSE_RANK()</code>, which works for the “Nth” in general.',
      tip: 'A classic question. They value you mentioning what happens with ties.',
    },
    duplicates: {
      q: 'How do you find repeated values in a table?',
      a: 'Group by the column (or columns) that should not repeat and keep the groups with more than one row: <code>GROUP BY … HAVING COUNT(*) &gt; 1</code>.',
      tip: 'Very common when working with real data. Practice GROUP BY with HAVING.',
    },
    normalize: {
      q: 'What is normalization and what is it for?',
      a: 'It is organizing data into several tables so each piece of data is stored <b>only once</b>. It avoids anomalies: half-made changes, not being able to store something on its own, and deleting too much. The normal forms (1NF, 2NF, 3NF) are the rules to check it.',
      tip: 'That you know the why, not just the names. Saying that sometimes you denormalize on purpose for speed helps.',
    },
    index: {
      q: 'What is an index? When is it not worth creating one?',
      a: 'A sorted structure (usually a B-tree) that lets you find rows without reading the whole table. It is not worth it on very small tables, on columns with few distinct values, or on tables with lots of writes: every INSERT, UPDATE or DELETE also updates the index, and it takes up space.',
      tip: 'That you understand there is a cost, not just that it “makes things faster”.',
    },
    ranks: {
      q: 'What is the difference between ROW_NUMBER, RANK and DENSE_RANK?',
      a: 'All three number rows by an order. On ties: <b>ROW_NUMBER</b> still gives different numbers (1, 2, 3); <b>RANK</b> repeats the number and then skips (1, 1, 3); <b>DENSE_RANK</b> repeats without skipping (1, 1, 2). Run the example and compare the three columns side by side.',
      tip: 'Window functions: they set apart people who only know the basics.',
    },
    acid: {
      q: 'What is a transaction? What does ACID mean?',
      a: 'A group of statements that are saved all together (COMMIT) or not at all (ROLLBACK). ACID: <b>Atomicity</b> (all or nothing), <b>Consistency</b> (the rules still hold), <b>Isolation</b> (others do not see your half-made changes) and <b>Durability</b> (what is saved is not lost).',
      tip: 'The typical example is a bank transfer. You can try it in the Transactions module.',
    },
    correlated: {
      q: 'What is a correlated subquery?',
      a: 'A subquery that uses a column from the outer query, so it is evaluated <b>once per row</b>. The example finds, for each group, the row with the highest value. It can often be rewritten with a JOIN or with window functions, which are usually faster.',
      tip: 'That you recognize the pattern and know there are alternatives.',
    },
  },
};
