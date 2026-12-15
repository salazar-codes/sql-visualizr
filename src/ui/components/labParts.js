/**
 * Piezas comunes de los laboratorios (módulos intermedios y avanzados):
 * encabezado con su nivel y el aviso de «base de práctica» con el botón para restaurarla.
 */
import { icon } from '../icons.js';
import { t } from '../../i18n/index.js';

export const levelTag = (level) => (level ? `<span class="level-tag level-tag--${level}">${t(`common.levels.${level}`)}</span>` : '');

export function pageHead({ area, level }) {
  return `<header class="page-head">
      <span class="eyebrow">${t(`${area}.eyebrow`)}${levelTag(level)}</span>
      <h1>${t(`${area}.title`)}</h1>
      <p class="lead">${t(`${area}.lead`)}</p>
    </header>`;
}

export const sandboxNote = () => `<p class="sandbox-note">${icon('shield', { size: 16 })}<span>${t('common.sandbox.note')}</span>
    <button type="button" class="btn btn--ghost btn--sm" data-restore>${icon('replay', { size: 14 })} ${t('common.sandbox.restore')}</button></p>`;

export const loading = () => `<div class="page"><p class="muted">${t('common.app.loading')}</p></div>`;
