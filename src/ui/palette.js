/**
 * Colores "de spray" que usa JS (explicador, grupos animados). Son variables CSS para que cada
 * tema tenga su versión legible: los valores viven en styles/tokens.css (--sp-*).
 * Solo sirven dentro de CSS (style="--c: …"); la escena 3D tiene sus propios colores.
 */
const v = (name) => `var(--sp-${name})`;
export const SPRAY = {
  fuchsia: v('fuchsia'), chalk: v('chalk'), acid: v('acid'), cyan: v('cyan'), violet: v('violet'),
  orange: v('orange'), bubblegum: v('bubblegum'), lime: v('lime'), concrete: v('concrete'),
};

export const GROUP_COLORS = [SPRAY.fuchsia, SPRAY.acid, SPRAY.cyan, SPRAY.orange, SPRAY.violet, SPRAY.lime, SPRAY.bubblegum, SPRAY.chalk];
