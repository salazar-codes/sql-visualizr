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
| `app/` | Router por hash, store observable, `defineModule`. | Nada de módulos concretos |
| `ui/` | Componentes y efectos reutilizables (tabla, selector de datos, parallax, liquid glass). | `core/`, `ui/` |
| `modules/<x>/` | Una vista. Su CSS y su lógica de vista viven en su carpeta. | `ui/`, `core/`. **Nunca** otro módulo ni `infra/`. |

Las vistas reciben lo que necesitan por `ctx` (`db`, `store`, `datasets`, `getDataset`,
`challengesFor`, `storage`, `navigate`). Así una vista se puede probar o reemplazar sin tocar el resto, y si mañana se
cambia sql.js por otro motor, solo cambia `infra/db/sqlEngine.js`.

## Agregar un módulo nuevo

1. `src/modules/mi-modulo/manifest.js`:
   ```js
   import { defineModule } from '../../app/defineModule.js';
   export default defineModule({
     id: 'mi-modulo', route: '/mi-modulo', title: 'Mi módulo',
     summary: 'Una línea para el home', icon: 'table', order: 50,
     load: () => import('./view.js'),
   });
   ```
2. `src/modules/mi-modulo/view.js`:
   ```js
   import './mi-modulo.css';
   export function mount(el, { db, store }) {
     el.innerHTML = '<section class="page">…</section>';
     const off = store.subscribe(/* refrescar si cambia el set */);
     return () => off(); // limpiar TODO lo que se creó
   }
   ```
3. Agregarlo a la lista en `src/modules/index.js`.

La navegación, el router y la ruta de aprendizaje del home se actualizan solos. Cada vista se
carga bajo demanda (por eso Three.js solo se descarga en el home).

## Módulos actuales

| Módulo | Qué enseña | Piezas de `core/` que usa |
| --- | --- | --- |
| `home` | Portada, elegir datos, ruta, orden de ejecución | — |
| `intro` | Ruta de 7 conceptos (tabla, fila, columna, tipo, PK, FK, relación) con «Así se ve» y «Pruébalo tú» | `dataset/schema` |
| `consultas` | SELECT/WHERE/GROUP BY/HAVING/ORDER BY/LIMIT paso a paso + explicador | `sql/pipeline`, `sql/explainer` |
| `joins` | INNER/LEFT/RIGHT/FULL con líneas entre filas | `sql/joins` |
| `retos` | Escribe la consulta que devuelve una tabla | `challenges/checker` |
| `soon` | Plantilla «Próximamente» para módulos nuevos | — |

## Agregar un set de datos

Ver `src/data/datasets/README.md`. Las pruebas verifican automáticamente que el set sea válido,
que cargue en SQLite y que sus ejemplos funcionen.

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
