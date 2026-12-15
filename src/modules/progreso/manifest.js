import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'progreso',
  route: '/progreso',
  group: null,
  path: false,
  icon: 'trophy',
  order: 90,
  load: () => import('./view.js'),
});
