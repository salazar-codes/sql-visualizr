import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'home',
  route: '/',
  group: null,
  path: false,
  icon: 'home',
  order: 0,
  load: () => import('./view.js'),
});
