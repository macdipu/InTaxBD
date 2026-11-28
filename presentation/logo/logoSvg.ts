import P from '../../assets/logo-paths.json';

// The InTaxBD logo as pure SVG (traced from the original artwork), split into five parts so each can
// move on its own. Colours come from CSS variables, so it works in dark mode. Animations live in index.html.
// `intro` plays the build-up once; otherwise the logo is static and reacts to hover/focus of `.ilogo-link`.
export const logoSvg = (id: string): string => `
<svg viewBox="0 0 1974 657" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">
  <defs>
    <mask id="mw-${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1974" height="657">
      <path class="mk-letters" d="M0 330H1000" pathLength="1" fill="none" stroke="#fff" stroke-width="700"/>
    </mask>
    <mask id="mc-${id}" maskUnits="userSpaceOnUse" x="900" y="150" width="600" height="450">
      <path class="mk-check" d="M1020 372L1130 505L1350 240" pathLength="1" fill="none" stroke="#fff" stroke-width="190"/>
    </mask>
  </defs>
  <g class="l-letters" mask="url(#mw-${id})"><path fill-rule="evenodd" d="${P.letters}"/></g>
  <g class="l-x"><path fill-rule="evenodd" d="${P.x}"/></g>
  <g class="l-bd"><path fill-rule="evenodd" d="${P.bd}"/></g>
  <g class="l-check" mask="url(#mc-${id})"><path fill-rule="evenodd" d="${P.check}"/></g>
  <g class="l-arrow"><path fill-rule="evenodd" d="${P.arrow}"/></g>
</svg>`;
