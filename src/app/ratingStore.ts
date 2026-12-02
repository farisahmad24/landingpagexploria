// Penyimpanan rating pengunjung.
//
// Alur: pengunjung mengirim rating -> status 'pending' -> super admin menyetujui ('approved')
// atau menolak ('rejected'). Landing page hanya menampilkan rating berstatus 'approved'.
//
// Untuk sementara data disimpan di localStorage browser. Saat dasbor super admin sudah
// tersambung ke backend, cukup ganti isi fungsi-fungsi di bawah dengan panggilan API
// (semuanya sudah async), komponen tidak perlu diubah.

export type RatingStatus = 'pending' | 'approved' | 'rejected';

export type Rating = {
  id: number;
  name: string;
  rating: number;
  comment: string;
  date: string;
  status: RatingStatus;
};

export type NewRating = Pick<Rating, 'name' | 'rating' | 'comment'>;

const STORAGE_KEY = 'ploria-ratings-v2';
const LEGACY_KEY = 'ploria-ratings';
const CHANGE_EVENT = 'ploria-ratings-change';

const SEED: Rating[] = [
  { id: 1, name: 'Rendra P.', rating: 5, comment: 'Sistem tiketnya cepat sekali. Tidak perlu antre panjang di gerbang.', date: '28 Nov 2026', status: 'approved' },
  { id: 2, name: 'Citra D.', rating: 4, comment: 'Laporan keuangannya rapi dan mudah dibaca. Sangat membantu evaluasi bulanan.', date: '26 Nov 2026', status: 'approved' },
  { id: 3, name: 'Dimas A.', rating: 5, comment: 'Tim kasir jadi lebih terarah sejak memakai Xploria.', date: '25 Nov 2026', status: 'approved' },
  { id: 4, name: 'Sari W.', rating: 5, comment: 'Profil wisata kami jadi lebih lengkap, pengunjung mudah menemukan fasilitas.', date: '22 Nov 2026', status: 'approved' },
  { id: 5, name: 'Bagus H.', rating: 4, comment: 'Pengaturan akun staf simpel, hak akses tiap petugas jelas.', date: '20 Nov 2026', status: 'approved' },
  { id: 6, name: 'Lina M.', rating: 5, comment: 'Rekap pengeluaran harian sekarang tidak perlu dicatat manual lagi.', date: '18 Nov 2026', status: 'approved' },
];

function read(): Rating[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Rating[];
      if (Array.isArray(parsed)) return parsed;
    }
    // Rating lama (sebelum ada persetujuan) belum pernah disetujui, jadi masuk antrean pending.
    const legacy = window.localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const old = JSON.parse(legacy) as Omit<Rating, 'status'>[];
      if (Array.isArray(old)) {
        const seedIds = new Set(SEED.map((s) => s.id));
        const migrated = [...old.filter((e) => !seedIds.has(e.id)).map((e) => ({ ...e, status: 'pending' as const })), ...SEED];
        write(migrated);
        window.localStorage.removeItem(LEGACY_KEY);
        return migrated;
      }
    }
  } catch {
    // penyimpanan tidak tersedia: pakai data contoh saja
  }
  return SEED;
}

function write(list: Rating[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // abaikan jika penyimpanan diblokir
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Rating yang boleh tampil di landing page. */
export async function getApprovedRatings(): Promise<Rating[]> {
  return read().filter((r) => r.status === 'approved');
}

/** Kirim rating baru; selalu masuk sebagai 'pending' sampai disetujui super admin. */
export async function submitRating(input: NewRating): Promise<Rating> {
  const entry: Rating = {
    id: Date.now(),
    name: input.name.trim() || 'Pengunjung',
    rating: input.rating,
    comment: input.comment.trim(),
    date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
    status: 'pending',
  };
  write([entry, ...read()]);
  return entry;
}

// ---- Dipakai dasbor super admin (belum tersambung) ----

export async function getPendingRatings(): Promise<Rating[]> {
  return read().filter((r) => r.status === 'pending');
}

export async function setRatingStatus(id: number, status: RatingStatus): Promise<void> {
  write(read().map((r) => (r.id === id ? { ...r, status } : r)));
}

export const approveRating = (id: number) => setRatingStatus(id, 'approved');
export const rejectRating = (id: number) => setRatingStatus(id, 'rejected');

/** Dengarkan perubahan data (di tab ini maupun tab lain). */
export function onRatingsChange(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && callback();
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener('storage', onStorage);
  };
}

// Selama development, fungsi admin bisa dicoba dari console browser:
//   await ploriaRatings.getPendingRatings()
//   await ploriaRatings.approveRating(<id>)
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).ploriaRatings = { getPendingRatings, approveRating, rejectRating };
}
