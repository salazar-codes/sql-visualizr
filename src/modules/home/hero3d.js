/**
 * Fondo 3D decorativo del home: una cinta de DATOS (palabras clave de SQL, nombres de
 * columnas y valores reales del set elegido) que fluye en espiral, unida por una línea neón.
 * Es tenue a propósito: acompaña al título, no compite con él.
 *
 * createHero3D(canvas, opts) -> { setWords(words), destroy() }
 * Si WebGL falla, la página funciona igual.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, PlaneGeometry, MeshBasicMaterial,
  CanvasTexture, SRGBColorSpace, DoubleSide, Color, BufferGeometry, Float32BufferAttribute,
  Points, PointsMaterial, AdditiveBlending, Line, LineBasicMaterial, Vector3, MathUtils,
} from 'three';

const TONES = {
  keyword: { color: '#f5d77f', glow: 'rgba(245,215,127,0.7)', font: '"JetBrains Mono Variable"', weight: '600', size: 58 },
  column: { color: '#eef3f8', glow: 'rgba(238,243,248,0.3)', font: '"Fraunces Variable"', weight: 'italic 500', size: 58 },
  value: { color: '#9cc3dc', glow: 'rgba(156,195,220,0.35)', font: '"Patrick Hand"', size: 54 },
  null: { color: '#ff9a85', glow: 'rgba(255,154,133,0.55)', font: '"JetBrains Mono Variable"', weight: '600', size: 52 },
};
const FONT_FAMILY = '"JetBrains Mono Variable", ui-monospace, monospace';

/** Pinta una palabra en un canvas y devuelve la textura y su proporción ancho/alto. */
function makeWordTexture(text, kind) {
  const tone = TONES[kind] ?? TONES.column;
  const font = `${tone.weight ?? ''} ${tone.size}px ${tone.font}, ${FONT_FAMILY}`.trim();
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = font;
  const pad = 18;
  c.width = Math.ceil(g.measureText(text).width + pad * 2);
  c.height = Math.round(tone.size * 1.35) + pad * 2;
  g.font = font;
  g.textBaseline = 'middle';
  g.shadowColor = tone.glow;
  g.shadowBlur = 16;
  g.fillStyle = tone.color;
  g.fillText(text, pad, c.height / 2 + 2);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, aspect: c.width / c.height };
}

