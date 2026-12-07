// Penilaian Xploria di landing page.
//
// Alur: pengunjung mengirim penilaian -> status 'pending' -> super admin menyetujui
// atau menolak di portal (menu "Penilaian Landing"). Landing hanya menampilkan
// penilaian berstatus 'approved'.
//
//   GET  /api/v1/public/ratings   -> { data: Rating[], summary }
//   POST /api/v1/public/ratings   { name?, rating, comment }

import { api } from '@/lib/http';

export type Rating = {
  id: number;
  name: string;
  rating: number;
  comment: string;
  date: string;
};

export type RatingSummary = {
  count: number;
  average: number;
  breakdown: Record<'1' | '2' | '3' | '4' | '5', number>;
};

export type NewRating = Pick<Rating, 'name' | 'rating' | 'comment'>;

type ServerRating = Omit<Rating, 'date'> & { date: string };

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

/** Penilaian yang boleh tampil di landing page, beserta ringkasan semua penilaian yang disetujui. */
export async function getApprovedRatings(): Promise<{ items: Rating[]; summary: RatingSummary }> {
  const res = await api.get<{ data: ServerRating[]; summary: RatingSummary }>('public/ratings');
  return {
    items: res.data.map((r) => ({ ...r, date: formatDate(r.date) })),
    summary: res.summary,
  };
}

/** Kirim penilaian baru; selalu masuk sebagai 'pending' sampai disetujui super admin. */
export async function submitRating(input: NewRating): Promise<void> {
  await api.post('public/ratings', {
    name: input.name.trim(),
    rating: input.rating,
    comment: input.comment.trim(),
  });
}
