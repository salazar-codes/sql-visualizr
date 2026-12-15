# Arquitectura

Objetivo: poder **agregar o cambiar una vista sin tocar las demás**. No es hexagonal completa
(sería demasiado para una web estática), pero toma su idea principal: la lógica no depende de
los detalles (DOM, sql.js, localStorage), y las dependencias se inyectan desde un solo lugar.

## Capas y reglas de dependencia

```
modules/*  ─┬─▶ ui/*   ─▶ core/*
            └─▶ core/*
main.js ─▶ app/*, infra/*, data/*, modules/index.js, ui/components/shell.js
infra/* ─▶ core/*
```

| Carpeta | Qué contiene | Puede importar |
| --- | --- | --- |
| `core/` | Funciones puras: generar SQL desde un dataset, traducir errores, (luego) analizar consultas y corregir retos. | Nada de la app. Sin DOM. |
| `infra/` | Adaptadores a cosas externas: `sqlEngine.js` (único archivo que conoce sql.js), `localStore.js`. | `core/` |
| `data/` | Sets de datos y retos como objetos planos. | Nada |
| `i18n/` | `t()`, `tx()`, idioma actual y los textos de cada área. Puro: también lo usa `core/`. | Nada |
| `app/` | Router por hash, store observable, `defineModule`. | Nada de módulos concretos |
| `ui/` | Componentes y efectos reutilizables (tabla, selector de datos, parallax, liquid glass). | `core/`, `ui/` |
| `modules/<x>/` | Una vista. Su CSS y su lógica de vista viven en su carpeta. | `ui/`, `core/`. **Nunca** otro módulo ni `infra/`. |

Las vistas reciben lo que necesitan por `ctx` (`db`, `store`, `datasets`, `getDataset`,
`challengesFor`, `storage`, `progress`, `navigate`). Así una vista se puede probar o reemplazar sin tocar el resto, y si mañana se
cambia sql.js por otro motor, solo cambia `infra/db/sqlEngine.js`.

## Agregar un módulo nuevo

1. `src/modules/mi-modulo/manifest.js`:
   ```js
   import { defineModule } from '../../app/defineModule.js';
   export default defineModule({
     id: 'mi-modulo', route: '/mi-modulo', icon: 'table',
     group: 'learn',   // 'learn' | 'practice' | null (enlace suelto en la barra)
     level: 'intermediate', // 'basic' | 'intermediate' | 'advanced': columna del menú y tramo de la ruta
     path: true,       // aparece en la ruta numerada del inicio
     order: 45,        // orden en el menú y en la ruta
     load: () => import('./view.js'),
   });
   ```
2. Textos: `modules.mi-modulo.{title, nav?, summary}` en `src/i18n/locales/{es,en}/modules.js`, y los
   de la vista en un archivo propio (`locales/{es,en}/mi-modulo.js`, agregado al `index.js` de cada idioma).
3. `src/modules/mi-modulo/view.js`:
   ```js
   import './mi-modulo.css';
   import { t } from '../../i18n/index.js';
   export function mount(el, { db, store, progress }) {
     el.innerHTML = `<section class="page"><h1>${t('mi-modulo.title')}</h1></section>`;
     const off = store.subscribe(/* refrescar si cambia el set */);
     return () => off(); // limpiar TODO lo que se creó
   }
   ```
4. Agregarlo a la lista en `src/modules/index.js`.
5. (Opcional) Para que cuente en «Mi progreso», agrégalo a `AREAS` en `src/core/progress.js` y llama a
   `progress.mark('mi-modulo', 'algo')` desde la vista.

El menú, el router y la ruta del inicio se actualizan solos. Al cambiar de idioma el marco se
vuelve a pintar y la vista actual se monta de nuevo (`router.reload()`), así que basta con leer
los textos con `t()` dentro de `mount`.

## Módulos actuales

