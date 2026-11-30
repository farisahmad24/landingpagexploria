import { useMemo, useState } from 'react';
import { Send, Star } from 'lucide-react';

type Entry = {
  id: number;
  name: string;
  rating: number;
  comment: string;
  date: string;
};

const STORAGE_KEY = 'ploria-ratings';

const SEED: Entry[] = [
  { id: 1, name: 'Rendra P.', rating: 5, comment: 'Sistem tiketnya cepat sekali. Tidak perlu antre panjang di gerbang.', date: '28 Nov 2026' },
  { id: 2, name: 'Citra D.', rating: 4, comment: 'Laporan keuangannya rapi dan mudah dibaca. Sangat membantu evaluasi bulanan.', date: '26 Nov 2026' },
  { id: 3, name: 'Dimas A.', rating: 5, comment: 'Tim kasir jadi lebih terarah sejak memakai Ploria.', date: '25 Nov 2026' },
];

function loadEntries(): Entry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Entry[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // penyimpanan tidak tersedia: pakai data contoh saja
  }
  return SEED;
}

function saveEntries(list: Entry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // abaikan jika penyimpanan diblokir
  }
}

export function RatingSection() {
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const average = useMemo(
    () => (entries.length ? entries.reduce((s, e) => s + e.rating, 0) / entries.length : 0),
    [entries],
  );
  const breakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = entries.filter((e) => e.rating === star).length;
    return { star, count, pct: entries.length ? (count / entries.length) * 100 : 0 };
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError('Pilih jumlah bintang terlebih dahulu.');
      return;
    }
    if (comment.trim().length < 5) {
      setError('Tulis komentar minimal 5 karakter.');
      return;
    }
    const entry: Entry = {
      id: Date.now(),
      name: name.trim() || 'Pengunjung',
      rating,
      comment: comment.trim(),
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
    const next = [entry, ...entries];
    setEntries(next);
    saveEntries(next);
    setRating(0);
    setName('');
    setComment('');
    setError('');
    setSent(true);
    window.setTimeout(() => setSent(false), 2500);
  };

  const shown = entries.slice(0, 6);

  return (
    <section className="rt-section" id="penilaian" aria-label="Rating dan komentar">
      <div className="rt-head">
        <span className="rt-eyebrow">PENILAIAN & KOMENTAR</span>
        <h2>
          Bagaimana pengalaman <em>Anda?</em>
        </h2>
        <p>Beri bintang dan tulis komentar tentang Ploria. Masukan Anda membantu kami terus berkembang.</p>
      </div>

      <div className="rt-grid">
        <div className="rt-summary">
          <div className="rt-avg">
            <strong>{average ? average.toFixed(1) : '–'}</strong>
            <span>dari 5</span>
          </div>
          <StarRow value={Math.round(average)} />
          <small>{entries.length} penilaian</small>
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
          {sent && <p className="rt-ok">Terima kasih! Penilaian Anda sudah terkirim.</p>}

          <button className="rt-submit" type="submit">
            <Send size={16} /> Kirim penilaian
          </button>
        </form>
      </div>

      <div className="rt-list">
        {shown.map((e) => (
          <article key={e.id} className="rt-card">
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
        ))}
      </div>
    </section>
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
