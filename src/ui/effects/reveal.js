/** Aparición suave de elementos [data-reveal] al entrar en pantalla. */
export function setupReveal(root) {
  const items = root.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    }),
    { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
  );
  items.forEach((el, i) => {
    el.style.setProperty('--reveal-delay', `${(Number(el.dataset.reveal) || 0) + (i % 4) * 60}ms`);
    io.observe(el);
  });
  return () => io.disconnect();
}
