/**
 * Preguntas de entrevista: tarjetas que se abren para ver la respuesta, filtro por nivel y,
 * cuando la pregunta lo permite, un ejemplo con el set elegido que se ejecuta aquí o se abre en SQL libre.
 * Qué preguntas hay y sus ejemplos: core/sql/interview.js. Los textos: i18n entrevista.items.<id>.
 */
import './entrevista.css';
import { icon } from '../../ui/icons.js';
import { highlightSql } from '../../ui/sqlHighlight.js';
import { renderResult } from '../../ui/components/resultView.js';
import { pageHead, levelTag } from '../../ui/components/labParts.js';
import { INTERVIEW, INTERVIEW_LEVELS, interviewExamples } from '../../core/sql/interview.js';
import { t } from '../../i18n/index.js';

const SEEN_KEY = 'entrevista:seen';

export function mount(el, { store, db, getDataset, storage, progress, module }) {
  let filter = 'all';
  const seen = new Set(storage.get(SEEN_KEY, []) ?? []);

  function render() {
    const examples = store.get().dbReady ? interviewExamples(getDataset(store.get().datasetId)) : {};
    el.innerHTML = `
      <section class="page entrevista">
        ${pageHead({ area: 'entrevista', level: module.level })}
        <p class="sandbox-note">${icon('bulb', { size: 16 })}<span>${t('entrevista.howTo')}</span></p>
        <div class="iv-bar">
          <div class="tabs" role="tablist" aria-label="${t('entrevista.filterLabel')}">
            ${['all', ...INTERVIEW_LEVELS].map((f) => `<button type="button" role="tab" class="tab" data-filter="${f}" aria-selected="${f === filter}">${f === 'all' ? t('entrevista.all') : t(`common.levels.${f}`)}</button>`).join('')}
          </div>
          <p class="iv-count" aria-live="polite"></p>
        </div>
        <ol class="iv-list">
          ${INTERVIEW.map((q, i) => `
          <li class="iv-item" data-level="${q.level}" ${filter !== 'all' && filter !== q.level ? 'hidden' : ''}>
            <details class="iv glass${seen.has(q.id) ? ' is-seen' : ''}" data-id="${q.id}">
              <summary class="iv__q">
                <span class="iv__n">${String(i + 1).padStart(2, '0')}</span>
                <span class="iv__text">${t(`entrevista.items.${q.id}.q`)}</span>
                ${levelTag(q.level)}
                <span class="iv__toggle"><span class="iv__show">${t('entrevista.show')}</span><span class="iv__hide">${t('entrevista.hide')}</span>${icon('chevron', { size: 16 })}</span>
              </summary>
              <div class="iv__body">
                <p class="iv__a">${t(`entrevista.items.${q.id}.a`)}</p>
                ${examples[q.id] ? `
                <div class="iv__example">
                  <p class="lab-card__label">${t('entrevista.example')}</p>
                  <pre class="code-block code-block--sm">${highlightSql(examples[q.id])}</pre>
                  <div class="iv__actions">
                    <button type="button" class="btn btn--primary btn--sm" data-run="${q.id}">${icon('play', { size: 14 })} ${t('entrevista.run')}</button>
                    <a class="btn btn--ghost btn--sm" href="#/libre?q=${encodeURIComponent(examples[q.id])}">${icon('terminal', { size: 14 })} ${t('entrevista.open')}</a>
                  </div>
                  <div class="iv__result" data-result="${q.id}"></div>
                </div>` : ''}
                <p class="lab-card__tip">${icon('target', { size: 16 })}<span><b>${t('entrevista.look')}:</b> ${t(`entrevista.items.${q.id}.tip`)}</span></p>
              </div>
            </details>
          </li>`).join('')}
        </ol>
      </section>`;
    paintCount();

    el.querySelectorAll('details.iv').forEach((d) => d.addEventListener('toggle', () => {
      if (!d.open || seen.has(d.dataset.id)) return;
      seen.add(d.dataset.id);
      storage.set(SEEN_KEY, [...seen]);
      d.classList.add('is-seen');
      progress?.mark('entrevista', d.dataset.id);
      paintCount();
    }));

    el.querySelectorAll('[data-run]').forEach((b) => b.addEventListener('click', () => {
      const sql = examples[b.dataset.run];
      const res = db.query(sql);
      el.querySelector(`[data-result="${b.dataset.run}"]`).innerHTML = renderResult(res.ok ? res.results.at(-1) ?? { columns: [], rows: [] } : { error: res.error }, { sql });
    }));
  }

  function paintCount() {
    el.querySelector('.iv-count').textContent = t('entrevista.seen', { n: INTERVIEW.filter((q) => seen.has(q.id)).length, total: INTERVIEW.length });
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    filter = b.dataset.filter;
    el.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    el.querySelectorAll('.iv-item').forEach((li) => { li.hidden = filter !== 'all' && li.dataset.level !== filter; });
  });

  render();
  return store.subscribe((s, prev) => (s.dbVersion !== prev.dbVersion || s.dbReady !== prev.dbReady) && render());
}
