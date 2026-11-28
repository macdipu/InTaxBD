import React, { useEffect, useRef } from 'react';
import P from '../../../assets/logo-paths.json';

// The logo arrow as a live mouse cursor. It follows the mouse, grows and bobs over clickable things,
// and "launches" when you click. Only runs with a real mouse; touch screens never see it.
// Hotspot = arrow tip. Colours come from the logo CSS variables, so it follows light and dark mode.
const H = 46;
const VIEW = { x: 985, y: 25, w: 490, h: 640 };
const S = H / VIEW.h;
const W = Math.round(VIEW.w * S);
const HOT = { x: Math.round((VIEW.x + VIEW.w - 1450) * S), y: Math.round((38 - VIEW.y) * S) };

const CLICKABLE = 'a[href], button:not(:disabled), [role="button"], summary, label[for], select, input[type="checkbox"], input[type="radio"], input[type="range"]';
const TEXTY = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]';

const CursorFx: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const el = ref.current;
    if (!el) return;
    const html = document.documentElement;
    html.classList.add('cursor-fx');

    let x = -100, y = -100, raf = 0;
    const paint = () => {
      raf = 0;
      el.style.transform = `translate3d(${x - HOT.x}px, ${y - HOT.y}px, 0)`;
    };
    const setState = (target: EventTarget | null) => {
      const t = target as Element | null;
      el.classList.toggle('cur--text', !!t?.closest?.(TEXTY));
      el.classList.toggle('cur--hover', !!t?.closest?.(CLICKABLE));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      el.classList.add('cur--on');
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onOver = (e: PointerEvent) => e.pointerType === 'mouse' && setState(e.target);
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      el.classList.remove('cur--click');
      void el.getBoundingClientRect(); // restart the click animation
      el.classList.add('cur--down', 'cur--click');
    };
    const onUp = () => el.classList.remove('cur--down');
    const onLeave = () => el.classList.remove('cur--on');

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      html.classList.remove('cursor-fx');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="cur" aria-hidden="true" style={{ width: W, height: H, transformOrigin: `${HOT.x}px ${HOT.y}px` }}>
      <div className="cur-body" style={{ transformOrigin: `${HOT.x}px ${HOT.y}px` }}>
        <svg width={W} height={H} viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} style={{ overflow: 'visible', display: 'block' }}>
          <g transform={`translate(${2 * VIEW.x + VIEW.w} 0) scale(-1 1)`}>
            <path className="cur-x" fillRule="evenodd" d={P.x} />
            <path className="cur-check" fillRule="evenodd" d={P.check} />
            <g className="cur-arrow"><path fillRule="evenodd" d={P.arrow} /></g>
          </g>
        </svg>
      </div>
    </div>
  );
};

export default CursorFx;
