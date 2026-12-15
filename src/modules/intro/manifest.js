import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'intro',
  route: '/bases-de-datos',
  title: 'Bases de datos',
  navLabel: 'Bases',
  summary: 'Tablas, filas, columnas, tipos de datos y llaves primarias y foráneas.',
  icon: 'layers',
  order: 10,
  load: () => import('./view.js'),
});
