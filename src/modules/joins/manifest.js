import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'joins',
  route: '/joins',
  title: 'JOIN',
  summary: 'Dos tablas lado a lado y líneas que unen las filas que coinciden: INNER, LEFT, RIGHT y FULL.',
  icon: 'join',
  order: 30,
  load: () => import('./view.js'),
});
