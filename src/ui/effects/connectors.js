/**
 * Capa SVG que dibuja líneas neón (curvas) entre elementos de un contenedor.
 * Se usa en JOIN (filas que coinciden), en Bases de datos (llaves foráneas) y en el explicador.
 *
 *   const layer = createConnectorLayer(container);
 *   layer.draw([{ from: elA, to: elB, className: 'is-match', fromSide: 'right', toSide: 'left' }]);
 */
export function createConnectorLayer(container) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.classList.add('connectors');
  svg.setAttribute('aria-hidden', 'true');
  container.append(svg);
  let links = [];
  let animateNext = true;

  // Si la celda vive dentro de una tabla con scroll, la línea sale desde el BORDE de esa
  // tabla (a la altura de la fila) en vez de cruzar por encima de las otras columnas.
  // Si la fila quedó fuera de la zona visible, la línea no se dibuja.
  const point = (el, base, side) => {
    const rect = el.getBoundingClientRect();
    let x = side === 'left' ? rect.left : side === 'right' ? rect.right : rect.left + rect.width / 2;
    let y = side === 'top' ? rect.top : side === 'bottom' ? rect.bottom : rect.top + rect.height / 2;
    const wrap = el.closest('.table-wrap');
    if (wrap && container.contains(wrap) && (side === 'left' || side === 'right')) {
      const w = wrap.getBoundingClientRect();
      // el th es sticky (el thead no), así que su borde inferior marca dónde empieza lo visible
      const top = wrap.querySelector('th')?.getBoundingClientRect().bottom ?? w.top;
      if (y < top || y > w.bottom) return null;
      x = side === 'right' ? w.right : w.left;
    }
    return [x - base.left + container.scrollLeft, y - base.top + container.scrollTop];
  };

  function render() {
    const base = container.getBoundingClientRect();
    svg.setAttribute('width', container.scrollWidth);
    svg.setAttribute('height', container.scrollHeight);
    svg.replaceChildren();
    links.forEach((link, i) => {
      if (!link.from?.isConnected || !link.to?.isConnected) return;
      const a = point(link.from, base, link.fromSide ?? 'right');
      const b = point(link.to, base, link.toSide ?? 'left');
      if (!a || !b) return;
      const vertical = (link.fromSide ?? 'right') === 'bottom';
      const d = vertical
        ? `M${a[0]},${a[1]} C${a[0]},${(a[1] + b[1]) / 2} ${b[0]},${(a[1] + b[1]) / 2} ${b[0]},${b[1]}`
        : `M${a[0]},${a[1]} C${a[0] + (b[0] - a[0]) * 0.5},${a[1]} ${b[0] - (b[0] - a[0]) * 0.5},${b[1]} ${b[0]},${b[1]}`;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', `connector ${link.className ?? ''}`);
      if (link.id !== undefined) g.dataset.id = link.id;
      for (const cls of ['connector__glow', 'connector__line']) {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('class', cls);
        p.setAttribute('pathLength', '1');
        if (animateNext) p.style.animationDelay = `${i * 40}ms`;
        g.append(p);
      }
      for (const [x, y] of [a, b]) {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 3.5);
        c.setAttribute('class', 'connector__dot');
        g.append(c);
      }
      svg.append(g);
    });
    svg.classList.toggle('is-animated', animateNext);
    animateNext = false;
  }

  let frame = 0;
  const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(render); };
  const ro = new ResizeObserver(schedule);
  ro.observe(container);
  addEventListener('resize', schedule);
  // scroll de las tablas internas (no burbujea, por eso se escucha en captura)
  container.addEventListener('scroll', schedule, true);

  return {
    svg,
    draw(next, { animate = true } = {}) {
      links = next;
      animateNext = animate;
      schedule();
    },
    redraw: schedule,
    destroy() {
      cancelAnimationFrame(frame);
      ro.disconnect();
      removeEventListener('resize', schedule);
      container.removeEventListener('scroll', schedule, true);
      svg.remove();
    },
  };
}
