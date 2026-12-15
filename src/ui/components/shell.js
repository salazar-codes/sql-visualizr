/**
 * Marco de la app: barra superior, navegación inferior en móvil y el <main> donde
 * el router monta cada vista. Se construye a partir del registro de módulos.
 */
import { html } from '../dom.js';
import { icon } from '../icons.js';
import { createDatasetPicker } from './datasetPicker.js';
import { splatSvg } from '../effects/spray.js';

export function createShell({ root, modules, datasets, store }) {
  const navModules = modules.filter((m) => m.nav).sort((a, b) => a.order - b.order);
  const link = (m, cls) =>
    `<a class="${cls}" href="#${m.route}" data-route="${m.route}">${icon(m.icon, { size: 18 })}<span>${m.navLabel ?? m.title}</span>${m.status === 'soon' ? '<i class="soon-dot" title="Próximamente"></i>' : ''}</a>`;

  const shell = html(`
    <div class="shell">
      <div class="backdrop" aria-hidden="true">
        <div class="backdrop__wall"></div>
        ${splatSvg({ seed: 11, size: 520, className: 'backdrop__splat backdrop__splat--a', drips: 5 })}
        ${splatSvg({ seed: 29, size: 380, color: '#f4f1ea', className: 'backdrop__splat backdrop__splat--b', drips: 2, droplets: 25 })}
        <div class="backdrop__grain"></div>
      </div>
      <header class="topbar glass-bar">
        <a class="brand" href="#/" aria-label="SQLV, inicio">
          <span class="brand__logo">${icon('logo', { size: 22 })}</span>
          <span class="brand__name"><span>SQL<b>V</b></span><small>visualizr</small></span>
        </a>
        <nav class="topnav" aria-label="Secciones">${navModules.map((m) => link(m, 'topnav__link')).join('')}</nav>
        <div class="topbar__dataset"></div>
      </header>
      <main id="main" class="outlet" tabindex="-1"></main>
      <nav class="bottomnav glass-bar" aria-label="Secciones">${navModules.map((m) => link(m, 'bottomnav__link')).join('')}</nav>
    </div>`);

  const picker = createDatasetPicker({ datasets, store, variant: 'pill' });
  shell.querySelector('.topbar__dataset').append(picker.el);
  root.replaceChildren(shell);

  return {
    outlet: shell.querySelector('.outlet'),
    setActive(mod) {
      shell.querySelectorAll('[data-route]').forEach((a) => {
        const active = a.dataset.route === mod.route;
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      shell.dataset.route = mod.id;
    },
  };
}
