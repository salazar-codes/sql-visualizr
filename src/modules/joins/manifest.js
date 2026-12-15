import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'joins',
  route: '/joins',
  group: 'learn',
  level: 'basic',
  path: true,
  icon: 'join',
  order: 30,
  load: () => import('./view.js'),
});
