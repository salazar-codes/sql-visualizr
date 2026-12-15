/**
 * Explicador estilo explainshell: la consulta partida en cláusulas (cada una con su color)
 * y, al lado, qué hace cada una, unidas por líneas neón. En móvil se apilan sin líneas.
 */
import { html, escapeHtml, isSmallScreen } from '../dom.js';
import { explainQuery } from '../../core/sql/explainer.js';
import { highlightSql } from '../sqlHighlight.js';
import { createConnectorLayer } from '../effects/connectors.js';
import { SPRAY } from '../palette.js';
import { t } from '../../i18n/index.js';

export const CLAUSE_COLORS = {
  SELECT: SPRAY.fuchsia, FROM: SPRAY.chalk, JOIN: SPRAY.lime, ON: SPRAY.bubblegum, WHERE: SPRAY.orange, 'GROUP BY': SPRAY.violet,
  HAVING: SPRAY.bubblegum, 'ORDER BY': SPRAY.cyan, LIMIT: SPRAY.acid, OFFSET: SPRAY.acid, UNION: SPRAY.chalk,
};

export function createExplainPanel() {
  const el = html(`<div class="explain"><div class="explain__query"></div><ol class="explain__cards"></ol></div>`);
  const layer = createConnectorLayer(el);
  const queryEl = el.querySelector('.explain__query');
  const cardsEl = el.querySelector('.explain__cards');

  function update(sql) {
    const items = explainQuery(sql);
    if (!items.length) {
      queryEl.innerHTML = '';
      cardsEl.innerHTML = `<li class="muted">${t('common.explain.empty')}</li>`;
      layer.draw([]);
      return;
    }
    queryEl.innerHTML = items
      .map((c, i) => `<div class="explain__seg" data-i="${i}" style="--c:${CLAUSE_COLORS[c.type] ?? SPRAY.chalk}" tabindex="0"><code>${highlightSql(sql.slice(c.start, c.end).trim())}</code></div>`)
      .join('');
    cardsEl.innerHTML = items
      .map(
        (c, i) => `<li class="explain__card" data-i="${i}" style="--c:${CLAUSE_COLORS[c.type] ?? SPRAY.chalk}">
          <span class="explain__kw">${escapeHtml(c.keyword)}</span>
          <strong>${escapeHtml(c.title)}</strong>
          <p>${escapeHtml(c.text)}</p>
          ${c.details.length ? `<ul>${c.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>` : ''}
        </li>`,
      )
      .join('');
    const segs = [...queryEl.children];
    const cards = [...cardsEl.children];
    layer.draw(
      isSmallScreen() ? [] : segs.map((s, i) => ({ from: s, to: cards[i], className: 'explain-link', id: i, fromSide: 'right', toSide: 'left' })),
    );
  }

  // Pasar el puntero por una parte resalta su pareja (y su línea).
  const hot = (i) => {
    el.querySelectorAll('.is-hot').forEach((n) => n.classList.remove('is-hot'));
    if (i == null) return;
    el.querySelectorAll(`[data-i="${i}"], .connector[data-id="${i}"]`).forEach((n) => n.classList.add('is-hot'));
  };
  el.addEventListener('pointerover', (e) => hot(e.target.closest('[data-i]')?.dataset.i));
  el.addEventListener('pointerleave', () => hot(null));
  el.addEventListener('focusin', (e) => hot(e.target.closest('[data-i]')?.dataset.i));

  return { el, update, destroy: () => layer.destroy() };
}
