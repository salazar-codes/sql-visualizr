import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'consultas',
  route: '/consultas',
  title: 'Consultas',
  summary: 'SELECT, WHERE, ORDER BY, GROUP BY y LIMIT paso a paso, con cada cláusula explicada.',
  icon: 'filter',
  order: 20,
  load: () => import('./view.js'),
});
