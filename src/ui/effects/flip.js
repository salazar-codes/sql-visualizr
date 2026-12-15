/**
 * Animación FLIP: mide, cambia el DOM, y anima cada elemento desde donde estaba.
 * Así las filas "viajan" a su nuevo lugar al ordenar o al desaparecer otras.
 */
import { prefersReducedMotion } from '../dom.js';

export function flip(elements, mutate, { duration = 650 } = {}) {
  if (prefersReducedMotion()) return mutate();
  const before = new Map(elements().map((n) => [n, n.getBoundingClientRect().top]));
  mutate();
  for (const n of elements()) {
    const prev = before.get(n);
    if (prev === undefined || !n.offsetParent) continue;
    const delta = prev - n.getBoundingClientRect().top;
    if (Math.abs(delta) < 1) continue;
    n.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], {
      duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  }
}
