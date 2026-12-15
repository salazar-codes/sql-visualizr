import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'avanzadas',
  route: '/avanzadas',
  group: 'learn',
  level: 'advanced',
  path: true,
  icon: 'spark',
  order: 47,
  load: () => import('./view.js'),
});
