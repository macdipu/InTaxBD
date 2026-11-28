import P from '../../assets/logo-paths.json';

// Mouse cursor made from the logo's "x", green check and blue arrow, mirrored so the arrow points up-left
// like a normal pointer. The tip of the arrow is the click point.
// Only used with a real mouse (hover + fine pointer). Generated as CSS and injected into index.html at build.
const VIEW = { x: 985, y: 25, w: 490, h: 640 }; // crop of the logo around x + check + arrow
const TIP = { x: 1450, y: 38 }; // arrow tip in logo coordinates

type Theme = { x: string; check: string; arrow: string; outline: string };
const LIGHT: Theme = { x: '#3f3f3d', check: '#8bba36', arrow: '#0d3f80', outline: '#ffffff' };
const DARK: Theme = { x: '#d5dbe6', check: '#9bd04a', arrow: '#6f9dff', outline: '#0a1630' };

const make = (height: number, t: Theme) => {
  const s = height / VIEW.h;
  const width = Math.round(VIEW.w * s);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}">` +
    `<g transform="translate(${2 * VIEW.x + VIEW.w} 0) scale(-1 1)">` +
    [['x', t.x], ['check', t.check], ['arrow', t.arrow]]
      .map(([k, c]) => `<path d="${(P as Record<string, string>)[k]}" fill="${c}" fill-rule="evenodd" stroke="${t.outline}" stroke-width="26" stroke-linejoin="round" paint-order="stroke fill"/>`)
      .join('') +
    '</g></svg>';
  const hx = Math.round((VIEW.x + VIEW.w - TIP.x) * s); // tip x after mirroring
  const hy = Math.max(0, Math.round((TIP.y - VIEW.y) * s));
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${hx} ${hy}`;
};

export const cursorCss = (): string => {
  const rules = (t: Theme, scope: string) => `${scope ? 'html.dark, html.dark body' : 'html, body'} { cursor: ${make(46, t)}, auto; }
  ${['a[href]', 'button:not(:disabled)', '[role="button"]', 'summary', 'label[for]', 'select', 'input[type="checkbox"]', 'input[type="radio"]', 'input[type="range"]']
    .map((q) => `${scope}${q}`)
    .join(', ')} { cursor: ${make(54, t)}, pointer; }`;
  return `
@media (hover: hover) and (pointer: fine) {
  ${rules(LIGHT, '')}
  ${rules(DARK, 'html.dark ')}
  input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea { cursor: text !important; }
  button:disabled { cursor: not-allowed !important; }
}`;
};
