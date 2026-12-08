import { useEffect } from 'react';
import { ArrowLeft, Download } from 'lucide-react';
import './download.css';

export const DOWNLOAD_HASH = '#/unduh';
// public/qr-unduh.svg berisi alamat ini; buat ulang QR-nya kalau alamat diganti
export const APK_URL = 'https://xploria.web.id/unduh/apk';

const STEPS = [
  ['Pindai QR code', 'Buka kamera HP, lalu arahkan ke QR code di halaman ini.'],
  ['Ikuti langkah unduh', 'Ikuti instruksi yang muncul di HP untuk memasang aplikasi.'],
  ['Mulai rencanakan', 'Buka Xploria dan jelajahi rekomendasi, itinerary, dan prediksi kepadatan.'],
];

export function DownloadPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="dl-page">
      <header className="dl-header">
        <a href="#beranda"><img src="/logo.svg" alt="Xploria" /></a>
        <a className="outline-button" href="#wisatawan"><ArrowLeft size={16} /> Kembali</a>
      </header>

      <main className="dl-main">
        <div>
          <h1>Unduh Xploria di HP kamu</h1>
          <p className="dl-lead">
            Aplikasi Xploria masih dalam tahap demo. Unduh langsung <span className="only-desktop">lewat QR code</span><span className="only-phone">dari halaman ini</span>, tanpa perlu Play Store atau App Store.
          </p>
          <ol className="dl-steps">
            {STEPS.map(([title, desc], i) => (
              <li key={title}>
                <span aria-hidden="true">{i + 1}</span>
                {i === 0 ? (
                  <div>
                    <strong><span className="only-desktop">{title}</span><span className="only-phone">Ketuk Unduh APK</span></strong>
                    <p><span className="only-desktop">{desc}</span><span className="only-phone">Tombolnya ada di bawah langkah ini. Bisa juga memindai QR code dari HP lain.</span></p>
                  </div>
                ) : (
                  <div><strong>{title}</strong><p>{desc}</p></div>
                )}
              </li>
            ))}
          </ol>
          <a className="marketing-button" href={APK_URL}><Download size={16} /> Unduh APK</a>
          <p className="dl-help">Ada kendala saat mengunduh? <a href="mailto:xploriauyuyuy@gmail.com">Hubungi kami</a></p>
        </div>

        <div className="join-phone">
          <div className="join-screen">
            <span className="join-island" />
            <img className="join-logo" src="/logo.svg" alt="Xploria" />
            <small>Jelajahi Lampung dengan lebih mudah</small>
            <img className="join-qr" src="/qr-unduh.svg" alt="QR code untuk mengunduh aplikasi Xploria" />
            <strong>Pindai untuk mengunduh</strong>
            <span className="join-wave" />
          </div>
        </div>
      </main>
    </div>
  );
}
