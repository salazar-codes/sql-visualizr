/** Texts for challenge mode. */
export default {
  eyebrow: 'Practice',
  title: 'Challenge mode',
  lead: 'We show you a table. Your mission: write the query that returns it. You can ask for hints.',
  list: 'Challenge list',
  expected: 'You must get this',
  check: 'Check',
  hint: 'Hint',
  solution: 'Show solution',
  solutionTag: 'Solution',
  next: 'Next challenge',
  placeholder: ({ tables }) => `Write your query here (tables: ${tables})`,
  or: ' or ',
  empty: 'Write a query in the editor first.',
  good: 'Nice!',
  mine: 'Your result',
  hintN: ({ n, total }) => `Hint ${n}/${total}`,
};
