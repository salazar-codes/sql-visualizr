/**
 * Idiomas (es / en). Módulo puro: no toca el DOM, así que también lo usa core/.
 *
 *   t('joins.title')                  → texto en el idioma actual
 *   t('retos.rows', { n: 3 })         → interpola {n}; un valor también puede ser una función (vars) => texto
 *   tx({ es: 'Hola', en: 'Hi' })      → para contenido que vive junto a los datos (sets, retos)
 *
 * Los textos están en locales/<idioma>/<área>.js. Si falta una clave en inglés se usa la española
 * (y la prueba tests/i18n.test.js avisa que falta).
 */
import es from './locales/es/index.js';
import en from './locales/en/index.js';

export const LOCALES = [
  { id: 'es', label: 'Español', short: 'ES' },
  { id: 'en', label: 'English', short: 'EN' },
];
export const DICTS = { es, en };

let current = 'es';
const listeners = new Set();

const lookup = (dict, key) => key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), dict);

export function t(key, vars = {}) {
  const value = lookup(DICTS[current], key) ?? lookup(DICTS.es, key);
  if (value == null) return key;
  if (typeof value === 'function') return value(vars);
  if (typeof value !== 'string') return value;
  return value.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
}

/** Elige el idioma actual de un objeto { es, en } (o devuelve el valor tal cual). */
export const tx = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) && 'es' in value ? (value[current] ?? value.es) : value;

export const getLocale = () => current;

export function setLocale(id) {
  if (!DICTS[id] || id === current) return;
  current = id;
  listeners.forEach((fn) => fn(current));
}

export function onLocaleChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
