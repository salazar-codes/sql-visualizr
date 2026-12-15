import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'crud',
  route: '/crud',
  group: 'learn',
  level: 'intermediate',
  path: true,
  icon: 'edit',
  order: 42,
  load: () => import('./view.js'),
});
