/** Resaltado de sintaxis a partir del tokenizador (mismo análisis que el explicador). */
import { tokenize } from '../core/sql/tokenizer.js';
import { escapeHtml } from './dom.js';

const CLASS = { kw: 'tok-kw', fn: 'tok-fn', str: 'tok-str', num: 'tok-num', comment: 'tok-comment', op: 'tok-op' };

export function highlightSql(sql) {
  return tokenize(sql)
    .map((t) => (CLASS[t.type] ? `<span class="${CLASS[t.type]}">${escapeHtml(t.value)}</span>` : escapeHtml(t.value)))
    .join('');
}
