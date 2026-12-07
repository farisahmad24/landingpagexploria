import { useEffect, useRef, type ReactNode } from 'react';

const DEFAULT_TILT = 7; // derajat, ke tiap arah
const LIFT = 1.018; // sedikit membesar saat kursor di atasnya
const EASE = 0.1; // 0..1; makin kecil makin lembut

/**
 * Kotak yang miring mengikuti kursor dengan gerak halus.
 * Nilai miring ditulis sebagai variabel CSS (--rx, --ry, --s) pada elemen;
 * CSS yang menentukan bagaimana variabel itu dipakai di `transform`.
 *
 * Tidak aktif untuk layar sentuh dan bila pengguna memilih "kurangi gerakan".
 */
export function TiltCard({ className, children, max = DEFAULT_TILT }: { className?: string; children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let targetX = 0;
    let targetY = 0;
    let targetS = 1;
    let x = 0;
    let y = 0;
    let s = 1;
    let frame = 0;

    const apply = () => {
      el.style.setProperty('--rx', `${x.toFixed(3)}deg`);
      el.style.setProperty('--ry', `${y.toFixed(3)}deg`);
      el.style.setProperty('--s', s.toFixed(4));
    };

    // Mendekati target sedikit demi sedikit tiap frame, berhenti saat sudah sampai.
    const step = () => {
      x += (targetX - x) * EASE;
      y += (targetY - y) * EASE;
      s += (targetS - s) * EASE;
      const settled = Math.abs(targetX - x) < 0.01 && Math.abs(targetY - y) < 0.01 && Math.abs(targetS - s) < 0.0005;
      if (settled) {
        x = targetX;
        y = targetY;
        s = targetS;
        frame = 0;
      } else {
        frame = requestAnimationFrame(step);
      }
      apply();
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const px = Math.min(0.5, Math.max(-0.5, (e.clientX - rect.left) / rect.width - 0.5));
      const py = Math.min(0.5, Math.max(-0.5, (e.clientY - rect.top) / rect.height - 0.5));
      // sisi yang dekat kursor sedikit maju ke arah pengguna
      targetY = -px * max * 2;
      targetX = py * max * 2;
      targetS = LIFT;
      run();
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      targetS = 1;
      run();
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame);
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
      el.style.removeProperty('--s');
    };
  }, [max]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
