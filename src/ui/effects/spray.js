/**
 * Pintura procedural en SVG: manchas de spray con chorreados y gotas, y garabatos de tiza.
 * Con semilla fija: cada mancha sale igual en cada carga (y no pesa nada: no hay imágenes).
 */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Curva suave que pasa por todos los puntos (Catmull-Rom → Bézier). */
function smoothClosed(pts) {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return `${d}Z`;
}

let uid = 0;

/** Mancha de spray: niebla + mancha irregular + chorreados + gotas. Devuelve un <svg>. */
export function splatSvg({ seed = 1, color = '#ff2e93', size = 400, drips = 4, droplets = 40, mist = true, className = '' } = {}) {
  const r = rng(seed);
  const id = `spl${uid++}`;
  const c = size / 2, R = size * 0.22;
  const pts = [];
  const N = 22;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const spike = r() < 0.18 ? 1.25 + r() * 0.4 : 0.78 + r() * 0.32;
    pts.push([c + Math.cos(a) * R * spike, c + Math.sin(a) * R * spike * 0.92]);
  }
  let shapes = `<path d="${smoothClosed(pts)}"/>`;
  for (let i = 0; i < drips; i++) {
    const x = c - R * 0.7 + r() * R * 1.4;
    const w = 3 + r() * 7;
    const len = R * (0.5 + r() * 1.6);
    const y = c + R * 0.4;
    shapes += `<rect x="${(x - w / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${len.toFixed(1)}" rx="${(w / 2).toFixed(1)}"/>`;
    shapes += `<circle cx="${x.toFixed(1)}" cy="${(y + len).toFixed(1)}" r="${(w * 0.75).toFixed(1)}"/>`;
  }
  for (let i = 0; i < droplets; i++) {
    const a = r() * Math.PI * 2;
    const dist = R * (1.1 + r() * r() * 1.9);
    shapes += `<circle cx="${(c + Math.cos(a) * dist).toFixed(1)}" cy="${(c + Math.sin(a) * dist).toFixed(1)}" r="${(0.8 + r() * r() * 7).toFixed(1)}"/>`;
  }
  return `<svg class="splat ${className}" viewBox="0 0 ${size} ${size * 1.25}" aria-hidden="true">
    <defs>
      <filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed}"/>
        <feDisplacementMap in="SourceGraphic" scale="${(size / 60).toFixed(1)}"/>
      </filter>
      <radialGradient id="${id}m"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
    </defs>
    ${mist ? `<circle cx="${c}" cy="${c}" r="${R * 2.2}" fill="url(#${id}m)"/>` : ''}
    <g fill="${color}" filter="url(#${id}f)">${shapes}</g>
  </svg>`;
}

/** Garabato de tiza/marcador: bucles como una firma rápida en la pared. */
export function scribbleSvg({ seed = 1, color = '#f4f1ea', width = 600, loops = 5, stroke = 10, className = '' } = {}) {
  const r = rng(seed);
  const id = `scr${uid++}`;
  const h = width * 0.4;
  let d = '';
  const steps = loops * 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const k = t * loops * Math.PI * 2;
    const rad = h * (0.22 + 0.12 * Math.sin(t * 7 + r()));
    const x = 30 + t * (width - 60) + Math.cos(k) * rad * 0.8;
    const y = h / 2 + Math.sin(k) * rad + Math.sin(t * 3) * h * 0.12;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return `<svg class="scribble ${className}" viewBox="0 0 ${width} ${h}" aria-hidden="true">
    <filter id="${id}"><feTurbulence baseFrequency="0.05 0.4" numOctaves="2" seed="${seed}"/><feDisplacementMap in="SourceGraphic" scale="${stroke * 0.9}"/></filter>
    <path d="${d}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" filter="url(#${id})"/>
  </svg>`;
}
