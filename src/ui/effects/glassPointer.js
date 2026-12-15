/**
 * Brillo "liquid glass" que sigue al puntero sobre las tarjetas .glass.
 * Solo escribe dos variables CSS; el efecto visual vive en components.css.
 */
export function setupGlassPointer(root) {
  const onMove = (e) => {
    const card = e.target.closest?.('.glass');
    if (!card || !root.contains(card)) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  };
  root.addEventListener('pointermove', onMove, { passive: true });
  return () => root.removeEventListener('pointermove', onMove);
}
