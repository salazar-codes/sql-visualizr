import { defineConfig } from 'vite';

// `base: './'` genera rutas relativas: el build funciona igual en
// https://usuario.github.io/<repo>/ que en local, sin conocer el nombre del repo.
// Como usamos rutas con hash (#/joins), GitHub Pages nunca devuelve 404.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
});
