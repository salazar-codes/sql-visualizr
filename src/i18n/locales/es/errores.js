/** Textos del módulo «Errores comunes». */
export default {
  eyebrow: 'Aprender',
  title: 'Errores comunes',
  lead: 'Todos nos equivocamos al empezar. Aquí cada error se ejecuta en vivo con tus datos: mira qué responde SQLite, por qué pasa y cómo se corrige.',
  filters: { all: 'Todos', error: 'Dan error', silent: 'Silenciosos' },
  filterLabel: 'Filtrar errores',
  kind: { error: 'SQLite lo rechaza', silent: 'Funciona… pero mal' },
  wrong: 'Así falla',
  right: 'Así se corrige',
  why: 'Por qué pasa',
  rowsOut: ({ n }) => `Devuelve ${n} fila${n === 1 ? '' : 's'}`,
  tryIt: 'Probar en SQL libre',
  seen: 'Visto',
  silentNote: 'Ojo: SQLite no avisa. La consulta corre, pero el resultado no es el que buscabas.',
  items: {
    quotes: {
      title: 'Texto sin comillas',
      why: ({ v1 }) => `Sin comillas, SQLite cree que <code>${v1}</code> es el nombre de una columna y la busca. Como no existe, se queja.`,
      fix: 'Los textos siempre van entre comillas simples: <code>\'así\'</code>. Los números no las necesitan.',
    },
    null: {
      title: 'Comparar con = NULL',
      why: () => '<code>NULL</code> significa «no sé». Comparar algo con «no sé» no da verdadero ni falso, da <code>NULL</code>, así que ninguna fila pasa el filtro.',
      fix: 'Para buscar datos vacíos usa <code>IS NULL</code> (o <code>IS NOT NULL</code> para lo contrario).',
    },
    typo: {
      title: 'Nombre de columna mal escrito',
      why: () => 'Basta una letra de menos para que la columna «no exista». SQLite no adivina lo que quisiste decir.',
      fix: 'Revisa el panel de tablas y columnas, o toca el nombre para escribirlo sin errores.',
    },
    order: {
      title: 'Cláusulas en desorden',
      why: () => 'SQL exige un orden fijo al escribir: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. Si WHERE va después de ORDER BY, es un error de sintaxis.',
      fix: 'Escribe siempre en ese orden. Truco: «Siempre Feliz Whatsappeando Gente, Hasta Ordenar Listas».',
    },
    aggWhere: {
      title: 'Usar COUNT o SUM dentro de WHERE',
      why: () => 'WHERE se ejecuta ANTES de agrupar: en ese momento todavía no existen los grupos, así que no se puede contar nada.',
      fix: 'Para filtrar por un resultado agregado usa <code>HAVING</code>, que se ejecuta después de <code>GROUP BY</code>.',
    },
    groupCol: {
      title: 'Columnas sueltas con GROUP BY',
      why: ({ label }) => `Cada grupo se resume en una sola fila, pero un grupo tiene muchos <code>${label}</code> distintos. SQLite elige uno cualquiera sin avisar (otras bases directamente dan error).`,
      fix: 'Con GROUP BY, en el SELECT pon solo las columnas del GROUP BY y funciones de agregado (COUNT, SUM, AVG, MIN, MAX).',
    },
    andOr: {
      title: 'Mezclar AND y OR sin paréntesis',
      why: ({ v1, num, th }) => `AND se evalúa antes que OR (como la multiplicación antes que la suma). Sin paréntesis, la condición <code>${num} > ${th}</code> solo se aplica al segundo valor y todas las filas de «${v1}» pasan.`,
      fix: 'Cuando mezcles AND y OR, encierra entre paréntesis lo que va junto.',
    },
    limitOrder: {
      title: 'LIMIT sin ORDER BY',
      why: () => 'Sin ORDER BY, las filas salen en el orden en que están guardadas. LIMIT 3 te da «las tres primeras», no «las tres mejores».',
      fix: 'Para un top N, ordena primero con <code>ORDER BY … DESC</code> y luego recorta con <code>LIMIT</code>.',
    },
    ambiguous: {
      title: 'Columna ambigua en un JOIN',
      why: () => 'Las dos tablas tienen una columna <code>id</code>. Al unirlas, SQLite no sabe de cuál de las dos hablas.',
      fix: 'Antepón el alias de la tabla: <code>c.id</code> o <code>p.id</code>.',
    },
    cartesian: {
      title: 'Unir tablas sin condición',
      why: ({ tbl, parent }) => `Sin ON, cada fila de <code>${tbl}</code> se combina con TODAS las de <code>${parent}</code> (producto cartesiano). El resultado se infla y casi todas las parejas son falsas.`,
      fix: 'Une siempre con <code>JOIN … ON</code> e indica qué columnas deben coincidir.',
    },
  },
};
