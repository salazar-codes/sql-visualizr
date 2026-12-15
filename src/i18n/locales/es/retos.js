/** Textos del modo reto. */
export default {
  eyebrow: 'Práctica',
  title: 'Modo reto',
  lead: 'Te mostramos una tabla. Tu misión: escribir la consulta que la devuelve. Puedes pedir pistas.',
  list: 'Lista de retos',
  expected: 'Debes obtener esto',
  check: 'Comprobar',
  hint: 'Pista',
  solution: 'Ver solución',
  solutionTag: 'Solución',
  next: 'Siguiente reto',
  placeholder: ({ tables }) => `Escribe tu consulta aquí (tablas: ${tables})`,
  or: ' o ',
  empty: 'Primero escribe una consulta en el editor.',
  good: '¡Bien!',
  mine: 'Tu resultado',
  hintN: ({ n, total }) => `Pista ${n}/${total}`,
};
