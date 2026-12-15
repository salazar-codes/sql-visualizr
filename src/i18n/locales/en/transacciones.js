/** “Transactions” texts. */
export default {
  eyebrow: 'All or nothing',
  title: 'Transactions',
  lead: 'Some changes only make sense together. A transaction makes sure either all of them are saved or none.',
  pattern: 'How to write it',
  code: 'BEGIN;\n  -- change 1\n  -- change 2\nCOMMIT;   -- or ROLLBACK;',
  idea: {
    title: 'Move 10 from one row to another',
    text: ({ tbl, num }) => `Think of a bank transfer: we take 10 of <code>${num}</code> from row 1 of <code>${tbl}</code> and add 10 to row 2. If the first part works and the second fails, 10 just vanished. With <b>BEGIN</b> the changes stay “in draft” until <b>COMMIT</b> (save) or <b>ROLLBACK</b> (discard).`,
  },
  useTx: 'Use a transaction (BEGIN)',
  fail: 'Simulate an error in the second step',
  runCommit: 'Run and COMMIT',
  runRollback: 'Run and ROLLBACK',
  runPlain: 'Run both steps',
  before: 'Before',
  forcedRollback: 'A step failed, so instead of COMMIT a ROLLBACK runs: nothing half-done gets saved.',
  verdict: {
    commit: 'COMMIT saved both changes together. What was taken from one row was added to the other.',
    rollback: 'ROLLBACK discarded everything: the data is exactly as it was before BEGIN.',
    txFail: 'The second step failed and ROLLBACK also undid the first one. Nothing was left half-done: that is the point.',
    noTxOk: 'It worked, but without a transaction. Try simulating the error: you will see the first change stays saved on its own.',
    noTxFail: 'Without a transaction, the first change stayed saved even though the second one failed: 10 were taken away and never added anywhere. Now turn on “Use a transaction” and try again.',
  },
  acid: {
    title: 'ACID: what a transaction promises',
    A: { name: 'Atomicity', text: 'All or nothing: either every change is applied, or none.' },
    C: { name: 'Consistency', text: 'When it ends, every table rule still holds (NOT NULL, foreign keys…).' },
    I: { name: 'Isolation', text: 'Until you COMMIT, nobody else sees your half-made changes.' },
    D: { name: 'Durability', text: 'After COMMIT, the changes stay saved even if the power goes out.' },
  },
};