| Módulo | Grupo | Qué enseña | Piezas de `core/` que usa |
| --- | --- | --- | --- |
| `home` | — | Portada, elegir datos, ruta por tramos, orden de ejecución | — |
| `intro` | Básico | Ruta de 7 conceptos con «Así se ve» | `dataset/schema` |
| `consultas` | Básico | Consultas de una tabla paso a paso + explicador | `sql/pipeline`, `sql/explainer` |
| `joins` | Básico | INNER/LEFT/RIGHT/FULL con líneas entre filas | `sql/joins` |
| `errores` | Básico | Errores comunes en vivo con su corrección | `sql/mistakes` |
| `crud` | Intermedio | INSERT/UPDATE/DELETE con tabla antes → después | `sql/lab` + base de práctica |
| `tablas` | Intermedio | CREATE TABLE y sus reglas puestas a prueba | `sql/lab` + base de práctica |
| `normalizacion` | Intermedio | Anomalías, separar tablas, 1FN/2FN/3FN | `sql/lab` |
| `avanzadas` | Avanzado | Subconsultas, WITH, UNION, CASE, ventanas | `sql/lab` |
| `indices` | Avanzado | SCAN vs SEARCH con EXPLAIN QUERY PLAN | `sql/lab` + base de práctica |
| `transacciones` | Avanzado | BEGIN/COMMIT/ROLLBACK con error simulado | `sql/lab` + base de práctica |
| `apuntes` | Aprender | Hoja de apuntes imprimible | `sql/mistakes` (nombres del set) |
| `entrevista` | Aprender | Preguntas de entrevista con respuesta y ejemplo | `sql/interview` |
| `retos` | Practicar | Escribe la consulta que devuelve una tabla | `challenges/checker` |
| `libre` | Practicar | Editor libre, historial y link para compartir | `sql/explainer` |
| `progreso` | — | Avance por sección e insignias | `progress` |

### Base de práctica

Los módulos que cambian datos no tocan la base principal: piden una copia con `ctx.createSandbox()`
(un `createSqlEngine({ foreignKeys: true })` con el set elegido). El atajo `useSandbox(ctx, onReady)`
de `ui/components/sandbox.js` la crea, la vuelve a crear si cambia el set y la libera en el cleanup.
`sb.reset()` la deja como al principio. Todas las consultas de ejemplo salen de `core/sql/lab.js`,
y `tests/lab.test.js` las ejecuta contra todos los sets.

## Agregar un set de datos

Ver `src/data/datasets/README.md`. Las pruebas verifican automáticamente que el set sea válido,
que cargue en SQLite y que sus ejemplos funcionen.

## Idiomas

`src/i18n/index.js` expone `t('area.clave', vars)` (un valor puede ser texto con `{var}` o una
función `(vars) => texto`) y `tx({ es, en })` para textos que viven junto a los datos (sets y retos).
`tests/i18n.test.js` comprueba que el inglés tenga exactamente las mismas claves que el español.

## Progreso

`core/progress.js` calcula porcentajes e insignias a partir de lo guardado (puro, probado);
`infra/progress/progressStore.js` lo guarda en localStorage y avisa a quien escuche. Las vistas
solo llaman `progress.mark(área, ítems)`.

## Estado global

`store` solo guarda lo compartido: `datasetId`, `dbReady` y `dbVersion` (sube cada vez que la
base se recarga). Las vistas se suscriben y **deben** desuscribirse en su cleanup.

## Estilos («pintura en la calle»)

- `ui/styles/tokens.css`: colores (pared oscura, tiza `#F4F1EA`, spray fucsia `#FF2E93`, ácido, naranja),
  fuentes (Anton para títulos y logo, Permanent Marker para notas y
  «viéndolo», Archivo para leer, JetBrains Mono para código) y texturas SVG (grano, brochazo).
  `ui/palette.js` repite los colores que usa JavaScript. Cambiar el tema es tocar esos dos archivos.
- `ui/effects/spray.js`: manchas de spray y garabatos generados en SVG (con semilla, sin imágenes).
- `.glass`: panel de vidrio ahumado con grano y un brillo fucsia que sigue al puntero.
- El elemento activo de un menú lleva un brochazo (`--brush`) detrás.
- Mobile first en cada vista; en ≤720px aparece la barra de navegación inferior.
- Se respeta `prefers-reduced-motion` (sin parallax, 3D estático).
