/** Name and summary of each module (menu, home path, tab title). */
export default {
  home: { title: 'Home' },
  intro: { title: 'Databases', nav: 'Databases', summary: 'Tables, rows, columns, data types, and primary and foreign keys.' },
  consultas: { title: 'Queries', summary: 'SELECT, WHERE, ORDER BY, GROUP BY and LIMIT step by step, with every clause explained.' },
  joins: { title: 'JOIN', summary: 'Two tables side by side and lines linking the rows that match: INNER, LEFT, RIGHT and FULL.' },
  errores: { title: 'Common mistakes', nav: 'Mistakes', summary: 'The typical stumbles of beginners, run live and with their fix.' },
  crud: { title: 'CRUD: create, change and delete', nav: 'CRUD', summary: 'INSERT, UPDATE and DELETE with the table before and after each change.' },
  tablas: { title: 'Design tables', nav: 'Design tables', summary: 'CREATE TABLE and its rules: NOT NULL, UNIQUE, CHECK and foreign keys, put to the test.' },
  normalizacion: { title: 'Normalization', summary: 'Why data is split into several tables: the problems with repeating it and the normal forms.' },
  avanzadas: { title: 'Advanced queries', nav: 'Advanced', summary: 'Subqueries, WITH, UNION, CASE and window functions with step-by-step examples.' },
  indices: { title: 'Indexes', summary: 'Why a search with an index reads a few rows and one without it reads them all.' },
  transacciones: { title: 'Transactions', summary: 'BEGIN, COMMIT and ROLLBACK: changes that are saved all together or not at all.' },
  entrevista: { title: 'Interview questions', nav: 'Interview', summary: 'The most common SQL interview questions, with their answer and an example with your data.' },
  retos: { title: 'Challenges', summary: 'We show you a result: write the query that returns it.' },
  libre: { title: 'Free SQL', summary: 'An unguided editor to try anything you want and share your query with a link.' },
  apuntes: { title: 'Cheat sheet', nav: 'Cheat sheet', summary: 'All the SQL essentials in a few pages, ready to print or save as PDF.' },
  progreso: { title: 'My progress', nav: 'Progress', summary: 'What you saw, what you practiced and the badges you earned.' },
};
