import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'normalizacion',
  route: '/normalizacion',
  group: 'learn',
  level: 'intermediate',
  path: true,
  icon: 'split',
  order: 46,
  load: () => import('./view.js'),
});
