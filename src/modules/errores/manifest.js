import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'errores',
  route: '/errores',
  group: 'learn',
  level: 'basic',
  path: true,
  icon: 'bug',
  order: 40,
  load: () => import('./view.js'),
});
