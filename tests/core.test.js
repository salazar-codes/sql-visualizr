import { describe, it, expect, vi } from 'vitest';
import { translateSqlError } from '../src/core/sql/errors.js';
import { createStore } from '../src/app/store.js';
import { defineModule } from '../src/app/defineModule.js';

describe('translateSqlError', () => {
  it('traduce errores comunes al español', () => {
    expect(translateSqlError('no such table: pelis')).toMatch(/No existe la tabla «pelis»/);
    expect(translateSqlError('near "FORM": syntax error')).toMatch(/cerca de «FORM»/);
    expect(translateSqlError('algo raro')).toMatch(/SQLite dice/);
  });
});

describe('createStore', () => {
  it('notifica cambios y permite desuscribirse', () => {
    const store = createStore({ a: 1 });
    const fn = vi.fn();
    const off = store.subscribe(fn);
    store.set({ a: 2 });
    store.set({ a: 2 }); // sin cambios: no notifica
    off();
    store.set({ a: 3 });
    expect(fn).toHaveBeenCalledTimes(1);
    expect(store.get().a).toBe(3);
  });
});

describe('defineModule', () => {
  it('exige los campos mínimos y pone valores por defecto', () => {
    expect(() => defineModule({ id: 'x' })).toThrow(/route/);
    const m = defineModule({ id: 'x', route: '/x', title: 'X', load: () => null });
    expect(m.status).toBe('ready');
    expect(Object.isFrozen(m)).toBe(true);
  });
});
