import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'apuntes',
  route: '/apuntes',
  group: 'learn',
  path: false,
  icon: 'book',
  order: 70,
  load: () => import('./view.js'),
});
