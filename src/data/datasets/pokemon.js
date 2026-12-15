/** Set de datos: Pokémon y sus entrenadores. Estadísticas simplificadas, con fines didácticos. */
const rows = (cols, data) => data.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));

export default {
  id: 'pokemon',
  name: { es: 'Pokémon', en: 'Pokémon' },
  icon: 'spark',
  accent: '#f5b942',
  tagline: { es: 'Tipos, niveles y entrenadores', en: 'Types, levels and trainers' },
  description: { es: 'Pokémon con su tipo, nivel, ataque y defensa, y la tabla de entrenadores que los capturaron.', en: 'Pokémon with their type, level, attack and defense, plus the table of trainers who caught them.' },
  tables: [
    {
      name: 'entrenadores',
      description: { es: 'Personas que entrenan Pokémon.', en: 'People who train Pokémon.' },
      labelColumn: 'nombre',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'nombre', type: 'TEXT', notNull: true },
        { name: 'ciudad', type: 'TEXT' },
        { name: 'medallas', type: 'INTEGER' },
      ],
      rows: rows(['id', 'nombre', 'ciudad', 'medallas'], [
        [1, 'Ash', 'Pueblo Paleta', 8],
        [2, 'Misty', 'Ciudad Celeste', 2],
        [3, 'Brock', 'Ciudad Plateada', 1],
        [4, 'Gary', 'Pueblo Paleta', 10],
        [5, 'Erika', 'Ciudad Azulona', 3],
        [6, 'Profesor Oak', 'Pueblo Paleta', 0],
      ]),
    },
    {
      name: 'pokemon',
      description: { es: 'Cada fila es un Pokémon. entrenador_id apunta a entrenadores.id (NULL si es salvaje).', en: 'Each row is a Pokémon. entrenador_id points to entrenadores.id (NULL if it is wild).' },
      labelColumn: 'nombre',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'nombre', type: 'TEXT', notNull: true },
        { name: 'tipo', type: 'TEXT' },
        { name: 'nivel', type: 'INTEGER' },
        { name: 'ataque', type: 'INTEGER' },
        { name: 'defensa', type: 'INTEGER' },
        { name: 'entrenador_id', type: 'INTEGER', fk: { table: 'entrenadores', column: 'id' } },
      ],
      rows: rows(['id', 'nombre', 'tipo', 'nivel', 'ataque', 'defensa', 'entrenador_id'], [
        [1, 'Pikachu', 'Eléctrico', 25, 55, 40, 1],
        [2, 'Charmander', 'Fuego', 18, 52, 43, 1],
        [3, 'Bulbasaur', 'Planta', 20, 49, 49, 1],
        [4, 'Staryu', 'Agua', 22, 45, 55, 2],
        [5, 'Psyduck', 'Agua', 19, 52, 48, 2],
        [6, 'Onix', 'Roca', 28, 45, 160, 3],
        [7, 'Geodude', 'Roca', 21, 80, 100, 3],
        [8, 'Eevee', 'Normal', 30, 55, 50, 4],
        [9, 'Arcanine', 'Fuego', 45, 110, 80, 4],
        [10, 'Tangela', 'Planta', 26, 55, 115, 5],
        [11, 'Gloom', 'Planta', 24, 65, 70, 5],
        [12, 'Mewtwo', 'Psíquico', 70, 110, 90, null],
        [13, 'Snorlax', 'Normal', 35, 110, 65, null],
        [14, 'Gyarados', 'Agua', 40, 125, 79, 4],
      ]),
    },
  ],
  // Columnas y valores «típicos» que usan los ejemplos genéricos (errores comunes, apuntes).
  teaching: { category: 'tipo', value: 'Agua', value2: 'Fuego', number: 'nivel', threshold: 25, rank: 'ataque' },
  examples: {
    select: 'SELECT nombre, tipo, nivel\nFROM pokemon;',
    where: "SELECT nombre, tipo, ataque\nFROM pokemon\nWHERE tipo = 'Agua' OR ataque > 100;",
    orderBy: 'SELECT nombre, defensa\nFROM pokemon\nORDER BY defensa DESC\nLIMIT 5;',
    groupBy: 'SELECT tipo, COUNT(*) AS cantidad, MAX(nivel) AS nivel_max\nFROM pokemon\nGROUP BY tipo\nORDER BY cantidad DESC;',
    join: { left: 'pokemon', right: 'entrenadores', on: ['entrenador_id', 'id'] },
  },
};
