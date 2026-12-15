import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'transacciones',
  route: '/transacciones',
  group: 'learn',
  level: 'advanced',
  path: true,
  icon: 'shield',
  order: 49,
  load: () => import('./view.js'),
});
