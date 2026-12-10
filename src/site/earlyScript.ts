/**
 * Runs before the page paints: marks script support, and the veil when motion is allowed.
 * REQ-096 Q203: each photo is marked "is-in" once it loads (or fails), so it fades in.
 */
export const earlyScript = (withVeil: boolean) =>
  `document.documentElement.classList.add('js');` +
  `['load','error'].forEach(function(t){document.addEventListener(t,function(e){var i=e.target;if(i&&i.classList&&i.classList.contains('photo'))i.classList.add('is-in')},true)});` +
  (withVeil
    ? `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('has-veil')}catch(e){}`
    : '')
