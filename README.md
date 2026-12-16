<p align="center">
  <img src="docs/banner.jpg" alt="SQLV · Aprende SQL viéndolo" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript ES2022" />
  <img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white" alt="Vite 8.4" />
  <img src="https://img.shields.io/badge/SQLite-sql.js_1.17-003B57?logo=sqlite&logoColor=white" alt="SQLite con sql.js 1.17" />
  <img src="https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs&logoColor=white" alt="Three.js r187" />
  <img src="https://img.shields.io/badge/Vitest-5.1-6E9F18?logo=vitest&logoColor=white" alt="Vitest 5.1" />
  <img src="https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 22" />
</p>

<p align="center">
  <a href="https://github.com/salazar-codes/sql-visualizr/actions/workflows/deploy.yml"><img src="https://github.com/salazar-codes/sql-visualizr/actions/workflows/deploy.yml/badge.svg" alt="Deploy" /></a>
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License" />
  <img src="https://img.shields.io/badge/idioma-ES_·_EN-3ddc84" alt="Español e inglés" />
  <img src="https://img.shields.io/badge/uso-educativo-ff2e93" alt="Uso educativo" />
</p>

<h1 align="center">SQLV · Aprende SQL viéndolo</h1>

Una web para aprender **SQL y bases de datos relacionales viendo lo que pasa**: escribes una consulta y miras cómo las filas se filtran, se ordenan, se agrupan y se unen en vivo, con **SQLite real dentro del navegador**. Va desde «qué es una tabla» hasta índices y transacciones, ordenado por niveles para que nadie se abrume, con retos, preguntas de entrevista y una hoja de apuntes para imprimir.

> Vite + sql.js (SQLite en WebAssembly) + Three.js · español e inglés · tema oscuro y claro · responsive · sin servidor ni cuentas · respeta `prefers-reduced-motion`

_English summary at the bottom._

> Prueba el sitio aquí: https://salazar-codes.github.io/sql-visualizr/

## Qué incluye

El menú **Aprender** se ordena en tres niveles: **Básico**, **Intermedio** y **Avanzado** (opcional). La ruta del inicio sigue el mismo orden, en tramos de colores, para que quien empieza sepa qué ver primero.

| Nivel | Sección | Qué hace |
|---|---|---|
| | **Inicio** | Cinta 3D decorativa con parallax, elección del set de datos, la ruta por tramos y el orden real en que SQL ejecuta una consulta, en forma de árbol. |
| Básico | **Bases de datos** | Tabla, fila, columna, tipo de dato, llave primaria, llave foránea y relación: un camino de 7 pasos resaltado sobre datos reales. |
| Básico | **Consultas** | Escribes una consulta y la ves ejecutarse paso a paso (FROM → WHERE → GROUP BY → SELECT → ORDER BY → LIMIT), con una explicación de cada parte. |
| Básico | **JOIN** | INNER, LEFT, RIGHT y FULL con diagramas de Venn, líneas entre las filas que se emparejan y la cuenta exacta del resultado. |
| Básico | **Errores comunes** | 10 tropiezos típicos (comillas, `= NULL`, WHERE con COUNT, AND/OR…) ejecutados en vivo junto a su corrección. |
| Intermedio | **CRUD** | INSERT, UPDATE y DELETE con la tabla «antes → después», y qué pasa si olvidas el WHERE. |
| Intermedio | **Diseñar tablas** | CREATE TABLE con PRIMARY KEY, NOT NULL, UNIQUE, CHECK, DEFAULT y REFERENCES, y botones que intentan romper cada regla. |
| Intermedio | **Normalización** | En 4 pasos: la tabla con todo junto, sus anomalías, cómo se separa y las formas normales (1FN, 2FN, 3FN). |
| Avanzado | **Consultas avanzadas** | Subconsultas, WITH, UNION, CASE y funciones de ventana, con la consulta de adentro y la de afuera paso a paso. |
| Avanzado | **Índices** | La misma búsqueda sin índice (SCAN) y con índice (SEARCH, búsqueda binaria animada), con el plan real de SQLite. |
| Avanzado | **Transacciones** | BEGIN, COMMIT y ROLLBACK paso a paso, con un error simulado para ver por qué existen, y ACID. |
| | **Preguntas de entrevista** | 15 preguntas típicas por nivel, con respuesta, qué buscan con ellas y un ejemplo ejecutable con tus datos. |
| | **Hoja de apuntes** | Lo esencial de SQL en pocas páginas, de lo básico a lo avanzado, con teoría, glosario y ejemplos del set elegido. Se imprime o se guarda en PDF. |
| Practicar | **Retos** | 11 ejercicios por set (de SELECT a subconsultas, CASE y ventanas), con comprobación automática, panel de tablas, pistas y solución. |
| Practicar | **SQL libre** | Editor sin guía, con resultado, explicación, historial y link para compartir la consulta. |
| | **Mi progreso** | Porcentaje total, avance por sección e insignias. Lo avanzado es opcional y no cuenta para el total. |

