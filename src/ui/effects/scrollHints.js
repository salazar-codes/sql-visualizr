/**
 * Avisos de "hay más contenido": marca los contenedores con scroll (tablas y menú lateral)
 * para que el CSS dibuje un degradado en el borde, y agrega debajo de cada tabla una
 * pista en texto ("Desliza para ver más columnas →") mientras falte contenido por ver.
 * Solo escribe clases y una <p> de ayuda; el aspecto vive en components.css.
 */
import { t } from '../../i18n/index.js';

const SELECTOR = '.table-wrap, .sidenav';

function update(el) {
  const moreX = el.scrollWidth - el.clientWidth > 4;
  const moreY = el.scrollHeight - el.clientHeight > 4;
  const endX = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
  const endY = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
  el.classList.toggle('has-more-x', moreX && !endX);
  el.classList.toggle('has-more-y', moreY && !endY);
  if (!el.classList.contains('table-wrap')) return;
  let hint = el.nextElementSibling?.classList.contains('scroll-hint') ? el.nextElementSibling : null;
  const text = moreX && !endX ? t('common.table.scrollX') : moreY && !endY ? t('common.table.scrollY') : '';
  if (!text) { hint?.remove(); return; }
  if (!hint) {
    hint = document.createElement('p');
    hint.className = 'scroll-hint';
    hint.setAttribute('aria-hidden', 'true');
    el.after(hint);
  }
  hint.textContent = text;
}

export function setupScrollHints(root) {
  const seen = new WeakSet();
  const resize = new ResizeObserver((entries) => entries.forEach((e) => update(e.target)));
  const onScroll = (e) => { if (e.target.matches?.(SELECTOR)) update(e.target); };
  const scan = () => root.querySelectorAll(SELECTOR).forEach((el) => {
    if (!seen.has(el)) { seen.add(el); resize.observe(el); }
    update(el);
  });
  let queued = false;
  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  });
  mo.observe(root, { childList: true, subtree: true });
  root.addEventListener('scroll', onScroll, { capture: true, passive: true });
  scan();
  return () => { mo.disconnect(); resize.disconnect(); root.removeEventListener('scroll', onScroll, { capture: true }); };
}
