import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Slide = {
  image: string; // nama file di public/slide_gambar
  label: string;
  title: string;
  desc: string;
};

const SLIDES: Slide[] = [
  {
    image: 'dashboard.png',
    label: 'Dasbor',
    title: 'Dasbor ringkasan harian',
    desc: 'Pantau tiket terjual, pengunjung, dan pendapatan hari ini dalam satu layar.',
  },
  {
    image: 'profil_wisata.png',
    label: 'Profil Wisata',
    title: 'Profil destinasi wisata',
    desc: 'Kelola data resmi, lokasi di peta, dan foto destinasi wisata.',
  },
  {
    image: 'tiketing.png',
    label: 'Tiketing',
    title: 'Tiketing dan transaksi loket',
    desc: 'Buka sesi kasir, pilih jenis tiket, dan hitung total pesanan secara otomatis.',
  },
  {
    image: 'pengeluaran.png',
    label: 'Pengeluaran',
    title: 'Pengeluaran operasional',
    desc: 'Catat biaya harian lengkap dengan kategori dan keterangannya.',
  },
  {
    image: 'ulasan.png',
    label: 'Ulasan',
    title: 'Ulasan dan pengaduan',
    desc: 'Baca testimoni pengunjung, saring berdasarkan bintang, dan balas secara resmi.',
  },
  {
    image: 'laporan.png',
    label: 'Laporan',
    title: 'Laporan keuangan',
    desc: 'Lihat pendapatan, biaya operasional, dan laba bersih per periode.',
  },
  {
    image: 'manajemen_akun.png',
    label: 'Akun Staf',
    title: 'Manajemen akun staf',
    desc: 'Atur petugas kasir dan admin beserta hak akses dan status akunnya.',
  },
];

export const APP_MENU_LABELS = SLIDES.map((s) => s.label);

const SLIDE_MS = 700; // keep in sync with the .pv-track transition in app.css
const AUTOPLAY_MS = 3000;

type Props = {
  index: number;
  onIndexChange: (i: number) => void;
};

export function AppPreviewSection({ index, onIndexChange }: Props) {
  const [dx, setDx] = useState<number | null>(null); // px offset while dragging
  const frameRef = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const count = SLIDES.length;

  // Infinite loop: the track holds [copy of last, ...SLIDES, copy of first], so `pos` is index + 1.
  // Going past either end slides onward into a copy, then snaps to the real slide without animation.
  const track = [SLIDES[count - 1], ...SLIDES, SLIDES[0]];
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

  const slide = SLIDES[index];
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

  return (
    <section className="pv-section" id="aplikasi" aria-label="Sekilas tampilan aplikasi">
      <div className="pv-head">
        <span className="pv-eyebrow">SEKILAS APLIKASI</span>
        <h2>
          Lihat tampilan <em>setiap menu.</em>
        </h2>
        <p>Geser untuk melihat gambaran aplikasi Xploria dari masing-masing bagian.</p>
      </div>

      <div className="pv-stage" onKeyDown={onKeyDown}>
        <button className="pv-arrow" onClick={() => go(-1)} aria-label="Menu sebelumnya">
          <ChevronLeft size={20} />
        </button>

        <div
          className="pv-frame"
          ref={frameRef}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <div className="pv-bar">
            <i />
            <i />
            <i />
            <span>xploria · {slide.label}</span>
          </div>
          <div className="pv-viewport">
            <div
              className={dragging || snapping ? 'pv-track dragging' : 'pv-track'}
              style={{ transform: `translate3d(calc(${-pos * 100}% + ${dx ?? 0}px), 0, 0)` }}
            >
              {track.map((s, i) => (
                <div key={`${i}-${s.image}`} className="pv-slide" aria-hidden={i !== pos}>
                  <img src={`/slide_gambar/${s.image}`} alt={`Tampilan menu ${s.label}`} width={1920} height={1080} draggable={false} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <button className="pv-arrow" onClick={() => go(1)} aria-label="Menu berikutnya">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="pv-caption" key={slide.image}>
        <h3>{slide.title}</h3>
        <p>{slide.desc}</p>
      </div>

      <div className="pv-dots">
        {SLIDES.map((s, i) => (
          <button key={s.image} className={i === index ? 'on' : ''} onClick={() => onIndexChange(i)} aria-label={`Tampilkan ${s.label}`} />
        ))}
      </div>
    </section>
  );
}
