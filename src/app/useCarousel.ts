import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';

const SLIDE_MS = 700; // keep in sync with the .pv-track transition in app.css
const AUTOPLAY_MS = 3000;

/** Geser otomatis tanpa ujung, bisa di-drag. Dipakai pratinjau web dan layar aplikasi wisatawan. */
export function useCarousel(count: number, index: number, onIndexChange: (i: number) => void) {
  const [dx, setDx] = useState<number | null>(null); // px offset while dragging
  const startX = useRef<number | null>(null);

  // Infinite loop: the track holds [copy of last, ...slides, copy of first], so `pos` is index + 1.
  // Going past either end slides onward into a copy, then snaps to the real slide without animation.
  const [pos, setPos] = useState(index + 1);
  const [snapping, setSnapping] = useState(false);
  const onCopy = pos === 0 || pos === count + 1;

  // follow index changes made elsewhere (dots, navigation menu)
  useEffect(() => {
    setPos((current) => ((current - 1 + count) % count === index ? current : index + 1));
  }, [index, count]);

  // once the slide into a copy has finished, jump to the real one
  useEffect(() => {
    if (!onCopy) return;
    const timer = window.setTimeout(() => {
      setSnapping(true);
      setPos(pos === 0 ? count : 1);
    }, SLIDE_MS + 20);
    return () => window.clearTimeout(timer);
  }, [onCopy, pos, count]);

  // turn the transition back on after the jump has been painted
  useEffect(() => {
    if (!snapping) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setSnapping(false));
    });
    return () => cancelAnimationFrame(frame);
  }, [snapping]);

  const go = (delta: number) => {
    if (onCopy) return; // wait for the jump, otherwise we would slide past the copies
    setPos(pos + delta);
    onIndexChange((index + delta + count) % count);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    startX.current = e.clientX;
    setDx(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;
    setDx(e.clientX - startX.current);
  };
  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;
    const width = e.currentTarget.clientWidth;
    const delta = (dx ?? 0);
    startX.current = null;
    setDx(null);
    if (delta < -width * 0.18) go(1);
    else if (delta > width * 0.18) go(-1);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    go(e.key === 'ArrowRight' ? 1 : -1);
  };

  const dragging = dx !== null;

  // geser otomatis terus-menerus; hanya jeda selama slide sedang di-drag.
  // goRef selalu menunjuk ke `go` terbaru, jadi interval tidak memakai keadaan lama.
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    if (dragging) return;
    const timer = window.setInterval(() => goRef.current(1), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [dragging]);

  return {
    pos,
    go,
    onKeyDown,
    dragHandlers: { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd },
    trackProps: {
      className: dragging || snapping ? 'pv-track dragging' : 'pv-track',
      style: { transform: `translate3d(calc(${-pos * 100}% + ${dx ?? 0}px), 0, 0)` },
    },
  };
}
