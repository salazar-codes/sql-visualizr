/** Mi progreso: porcentaje total, avance por sección e insignias. Lee ctx.progress. */
import './progreso.css';
import { icon } from '../../ui/icons.js';
import { escapeHtml } from '../../ui/dom.js';
import { modules } from '../index.js';
import { t } from '../../i18n/index.js';

const R = 54;
const C = 2 * Math.PI * R;

export function mount(el, { progress, navigate }) {
  let armed = false;
  const title = (id) => modules.find((m) => m.id === id)?.title ?? id;

  function render() {
    const { areas, overall, badges } = progress.summary();
    const next = areas.find((a) => !a.optional && a.pct < 100) ?? areas.find((a) => a.pct < 100);
    el.innerHTML = `
      <section class="page progreso">
        <header class="page-head">
          <span class="eyebrow">${t('progreso.eyebrow')}</span>
          <h1>${t('progreso.title')}</h1>
          <p class="lead">${t('progreso.lead')}</p>
        </header>

        <div class="prog-top">
          <div class="ring glass">
            <svg viewBox="0 0 128 128" aria-hidden="true">
              <circle cx="64" cy="64" r="${R}" class="ring__track"/>
              <circle cx="64" cy="64" r="${R}" class="ring__bar" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - overall / 100)}"/>
            </svg>
            <div class="ring__label"><b>${overall}%</b><span>${t('progreso.overall')}</span></div>
          </div>
          <div class="prog-next glass">
            <h2>${icon('arrow', { size: 18 })} ${t('progreso.next')}</h2>
            ${next
              ? `<p><b>${escapeHtml(title(next.id))}</b> · ${t('progreso.of', { done: next.done, total: next.total })}</p>
                 <a class="btn btn--primary btn--sm" href="#${next.route}">${t('progreso.go')} ${icon('arrow', { size: 16 })}</a>`
              : `<p>${t('progreso.allDone')}</p>`}
          </div>
        </div>

        <h2 class="block__title">${t('progreso.areas')}</h2>
        <ul class="prog-areas">
          ${areas.map((a) => `
            <li><a class="prog-area glass${a.pct === 100 ? ' is-done' : ''}" href="#${a.route}">
              <span class="prog-area__name">${a.pct === 100 ? icon('check', { size: 16 }) : ''}${escapeHtml(title(a.id))}${a.optional ? `<small class="prog-area__opt">${t('common.nav.optional')}</small>` : ''}</span>
              <span class="prog-area__count">${t('progreso.of', { done: a.done, total: a.total })}</span>
              <span class="bar" aria-hidden="true"><i style="--p:${a.pct}%"></i></span>
            </a></li>`).join('')}
        </ul>

        <h2 class="block__title">${icon('trophy', { size: 18 })} ${t('progreso.badges')} <span class="muted small">${badges.filter((b) => b.earned).length}/${badges.length}</span></h2>
        <ul class="badges">
          ${badges.map((b) => `
            <li class="badge glass${b.earned ? ' is-earned' : ''}">
              <span class="badge__icon">${icon(b.earned ? b.icon : 'lock', { size: 22 })}</span>
              <b>${t(`progreso.badge.${b.id}.name`)}</b>
              <small>${t(`progreso.badge.${b.id}.text`)}</small>
              <span class="badge__state">${t(b.earned ? 'progreso.earned' : 'progreso.locked')}</span>
            </li>`).join('')}
        </ul>

        <div class="prog-reset">
          <button type="button" class="btn btn--ghost btn--sm" data-reset>${icon('replay', { size: 15 })} ${t(armed ? 'progreso.resetConfirm' : 'progreso.reset')}</button>
        </div>
      </section>`;
    el.querySelector('[data-reset]').classList.toggle('is-armed', armed);
  }

  const onClick = (e) => {
    if (!e.target.closest('[data-reset]')) return;
    if (!armed) { armed = true; render(); return; }
    armed = false;
    progress.reset();
  };
  el.addEventListener('click', onClick);
  render();
  const off = progress.subscribe(render);
  return () => { off(); el.removeEventListener('click', onClick); };
}
