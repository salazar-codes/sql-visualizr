/**
 * Editor de SQL liviano: un <textarea> real (accesible, funciona en móvil) con una capa
 * de resaltado detrás. Ctrl/Cmd + Enter ejecuta.
 */
import { html } from '../dom.js';
import { icon } from '../icons.js';
import { highlightSql } from '../sqlHighlight.js';
import { t } from '../../i18n/index.js';

export function createSqlEditor({ value = '', placeholder = '', onRun, onChange, label = t('common.editor.label'), runLabel = t('common.editor.run') } = {}) {
  const el = html(`
    <div class="editor glass">
      <div class="editor__bar">
        <span class="editor__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="editor__hint">${t('common.editor.hint')}</span>
        <button type="button" class="btn btn--primary btn--sm editor__run">${icon('play', { size: 14 })}<span>${runLabel}</span></button>
      </div>
      <div class="editor__body">
        <pre class="editor__highlight" aria-hidden="true"></pre>
        <textarea class="editor__input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="${label}" placeholder="${placeholder}"></textarea>
      </div>
    </div>`);
  const input = el.querySelector('.editor__input');
  const layer = el.querySelector('.editor__highlight');

  const paint = () => {
    // el salto final evita que la última línea vacía se "coma" la altura
    layer.innerHTML = `${highlightSql(input.value)}\n`;
    input.style.height = 'auto';
    input.style.height = `${Math.max(input.scrollHeight, 120)}px`;
  };
  const run = () => onRun?.(input.value);

  input.value = value;
  input.addEventListener('input', () => { paint(); onChange?.(input.value); });
  input.addEventListener('scroll', () => { layer.scrollTop = input.scrollTop; layer.scrollLeft = input.scrollLeft; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run();
    } else if (e.key === 'Tab' && !e.shiftKey && !e.altKey) {
      // Tab inserta espacios; Esc + Tab sigue sirviendo para salir con teclado
      e.preventDefault();
      input.setRangeText('  ', input.selectionStart, input.selectionEnd, 'end');
      paint();
    }
  });
  el.querySelector('.editor__run').addEventListener('click', run);
  requestAnimationFrame(paint);

  return {
    el,
    getValue: () => input.value,
    setValue(v) { input.value = v; paint(); },
    focus: () => input.focus(),
    insert(text) {
      input.focus();
      // agrega un espacio antes si el texto anterior no termina en espacio, coma o paréntesis
      const before = input.value.slice(0, input.selectionStart);
      const pad = before && !/[\s,(.]$/.test(before) ? ' ' : '';
      input.setRangeText(pad + text, input.selectionStart, input.selectionEnd, 'end');
      paint();
    },
  };
}
