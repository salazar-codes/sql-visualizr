/**
 * Parallax por scroll: cada [data-parallax="0.2"] se desplaza a esa fracción de la velocidad.
 * Un solo listener + requestAnimationFrame; se desactiva con "reducir movimiento".
 */
import { prefersReducedMotion } from '../dom.js';

export function setupParallax(root) {
  const layers = [...root.querySelectorAll('[data-parallax]')];
  if (!layers.length || prefersReducedMotion()) return () => {};

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = innerHeight;
    for (const el of layers) {
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < -vh || rect.top > vh * 2) continue;
      const progress = rect.top + rect.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${(-progress * Number(el.dataset.parallax)).toFixed(1)}px, 0)`;
    }
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
  return () => {
    removeEventListener('scroll', onScroll);
    removeEventListener('resize', onScroll);
  };
}
