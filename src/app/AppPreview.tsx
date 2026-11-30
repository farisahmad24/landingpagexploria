import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, FileBarChart, Info, LayoutDashboard, MessageCircle, Search, Ticket, Users } from 'lucide-react';
import { DashboardPage, ProfilePage, ReportPage, ReviewPage, StaffPage, TicketPage } from './pages';
import { Sidebar, type AppRoute } from './XploriaApp';

type Slide = {
  route: AppRoute;
  label: string;
  title: string;
  desc: string;
  icon: ReactNode;
  page: ReactNode;
};

const SLIDES: Slide[] = [
  {
    route: 'dashboard',
    label: 'Dasbor',
    icon: <LayoutDashboard size={16} />,
    title: 'Dasbor ringkasan harian',
    desc: 'Pantau tiket terjual, pengunjung, dan pendapatan hari ini dalam satu layar.',
    page: <DashboardPage />,
  },
  {
    route: 'profil',
    label: 'Profil Wisata',
    icon: <Info size={16} />,
    title: 'Profil destinasi wisata',
    desc: 'Kelola data resmi, lokasi di peta, fasilitas, dan jam operasional destinasi.',
    page: <ProfilePage />,
  },
  {
    route: 'tiket',
    label: 'Tiketing',
    icon: <Ticket size={16} />,
    title: 'Tiketing dan transaksi loket',
    desc: 'Buka sesi kasir, pilih jenis tiket, dan hitung total pesanan secara otomatis.',
    page: <TicketPage />,
  },
  {
    route: 'ulasan',
    label: 'Ulasan',
    icon: <MessageCircle size={16} />,
    title: 'Ulasan dan pengaduan',
    desc: 'Baca testimoni pengunjung, saring berdasarkan bintang, dan balas secara resmi.',
    page: <ReviewPage />,
  },
  {
    route: 'laporan',
    label: 'Laporan',
    icon: <FileBarChart size={16} />,
    title: 'Laporan keuangan',
    desc: 'Lihat pendapatan, biaya operasional, dan buku arus keuangan dalam satu tabel.',
    page: <ReportPage />,
  },
  {
    route: 'staff',
    label: 'Akun Staf',
    icon: <Users size={16} />,
    title: 'Manajemen akun staf',
    desc: 'Atur petugas kasir, admin, dan gerbang beserta hak akses dan status akunnya.',
    page: <StaffPage />,
  },
];

export const APP_MENU_LABELS = SLIDES.map((s) => s.label);

const W = 1280;
const H = 800;
const SLIDE_MS = 700; // keep in sync with the .pv-track transition in app.css
const AUTOPLAY_MS = 4500;

type Props = {
  index: number;
  onIndexChange: (i: number) => void;
};

export function AppPreviewSection({ index, onIndexChange }: Props) {
  const [scale, setScale] = useState(0.5);
  const [dx, setDx] = useState<number | null>(null); // px offset while dragging
  const frameRef = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const count = SLIDES.length;

  // autoplay: runs while the preview is on screen and the pointer is not over it
  const [reducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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
  const running = !reducedMotion && visible && !hovered && !dragging;

  // restarts whenever the slide changes, so a manual move gets the full delay again
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => go(1), AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [running, index]);

  return (
    <section className="pv-section" id="aplikasi" aria-label="Sekilas tampilan aplikasi">
      <div className="pv-head">
        <span className="pv-eyebrow">SEKILAS APLIKASI</span>
        <h2>
          Lihat tampilan <em>setiap menu.</em>
        </h2>
        <p>Geser untuk melihat gambaran aplikasi Ploria dari masing-masing bagian.</p>
      </div>

      <div className="pv-stage" onKeyDown={onKeyDown}>
        <button className="pv-arrow" onClick={() => go(-1)} aria-label="Menu sebelumnya">
          <ChevronLeft size={20} />
        </button>

        <div
          className="pv-frame"
          ref={frameRef}
          tabIndex={0}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          style={{ height: H * scale + 40 }}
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
          <div className="pv-viewport" style={{ height: H * scale }}>
            <div
              className={dragging || snapping ? 'pv-track dragging' : 'pv-track'}
              style={{ transform: `translate3d(calc(${-pos * 100}% + ${dx ?? 0}px), 0, 0)` }}
            >
              {track.map((s, i) => (
                <div key={`${i}-${s.route}`} className="pv-slide" aria-hidden={i !== pos}>
                  <div className="pv-screen ap-root" style={{ transform: `scale(${scale})` }}>
                    <Sidebar route={s.route} open={false} />
                    <div className="ap-main">
                      <header className="ap-header">
                        <div className="ap-search">
                          <Search size={16} />
                          <input placeholder="Cari menu, tiket, atau nama pengunjung..." readOnly />
                        </div>
                        <div className="ap-user">
                          <span className="ap-avatar">MW</span>
                          <div>
                            <strong>Manajer Wisata 1</strong>
                            <small>Manajer</small>
                          </div>
                        </div>
                      </header>
                      <main className="ap-content">{s.page}</main>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button className="pv-arrow" onClick={() => go(1)} aria-label="Menu berikutnya">
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="pv-caption" key={slide.route}>
        <h3>{slide.title}</h3>
        <p>{slide.desc}</p>
      </div>

      <div className="pv-dots">
        {SLIDES.map((s, i) => (
          <button key={s.route} className={i === index ? 'on' : ''} onClick={() => onIndexChange(i)} aria-label={`Tampilkan ${s.label}`} />
        ))}
      </div>
    </section>
  );
}
