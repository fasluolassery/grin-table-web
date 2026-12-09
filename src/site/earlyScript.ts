/** Runs before the page paints: marks script support, and the veil when motion is allowed. */
export const earlyScript = (withVeil: boolean) =>
  `document.documentElement.classList.add('js');` +
  (withVeil
    ? `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('has-veil')}catch(e){}`
    : '')
