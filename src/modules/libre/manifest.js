import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'libre',
  route: '/libre',
  group: 'practice',
  path: true,
  icon: 'terminal',
  order: 60,
  load: () => import('./view.js'),
});
