import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';

// Makes a sideways-scrolling row usable with a mouse: arrows that know when there is more to see,
// and click-and-drag. Touch screens keep their own native swipe.
export const useRowScroll = <T extends HTMLElement>(count: number) => {
  const ref = useRef<T>(null);
  const dragged = useRef(false);
  const [more, setMore] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', measure); ro.disconnect(); };
  }, [count, measure]);

  const slide = (dir: 1 | -1) => ref.current?.scrollBy({
    left: dir * ref.current.clientWidth * 0.7,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });

  const onPointerDown = (e: PointerEvent) => {
    dragged.current = false;
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse' || e.button !== 0) return;
    const x = e.clientX;
    const from = el.scrollLeft;
    const move = (ev: globalThis.PointerEvent) => {
      if (!dragged.current && Math.abs(ev.clientX - x) < 6) return;
      dragged.current = true;
      el.style.scrollSnapType = 'none';
      el.scrollLeft = from - (ev.clientX - x);
    };
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      el.style.scrollSnapType = '';
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };
  // Letting go after a drag must not open the video under the mouse.
  const onClickCapture = (e: MouseEvent) => {
    if (!dragged.current) return;
    dragged.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  return { ref, more, slide, row: { onPointerDown, onClickCapture, onDragStart: (e: { preventDefault: () => void }) => e.preventDefault() } };
};
