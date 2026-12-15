/** Set de datos: canciones y artistas. Reproducciones aproximadas (millones), con fines didácticos. */
const rows = (cols, data) => data.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));

export default {
  id: 'canciones',
  name: { es: 'Canciones', en: 'Songs' },
  icon: 'music',
  accent: '#a78bfa',
  tagline: { es: 'Rock, pop, reguetón y más', en: 'Rock, pop, reggaeton and more' },
  description: { es: 'Canciones con su género, año, duración y reproducciones, y la tabla de artistas.', en: 'Songs with their genre, year, length and plays, plus the table of artists.' },
  tables: [
    {
      name: 'artistas',
      description: { es: 'Artistas y bandas.', en: 'Artists and bands.' },
      labelColumn: 'nombre',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'nombre', type: 'TEXT', notNull: true },
        { name: 'pais', type: 'TEXT' },
        { name: 'debut', type: 'INTEGER' },
      ],
      rows: rows(['id', 'nombre', 'pais', 'debut'], [
        [1, 'Bad Bunny', 'Puerto Rico', 2016],
        [2, 'Shakira', 'Colombia', 1991],
        [3, 'Rosalía', 'España', 2017],
        [4, 'Queen', 'Reino Unido', 1973],
        [5, 'Taylor Swift', 'Estados Unidos', 2006],
        [6, 'Soda Stereo', 'Argentina', 1984],
        [7, 'Daft Punk', 'Francia', 1997],
      ]),
    },
    {
      name: 'canciones',
      description: { es: 'Cada fila es una canción. artista_id apunta a artistas.id.', en: 'Each row is a song. artista_id points to artistas.id.' },
      labelColumn: 'titulo',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'titulo', type: 'TEXT', notNull: true },
        { name: 'genero', type: 'TEXT' },
        { name: 'anio', type: 'INTEGER' },
        { name: 'duracion_seg', type: 'INTEGER' },
        { name: 'reproducciones', type: 'INTEGER' },
        { name: 'artista_id', type: 'INTEGER', fk: { table: 'artistas', column: 'id' } },
      ],
      rows: rows(['id', 'titulo', 'genero', 'anio', 'duracion_seg', 'reproducciones', 'artista_id'], [
        [1, 'Tití Me Preguntó', 'Reguetón', 2022, 243, 1800, 1],
        [2, 'Me Porto Bonito', 'Reguetón', 2022, 178, 1900, 1],
        [3, "Hips Don't Lie", 'Pop', 2006, 218, 1200, 2],
        [4, 'Waka Waka', 'Pop', 2010, 202, 1000, 2],
        [5, 'Malamente', 'Flamenco pop', 2018, 150, 300, 3],
        [6, 'Despechá', 'Pop', 2022, 157, 900, 3],
        [7, 'Bohemian Rhapsody', 'Rock', 1975, 354, 2600, 4],
        [8, "Don't Stop Me Now", 'Rock', 1979, 209, 1900, 4],
        [9, 'Anti-Hero', 'Pop', 2022, 200, 1500, 5],
        [10, 'Shake It Off', 'Pop', 2014, 219, 1400, 5],
        [11, 'De Música Ligera', 'Rock', 1990, 211, 600, 6],
        [12, 'Persiana Americana', 'Rock', 1986, 284, 200, 6],
        [13, 'Bésame Mucho', 'Bolero', 1940, 180, 50, null],
        [14, 'La Bamba', 'Rock', 1958, 124, 150, null],
      ]),
    },
  ],
  // Columnas y valores «típicos» que usan los ejemplos genéricos (errores comunes, apuntes).
  teaching: { category: 'genero', value: 'Rock', value2: 'Pop', number: 'anio', threshold: 2000, rank: 'reproducciones' },
  examples: {
    select: 'SELECT titulo, genero, anio\nFROM canciones;',
    where: "SELECT titulo, genero, reproducciones\nFROM canciones\nWHERE genero = 'Rock' AND anio < 1990;",
    orderBy: 'SELECT titulo, reproducciones\nFROM canciones\nORDER BY reproducciones DESC\nLIMIT 5;',
    groupBy: 'SELECT genero, COUNT(*) AS canciones, SUM(reproducciones) AS total\nFROM canciones\nGROUP BY genero\nORDER BY total DESC;',
    join: { left: 'canciones', right: 'artistas', on: ['artista_id', 'id'] },
  },
};
