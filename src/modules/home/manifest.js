import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'home',
  route: '/',
  title: 'Inicio',
  icon: 'home',
  order: 0,
  load: () => import('./view.js'),
});
