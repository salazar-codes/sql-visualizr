import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'intro',
  route: '/bases-de-datos',
  group: 'learn',
  level: 'basic',
  path: true,
  icon: 'layers',
  order: 10,
  load: () => import('./view.js'),
});