Extras: **4 sets de datos** para elegir (Películas, Pokémon, Canciones y Tienda), **2 temas** (Oscuro y Claro, en tono crema), **español e inglés**, y una **copia de práctica** de los datos para los módulos que modifican filas, con un botón para restaurarla. Todo se guarda solo en tu navegador.

## Crea tu copia paso a paso

¿Es tu primera vez con un proyecto así? Sigue estos pasos en orden.

### 0. Lo que necesitas

- Una cuenta de [GitHub](https://github.com/).
- [Git](https://git-scm.com/downloads) instalado. Compruébalo con `git --version`.
- [Node.js](https://nodejs.org/) **22** (la versión está en `.nvmrc`). Compruébalo con `node -v`.
- Un editor de código, por ejemplo [VS Code](https://code.visualstudio.com/).

### 1. Haz tu copia (fork)

Arriba a la derecha de este repositorio, pulsa **Fork → Create fork**.

### 2. Descárgala a tu computadora

```bash
git clone https://github.com/<tu-usuario>/sql-visualizr.git
cd sql-visualizr
npm install
```

### 3. Míralo en tu navegador

```bash
npm run dev
```

Abre http://localhost:5173. Para verlo en tu celular, conéctalo al mismo wifi y abre la dirección **Network** que muestra la terminal (con `npm run dev -- --host`). Para detenerlo, pulsa `Ctrl + C`.

### 4. Publícalo gratis en GitHub Pages

1. Sube tus cambios (`git add .`, `git commit -m "mi versión"`, `git push`).
2. En tu repo, ve a **Settings → Pages → Build and deployment → Source** y elige **GitHub Actions**.
3. Si es un fork, abre la pestaña **Actions** y pulsa **"I understand my workflows, go ahead and enable them"**.
4. Cada `push` a `master` (o `main`) corre las pruebas, compila y publica solo. En 1 o 2 minutos estará en `https://<tu-usuario>.github.io/sql-visualizr/`.

### Problemas frecuentes

| Problema | Solución |
|---|---|
| La página queda en blanco al abrir `index.html` con doble clic | El proyecto necesita Vite (SQLite se carga como WebAssembly). Usa `npm run dev` o `npm run preview`. |
| Se queda en «Cargando SQLite…» | Recarga la página. Si sigue, revisa que la extensión de tu navegador no esté bloqueando archivos `.wasm`. |
| El despliegue falla en el paso `npm test` | Alguna prueba no pasa. Ejecuta `npm test` en tu computadora para ver cuál. |
| No aparece el workflow en Actions | Activa las Actions del fork (paso 4.3). |
| El sitio publicado sale sin estilos | Revisa que en **Settings → Pages** la fuente sea **GitHub Actions** y no una rama. |

## Comandos

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # pruebas con Vitest (también corren antes de cada despliegue)
npm run build      # genera /dist optimizado (base relativa)
npm run preview    # sirve /dist para probar el build
```

`/dist` se puede subir tal cual a GitHub Pages, Netlify, Vercel o cualquier hosting estático: usa rutas relativas y rutas con `#`, así que funciona con cualquier nombre de repo y nunca da 404 al recargar.

## Dónde cambiar cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Textos de cualquier sección (español / inglés) | `src/i18n/locales/{es,en}/<sección>.js` |
| Agregar o editar un set de datos | `src/data/datasets/` (guía en su `README.md`) |
| Retos de cada set | `src/data/challenges/<set>.js` |
| Preguntas de entrevista | `src/core/sql/interview.js` (ejemplos) y `src/i18n/locales/*/entrevista.js` (textos) |
| Errores comunes | `src/core/sql/mistakes.js` |
| Ejemplos de CRUD, tablas, índices, avanzadas y transacciones | `src/core/sql/lab.js` |
| Colores y temas | `src/ui/styles/tokens.css` |
| Agregar una sección nueva | `src/modules/` (guía en `docs/ARCHITECTURE.md`) |
| Despliegue | `.github/workflows/deploy.yml` |

## Arquitectura

```
index.html                 punto de entrada
src/
  main.js                  conecta todo: base de datos, router, menú, idioma, tema
  app/                     router con #, store, contrato de módulos (defineModule)
  core/                    lógica pura, sin DOM ni sql.js: se prueba con Vitest
  infra/                   SQLite (sql.js), localStorage y progreso
  i18n/                    t('area.clave') y los textos de cada idioma
  data/                    sets de datos y retos (declarativos)
  ui/                      componentes, efectos y estilos compartidos
  modules/<sección>/       una carpeta por vista: manifest.js, view.js y su CSS
tests/                     pruebas: cada ejemplo y cada reto se ejecuta contra los 4 sets
docs/                      ARCHITECTURE.md, notas de versión y el banner
.github/workflows/         despliegue a GitHub Pages
```

Cada sección se carga sola cuando la abres y solo depende de `ui/` y `core/`. Para agregar una, ver [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

**Rendimiento**

- Cada sección es un chunk aparte que se descarga al abrirla. El JS principal pesa ~85 kB comprimido.
- Three.js (la cinta 3D del inicio) va en su propio chunk y solo se carga en el inicio, después de pintar el contenido. Con «reducir movimiento» queda quieta.
- SQLite (~690 kB de WebAssembly) se descarga una vez y queda en caché.
- Fuentes autoalojadas con `@fontsource`, sin llamadas a Google Fonts.

**Accesibilidad**: navegación con teclado (Ctrl/Cmd + Enter ejecuta en el editor), `aria-live` en resultados y avisos, menús que se cierran con Esc, contraste revisado en los dos temas, estados que no dependen solo del color (filas tachadas, `NULL` visible) y animaciones reducidas si el sistema lo pide.

---

## Tecnologías y librerías

| Librería | Uso en el proyecto | Licencia |
|---|---|---|
| [Vite](https://vite.dev/) | Servidor de desarrollo y build (dev dependency) | MIT |
| [sql.js](https://sql.js.org/) | SQLite compilado a WebAssembly: todas las consultas corren en el navegador | MIT (SQLite es dominio público) |
| [Three.js](https://threejs.org/) | Cinta 3D decorativa del inicio, con parallax | MIT |
| [Vitest](https://vitest.dev/) | Pruebas (dev dependency) | MIT |
| [@fontsource/anton](https://fontsource.org/fonts/anton) | Tipografía Anton (títulos) | SIL OFL 1.1 |
| [@fontsource/permanent-marker](https://fontsource.org/fonts/permanent-marker) | Tipografía Permanent Marker (detalles «a mano») | Apache 2.0 |
| [@fontsource-variable/archivo](https://fontsource.org/fonts/archivo) | Tipografía Archivo (texto) | SIL OFL 1.1 |
| [@fontsource-variable/jetbrains-mono](https://fontsource.org/fonts/jetbrains-mono) | Tipografía JetBrains Mono (código) | SIL OFL 1.1 |

Sin librerías externas también se usan:

- **Editor SQL propio**: un `<textarea>` real con resaltado de sintaxis por detrás (accesible y funciona en móvil).
- **SVG** para los diagramas de JOIN, las líneas entre filas y las manchas de spray.
- **`EXPLAIN QUERY PLAN`** de SQLite para mostrar el plan real en el módulo de índices.
- **CSS para imprimir** en la hoja de apuntes.
- **GitHub Actions** (`actions/checkout`, `actions/setup-node`, `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`) para el despliegue.

## Aviso legal / Disclaimer

- **Proyecto personal, educativo y sin fines de lucro.** SQLV es un proyecto de código abierto para enseñar SQL. No se vende, no tiene publicidad y no busca generar ingresos.
- **Datos de ejemplo.** Las cifras de los sets (calificaciones, reproducciones, niveles, precios…) son aproximadas o inventadas, solo con fines didácticos. La Tienda es ficticia.
- **Marcas.** Los nombres de películas, personas, canciones, artistas y Pokémon se usan solo como datos de ejemplo. Pokémon es marca de Nintendo, Game Freak y The Pokémon Company. Este proyecto **no está afiliado ni respaldado** por ninguno de sus titulares. Si eres titular de algún contenido y quieres que se retire, abre un *issue*.
- **Privacidad.** No hay cuentas ni servidor: tu progreso, historial y preferencias se guardan solo en tu navegador (localStorage).
- **Sin garantías.** El código se ofrece "tal cual", sin garantías de ningún tipo, según la licencia MIT. La licencia cubre solo el código, no las marcas de terceros.

## Licencia

[MIT](LICENSE) © 2026 Jimmy Salazar · Hecho por [techingnotes](https://linktr.ee/techingnotes) · [@techingnotes](https://www.instagram.com/techingnotes/)

## English

SQLV is a free site to learn SQL and relational databases by watching what happens: type a query and see rows get filtered, sorted, grouped and joined live, with real SQLite running in the browser (sql.js). It goes from “what is a table” to indexes and transactions, organized into Basic, Intermediate and Advanced (optional) levels, plus challenges, interview questions, a printable cheat sheet and progress tracking. It has 4 datasets, dark and light themes, and Spanish and English. Run `npm install && npm run dev`. Every push to `master` runs the tests and deploys to GitHub Pages through `.github/workflows/deploy.yml`.

The code is MIT-licensed. This is an educational, non-commercial project. Sample data is approximate, and third-party names are used only as example data.
