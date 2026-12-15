# SQLV · visualizr

Web en español para aprender lo básico de SQL y bases de datos relacionales **viendo** lo que pasa:
filas que se filtran, se ordenan, se agrupan y se unen en vivo, con SQLite real dentro del navegador
([sql.js](https://sql.js.org)).

Estilo «pintura en la calle» sobrio: pared oscura, fucsia, blanco tiza.

Hecha con **vanilla JS + Vite**, pensada para publicarse en **GitHub Pages**.
Funciona en desktop y en móvil, y no necesita servidor ni cuentas: todo corre en tu navegador.

## Qué incluye

| Módulo | Qué aprendes |
| --- | --- |
| **Inicio** | Qué es SQLV, la ruta de aprendizaje y el orden real en que SQL ejecuta una consulta (en forma de árbol). |
| **Bases de datos** | Tabla, fila, columna, tipo de dato, llave primaria, llave foránea y relación, como un camino de 7 pasos resaltado sobre datos reales. |
| **Consultas** | Escribes una consulta y la ves ejecutarse paso a paso (FROM → WHERE → GROUP BY → SELECT → ORDER BY → LIMIT), con una explicación en español de cada parte. |
| **JOIN** | INNER, LEFT, RIGHT y FULL JOIN con diagramas de Venn, líneas entre las filas que se emparejan y la cuenta exacta de filas del resultado. |
| **Retos** | 8 ejercicios por set de datos, con comprobación automática, pistas y solución. El progreso se guarda en tu navegador. |

## Sets de datos

Quien aprende elige con qué datos practicar. Todos tienen la misma forma (dos tablas unidas por una
llave foránea, con algunos `NULL` y filas sin pareja a propósito, para que los JOIN tengan gracia):

- **Películas**: `peliculas` y `directores`
- **Pokémon**: `pokemon` y `entrenadores`
- **Canciones**: `canciones` y `artistas`

Para agregar uno nuevo, ver [src/data/datasets/README.md](src/data/datasets/README.md).

## Tecnologías

- [Vite](https://vite.dev) para el desarrollo y el build
- [sql.js](https://sql.js.org): SQLite compilado a WebAssembly
- [Three.js](https://threejs.org): la cinta 3D decorativa del inicio
- [Vitest](https://vitest.dev) para las pruebas
- Fuentes con [Fontsource](https://fontsource.org): Anton, Permanent Marker, Archivo y JetBrains Mono

## Empezar

```bash
npm install
npm run dev      # servidor local con recarga en caliente
npm test         # pruebas (Vitest)
npm run build    # genera dist/ listo para publicar
npm run preview  # sirve dist/ para revisarlo
```

## Estado

| Paso | Contenido | Estado |
| --- | --- | --- |
| 1 | Base, arquitectura modular, sql.js, sets de datos, diseño | ✅ |
| 2 | Home con 3D (Three.js) y parallax | ✅ |
| 3 | Bases de datos, Consultas animadas + explicación, JOIN | ✅ |
| 4 | Retos y despliegue a GitHub Pages | ✅ |
| 5 | Estilo «pintura en la calle» sobrio, ruta de conceptos, JOIN más didáctico | ✅ |

### Ideas para después

- Más módulos: subconsultas, `UNION`, funciones de texto y fecha.
- Más sets de datos.
- Modo claro.

## Estructura

Ver [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). En corto:

```
src/
  main.js        punto de composición: conecta todo
  app/           router, store, contrato de módulos
  core/          lógica pura (sin DOM ni sql.js): se prueba con Vitest
  infra/         adaptadores: SQLite (sql.js), localStorage
  data/datasets/ Películas, Pokémon, Canciones (datos declarativos)
  ui/            componentes, efectos y estilos compartidos
  modules/       una carpeta por vista (home, intro, consultas, joins, retos)
tests/
```

## Publicar en GitHub Pages

1. Crea el repositorio y sube el código a la rama `main`.
2. En GitHub: **Settings → Pages → Source: GitHub Actions**.
3. Cada push a `main` corre las pruebas, compila y publica (`.github/workflows/deploy.yml`).

`vite.config.js` usa `base: './'` y el router usa `#/rutas`, así que funciona con cualquier
nombre de repositorio y nunca da 404 al recargar.

## Accesibilidad

- Todo se puede usar con teclado (Tab, Enter y Ctrl/Cmd + Enter en el editor).
- Si el sistema pide «reducir movimiento», las animaciones automáticas y el 3D se desactivan.
- Los estados no dependen solo del color: las filas descartadas van tachadas y las conservadas muestran `NULL`.

## Contribuir

1. Haz un fork y crea una rama.
2. `npm install`, `npm test` y `npm run dev`.
3. Abre un pull request explicando qué cambia. Si agregas un módulo, sigue la guía de
   [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Licencia

[MIT](LICENSE) © 2026 Jimmy Salazar. Los datos de los sets son aproximados y solo tienen fines didácticos.
