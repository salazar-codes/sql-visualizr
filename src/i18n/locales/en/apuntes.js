/** Cheat sheet. Each section: title, rows [syntax, explanation] and an example built with the chosen set. */
export default {
  eyebrow: 'Learn',
  title: 'Cheat sheet',
  lead: 'The SQL essentials on a single page. Print it or save it as a PDF and keep it handy while you practice.',
  print: 'Print or save as PDF',
  printHint: 'In the print dialog choose “Save as PDF” if you prefer a file.',
  example: 'Example',
  footer: 'SQLV · visualizr: learn SQL by seeing it',
  free: 'Free PDF. Share it freely; selling it is not allowed.',
  follow: 'More notes on Instagram:',
  theory: {
    title: 'In a nutshell',
    paragraphs: [
      'A <b>relational database</b> stores information in <b>tables</b>. Each table describes a single kind of thing; each <b>row</b> is one concrete thing and each <b>column</b> is a fact every row has.',
      'Tables are connected with <b>keys</b>: the <b>primary key</b> identifies each row and the <b>foreign key</b> points to a row in another table. That way nothing is repeated and everything can be combined with JOIN.',
      '<b>SQL</b> is the language for asking the database questions. You say <i>what</i> you want (columns, filters, order) and the database decides <i>how</i> to find it. That is why the order you write it in is not the order it runs in.',
    ],
  },
  glossary: {
    title: 'Glossary',
    terms: [
      ['Query', 'A question written in SQL. SELECT is the most common one.'],
      ['Clause', 'Each part of a query: SELECT, FROM, WHERE…'],
      ['Record', 'Another name for a row.'],
      ['Field', 'Another name for a column.'],
      ['Schema', 'The shape of the database: which tables exist and which columns each one has.'],
      ['Alias', 'A short name for a table or column (AS).'],
      ['Aggregate', 'A function that summarizes many rows into one value: COUNT, SUM, AVG, MIN, MAX.'],
      ['Condition', 'Something true or false for each row, like anio > 2000.'],
      ['One-to-many relationship', 'One row of a table connects to several rows of another.'],
      ['Cartesian product', 'Combining every row with all rows of another table (JOIN without ON).'],
      ['SQLite', 'A small database engine that lives in a file; here it runs in your browser.'],
      ['Syntax', 'The writing rules of the language: order, commas, quotes.'],
    ],
  },
  sections: [
    {
      title: 'Writing order vs. running order',
      rows: [
        ['SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT', 'How you write it, always in this order.'],
        ['FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT', 'How the database runs it.'],
      ],
    },
    {
      title: 'Picking columns',
      rows: [
        ['SELECT *', 'All columns.'],
        ['SELECT a, b', 'Only those columns, in that order.'],
        ['SELECT a AS name', 'Gives the column another name.'],
        ['SELECT DISTINCT a', 'Removes repeated values.'],
      ],
      example: (c) => `SELECT DISTINCT ${c.cat}\nFROM ${c.tbl};`,
    },
    {
      title: 'Filtering rows (WHERE)',
      rows: [
        ['= <> > < >= <=', 'Compare. Text between single quotes: \'like this\'.'],
        ['BETWEEN 1 AND 5', 'Inside a range (both ends included).'],
        ["IN ('a', 'b')", 'Equal to any item in the list.'],
        ["LIKE 'Sta%'", '% = any text, _ = one character.'],
        ['IS NULL / IS NOT NULL', 'Missing value. Never use = NULL.'],
        ['AND  OR  NOT', 'AND comes before OR: use parentheses.'],
      ],
      example: (c) => `SELECT ${c.label}, ${c.num}\nFROM ${c.tbl}\nWHERE ${c.cat} = '${c.v1}' AND ${c.num} > ${c.th};`,
    },
    {
      title: 'Sorting and trimming',
      rows: [
        ['ORDER BY a', 'Lowest to highest (ASC, the default).'],
        ['ORDER BY a DESC', 'Highest to lowest.'],
        ['LIMIT 5', 'Only the first 5 rows.'],
        ['LIMIT 5 OFFSET 10', 'Skips 10 rows and takes 5 (paging).'],
      ],
      example: (c) => `SELECT ${c.label}, ${c.rank}\nFROM ${c.tbl}\nORDER BY ${c.rank} DESC\nLIMIT 3;`,
    },
    {
      title: 'Summarizing and grouping',
      rows: [
        ['COUNT(*)', 'How many rows there are.'],
        ['COUNT(a)', 'How many rows have a non-NULL a.'],
        ['SUM(a)  AVG(a)', 'Sum and average.'],
        ['MIN(a)  MAX(a)', 'Smallest and largest.'],
        ['GROUP BY a', 'One row for each distinct value of a.'],
        ['HAVING COUNT(*) > 1', 'Filters groups (WHERE filters rows).'],
      ],
      example: (c) => `SELECT ${c.cat}, COUNT(*) AS total\nFROM ${c.tbl}\nGROUP BY ${c.cat}\nHAVING COUNT(*) > 1;`,
    },
    {
      title: 'Joining tables (JOIN)',
      rows: [
        ['INNER JOIN', 'Only rows with a match in both tables.'],
        ['LEFT JOIN', 'Every left row; no match → NULL.'],
        ['RIGHT JOIN', 'Every right row; no match → NULL.'],
        ['FULL JOIN', 'Every row from both sides.'],
        ['ON a.fk = b.id', 'The condition that pairs rows.'],
      ],
      example: (c) => `SELECT c.${c.label}, p.${c.plabel}\nFROM ${c.tbl} c\nLEFT JOIN ${c.parent} p\n  ON c.${c.fk} = p.${c.pk};`,
    },
    {
      title: 'Changing data (CRUD)',
      rows: [
        ['INSERT INTO t (a, b) VALUES (1, 2)', 'Adds a row.'],
        ['UPDATE t SET a = 1 WHERE …', 'Changes values. No WHERE: every row!'],
        ['DELETE FROM t WHERE …', 'Deletes rows. No WHERE: all of them!'],
        ['BEGIN … COMMIT / ROLLBACK', 'Transaction: all or nothing.'],
      ],
      example: (c) => `UPDATE ${c.tbl}\nSET ${c.num} = ${c.num} + 1\nWHERE ${c.cat} = '${c.v1}';`,
    },
    {
      title: 'Creating tables and more',
      rows: [
        ['CREATE TABLE t (id INTEGER PRIMARY KEY, …)', 'Creates a table.'],
        ['NOT NULL · UNIQUE · CHECK (…) · DEFAULT', 'Rules that stop bad data.'],
        ['REFERENCES other(id)', 'Foreign key.'],
        ['CREATE INDEX i ON t (a)', 'Fast searches by a.'],
        ['WITH x AS (SELECT …)', 'Give a step of the query a name.'],
        ['RANK() OVER (PARTITION BY …)', 'Ranking per group without losing rows.'],
      ],
    },
    {
      title: 'Key concepts',
      rows: [
        ['Table · row · column', 'A kind of thing · one thing · one fact about each thing.'],
        ['INTEGER  REAL  TEXT', 'Whole number, decimal and text.'],
        ['NULL', '“No data”. It is not 0 nor empty text.'],
        ['PK (primary key)', 'Identifies each row; never repeats.'],
        ['FK (foreign key)', 'Points to another table’s PK.'],
      ],
    },
    {
      title: 'Before running, check',
      rows: [
        ["'text'", 'Does text have single quotes?'],
        ['table.column', 'Are there same-named columns in a JOIN?'],
        ['GROUP BY', 'Does SELECT only have grouped columns and functions?'],
        ['ORDER BY + LIMIT', 'Did you sort before asking for a “top”?'],
      ],
    },
  ],
};
