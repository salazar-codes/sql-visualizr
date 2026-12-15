# Sets de datos

Cada set es un objeto JavaScript plano (sin lógica). Desde él se genera el SQL
(`src/core/dataset/schema.js`), las relaciones para los JOIN y los ejemplos.

```js
{
  id: 'peliculas',          // único, se usa en la URL y en localStorage
  name: 'Películas',
  icon: 'film',             // nombre de un ícono de src/ui/icons.js
  accent: '#ffc861',        // color de acento del set
  tagline, description,
  tables: [{
    name, description,
    labelColumn: 'titulo',  // columna "legible" que se muestra en diagramas
    columns: [{ name, type, pk?, notNull?, fk?: { table, column } }],
    rows: [{ columna: valor }],
  }],
  examples: { select, where, orderBy, groupBy, join: { left, right, on: [colIzq, colDer] } },
}
```

Incluye a propósito filas sin pareja (por ejemplo, un director sin películas o
una película con `director_id` NULL) para que LEFT/RIGHT/FULL JOIN se vean distintos.
