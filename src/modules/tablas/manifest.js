import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'tablas',
  route: '/tablas',
  group: 'learn',
  level: 'intermediate',
  path: true,
  icon: 'key',
  order: 44,
  load: () => import('./view.js'),
});
