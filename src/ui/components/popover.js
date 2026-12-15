/**
 * Menú desplegable accesible: un botón que abre/cierra un panel.
 * Se cierra con Escape, al tocar fuera o al elegir un enlace. En móvil el CSS lo convierte en hoja inferior.
 *
 *   const pop = createPopover(button, panel);   // ambos ya en el DOM, panel con [hidden]
 *   pop.close(); pop.destroy();
 */
const openPopovers = new Set();

export function createPopover(trigger, panel, { onOpen } = {}) {
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-haspopup', 'true');
  panel.hidden = true;

  const isOpen = () => !panel.hidden;
  function open() {
    openPopovers.forEach((p) => p !== api && p.close());
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    openPopovers.add(api);
    onOpen?.();
    (panel.querySelector('[aria-current="page"], [aria-checked="true"]') ?? panel.querySelector('a, button'))?.focus({ preventScroll: true });
  }
  function close({ focus = false } = {}) {
    if (!isOpen()) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    openPopovers.delete(api);
    if (focus) trigger.focus();
  }

  const onTrigger = (e) => { e.stopPropagation(); isOpen() ? close() : open(); };
  const onDoc = (e) => { if (isOpen() && !panel.contains(e.target) && !trigger.contains(e.target)) close(); };
  const onKey = (e) => { if (e.key === 'Escape' && isOpen()) close({ focus: true }); };
  const onPick = (e) => { if (e.target.closest('a, [data-close]')) close(); };

  trigger.addEventListener('click', onTrigger);
  document.addEventListener('click', onDoc);
  document.addEventListener('keydown', onKey);
  panel.addEventListener('click', onPick);

  const api = {
    open, close, isOpen,
    destroy() {
      close();
      trigger.removeEventListener('click', onTrigger);
      document.removeEventListener('click', onDoc);
      document.removeEventListener('keydown', onKey);
      panel.removeEventListener('click', onPick);
    },
  };
  return api;
}

/** Cierra cualquier menú abierto (p. ej. al navegar). */
export const closeAllPopovers = () => openPopovers.forEach((p) => p.close());
