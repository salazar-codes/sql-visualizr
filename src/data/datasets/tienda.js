/**
 * Set de datos: una tienda en línea. Cuatro tablas para practicar JOIN de varias tablas y
 * relaciones muchos a muchos (un pedido tiene muchos productos y un producto está en muchos pedidos,
 * unidos por la tabla puente pedido_items). Datos inventados, con fines didácticos.
 */
const rows = (cols, data) => data.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));

export default {
  id: 'tienda',
  name: { es: 'Tienda', en: 'Store' },
  icon: 'cart',
  accent: '#5ccfc0',
  tagline: { es: 'Clientes, pedidos y productos', en: 'Customers, orders and products' },
  description: {
    es: 'Una tienda en línea: clientes, sus pedidos, los productos y el detalle de qué lleva cada pedido. Ideal para JOIN de 3 y 4 tablas.',
    en: 'An online store: customers, their orders, the products and the detail of what each order contains. Great for 3- and 4-table JOINs.',
  },
  tables: [
    {
      name: 'clientes',
      description: { es: 'Personas registradas en la tienda.', en: 'People registered in the store.' },
      labelColumn: 'nombre',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'nombre', type: 'TEXT', notNull: true },
        { name: 'ciudad', type: 'TEXT' },
        { name: 'registro', type: 'INTEGER' },
      ],
      rows: rows(['id', 'nombre', 'ciudad', 'registro'], [
        [1, 'Ana Torres', 'Lima', 2021],
        [2, 'Bruno Díaz', 'Bogotá', 2022],
        [3, 'Carla Méndez', 'Lima', 2020],
        [4, 'Diego Rojas', 'Santiago', 2023],
        [5, 'Elena Paz', 'Ciudad de México', 2022],
        [6, 'Fabio Ruiz', 'Bogotá', 2024],
        [7, 'Gina López', 'Quito', 2024],
      ]),
    },
    {
      name: 'pedidos',
      description: { es: 'Cada fila es una compra. cliente_id apunta a clientes.id (NULL si compró como invitado).', en: 'Each row is a purchase. cliente_id points to clientes.id (NULL for guest checkouts).' },
      labelColumn: 'codigo',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'codigo', type: 'TEXT', notNull: true },
        { name: 'fecha', type: 'TEXT' },
        { name: 'estado', type: 'TEXT' },
        { name: 'total', type: 'REAL' },
        { name: 'cliente_id', type: 'INTEGER', fk: { table: 'clientes', column: 'id' } },
      ],
      rows: rows(['id', 'codigo', 'fecha', 'estado', 'total', 'cliente_id'], [
        [1, 'P-1001', '2024-01-14', 'Entregado', 45.5, 1],
        [2, 'P-1002', '2024-02-03', 'Entregado', 180, 2],
        [3, 'P-1003', '2024-02-20', 'Enviado', 95, 1],
        [4, 'P-1004', '2024-03-08', 'Entregado', 320, 3],
        [5, 'P-1005', '2024-03-15', 'Cancelado', 60, 4],
        [6, 'P-1006', '2024-04-02', 'Enviado', 150, 3],
        [7, 'P-1007', '2024-04-18', 'Entregado', 72.9, 5],
        [8, 'P-1008', '2024-05-05', 'Pendiente', 210, 2],
        [9, 'P-1009', '2024-05-21', 'Entregado', 38, null],
        [10, 'P-1010', '2024-06-09', 'Enviado', 64.5, 5],
        [11, 'P-1011', '2024-06-30', 'Pendiente', 499, 1],
        [12, 'P-1012', '2024-07-12', 'Entregado', 120, null],
      ]),
    },
    {
      name: 'productos',
      description: { es: 'El catálogo de la tienda.', en: 'The store catalog.' },
      labelColumn: 'nombre',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'nombre', type: 'TEXT', notNull: true },
        { name: 'categoria', type: 'TEXT' },
        { name: 'precio', type: 'REAL' },
        { name: 'stock', type: 'INTEGER' },
      ],
      rows: rows(['id', 'nombre', 'categoria', 'precio', 'stock'], [
        [1, 'Audífonos', 'Tecnología', 45.5, 30],
        [2, 'Teclado', 'Tecnología', 60, 12],
        [3, 'Mochila', 'Accesorios', 35, 40],
        [4, 'Taza', 'Hogar', 9.5, 100],
        [5, 'Lámpara', 'Hogar', 38, 0],
        [6, 'Monitor', 'Tecnología', 220, 5],
        [7, 'Cuaderno', 'Papelería', 4.5, 200],
        [8, 'Silla', 'Hogar', 150, 3],
      ]),
    },
    {
      name: 'pedido_items',
      description: { es: 'Tabla puente: qué productos lleva cada pedido y cuántos.', en: 'Bridge table: which products each order contains and how many.' },
      labelColumn: 'id',
      columns: [
        { name: 'id', type: 'INTEGER', pk: true },
        { name: 'pedido_id', type: 'INTEGER', notNull: true, fk: { table: 'pedidos', column: 'id' } },
        { name: 'producto_id', type: 'INTEGER', notNull: true, fk: { table: 'productos', column: 'id' } },
        { name: 'cantidad', type: 'INTEGER' },
      ],
      rows: rows(['id', 'pedido_id', 'producto_id', 'cantidad'], [
        [1, 1, 1, 1], [2, 2, 2, 1], [3, 2, 6, 1], [4, 2, 3, 2], [5, 3, 3, 1], [6, 3, 2, 1],
        [7, 4, 6, 1], [8, 4, 2, 1], [9, 4, 7, 9], [10, 5, 2, 1], [11, 6, 8, 1], [12, 7, 3, 1],
        [13, 7, 4, 4], [14, 8, 8, 1], [15, 8, 2, 1], [16, 9, 5, 1], [17, 10, 2, 1], [18, 10, 7, 1],
        [19, 11, 6, 2], [20, 11, 2, 1], [21, 12, 8, 1], [22, 6, 4, 2],
      ]),
    },
  ],
  teaching: { category: 'estado', value: 'Entregado', value2: 'Enviado', number: 'total', threshold: 100, rank: 'total' },
  examples: {
    select: 'SELECT codigo, fecha, estado, total\nFROM pedidos;',
    where: "SELECT codigo, estado, total\nFROM pedidos\nWHERE total >= 150;",
    orderBy: 'SELECT codigo, total\nFROM pedidos\nORDER BY total DESC\nLIMIT 5;',
    groupBy: 'SELECT estado, COUNT(*) AS pedidos, SUM(total) AS vendido\nFROM pedidos\nGROUP BY estado\nORDER BY vendido DESC;',
    join: { left: 'pedidos', right: 'clientes', on: ['cliente_id', 'id'] },
  },
};
