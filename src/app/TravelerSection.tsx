import { useState, type ReactNode } from 'react';
import {
  Backpack,
  ChevronLeft,
  ChevronRight,
  Download,
  Home,
  MapPin,
  Plus,
  QrCode,
  Star,
  Ticket,
  User,
  type LucideIcon,
} from 'lucide-react';
import { APK_URL, DOWNLOAD_HASH } from './DownloadPage';
import { useCarousel } from './useCarousel';
import './traveler.css';

type Crowd = 'low' | 'mid';

// label dan warna sama dengan pita kepadatan di aplikasi
const CROWD_LABEL: Record<Crowd, string> = { low: 'Lengang', mid: 'Cukup Ramai' };

type Place = { name: string; city: string; image: string; rating: string; price: string };

const PLACES = {
  pahawang: { name: 'Pulau Pahawang', city: 'Pesawaran', image: 'pulau_pahawang', rating: '4.8', price: 'Rp 150.000' },
  siger: { name: 'Menara Siger', city: 'Lampung Selatan', image: 'menara_siger', rating: '4.6', price: 'Rp 10.000' },
  klara: { name: 'Pantai Klara', city: 'Pesawaran', image: 'pantai_klara', rating: '4.6', price: 'Rp 15.000' },
  mutun: { name: 'Pantai Mutun', city: 'Pesawaran', image: 'pantai_mutun', rating: '4.4', price: 'Rp 25.000' },
} satisfies Record<string, Place>;

const photo = (place: Place) => `/wisatawan/${place.image}.webp`;

function TabBar({ active }: { active: string }) {
  const item = (label: string, Icon: LucideIcon) => (
    <span className={active === label ? 'on' : ''}>
      <Icon size={17} />
      {label}
    </span>
  );
  return (
    <div className="tv-tabbar">
      {item('Beranda', Home)}
      {item('Tiket', Ticket)}
      <b><Plus size={20} /></b>
      {item('Rencana', Backpack)}
      {item('Profil', User)}
    </div>
  );
}

function ScreenTitle({ children }: { children: ReactNode }) {
  return (
    <div className="tv-title">
      <ChevronLeft size={17} />
      <strong>{children}</strong>
    </div>
  );
}

function ItineraryScreen() {
  const stops: [Place, string, string, Crowd][] = [
    [PLACES.mutun, '08.00 - 10.00', '2 jam', 'low'],
    [PLACES.klara, '10.45 - 12.45', '2 jam', 'mid'],
    [PLACES.pahawang, '13.30 - 16.30', '3 jam', 'low'],
  ];
  return (
    <>
      <ScreenTitle>Liburan ke Pesawaran</ScreenTitle>
      <div className="tv-days"><span className="on">Hari 1</span><span>Hari 2</span></div>
      <p className="tv-note">Disusun AI dari prediksi kepadatan &amp; rute</p>
      <div className="tv-stops">
        {stops.map(([p, time, duration, crowd]) => (
          <div key={p.name} className="tv-stop">
            <div className="tv-stop-info">
              <img src={photo(p)} alt="" />
              <div>
                <strong>{p.name}</strong>
                <small className="star"><Star size={10} /> {p.rating}</small>
                <small><MapPin size={10} /> {p.city}</small>
              </div>
              <em className={`tv-crowd ${crowd}`}>{CROWD_LABEL[crowd]}</em>
            </div>
            <div className="tv-time"><span>{time}</span><span>{duration}</span></div>
          </div>
        ))}
      </div>
      <TabBar active="Rencana" />
    </>
  );
}

function TicketScreen() {
  const p = PLACES.siger;
  return (
    <>
      <ScreenTitle>Tiket</ScreenTitle>
      <div className="tv-ticket">
        <img src={photo(p)} alt="" />
        <div className="tv-ticket-body">
          <strong>{p.name}</strong>
          <small><MapPin size={10} /> {p.city}</small>
          <dl>
            <div><dt>Jumlah</dt><dd>2 tiket</dd></div>
            <div><dt>Total</dt><dd>Rp 20.000</dd></div>
          </dl>
        </div>
        <div className="tv-ticket-qr">
          <QrCode size={104} strokeWidth={1.4} />
          <small>Tunjukkan QR ini di gerbang masuk</small>
        </div>
      </div>
      <TabBar active="Tiket" />
    </>
  );
}

// image: nama file di public/slidegambar (738 x 1600); screen: ilustrasi untuk yang belum punya gambar
type Feature = { title: string; note: string } & ({ image: string } | { screen: () => JSX.Element });

const REAL = 'Tampilan aplikasi Xploria.';
const SAMPLE = 'Ilustrasi tampilan. Data di dalamnya hanya contoh.';

const FEATURES: Feature[] = [
  {
    title: 'Rekomendasi destinasi',
    note: REAL,
    image: 'beranda.png',
  },
  {
    title: 'Itinerary disusun AI',
    note: SAMPLE,
    screen: ItineraryScreen,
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
    note: SAMPLE,
    screen: TicketScreen,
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
            {FEATURES.map((f) => <li key={f.title}>{f.title}</li>)}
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
                      {'image' in f ? <img className="tv-shot" src={`/slidegambar/${f.image}`} alt="" draggable={false} /> : <f.screen />}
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
