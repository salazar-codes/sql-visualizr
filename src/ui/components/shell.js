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
      <div class="backdrop" aria-hidden="true"></div>
      <aside class="sidebar" aria-label="${t('common.nav.sections')}"></aside>
      <div class="stage">
        <header class="topbar"></header>
        <main id="main" class="outlet" tabindex="-1"></main>
        <footer class="site-footer"></footer>
      </div>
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

  // Menú lateral (escritorio): todo a la vista, agrupado como las pestañas de un cuaderno
  const sideLink = (m) =>
    `<a class="sidenav__link" href="#${m.route}" data-route="${m.route}"><span class="sidenav__icon">${icon(m.icon, { size: 18 })}</span><span>${escapeHtml(m.navLabel)}</span></a>`;
  const divider = (txt) => `<p class="sidenav__divider"><span>${txt}</span></p>`;
  const sideGroup = (g) => {
    const list = inGroup(g);
    const levels = LEVELS.filter((lv) => list.some((m) => m.level === lv));
    const head = (txt, lv = '') => `<p class="sidenav__title${lv ? ` sidenav__title--${lv}` : ''}">${txt}</p>`;
    if (!levels.length) return `<div class="sidenav__section">${divider(t(`common.nav.${g}`))}<div class="sidenav__group">${list.map(sideLink).join('')}</div></div>`;
    const rest = list.filter((m) => !m.level);
    // la ruta (por niveles) va entre dos separadores; lo demás de «Aprender» queda en «Repasar»
    return `<div class="sidenav__section sidenav__section--route">${divider(t('common.nav.route'))}
      ${levels.map((lv) => `<div class="sidenav__group">
        ${head(`${t(`common.levels.${lv}`)}${lv === 'advanced' ? ` <small>· ${t('common.nav.optional')}</small>` : ''}`, lv)}
        ${list.filter((m) => m.level === lv).map(sideLink).join('')}
      </div>`).join('')}</div>`
      + (rest.length ? `<div class="sidenav__section">${divider(t('common.nav.review'))}<div class="sidenav__group">${rest.map(sideLink).join('')}</div></div>` : '');
  };
  const sidenav = () => `
    <div class="sidenav__group">${loose.filter((m) => m.route === '/').map(sideLink).join('')}</div>
    ${GROUPS.filter((g) => inGroup(g).length).map(sideGroup).join('')}
    <div class="sidenav__section"><span class="sidenav__rule" aria-hidden="true"></span><div class="sidenav__group">${loose.filter((m) => m.route !== '/').map(sideLink).join('')}</div></div>`;
  // mensaje de ánimo al pie del menú: cambia cada día
  const note = () => {
    const notes = t('common.nav.sidebarNotes');
    return Array.isArray(notes) ? notes[Math.floor(Date.now() / 864e5) % notes.length] : '';
  };

  const nav = (cls) => [
    ...loose.filter((m) => m.route === '/').map((m) => link(m, cls)),
    ...GROUPS.filter((g) => inGroup(g).length).map((g) => group(g, cls)),
    ...loose.filter((m) => m.route !== '/').map((m) => link(m, cls)),
  ].join('');

  function paint() {
    disposers.forEach((fn) => fn());
    disposers = [];
    const other = LOCALES.find((l) => l.id !== getLocale());

    const brand = `
      <a class="brand" href="#/" aria-label="SQLV">
        <span class="brand__logo">${icon('logo', { size: 22 })}</span>
        <span class="brand__name"><span>SQL<b>V</b></span><small>visualizr</small></span>
      </a>`;
    $('.sidebar').innerHTML = `
      ${brand}
      <nav class="sidenav">${sidenav()}</nav>
      <div class="sidebar__note">
        <span class="sidebar__sticker">${icon('spark', { size: 18 })}</span>
        <p>${escapeHtml(note())}</p>
      </div>`;

    $('.topbar').innerHTML = `
      ${brand}
      <p class="topbar__crumb" aria-live="polite"></p>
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
    paintCrumb();
  }

  function paintTheme() {
    const btn = $('[data-theme-toggle]');
    if (!btn) return;
    const label = t(`common.nav.themes.${theme.get().id}`);
    btn.innerHTML = `${icon(theme.get().icon, { size: 18 })}<span class="icon-btn__label">${label}</span>`;
    btn.setAttribute('aria-label', t('common.nav.theme', { label }));
    btn.title = t('common.nav.themeTitle', { label });
  }

  let lastMod = null;
  function paintCrumb(mod = lastMod) {
    lastMod = mod;
    const crumb = $('.topbar__crumb');
    if (!crumb || !mod) return;
    if (mod.route === '/') { crumb.innerHTML = `<b>${t('common.nav.home')}</b>`; return; }
    const where = mod.level ? t(`common.levels.${mod.level}`) : mod.group ? t(`common.nav.${mod.group}`) : '';
    crumb.innerHTML = `${where ? `<span>${escapeHtml(where)}</span>${icon('chevron', { size: 14 })}` : ''}<b>${escapeHtml(mod.navLabel ?? mod.title)}</b>`;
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
      paintCrumb(mod);
    },
  };
}
