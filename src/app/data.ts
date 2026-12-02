export type Review = {
  id: number;
  name: string;
  initials: string;
  rating: number;
  ticket: string;
  date: string;
  text: string;
  reply?: { by: string; role: string; text: string; date: string };
};

export type StaffMember = {
  id: string;
  name: string;
  initials: string;
  role: string;
  email: string;
  phone: string;
  joined: string;
  status: 'Aktif' | 'Nonaktif';
};

export type TicketType = {
  id: string;
  label: string;
  name: string;
  desc: string;
  price: number;
};

export type LedgerRow = {
  code: string;
  desc: string;
  note?: string;
  type: 'Pemasukan' | 'Beban Operasional';
  debit: number;
  credit: number;
};

export const reviews: Review[] = [
  {
    id: 1,
    name: 'Rendra Pratama',
    initials: 'RE',
    rating: 5,
    ticket: 'TK-20261128',
    date: '28 Nov 2026',
    text: 'Pantainya sangat bersih dan fasilitas gazebonya nyaman sekali! Sistem tiket QR-nya juga sangat cepat, tidak perlu antre panjang di pintu masuk.',
    reply: {
      by: 'Manajer Wisata 1',
      role: 'Manager Operasional',
      text: 'Terima kasih banyak atas kunjungannya Mas Rendra! Senang mendengar liburan keluarga Anda menyenangkan di Xploria.',
      date: '28 Nov 2026',
    },
  },
  {
    id: 2,
    name: 'Citra Dewi Kusuma',
    initials: 'CI',
    rating: 4,
    ticket: 'TK-20261126',
    date: '26 Nov 2026',
    text: 'Pemandangan sunset dari dermaga luar biasa indahnya. Saran saya mohon ditambah penunjuk arah ke toilet di area barat pantai.',
    reply: {
      by: 'Admin Wisata 1',
      role: 'Admin Manajer',
      text: 'Terima kasih masukannya Bu Citra. Penunjuk arah ke toilet area barat akan kami pasang minggu depan.',
      date: '27 Nov 2026',
    },
  },
  { id: 3, name: 'Dimas Aditya', initials: 'DA', rating: 5, ticket: 'TK-20261125', date: '25 Nov 2026', text: 'Proses validasi di gerbang cepat sekali. Staf kasir ramah dan membantu.' },
  { id: 4, name: 'Sari Wulandari', initials: 'SW', rating: 3, ticket: 'TK-20261124', date: '24 Nov 2026', text: 'Area parkir cukup penuh di akhir pekan. Mohon ditambah petugas pengatur parkir.' },
  { id: 5, name: 'Budi Hartono', initials: 'BH', rating: 4, ticket: 'TK-20261122', date: '22 Nov 2026', text: 'Harga tiket terjangkau untuk keluarga. Warung makan di area pantai bisa lebih banyak pilihan menu.' },
  {
    id: 6,
    name: 'Lia Permata',
    initials: 'LP',
    rating: 5,
    ticket: 'TK-20261120',
    date: '20 Nov 2026',
    text: 'Pengalaman pertama membeli tiket online sangat mudah. Konfirmasi langsung masuk ke WhatsApp.',
    reply: { by: 'Manajer Wisata 1', role: 'Manager Operasional', text: 'Terima kasih Kak Lia, senang bisa melayani dengan baik!', date: '21 Nov 2026' },
  },
  { id: 7, name: 'Yoga Saputra', initials: 'YS', rating: 2, ticket: 'TK-20261118', date: '18 Nov 2026', text: 'Toilet di area dermaga kurang bersih saat siang hari. Mohon jadwal pembersihan lebih sering.' },
];

export const staffMembers: StaffMember[] = [
  { id: 'st-01', name: 'Manajer Wisata 1', initials: 'MA', role: 'Manager Operasional', email: 'wisata1@xploria.com', phone: '0812-3456-7890', joined: '15 Jan 2024', status: 'Aktif' },
  { id: 'st-02', name: 'Admin Wisata 1', initials: 'AD', role: 'Admin Manajer', email: 'admin.wisata1@xploria.com', phone: '0813-9876-5432', joined: '01 Mar 2024', status: 'Aktif' },
  { id: 'st-03', name: 'Kasir Wisata 1', initials: 'KA', role: 'Petugas Kasir Tiket', email: 'kasir.wisata1@xploria.com', phone: '0856-1122-3344', joined: '10 Mei 2024', status: 'Aktif' },
  { id: 'st-04', name: 'Kasir 2 Wisata 1', initials: 'KA', role: 'Petugas Kasir Tiket', email: 'kasir2.wisata1@xploria.com', phone: '0878-5566-7788', joined: '01 Jun 2024', status: 'Aktif' },
  { id: 'st-05', name: 'Petugas Gerbang 1', initials: 'PG', role: 'Petugas Gerbang', email: 'gerbang1@xploria.com', phone: '0819-2233-4455', joined: '12 Jul 2024', status: 'Aktif' },
  { id: 'st-06', name: 'Petugas Gerbang 2', initials: 'PG', role: 'Petugas Gerbang', email: 'gerbang2@xploria.com', phone: '0821-6677-8899', joined: '03 Agu 2024', status: 'Nonaktif' },
];

export const ticketTypes: TicketType[] = [
  { id: 'dw', label: 'Dewasa', name: 'Tiket Reguler Dewasa Pantai', desc: '1 orang / tiket • berlaku di tanggal kunjungan', price: 35000 },
  { id: 'ac', label: 'Anak-anak', name: 'Tiket Ceria Anak-Anak', desc: '1 orang / tiket • berlaku di tanggal kunjungan', price: 15000 },
  { id: 'fk', label: 'Paket', name: 'Paket Keluarga (4 orang)', desc: '4 orang / paket • hemat 10%', price: 126000 },
];

export const ledger: LedgerRow[] = [
  { code: 'INC-TIKET', desc: 'Total Penjualan Tiket Masuk Destinasi (Semua Kategori)', type: 'Pemasukan', debit: 3571250, credit: 0 },
  { code: 'EXP-1', desc: 'Gaji & Honor Staf', note: 'Honor petugas kebersihan & keamanan loket minggu ke-1', type: 'Beban Operasional', debit: 0, credit: 8500000 },
  { code: 'EXP-2', desc: 'Listrik & Utilitas', note: 'Tagihan PLN penerangan pantai dan pos tiket', type: 'Beban Operasional', debit: 0, credit: 2350000 },
  { code: 'EXP-3', desc: 'Kebersihan & Lingkungan', note: 'Pengadaan tempat sampah organik dan kantong daur ulang', type: 'Beban Operasional', debit: 0, credit: 1200000 },
  { code: 'EXP-4', desc: 'Perawatan Fasilitas', note: 'Perbaikan gazebo dan pagar dermaga', type: 'Beban Operasional', debit: 0, credit: 3400000 },
];

export const weeklyVisitors = [
  { day: 'Sen', value: 0 },
  { day: 'Sel', value: 0 },
  { day: 'Rab', value: 0 },
  { day: 'Kam', value: 0 },
  { day: 'Jum', value: 11 },
  { day: 'Sab', value: 5 },
  { day: 'Min', value: 10 },
];

// Tanggal bertanda titik pada kalender November 2026
export const calendarEvents = [2, 7, 8, 11, 14, 15, 20, 21, 22, 23, 27, 28, 29, 30];
