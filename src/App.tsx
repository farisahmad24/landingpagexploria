import { useEffect, useState } from 'react';
import XploriaApp from './app/XploriaApp';
import { AppPreviewSection } from './app/AppPreview';
import { DOWNLOAD_HASH, DownloadPage } from './app/DownloadPage';
import { RatingSection } from './app/RatingSection';
import { TravelerSection } from './app/TravelerSection';
import { TiltCard } from './app/TiltCard';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  FileBarChart,
  FileSearch,
  History,
  Info,
  LayoutDashboard,
  Instagram,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  QrCode,
  Smartphone,
  Ticket,
  Users,
  X,
  Youtube,
  type LucideIcon,
} from 'lucide-react';

type RoleKey = 'manager' | 'admin' | 'cashier';

type RoleMenuItem = { label: string; icon: LucideIcon };

const roleFeatures: Record<
  RoleKey,
  {
    label: string;
    menuTitle: string;
    menus: RoleMenuItem[];
    title: string;
    description: string;
    points: string[];
  }
> = {
  manager: {
    label: 'Manajer',
    menuTitle: 'Menu Manajer',
    menus: [
      { label: 'Dasbor', icon: LayoutDashboard },
      { label: 'Tiketing & Transaksi', icon: Ticket },
      { label: 'Manajemen Data & Laporan', icon: FileBarChart },
      { label: 'Profil Destinasi Wisata', icon: Info },
      { label: 'Ulasan & Pengaduan', icon: MessageCircle },
      { label: 'Manajemen Akun Staff', icon: Users },
    ],
    title: 'Kendalikan seluruh operasional dari satu tempat.',
    description: 'Dapatkan gambaran lengkap tentang penjualan, pengunjung, keuangan, pembagian hasil, hingga kinerja tim dalam satu dasbor Xploria.',
    points: [
      'Dasbor KPI destinasi, grafik aktivitas & rekap harian',
      'Tiketing, laporan keuangan, pengeluaran & pembagian hasil',
      'Profil destinasi wisata, ulasan & manajemen akun staff',
    ],
  },
  admin: {
    label: 'Admin',
    menuTitle: 'Menu Admin',
    menus: [
      { label: 'Dasbor', icon: LayoutDashboard },
      { label: 'Tiketing & Transaksi', icon: Ticket },
      { label: 'Manajemen Data & Laporan', icon: FileBarChart },
      { label: 'Profil Destinasi Wisata', icon: Info },
      { label: 'Ulasan & Pengaduan', icon: MessageCircle },
    ],
    title: 'Kelola tiket dan laporan harian lebih teratur.',
    description: 'Selesaikan pekerjaan administrasi tiket, laporan keuangan, dan informasi destinasi dengan alur yang lebih cepat dan rapi.',
    points: [
      'Mengelola tiket, kategori tiket & rekap close order',
      'Laporan keuangan, pengeluaran operasional & cetak laporan',
      'Profil destinasi wisata & ulasan pengaduan pengunjung',
    ],
  },
  cashier: {
    label: 'Kasir / Loket',
    menuTitle: 'Menu Kasir / Loket Tiket',
    menus: [
      { label: 'Dasbor', icon: LayoutDashboard },
      { label: 'Penjualan Tiket', icon: Ticket },
      { label: 'Riwayat Penjualan', icon: History },
      { label: 'Validasi Tiket', icon: QrCode },
      { label: 'Kalender Jadwal Mendatang', icon: CalendarDays },
      { label: 'Laporan Keuangan & Rekapitulasi', icon: FileSearch },
    ],
    title: 'Layani pengunjung lebih cepat di gerbang.',
    description: 'Proses penjualan tiket loket, validasi QR gerbang, jadwal kunjungan, dan rekapitulasi kasir dalam satu alur sederhana.',
    points: [
      'Penjualan tiket loket & riwayat penjualan',
      'Validasi tiket QR / manual di gerbang masuk',
      'Kalender jadwal mendatang & rekapitulasi kasir',
    ],
  },
};

// keep in sync with public/qr-daftar.svg, which encodes this address
const REGISTER_URL = 'https://xploria-fe.vercel.app/';

const navItems = [
  // urutan harus sama dengan urutan section di halaman
  ['beranda', 'Beranda'],
  ['fitur', 'Fitur'],
  ['peran', 'Untuk siapa?'],
  ['aplikasi', 'Lihat tampilan'],
  ['cara-kerja', 'Cara kerja'],
  ['wisatawan', 'Wisatawan'],
  ['penilaian', 'Cerita pengguna'],
];

function MarketingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<RoleKey>('manager');
  const [previewIndex, setPreviewIndex] = useState(0);
  const [activeSection, setActiveSection] = useState('beranda');
  const role = roleFeatures[activeRole];

  useEffect(() => {
    const onScroll = () => {
      let current = 'beranda';
      document.querySelectorAll<HTMLElement>('.marketing-site main [id]').forEach((el) => {
        if (navItems.some(([id]) => id === el.id) && el.getBoundingClientRect().top <= 140) current = el.id;
      });
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // kembali dari halaman lain (mis. #/unduh): section baru ada setelah halaman ini tampil
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (navItems.some(([key]) => key === id)) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const goTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="marketing-site">
      <header className="marketing-header">
        <a className="marketing-brand" href="#beranda"><img className="brand-logo" src="/logo.svg" alt="Xploria" /></a>
        <nav className={menuOpen ? 'marketing-nav open' : 'marketing-nav'}>{navItems.map(([id, label]) => <button key={id} className={activeSection === id ? 'active' : ''} onClick={() => goTo(id)}>{label}</button>)}<a className="marketing-button nav-cta" href={REGISTER_URL} target="_blank" rel="noopener noreferrer">Daftarkan wisata <ArrowRight size={15} /></a></nav>
        <div className="marketing-actions"><a className="marketing-button small" href="https://xploria-fe.vercel.app/" target="_blank" rel="noopener noreferrer">Daftarkan wisata <ArrowRight size={15} /></a></div>
        <button className="marketing-menu" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} aria-expanded={menuOpen}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
      </header>

      <main>
        <section className="marketing-hero" id="beranda"><div className="hero-content"><div className="marketing-eyebrow"> </div><h1>Kelola destinasi.<br /><em>Tumbuhkan kunjungan.</em></h1><p>Platform terpadu untuk mengelola tiket, transaksi, validasi gerbang, laporan, dan tim operasional destinasi wisata Anda.</p><div className="hero-buttons"><button className="outline-button" onClick={() => goTo('fitur')}>Jelajahi fitur <ArrowRight size={16} /></button><button className="outline-button" onClick={() => goTo('wisatawan')}>Aplikasi wisatawan <Smartphone size={16} /></button></div><div className="hero-proof"><div className="proof-avatars"><span>BN</span><span>TP</span><span>KA</span><span>+</span></div><div><strong>Dipakai oleh 80+ destinasi</strong><small>untuk operasional yang lebih siap</small></div></div></div><TiltCard className="hero-dashboard"><img src="/slide_gambar/dashboard.png" alt="Tampilan dasbor aplikasi Xploria" width={1920} height={1080} /></TiltCard></section>


        <section className="features-section" id="fitur"><div className="section-intro"><span className="section-label"></span><h2>Operasional rapi,<br /><em>pengunjung happy.</em></h2><p>Xploria membantu tim destinasi bekerja lebih terarah, dari penjualan tiket pertama hingga laporan akhir hari.</p></div><div className="feature-cards"><article><span className="feature-icon blue"><Ticket size={21} /></span><h3>Ticketing terpusat</h3><p>Kelola jenis tiket, harga, kategori, dan seluruh transaksi dalam satu alur yang mudah dipahami.</p><a href="#peran">Pelajari fitur <ArrowRight size={14} /></a></article><article><span className="feature-icon peach"><QrCode size={21} /></span><h3>Validasi gerbang cepat</h3><p>Scan QR tiket pengunjung di gerbang dan pastikan setiap kunjungan tercatat secara akurat.</p><a href="#peran">Pelajari fitur <ArrowRight size={14} /></a></article><article><span className="feature-icon green"><BarChart3 size={21} /></span><h3>Laporan lebih bermakna</h3><p>Ubah data operasional menjadi insight untuk mengambil keputusan yang lebih baik.</p><a href="#peran">Pelajari fitur <ArrowRight size={14} /></a></article></div></section>

        <section className="roles-section" id="peran"><div className="roles-visual"><TiltCard className="role-window" max={9}><div className="role-window-header"><span>{role.menuTitle}</span><span>...</span></div>{role.menus.map((item, idx) => { const MenuIcon = item.icon; return (<div key={`${activeRole}-${item.label}`} className={idx === 0 ? 'role-menu-item active' : 'role-menu-item'} style={{ animationDelay: `${idx * 60}ms` }}><MenuIcon size={16} /> {item.label}</div>); })}</TiltCard></div><div className="roles-content"><span className="section-label"></span><h2>Setiap peran punya<br /><em>ruang untuk bekerja.</em></h2><p>Satu sistem yang menyesuaikan kebutuhan setiap orang di destinasi Anda.</p><div className="role-tabs">{(Object.keys(roleFeatures) as RoleKey[]).map((key) => <button key={key} className={activeRole === key ? 'role-tab active' : 'role-tab'} onClick={() => setActiveRole(key)}>{roleFeatures[key].label}</button>)}</div><div className="role-detail"><h3>{role.title}</h3><p>{role.description}</p><ul>{role.points.map((point) => <li key={point}><span><Check size={13} /></span>{point}</li>)}</ul></div></div></section>

        <AppPreviewSection index={previewIndex} onIndexChange={setPreviewIndex} />

        <section className="process-section" id="cara-kerja"><div className="section-centered"><h2>Dari daftar sampai siap<br /><em>melayani pengunjung.</em></h2></div><div className="process-grid"><div className="process-card"><span>01</span><strong>Daftarkan destinasi</strong><p>Lengkapi profil tempat wisata dan kebutuhan operasional Anda.</p></div><div className="process-line" /><div className="process-card"><span>02</span><strong>Atur sistem tiket</strong><p>Sesuaikan kategori tiket, jadwal, harga, dan akses tim.</p></div><div className="process-line" /><div className="process-card"><span>03</span><strong>Mulai berkembang</strong><p>Pantau performa dan berikan pengalaman terbaik bagi pengunjung.</p></div></div></section>

        <TravelerSection registerUrl={REGISTER_URL} />

        <RatingSection />

      </main>

      <footer className="marketing-footer">
        <div className="footer-brand">
          <a className="marketing-brand" href="#beranda"><img className="brand-logo" src="/logo.svg" alt="Xploria" /></a>
          <p>Platform operasional terpadu untuk pengelolaan tiket, validasi gerbang, dan laporan destinasi wisata.</p>
          <div className="footer-badges">
            <span>80+ Destinasi</span>
            <span>QR Check-In</span>
            <span>Multi-Peran</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>NAVIGASI</h4>
          <div className="footer-links">
            <a href="#beranda">Beranda</a>
            <a href="#fitur">Fitur</a>
            <a href="#peran">Untuk siapa?</a>
            <a href="#aplikasi">Lihat tampilan</a>
            <a href="#cara-kerja">Cara kerja</a>
            <a href="#wisatawan">Aplikasi wisatawan</a>
            <a href="#penilaian">Cerita pengguna</a>
          </div>
        </div>

        <div className="footer-col">
          <h4>SOLUSI PERAN</h4>
          <div className="footer-links">
            <a href="#peran" onClick={() => setActiveRole('manager')}>Dasbor Manajer</a>
            <a href="#peran" onClick={() => setActiveRole('admin')}>Admin Operasional</a>
            <a href="#peran" onClick={() => setActiveRole('cashier')}>Kasir &amp; Loket Tiket</a>
            <a href="#daftar">Pendaftaran Mitra</a>
          </div>
        </div>

        <div className="footer-col footer-contact">
          <h4>HUBUNGI KAMI</h4>
          <div className="footer-contact-list">
            <a href="mailto:xploriauyuyuy@gmail.com"><Mail size={18} /><strong>xploriauyuyuy@gmail.com</strong></a>
            <a href="https://www.instagram.com/cerita_xploria/" target="_blank" rel="noopener noreferrer" aria-label="Instagram Xploria, @cerita_xploria"><Instagram size={18} /><strong>@cerita_xploria</strong></a>
            <a href="https://www.youtube.com/@XploriaUyuyuy" target="_blank" rel="noopener noreferrer" aria-label="YouTube Xploria, Cerita_Xploria"><Youtube size={18} /><strong>Cerita_Xploria</strong></a>
           
            <div><MapPin size={18} /><small>POLINELA • Teknologi Rekayasa Perangkat Lunak</small></div>
          </div>
          <a className="footer-cta" href={REGISTER_URL} target="_blank" rel="noopener noreferrer">
            Daftarkan wisata <ArrowRight size={14} />
          </a>
        </div>

        <div className="footer-bottom">
          <span>© 2026 Xploria Tourism Network. Seluruh hak dilindungi.</span>
          <span>Privasi <i /> Ketentuan layanan</span>
        </div>
      </footer>
    </div>
  );
}

function App() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  if (hash.startsWith('#/app')) return <XploriaApp hash={hash} />;
  if (hash === DOWNLOAD_HASH) return <DownloadPage />;
  return <MarketingPage />;
}

export default App;
