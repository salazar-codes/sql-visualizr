import { describe, it, expect, afterEach } from 'vitest';
import { DICTS, t, tx, setLocale } from '../src/i18n/index.js';

/** Todas las rutas de claves de un diccionario (las funciones y los arreglos cuentan como hoja). */
const keys = (obj, prefix = '') => Object.entries(obj).flatMap(([k, v]) =>
  v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]);

describe('i18n', () => {
  afterEach(() => setLocale('es'));

  it('el inglés tiene todas las claves del español (y ninguna de más)', () => {
    const es = keys(DICTS.es);
    const en = new Set(keys(DICTS.en));
    expect(es.filter((k) => !en.has(k))).toEqual([]);
    expect([...en].filter((k) => !es.includes(k))).toEqual([]);
  });

  it('las secciones de la hoja de apuntes tienen la misma forma en ambos idiomas', () => {
    DICTS.es.apuntes.sections.forEach((s, i) => {
      const e = DICTS.en.apuntes.sections[i];
      expect(e.rows.length).toBe(s.rows.length);
      expect(Boolean(e.example)).toBe(Boolean(s.example));
    });
  });

  it('interpola variables, llama funciones y cambia de idioma', () => {
    expect(t('common.table.rows', { n: 1 })).toBe('1 fila');
    expect(t('sql.quote', { s: 'x' })).toBe('«x»');
    setLocale('en');
    expect(t('common.table.rows', { n: 2 })).toBe('2 rows');
    expect(tx({ es: 'Hola', en: 'Hi' })).toBe('Hi');
    expect(t('no.existe')).toBe('no.existe');
  });
});
