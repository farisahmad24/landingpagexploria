import { useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { APK_URL, DOWNLOAD_HASH } from './DownloadPage';
import { useCarousel } from './useCarousel';
import './traveler.css';

// image: nama file di public/slidegambar (disarankan 738 x 1600)
type Feature = { title: string; note: string; image: string };

const REAL = 'Tampilan aplikasi Xploria.';

// daftar poin di samping carousel (terpisah dari slide)
const BULLETS = ['Rekomendasi destinasi', 'Itinerary disusun AI', 'Rute perjalanan', 'Prediksi kepadatan', 'Pesan tiket online'];

const FEATURES: Feature[] = [
  {
    title: 'Rekomendasi destinasi',
    note: REAL,
    image: 'beranda.png',
  },
  {
    title: 'Mulai rencana liburan',
    note: REAL,
    image: 'rekomendasiwisata.png',
  },
  {
    title: 'Rencana perjalananmu',
    note: REAL,
    image: 'rencanamu.png',
  },
  {
    title: 'Rute perjalanan',
    note: `${REAL} Peta © OpenStreetMap contributors.`,
    image: 'rute.png',
  },
  {
    title: 'Prediksi kepadatan',
    note: REAL,
    image: 'kepadatan.png',
  },
  {
    title: 'Pesan tiket online',
    note: REAL,
    image: 'tiket.png',
  },
];

export function TravelerSection({ registerUrl }: { registerUrl: string }) {
  const [active, setActive] = useState(0);
  const { pos, go, onKeyDown, dragHandlers, trackProps } = useCarousel(FEATURES.length, active, setActive);
  const track = [FEATURES[FEATURES.length - 1], ...FEATURES, FEATURES[0]]; // lihat useCarousel

  return (
    <section className="join-section tv-section" id="wisatawan">
      <div className="tv-inner">
        <div className="tv-content">
          
          <h2>Jelajahi Lampung<br /><em>dengan lebih mudah.</em></h2>
          <p className="tv-lead">
            Cari destinasi, susun perjalanan, cek keramaian, dan pesan tiket masuk. Semuanya dari aplikasi Xploria di HP kamu.
          </p>
          <ul className="tv-features">
            {BULLETS.map((title) => <li key={title}>{title}</li>)}
          </ul>

          <div className="tv-download" id="daftar">
            <a className="tv-qr" href={registerUrl} target="_blank" rel="noopener noreferrer">
              <img src="/qr-daftar.svg" alt="QR code menuju halaman pendaftaran wisata" width={104} height={104} />
              Daftarkan wisata
            </a>
            <a className="tv-qr" href={DOWNLOAD_HASH}>
              <img src="/qr-unduh.svg" alt="QR code untuk mengunduh aplikasi Xploria" width={104} height={104} />
              Unduh aplikasi
            </a>
            <div className="tv-download-text">
              <p><span className="only-desktop">Pindai QR “Unduh aplikasi”</span><span className="only-phone">Ketuk “Unduh APK”</span> untuk memasangnya di HP Android. <a href={DOWNLOAD_HASH}>Lihat cara pasang</a></p>
              <a className="join-button" href={APK_URL}><Download size={16} /> Unduh APK</a>
            </div>
          </div>
        </div>

        <div className="tv-visual">
          <div className="tv-stage" onKeyDown={onKeyDown}>
            <button className="pv-arrow" onClick={() => go(-1)} aria-label="Layar sebelumnya"><ChevronLeft size={20} /></button>
            <div className="tv-phone" role="group" tabIndex={0} aria-label={`Tampilan aplikasi Xploria: ${FEATURES[active].title}`} {...dragHandlers}>
              <div className="tv-screen" aria-hidden="true">
                <i className="tv-island" />
                <div {...trackProps}>
                  {track.map((f, i) => (
                    <div key={`${i}-${f.title}`} className={i === pos ? 'tv-slide' : 'tv-slide off'}>
                      <img className="tv-shot" src={`/slidegambar/${f.image}`} alt="" draggable={false} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button className="pv-arrow" onClick={() => go(1)} aria-label="Layar berikutnya"><ChevronRight size={20} /></button>
          </div>
          <div className="pv-dots tv-dots">
            {FEATURES.map((f, i) => (
              <button key={f.title} className={i === active ? 'on' : ''} onClick={() => setActive(i)} aria-label={`Tampilkan ${f.title}`} />
            ))}
          </div>
          <small className="tv-hint">{FEATURES[active].note}</small>
        </div>
      </div>
    </section>
  );
}
