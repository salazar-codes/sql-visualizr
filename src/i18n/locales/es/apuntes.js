/**
 * Hoja de apuntes. Cada sección: título, filas [sintaxis, explicación] y un ejemplo armado
 * con los nombres del set elegido (c = { tbl, label, parent, plabel, fk, pk, cat, v1, v2, num, th, rank }).
 */
export default {
  eyebrow: 'Aprender',
  title: 'Hoja de apuntes',
  lead: 'Lo esencial de SQL, de lo básico a lo avanzado, en pocas páginas. Imprímela o guárdala como PDF y tenla a mano mientras practicas.',
  print: 'Imprimir o guardar PDF',
  printHint: 'En el diálogo de impresión elige «Guardar como PDF» si prefieres el archivo.',
  example: 'Ejemplo',
  footer: 'SQLV · visualizr: aprende SQL viéndolo',
  free: 'PDF gratuito. Compártelo libremente; no está permitido venderlo.',
  follow: 'Más apuntes en Instagram:',
  theory: {
    title: 'En pocas palabras',
    paragraphs: [
      'Una <b>base de datos relacional</b> guarda la información en <b>tablas</b>. Cada tabla describe un solo tipo de cosa; cada <b>fila</b> es una cosa concreta y cada <b>columna</b> es un dato que tienen todas.',
      'Las tablas se conectan con <b>llaves</b>: la <b>llave primaria</b> identifica cada fila y la <b>llave foránea</b> apunta a una fila de otra tabla. Así nada se repite y todo se puede unir con JOIN.',
      '<b>SQL</b> es el idioma para preguntarle cosas a la base. Tú dices <i>qué</i> quieres (columnas, filtros, orden) y la base decide <i>cómo</i> buscarlo. Por eso el orden en que la escribes no es el orden en que se ejecuta.',
      'Además de leer, SQL <b>cambia</b> datos (INSERT, UPDATE, DELETE) y <b>crea</b> tablas con reglas que frenan los datos malos. Las <b>transacciones</b> agrupan cambios para que se guarden todos o ninguno, y los <b>índices</b> hacen que las búsquedas no lean la tabla entera.',
    ],
  },
  glossary: {
    title: 'Glosario',
    terms: [
      ['Consulta (query)', 'Una pregunta escrita en SQL. SELECT es la más común.'],
      ['Cláusula', 'Cada parte de una consulta: SELECT, FROM, WHERE…'],
      ['Registro', 'Otro nombre para una fila.'],
      ['Campo', 'Otro nombre para una columna.'],
      ['Esquema', 'La forma de la base: qué tablas hay y qué columnas tiene cada una.'],
      ['Alias', 'Un nombre corto para una tabla o columna (AS).'],
      ['Agregado', 'Función que resume muchas filas en un valor: COUNT, SUM, AVG, MIN, MAX.'],
      ['Condición', 'Algo que es verdadero o falso para cada fila, como anio > 2000.'],
      ['Relación uno a muchos', 'Una fila de una tabla se conecta con varias filas de otra.'],
      ['Producto cartesiano', 'Combinar cada fila con todas las de otra tabla (JOIN sin ON).'],
      ['SQLite', 'Motor de base de datos pequeño que vive en un archivo; aquí corre en tu navegador.'],
      ['Sintaxis', 'Las reglas de escritura del idioma: orden, comas, comillas.'],
      ['Restricción (constraint)', 'Regla de una columna que SQLite hace cumplir: NOT NULL, UNIQUE, CHECK…'],
      ['Normalización', 'Repartir los datos en tablas para que cada dato se guarde una sola vez.'],
      ['Subconsulta', 'Una consulta dentro de otra, entre paréntesis.'],
      ['CTE (WITH)', 'Un resultado intermedio con nombre, que se usa como una tabla.'],
      ['Función de ventana', 'Calcula algo por grupo sin juntar las filas: RANK() OVER (…).'],
      ['Índice', 'Estructura ordenada para encontrar filas sin leer toda la tabla.'],
      ['Transacción', 'Cambios que se guardan todos (COMMIT) o ninguno (ROLLBACK).'],
    ],
  },
  sections: [
    {
      title: 'Orden al escribir y al ejecutar',
      rows: [
        ['SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT', 'Así se escribe, siempre en este orden.'],
        ['FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT', 'Así lo ejecuta la base de datos.'],
      ],
    },
    {
      title: 'Elegir columnas',
      rows: [
        ['SELECT *', 'Todas las columnas.'],
        ['SELECT a, b', 'Solo esas columnas, en ese orden.'],
        ['SELECT a AS nombre', 'Le pone otro nombre a la columna.'],
        ['SELECT DISTINCT a', 'Quita los valores repetidos.'],
      ],
      example: (c) => `SELECT DISTINCT ${c.cat}\nFROM ${c.tbl};`,
    },
    {
      title: 'Filtrar filas (WHERE)',
      rows: [
        ["= <> > < >= <=", 'Comparar. Texto entre comillas simples: \'así\'.'],
        ['BETWEEN 1 AND 5', 'Dentro de un rango (incluye los extremos).'],
        ["IN ('a', 'b')", 'Igual a cualquiera de la lista.'],
        ["LIKE 'Sta%'", '% = cualquier texto, _ = un carácter.'],
        ['IS NULL / IS NOT NULL', 'Dato vacío. Nunca uses = NULL.'],
        ['AND  OR  NOT', 'AND va antes que OR: usa paréntesis.'],
      ],
      example: (c) => `SELECT ${c.label}, ${c.num}\nFROM ${c.tbl}\nWHERE ${c.cat} = '${c.v1}' AND ${c.num} > ${c.th};`,
    },
    {
      title: 'Ordenar y recortar',
      rows: [
        ['ORDER BY a', 'De menor a mayor (ASC, por defecto).'],
        ['ORDER BY a DESC', 'De mayor a menor.'],
        ['LIMIT 5', 'Solo las primeras 5 filas.'],
        ['LIMIT 5 OFFSET 10', 'Salta 10 filas y toma 5 (paginar).'],
      ],
      example: (c) => `SELECT ${c.label}, ${c.rank}\nFROM ${c.tbl}\nORDER BY ${c.rank} DESC\nLIMIT 3;`,
    },
    {
      title: 'Resumir y agrupar',
      rows: [
        ['COUNT(*)', 'Cuántas filas hay.'],
        ['COUNT(a)', 'Cuántas filas tienen a sin NULL.'],
        ['SUM(a)  AVG(a)', 'Suma y promedio.'],
        ['MIN(a)  MAX(a)', 'El menor y el mayor.'],
        ['GROUP BY a', 'Una fila por cada valor distinto de a.'],
        ['HAVING COUNT(*) > 1', 'Filtra grupos (WHERE filtra filas).'],
      ],
      example: (c) => `SELECT ${c.cat}, COUNT(*) AS total\nFROM ${c.tbl}\nGROUP BY ${c.cat}\nHAVING COUNT(*) > 1;`,
    },
    {
      title: 'Unir tablas (JOIN)',
      rows: [
        ['INNER JOIN', 'Solo las filas con pareja en ambas tablas.'],
        ['LEFT JOIN', 'Todas las de la izquierda; sin pareja → NULL.'],
        ['RIGHT JOIN', 'Todas las de la derecha; sin pareja → NULL.'],
        ['FULL JOIN', 'Todas las de ambos lados.'],
        ['ON a.fk = b.id', 'La condición que empareja las filas.'],
      ],
      example: (c) => `SELECT c.${c.label}, p.${c.plabel}\nFROM ${c.tbl} c\nLEFT JOIN ${c.parent} p\n  ON c.${c.fk} = p.${c.pk};`,
    },
    {
      title: 'Modificar datos (CRUD)',
      rows: [
        ['INSERT INTO t (a, b) VALUES (1, 2)', 'Agrega una fila.'],
        ['UPDATE t SET a = 1 WHERE …', 'Cambia valores. Sin WHERE: ¡todas las filas!'],
        ['DELETE FROM t WHERE …', 'Borra filas. Sin WHERE: ¡todas!'],
        ['BEGIN … COMMIT / ROLLBACK', 'Transacción: todo o nada.'],
      ],
      example: (c) => `UPDATE ${c.tbl}\nSET ${c.num} = ${c.num} + 1\nWHERE ${c.cat} = '${c.v1}';`,
    },
    {
      title: 'Crear tablas y más',
      rows: [
        ['CREATE TABLE t (id INTEGER PRIMARY KEY, …)', 'Crea una tabla.'],
        ['NOT NULL · UNIQUE · CHECK (…) · DEFAULT', 'Reglas que frenan datos malos.'],
        ['REFERENCES otra(id)', 'Llave foránea.'],
        ['CREATE INDEX i ON t (a)', 'Búsquedas rápidas por a.'],
        ['WITH x AS (SELECT …)', 'Ponle nombre a un paso de la consulta.'],
        ['RANK() OVER (PARTITION BY …)', 'Ranking por grupo sin perder filas.'],
      ],
    },
    {
      title: 'Conceptos clave',
      rows: [
        ['Tabla · fila · columna', 'Un tipo de cosa · una cosa · un dato de cada cosa.'],
        ['INTEGER  REAL  TEXT', 'Número entero, decimal y texto.'],
        ['NULL', '«No hay dato». No es 0 ni texto vacío.'],
        ['PK (llave primaria)', 'Identifica cada fila; nunca se repite.'],
        ['FK (llave foránea)', 'Apunta a la PK de otra tabla.'],
      ],
    },
    {
      title: 'Antes de ejecutar, revisa',
      rows: [
        ["'texto'", '¿Los textos llevan comillas simples?'],
        ['tabla.columna', '¿Hay columnas con el mismo nombre en un JOIN?'],
        ['GROUP BY', '¿El SELECT solo tiene columnas agrupadas y funciones?'],
        ['ORDER BY + LIMIT', '¿Ordenaste antes de pedir un «top»?'],
      ],
    },
  ],
};
