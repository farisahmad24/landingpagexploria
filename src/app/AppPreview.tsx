import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCarousel } from './useCarousel';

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

type Props = {
  index: number;
  onIndexChange: (i: number) => void;
};

export function AppPreviewSection({ index, onIndexChange }: Props) {
  const { pos, go, onKeyDown, dragHandlers, trackProps } = useCarousel(SLIDES.length, index, onIndexChange);
  const track = [SLIDES[SLIDES.length - 1], ...SLIDES, SLIDES[0]]; // see useCarousel
  const slide = SLIDES[index];

  return (
    <section className="pv-section" id="aplikasi" aria-label="Sekilas tampilan aplikasi">
      <div className="pv-head">
        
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
          tabIndex={0}
          {...dragHandlers}
        >
          <div className="pv-bar">
            <i />
            <i />
            <i />
            <span>xploria · {slide.label}</span>
          </div>
          <div className="pv-viewport">
            <div {...trackProps}>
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
