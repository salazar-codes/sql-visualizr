import { defineModule } from '../../app/defineModule.js';

export default defineModule({
  id: 'retos',
  route: '/retos',
  title: 'Retos',
  summary: 'Te mostramos un resultado: escribe la consulta que lo devuelve.',
  icon: 'target',
  order: 40,
  load: () => import('./view.js'),
});
