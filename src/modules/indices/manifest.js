import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'indices',
  route: '/indices',
  group: 'learn',
  level: 'advanced',
  path: true,
  icon: 'zap',
  order: 48,
  load: () => import('./view.js'),
});
