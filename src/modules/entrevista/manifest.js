import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'entrevista',
  route: '/entrevista',
  group: 'learn',
  icon: 'bulb',
  order: 75,
  load: () => import('./view.js'),
});
