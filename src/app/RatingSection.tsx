import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Send, Star } from 'lucide-react';
import { getApprovedRatings, submitRating, type Rating, type RatingSummary } from './ratingStore';

export function RatingSection() {
  const [entries, setEntries] = useState<Rating[]>([]);
  const [summary, setSummary] = useState<RatingSummary | null>(null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  // hanya rating yang sudah disetujui super admin yang tampil
  useEffect(() => {
    let alive = true;
    getApprovedRatings()
      .then((res) => {
        if (!alive) return;
        setEntries(res.items);
        setSummary(res.summary);
      })
      .catch(() => {
        /* penilaian gagal dimuat: bagian ringkasan tampil kosong */
      });
    return () => {
      alive = false;
    };
  }, []);

  const total = summary?.count ?? 0;
  const average = summary?.average ?? 0;
  const breakdown = useMemo(
    () =>
      ([5, 4, 3, 2, 1] as const).map((star) => {
        const count = summary?.breakdown[String(star) as '1'] ?? 0;
        return { star, count, pct: total ? (count / total) * 100 : 0 };
      }),
    [summary, total],
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Pilih jumlah bintang terlebih dahulu.');
      return;
    }
    if (comment.trim().length < 5) {
      setError('Tulis komentar minimal 5 karakter.');
      return;
    }
    setSending(true);
    try {
      await submitRating({ name, rating, comment });
      setRating(0);
      setName('');
      setComment('');
      setError('');
      setSent(true);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'Gagal mengirim penilaian. Coba lagi.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="rt-section" id="penilaian" aria-label="Rating dan komentar">
      <div className="rt-head">
        
        <h2>
          Bagaimana pengalaman <em>Anda?</em>
        </h2>
        <p>Beri bintang dan tulis komentar tentang Xploria. Masukan Anda membantu kami terus berkembang.</p>
      </div>

      <div className="rt-grid">
        <div className="rt-summary">
          <div className="rt-avg">
            <strong>{average ? average.toFixed(1) : '–'}</strong>
            <span>dari 5</span>
          </div>
          <StarRow value={Math.round(average)} />
          <small>{total} penilaian</small>
          <div className="rt-bars">
            {breakdown.map((b) => (
              <div key={b.star} className="rt-bar">
                <span>{b.star}</span>
                <i>
                  <b style={{ width: `${b.pct}%` }} />
                </i>
                <em>{b.count}</em>
              </div>
            ))}
          </div>
        </div>

        <form className="rt-form" onSubmit={submit}>
          <label className="rt-label">Beri penilaian</label>
          <div className="rt-pick" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((i) => (
              <button
                key={i}
                type="button"
                aria-label={`${i} bintang`}
                onMouseEnter={() => setHover(i)}
                onClick={() => {
                  setRating(i);
                  setError('');
                }}
              >
                <Star size={32} className={i <= (hover || rating) ? 'on' : ''} fill={i <= (hover || rating) ? 'currentColor' : 'none'} />
              </button>
            ))}
            <span>{(hover || rating) ? `${hover || rating} / 5` : 'Belum dinilai'}</span>
          </div>

          <div className="rt-fields">
            <label className="rt-field">
              <span>Nama (opsional)</span>
              <input value={name} maxLength={40} placeholder="Contoh: Budi S." onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="rt-field">
              <span>Komentar</span>
              <textarea rows={4} maxLength={300} placeholder="Ceritakan pengalaman Anda..." value={comment} onChange={(e) => setComment(e.target.value)} />
              <small>{comment.length}/300</small>
            </label>
          </div>

          {error && <p className="rt-error">{error}</p>}

          <button className="rt-submit" type="submit" disabled={sending}>
            <Send size={16} /> {sending ? 'Mengirim...' : 'Kirim penilaian'}
          </button>
        </form>
      </div>

      <RatingCarousel items={entries} />

      {sent && <SentModal onClose={() => setSent(false)} />}
    </section>
  );
}

function SentModal({ onClose }: { onClose: () => void }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    buttonRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') {
        e.preventDefault();
        if (e.key === 'Escape') closeRef.current();
      }
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  return (
    <div className="rt-modal-backdrop" onClick={onClose}>
      <div
        className="rt-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rt-modal-title"
        aria-describedby="rt-modal-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="rt-modal-icon">
          <CheckCircle2 size={34} />
        </span>
        <h3 id="rt-modal-title">Ulasan Anda sudah terkirim</h3>
        <p id="rt-modal-desc">Terima kasih atas masukan Anda. Ulasan akan tampil setelah disetujui admin.</p>
        <button ref={buttonRef} type="button" className="rt-modal-button" onClick={onClose}>
          Tutup
        </button>
      </div>
    </div>
  );
}

// ---------- carousel: 3 kartu tampil, bergeser 1 kartu per langkah ----------