export function createHero3D(canvas, { reducedMotion = false, small = false, words = [] } = {}) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'high-performance' });
  } catch {
    canvas.remove();
    return { setWords() {}, destroy() {} };
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  const world = new Group();
  scene.add(world);
  const ribbon = new Group();
  world.add(ribbon);

  const COUNT = small ? 34 : 70;
  const LENGTH = small ? 15 : 26;
  const geometry = new PlaneGeometry(1, 1);
  let wordAssets = []; // [{ tex, aspect, material }]
  const items = [];

  for (let i = 0; i < COUNT; i++) {
    const mesh = new Mesh(geometry);
    mesh.userData = {
      t: i / COUNT,
      lane: ((i * 7) % 5) / 2 - 1, // -1 … 1: varias "pistas" a lo largo de la cinta
      jitter: Math.random() * Math.PI * 2,
      size: 0.32 + Math.random() * 0.22,
    };
    ribbon.add(mesh);
    items.push(mesh);
  }

  function setWords(list) {
    const fallback = [
      { text: 'SELECT', kind: 'keyword' }, { text: 'FROM', kind: 'keyword' }, { text: 'WHERE', kind: 'keyword' },
      { text: 'JOIN', kind: 'keyword' }, { text: 'NULL', kind: 'null' }, { text: 'id', kind: 'column' },
    ];
    const source = list?.length ? list : fallback;
    wordAssets.forEach((a) => { a.tex.dispose(); a.material.dispose(); });
    wordAssets = source.map(({ text, kind }) => {
      const { tex, aspect } = makeWordTexture(text, kind);
      const material = new MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.42, side: DoubleSide, depthWrite: false, blending: AdditiveBlending });
      return { tex, aspect, material };
    });
    items.forEach((m, i) => {
      const asset = wordAssets[(i * 5 + (i % 3)) % wordAssets.length];
      m.material = asset.material;
      m.userData.aspect = asset.aspect;
    });
    if (!raf) renderOnce();
  }

  const curve = (t, out = new Vector3()) =>
    out.set((t - 0.5) * LENGTH, Math.sin(t * Math.PI * 2.2) * 1.3, Math.cos(t * Math.PI * 1.6) * 2.2 - 1.5);
  const twistAt = (t) => t * Math.PI * 2.6;

  // Línea neón central (el "conector" de los datos)
  const linePts = [];
  for (let i = 0; i <= 220; i++) linePts.push(curve(i / 220));
  const lineGeo = new BufferGeometry().setFromPoints(linePts);
  const lineMat = new LineBasicMaterial({ color: new Color('#9cc3dc'), transparent: true, opacity: 0.32, blending: AdditiveBlending });
  ribbon.add(new Line(lineGeo, lineMat));

  // Partículas
  const P = small ? 200 : 460;
  const pos = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 34;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const dustMat = new PointsMaterial({ color: new Color('#f4f1ea'), size: small ? 0.05 : 0.04, transparent: true, opacity: 0.45, blending: AdditiveBlending, depthWrite: false });
  const dust = new Points(dustGeo, dustMat);
  world.add(dust);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e) => {
    pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / innerHeight) * 2 - 1;
  };
  addEventListener('pointermove', onPointer, { passive: true });

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const portrait = w / h < 0.9;
    camera.position.z = portrait ? 19 : 14;
    // Escritorio: la cinta pasa por debajo del título y detrás de la tarjeta.
    // Móvil: baja en diagonal por la parte inferior del héroe.
    ribbon.rotation.z = portrait ? -0.95 : 0.16;
    ribbon.position.set(portrait ? 2 : 1.5, portrait ? -5 : -3.7, 0);
    camera.updateProjectionMatrix();
    renderOnce();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const tmp = new Vector3();
  let raf = 0, last = performance.now(), visible = true, elapsed = 0;

  function layout(time) {
    for (const m of items) {
      const { lane, jitter, size, aspect = 3 } = m.userData;
      const t = (m.userData.t + time * 0.01) % 1;
      curve(t, tmp);
      const tw = twistAt(t);
      const off = lane * 0.8;
      m.position.set(tmp.x + Math.sin(jitter) * 0.3, tmp.y + Math.cos(tw) * off, tmp.z + Math.sin(tw) * off);
      m.rotation.set(Math.sin(tw) * 0.25, Math.sin(t * 5 + jitter) * 0.35, Math.cos(tw) * 0.08);
      const edge = MathUtils.clamp(Math.min(t, 1 - t) * 7, 0, 1);
      m.scale.set(size * aspect * edge, size * edge, 1);
    }
  }

  function renderOnce() {
    renderer.render(scene, camera);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += dt;
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;
    world.rotation.y = pointer.x * 0.16;
    world.rotation.x = pointer.y * 0.08;
    const sc = Math.min(scrollY / innerHeight, 1.2);
    world.position.y = sc * 2.2;
    world.position.z = -sc * 3;
    dust.rotation.y = elapsed * 0.015;
    layout(elapsed);
    renderOnce();
  }

  const start = () => {
    if (raf || reducedMotion) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visible && !document.hidden ? start() : stop();
  });
  io.observe(canvas);
  const onVisibility = () => (document.hidden || !visible ? stop() : start());
  document.addEventListener('visibilitychange', onVisibility);

  setWords(words);
  layout(8);
  resize();

  return {
    setWords,
    destroy() {
      stop();
      io.disconnect();
      ro.disconnect();
      removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      geometry.dispose();
      wordAssets.forEach((a) => { a.tex.dispose(); a.material.dispose(); });
      lineGeo.dispose(); lineMat.dispose();
      dustGeo.dispose(); dustMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

/** Palabras para la cinta a partir de un set de datos: SQL + columnas + valores reales. */
export function wordsFromDataset(dataset) {
  const keywords = ['SELECT', 'FROM', 'WHERE', 'JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'LIMIT', 'COUNT(*)', 'AND', 'DESC'];
  const words = keywords.map((text) => ({ text, kind: 'keyword' }));
  for (const t of dataset.tables) {
    words.push({ text: t.name, kind: 'column' });
    t.columns.forEach((c) => words.push({ text: c.name, kind: 'column' }));
    t.rows.slice(0, 6).forEach((r) => {
      const label = r[t.labelColumn];
      if (label) words.push({ text: `'${label}'`, kind: 'value' });
      const num = t.columns.find((c) => c.type !== 'TEXT' && !c.pk && !c.fk && r[c.name] != null);
      if (num) words.push({ text: String(r[num.name]), kind: 'value' });
    });
  }
  words.push({ text: 'NULL', kind: 'null' }, { text: 'NULL', kind: 'null' });
  return words;
}
