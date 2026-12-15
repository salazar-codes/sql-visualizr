# Sets de datos

Cada set es un objeto JavaScript plano (sin lógica). Desde él se genera el SQL
(`src/core/dataset/schema.js`), las relaciones para los JOIN y los ejemplos.

```js
{
  id: 'peliculas',          // único, se usa en la URL y en localStorage
  name: { es: 'Películas', en: 'Movies' },   // textos visibles en ambos idiomas
  icon: 'film',             // nombre de un ícono de src/ui/icons.js
  accent: '#ffc861',        // color de acento del set
  tagline: { es, en }, description: { es, en },
  tables: [{
    name, description: { es, en },
    labelColumn: 'titulo',  // columna "legible" que se muestra en diagramas
    columns: [{ name, type, pk?, notNull?, fk?: { table, column } }],
    rows: [{ columna: valor }],
  }],
  examples: { select, where, orderBy, groupBy, join: { left, right, on: [colIzq, colDer] } },
  // Columnas y valores para armar los Errores comunes, la Hoja de apuntes y las ideas de SQL libre:
  teaching: { category: 'genero', value: 'Animación', value2: 'Drama', number: 'anio', threshold: 2010, rank: 'calificacion' },
}
```

Incluye a propósito filas sin pareja (por ejemplo, un director sin películas o
una película con `director_id` NULL) para que LEFT/RIGHT/FULL JOIN se vean distintos.

`teaching.category`, `number` y `rank` deben ser columnas de la tabla hija (la que tiene la llave
foránea). Las pruebas ejecutan todos los errores comunes y los ejemplos de la hoja de apuntes con
cada set, así que si algo no encaja lo sabrás con `npm test`.

Agregar un set **no cambia la vista**: aparece solo en el selector de la barra superior (un menú que
crece bien con muchos sets) y como una tarjeta más en el inicio. Sus retos van en
`src/data/challenges/<id>.js`.
