import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'retos',
  route: '/retos',
  group: 'practice',
  path: true,
  icon: 'target',
  order: 50,
  load: () => import('./view.js'),
});
