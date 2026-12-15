/** Textos de «Preguntas de entrevista». Cada ítem: q (pregunta), a (respuesta, puede tener HTML) y tip (qué buscan). */
export default {
  eyebrow: 'Prepárate',
  title: 'Preguntas de entrevista',
  lead: 'Las preguntas de SQL que más se repiten en entrevistas técnicas. Intenta responder antes de abrir la respuesta.',
  filterLabel: 'Nivel',
  all: 'Todas',
  show: 'Ver respuesta',
  hide: 'Ocultar respuesta',
  seen: ({ n, total }) => `Revisaste ${n} de ${total}`,
  look: 'Lo que buscan con esta pregunta',
  example: 'Ejemplo con tus datos',
  open: 'Abrir en SQL libre',
  run: 'Ejecutar aquí',
  howTo: 'Cómo practicar: lee la pregunta, responde en voz alta como si estuvieras en la entrevista y recién después abre la respuesta.',
  items: {
    whereHaving: {
      q: '¿Qué diferencia hay entre WHERE y HAVING?',
      a: '<b>WHERE</b> filtra <b>filas</b> antes de agrupar. <b>HAVING</b> filtra <b>grupos</b> después del GROUP BY, por eso puede usar funciones como COUNT o SUM. En WHERE no puedes escribir <code>COUNT(*) &gt; 1</code>, porque en ese momento todavía no hay grupos.',
      tip: 'Que entiendas el orden en que se ejecuta una consulta, no solo la sintaxis.',
    },
    null: {
      q: '¿Qué es NULL y por qué «= NULL» no funciona?',
      a: 'NULL significa «no hay dato» (no es 0 ni texto vacío). Cualquier comparación con NULL da «desconocido», ni verdadero ni falso, así que <code>= NULL</code> nunca encuentra nada. Se usa <code>IS NULL</code> o <code>IS NOT NULL</code>.',
      tip: 'Es la trampa más común: quieren saber si la conoces.',
    },
    count: {
      q: '¿Qué diferencia hay entre COUNT(*), COUNT(columna) y COUNT(DISTINCT columna)?',
      a: '<code>COUNT(*)</code> cuenta filas. <code>COUNT(columna)</code> cuenta solo las filas donde esa columna <b>no</b> es NULL. <code>COUNT(DISTINCT columna)</code> cuenta los valores distintos, sin NULL.',
      tip: 'Detalle fino sobre NULL: el ejemplo muestra los tres números distintos.',
    },
    keys: {
      q: '¿Qué es una llave primaria y qué es una llave foránea?',
      a: 'La <b>llave primaria</b> identifica cada fila de una tabla: es única y no puede ser NULL. La <b>llave foránea</b> es una columna que guarda la llave primaria de <b>otra</b> tabla; así se relacionan las tablas, y la base impide apuntar a algo que no existe.',
      tip: 'Base del modelo relacional. Suma puntos mencionar que la foránea protege la integridad de los datos.',
    },
    joins: {
      q: '¿Qué diferencia hay entre INNER JOIN y LEFT JOIN?',
      a: '<b>INNER JOIN</b> devuelve solo las filas que tienen pareja en las dos tablas. <b>LEFT JOIN</b> devuelve <b>todas</b> las filas de la tabla de la izquierda; si no tienen pareja, las columnas de la derecha salen en NULL. Con LEFT JOIN + <code>WHERE derecha.id IS NULL</code> encuentras las filas sin pareja.',
      tip: 'Que sepas elegir el JOIN según la pregunta. Dibujar dos círculos ayuda mucho.',
    },
    deleteDrop: {
      q: '¿Qué diferencia hay entre DELETE, TRUNCATE y DROP?',
      a: '<b>DELETE</b> borra filas (todas o las del WHERE) y la tabla sigue existiendo. <b>TRUNCATE</b> vacía la tabla entera de golpe, más rápido y sin WHERE (SQLite no lo tiene: se usa DELETE sin WHERE). <b>DROP TABLE</b> borra la tabla completa: estructura y datos.',
      tip: 'Que no confundas «vaciar» con «eliminar la tabla». Mencionar las transacciones suma.',
    },
    order: {
      q: '¿En qué orden ejecuta la base de datos un SELECT?',
      a: 'FROM (y JOIN) → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Por eso un alias creado en el SELECT no se puede usar en el WHERE, pero sí en el ORDER BY.',
      tip: 'Explica muchos errores raros. Está en la portada de SQLV, en forma de árbol.',
    },
    union: {
      q: '¿Qué diferencia hay entre UNION y UNION ALL?',
      a: 'Los dos ponen el resultado de dos SELECT uno debajo del otro. <b>UNION</b> además elimina las filas repetidas (y por eso es más lento). <b>UNION ALL</b> deja todo. Ambos SELECT deben tener la misma cantidad de columnas.',
      tip: 'Que no uses UNION «por costumbre» cuando no hay repetidos que quitar.',
    },
    second: {
      q: '¿Cómo obtienes el segundo valor más alto de una columna?',
      a: 'Una forma clásica: el máximo de los valores menores al máximo, con una subconsulta. Otras: <code>ORDER BY columna DESC LIMIT 1 OFFSET 1</code> (ojo con los empates) o <code>DENSE_RANK()</code>, que funciona para el «N-ésimo» en general.',
      tip: 'Una pregunta clásica. Valoran que menciones qué pasa con los empates.',
    },
    duplicates: {
      q: '¿Cómo encuentras valores repetidos en una tabla?',
      a: 'Agrupas por la columna (o columnas) que no deberían repetirse y te quedas con los grupos que tienen más de una fila: <code>GROUP BY … HAVING COUNT(*) &gt; 1</code>.',
      tip: 'Muy común en trabajos con datos reales. Practica GROUP BY con HAVING.',
    },
    normalize: {
      q: '¿Qué es la normalización y para qué sirve?',
      a: 'Es organizar los datos en varias tablas para que cada dato se guarde <b>una sola vez</b>. Evita las anomalías: cambios a medias, no poder guardar algo suelto y borrar de más. Las formas normales (1FN, 2FN, 3FN) son las reglas para revisarlo.',
      tip: 'Que conozcas el porqué, no solo los nombres. Suma decir que a veces se desnormaliza a propósito para ganar velocidad.',
    },
    index: {
      q: '¿Qué es un índice? ¿Cuándo no conviene crear uno?',
      a: 'Una estructura ordenada (normalmente un árbol B) que permite encontrar filas sin leer toda la tabla. No conviene en tablas muy chicas, en columnas con pocos valores distintos, ni en tablas con muchísimas escrituras: cada INSERT, UPDATE o DELETE también actualiza el índice y ocupa espacio.',
      tip: 'Que entiendas que hay un costo, no solo que «hace más rápido».',
    },
    ranks: {
      q: '¿Qué diferencia hay entre ROW_NUMBER, RANK y DENSE_RANK?',
      a: 'Las tres numeran filas según un orden. Ante empates: <b>ROW_NUMBER</b> da números distintos igual (1, 2, 3); <b>RANK</b> repite el número y luego salta (1, 1, 3); <b>DENSE_RANK</b> repite sin saltar (1, 1, 2). Ejecuta el ejemplo y mira las tres columnas lado a lado.',
      tip: 'Funciones de ventana: separan a quien solo sabe lo básico.',
    },
    acid: {
      q: '¿Qué es una transacción? ¿Qué significa ACID?',
      a: 'Un grupo de sentencias que se guardan todas juntas (COMMIT) o ninguna (ROLLBACK). ACID: <b>Atomicidad</b> (todo o nada), <b>Consistencia</b> (las reglas se siguen cumpliendo), <b>Aislamiento</b> (otros no ven tus cambios a medias) y <b>Durabilidad</b> (lo guardado no se pierde).',
      tip: 'El ejemplo típico es una transferencia bancaria. Puedes probarla en el módulo Transacciones.',
    },
    correlated: {
      q: '¿Qué es una subconsulta correlacionada?',
      a: 'Una subconsulta que usa una columna de la consulta de afuera, así que se evalúa <b>una vez por cada fila</b>. El ejemplo busca, para cada grupo, la fila con el valor más alto. Muchas veces se puede reescribir con JOIN o con funciones de ventana, que suelen ser más rápidas.',
      tip: 'Que reconozcas el patrón y sepas que existen alternativas.',
    },
  },
};
