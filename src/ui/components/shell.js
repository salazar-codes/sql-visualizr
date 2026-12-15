/**
 * Marco de la app: barra superior, menú inferior en móvil, pie de página y el <main> donde
 * el router monta cada vista. Todo se arma a partir del registro de módulos:
 *   - group 'learn' / 'practice' → menú desplegable «Aprender» / «Practicar» (con `level`, en columnas por nivel)
 *   - group null                  → enlace suelto (Inicio, Progreso)
 * Al cambiar de idioma se vuelve a pintar el marco; el <main> no se toca.
 */
import { html, escapeHtml } from '../dom.js';
import { icon } from '../icons.js';
import { createDatasetPicker } from './datasetPicker.js';
import { createPopover, closeAllPopovers } from './popover.js';
import { splatSvg } from '../effects/spray.js';
import { t, getLocale, LOCALES } from '../../i18n/index.js';

export const REPO_URL = 'https://github.com/salazar-codes/sql-visualizr';
export const AUTHOR = { name: 'techingnotes', url: 'https://www.instagram.com/techingnotes/', links: 'https://linktr.ee/techingnotes' };
const GROUPS = ['learn', 'practice'];
const LEVELS = ['basic', 'intermediate', 'advanced'];

export function createShell({ root, modules, datasets, store, theme, onLocale }) {
  const navModules = modules.filter((m) => m.nav).sort((a, b) => a.order - b.order);
  const inGroup = (g) => navModules.filter((m) => m.group === g);
  const loose = navModules.filter((m) => !m.group);

  const shell = html(`
    <div class="shell">
      <div class="backdrop" aria-hidden="true">
        <div class="backdrop__wall"></div>
        ${splatSvg({ seed: 11, size: 520, className: 'backdrop__splat backdrop__splat--a', drips: 5 })}
        ${splatSvg({ seed: 29, size: 380, color: '#f4f1ea', className: 'backdrop__splat backdrop__splat--b', drips: 2, droplets: 25 })}
        <div class="backdrop__grain"></div>
      </div>
      <header class="topbar glass-bar"></header>
      <main id="main" class="outlet" tabindex="-1"></main>
      <footer class="site-footer"></footer>
      <nav class="bottomnav glass-bar"></nav>
    </div>`);
  root.replaceChildren(shell);
  const $ = (s) => shell.querySelector(s);

  let disposers = [];
  let activeRoute = '/';

  // --- piezas ----------------------------------------------------------------
  const link = (m, cls) =>
    `<a class="${cls}" href="#${m.route}" data-route="${m.route}">${icon(m.icon, { size: 18 })}<span>${escapeHtml(m.navLabel)}</span></a>`;

  const menuItem = (m) => `
    <a class="menu-item" href="#${m.route}" data-route="${m.route}">
      <span class="menu-item__icon">${icon(m.icon, { size: 18 })}</span>
      <span class="menu-item__text"><b>${escapeHtml(m.title)}</b><small>${escapeHtml(m.summary)}</small></span>
    </a>`;

  // «Aprender» se ordena por nivel en columnas (Básico / Intermedio / Avanzado); lo que no tiene nivel va al final
  const byLevel = (list) => {
    const levels = LEVELS.filter((lv) => list.some((m) => m.level === lv));
    if (!levels.length) return `<p class="popover__title">${t(`common.nav.${list[0]?.group}`)}</p>${list.map(menuItem).join('')}`;
    const rest = list.filter((m) => !m.level);
    return `<div class="popover__levels">${levels.map((lv) => `
        <div class="popover__level popover__level--${lv}">
          <p class="popover__title">${t(`common.levels.${lv}`)}${lv === 'advanced' ? ` <span>· ${t('common.nav.optional')}</span>` : ''}</p>
          ${list.filter((m) => m.level === lv).map(menuItem).join('')}
        </div>`).join('')}</div>
      ${rest.length ? `<div class="popover__rest">${rest.map(menuItem).join('')}</div>` : ''}`;
  };

  const group = (g, cls) => `
    <div class="navgroup${inGroup(g).some((m) => m.level) ? ' navgroup--levels' : ''}" data-group="${g}">
      <button type="button" class="${cls} navgroup__btn" data-group-btn="${g}">
        ${icon(g === 'learn' ? 'book' : 'target', { size: 18 })}<span>${t(`common.nav.${g}`)}</span>${cls === 'topnav__link' ? icon('chevron', { size: 14 }) : ''}
      </button>
      <div class="popover navgroup__panel" role="menu" aria-label="${t(`common.nav.${g}`)}">
        ${byLevel(inGroup(g))}
      </div>
    </div>`;

  const nav = (cls) => [
    ...loose.filter((m) => m.route === '/').map((m) => link(m, cls)),
    ...GROUPS.filter((g) => inGroup(g).length).map((g) => group(g, cls)),
    ...loose.filter((m) => m.route !== '/').map((m) => link(m, cls)),
  ].join('');

  function paint() {
    disposers.forEach((fn) => fn());
    disposers = [];
    const other = LOCALES.find((l) => l.id !== getLocale());

    $('.topbar').innerHTML = `
      <a class="brand" href="#/" aria-label="SQLV">
        <span class="brand__logo">${icon('logo', { size: 22 })}</span>
        <span class="brand__name"><span>SQL<b>V</b></span><small>visualizr</small></span>
      </a>
      <nav class="topnav" aria-label="${t('common.nav.sections')}">${nav('topnav__link')}</nav>
      <div class="topbar__dataset"></div>
      <div class="topbar__tools">
        <button type="button" class="icon-btn icon-btn--text" data-lang title="${t('common.nav.switchLang')}" aria-label="${t('common.nav.switchLang')}">${icon('globe', { size: 16 })}<span>${other.short}</span></button>
        <button type="button" class="icon-btn" data-theme-toggle></button>
        <a class="icon-btn hide-sm" href="${REPO_URL}" target="_blank" rel="noopener" aria-label="${t('common.nav.github')}" title="${t('common.nav.github')}">${icon('github', { size: 18 })}</a>
      </div>`;

    $('.site-footer').innerHTML = `
      <p class="site-footer__by">${t('common.footer.by')}</p>
      <a class="site-footer__logo" href="${AUTHOR.links}" target="_blank" rel="noopener" aria-label="techingnotes (Linktree)">
        <img src="./techingnotes-logo.png" alt="techingnotes" width="168" height="23">
      </a>
      <a class="site-footer__ig" href="${AUTHOR.url}" target="_blank" rel="noopener">${icon('instagram', { size: 15 })} @${AUTHOR.name}</a>
      <p class="site-footer__links">
        <a href="${REPO_URL}" target="_blank" rel="noopener">${icon('github', { size: 16 })} ${t('common.nav.github')}</a>
        <span aria-hidden="true">·</span>
        <a href="${REPO_URL}/blob/main/LICENSE" target="_blank" rel="noopener">${t('common.footer.license')}</a>
      </p>
      <p class="site-footer__note">${t('common.footer.note')}</p>`;

    const bottom = $('.bottomnav');
    bottom.setAttribute('aria-label', t('common.nav.sections'));
    bottom.innerHTML = nav('bottomnav__link');

    // menús desplegables (arriba y abajo comparten el mismo componente)
    shell.querySelectorAll('.navgroup').forEach((g) => {
      const pop = createPopover(g.querySelector('.navgroup__btn'), g.querySelector('.navgroup__panel'));
      disposers.push(pop.destroy);
    });

    const picker = createDatasetPicker({ datasets, store, variant: 'menu' });
    $('.topbar__dataset').append(picker.el);
    disposers.push(picker.destroy);

    $('[data-lang]').addEventListener('click', () => onLocale?.(other.id));
    $('[data-theme-toggle]').addEventListener('click', () => theme.next());
    paintTheme();
    markActive();
  }

  function paintTheme() {
    const btn = $('[data-theme-toggle]');
    if (!btn) return;
    const label = t(`common.nav.themes.${theme.get().id}`);
    btn.innerHTML = `${icon(theme.get().icon, { size: 18 })}<span class="icon-btn__label">${label}</span>`;
    btn.setAttribute('aria-label', t('common.nav.theme', { label }));
    btn.title = t('common.nav.themeTitle', { label });
  }

  function markActive() {
    shell.querySelectorAll('[data-route]').forEach((a) => {
      const active = a.dataset.route === activeRoute;
      a.classList.toggle('is-active', active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    shell.querySelectorAll('.navgroup').forEach((g) => {
      g.querySelector('.navgroup__btn').classList.toggle('is-active', Boolean(g.querySelector('.menu-item.is-active')));
    });
  }

  theme.subscribe(paintTheme);
  paint();

  return {
    outlet: $('.outlet'),
    repaint: paint,
    setActive(mod) {
      activeRoute = mod.route;
      closeAllPopovers();
      markActive();
      shell.dataset.route = mod.id;
    },
  };
}