const SLIDE_MS = 600; // samakan dengan transition .rt-track di app.css
const AUTOPLAY_MS = 3000;

function usePerView() {
  const get = () => (window.innerWidth > 1000 ? 3 : window.innerWidth > 640 ? 2 : 1);
  const [perView, setPerView] = useState(get);
  useEffect(() => {
    const onResize = () => setPerView(get());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return perView;
}

function RatingCarousel({ items }: { items: Rating[] }) {
  const perView = usePerView();
  const count = items.length;
  const loop = count > perView;

  // Loop tanpa ujung: track = [salinan perView kartu terakhir, ...items, salinan perView kartu pertama].
  // `pos` = indeks kartu paling kiri yang terlihat di dalam track.
  const [pos, setPos] = useState(perView);
  const [snapping, setSnapping] = useState(false);
  const [dx, setDx] = useState<number | null>(null);
  const startX = useRef<number | null>(null);

  const track = loop ? [...items.slice(-perView), ...items, ...items.slice(0, perView)] : items;
  const offset = loop ? pos : 0;
  const onCopy = loop && (pos < perView || pos >= count + perView);
  const active = loop ? (((pos - perView) % count) + count) % count : 0;

  // kembali ke awal saat jumlah kartu per layar atau datanya berubah
  useEffect(() => {
    setSnapping(true);
    setPos(perView);
  }, [perView, count]);

  // setelah bergeser ke salinan, lompat diam-diam ke kartu aslinya
  useEffect(() => {
    if (!onCopy) return;
    const timer = window.setTimeout(() => {
      setSnapping(true);
      setPos((p) => (p < perView ? p + count : p - count));
    }, SLIDE_MS + 20);
    return () => window.clearTimeout(timer);
  }, [onCopy, perView, count]);

  // nyalakan lagi animasi setelah lompatan tergambar
  useEffect(() => {
    if (!snapping) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setSnapping(false));
    });
    return () => cancelAnimationFrame(frame);
  }, [snapping]);

  const go = (delta: number) => {
    if (!loop || onCopy) return;
    setPos((p) => p + delta);
  };

  const dragging = dx !== null;
  const running = loop && !dragging;

  // geser otomatis terus-menerus; hanya jeda selama kartu sedang di-drag.
  // goRef selalu menunjuk ke `go` terbaru, jadi interval tidak memakai keadaan lama.
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => goRef.current(1), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [running]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!loop) return;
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
    const cardWidth = e.currentTarget.clientWidth / perView;
    const delta = dx ?? 0;
    startX.current = null;
    setDx(null);
    if (delta < -cardWidth * 0.2) go(1);
    else if (delta > cardWidth * 0.2) go(-1);
  };

  if (count === 0) {
    return <p className="rt-empty">Belum ada penilaian yang ditampilkan.</p>;
  }

  return (
    <div
      className="rt-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Penilaian pengunjung"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          go(e.key === 'ArrowRight' ? 1 : -1);
        }
      }}
    >
      <div
        className={loop ? 'rt-viewport draggable' : 'rt-viewport'}
        tabIndex={loop ? 0 : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <div
          className={dragging || snapping ? 'rt-track still' : 'rt-track'}
          style={{ transform: `translate3d(calc(${(-offset * 100) / perView}% + ${dx ?? 0}px), 0, 0)` }}
        >
          {track.map((e, i) => (
            <div
              key={`${i}-${e.id}`}
              className="rt-slide"
              style={{ flexBasis: `${100 / perView}%` }}
              aria-hidden={i < offset || i >= offset + perView}
            >
              <article className="rt-card">
                <div className="rt-card-top">
                  <span className="rt-avatar">{e.name.charAt(0).toUpperCase()}</span>
                  <div>
                    <strong>{e.name}</strong>
                    <small>{e.date}</small>
                  </div>
                  <StarRow value={e.rating} small />
                </div>
                <p>“{e.comment}”</p>
              </article>
            </div>
          ))}
        </div>
      </div>

      {loop && (
        <div className="rt-controls">
          <button className="rt-arrow" onClick={() => go(-1)} aria-label="Penilaian sebelumnya">
            <ChevronLeft size={18} />
          </button>
          <div className="rt-dots">
            {items.map((e, i) => (
              <button
                key={e.id}
                className={i === active ? 'on' : ''}
                onClick={() => !onCopy && setPos(i + perView)}
                aria-label={`Tampilkan penilaian ${i + 1}`}
              />
            ))}
          </div>
          <button className="rt-arrow" onClick={() => go(1)} aria-label="Penilaian berikutnya">
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

function StarRow({ value, small }: { value: number; small?: boolean }) {
  return (
    <span className={small ? 'rt-stars small' : 'rt-stars'} aria-label={`${value} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={small ? 14 : 18} className={i <= value ? 'on' : ''} fill={i <= value ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}
