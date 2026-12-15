/** Traduce los mensajes de error de SQLite a un texto amigable (es/en). */
import { t } from '../../i18n/index.js';

const RULES = [
  [/NOT NULL constraint failed: (\S+)/i, 'notNull'],
  [/UNIQUE constraint failed: (\S+)/i, 'unique'],
  [/CHECK constraint failed: (\S+)/i, 'check'],
  [/FOREIGN KEY constraint failed/i, 'foreignKey'],
  [/table (\S+) already exists/i, 'tableExists'],
  [/index (\S+) already exists/i, 'indexExists'],
  [/cannot (?:start|commit|rollback)[^-]*- (.*)/i, 'transaction'],
  [/no such table: (\S+)/i, 'noTable'],
  [/no such column: (\S+)/i, 'noColumn'],
  [/ambiguous column name: (\S+)/i, 'ambiguous'],
  [/near "([^"]+)": syntax error/i, 'syntax'],
  [/incomplete input/i, 'incomplete'],
  [/misuse of aggregate/i, 'aggregate'],
  [/not an error/i, 'notError'],
  [/attempt to write a readonly database|readonly/i, 'readonly'],
];

export function translateSqlError(message = '') {
  for (const [re, key] of RULES) {
    const m = message.match(re);
    if (m) return t(`sql.errors.${key}`, { x: m[1] });
  }
  return t('sql.errors.raw', { x: message });
}
