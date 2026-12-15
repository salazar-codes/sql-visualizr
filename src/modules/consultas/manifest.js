import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'consultas',
  route: '/consultas',
  group: 'learn',
  level: 'basic',
  path: true,
  icon: 'filter',
  order: 20,
  load: () => import('./view.js'),
});
