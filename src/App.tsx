import { useEffect, useState } from 'react';
import XploriaApp from './app/XploriaApp';
import { AppPreviewSection } from './app/AppPreview';
import { RatingSection } from './app/RatingSection';
import {
  ArrowRight,
  BarChart3,
  Check,
  ClipboardCheck,
  FileBarChart,
  LayoutDashboard,
  Menu,
  MonitorSmartphone,
  QrCode,
  ShieldCheck,
  Ticket,
  Users,
  Wallet,
  X,
  Zap,
  Bell,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Search,
  Info,
  MessageCircle,
} from 'lucide-react';

type RoleKey = 'manager' | 'admin' | 'cashier';

const roleFeatures: Record<RoleKey, { label: string; title: string; description: string; points: string[] }> = {
  manager: { label: 'Manajer', title: 'Kendalikan seluruh operasional dari satu tempat.', description: 'Dapatkan gambaran lengkap tentang penjualan, pengunjung, keuangan, hingga kinerja tim tanpa berpindah-pindah aplikasi.', points: ['Ringkasan KPI destinasi real-time', 'Laporan pendapatan dan pembagian hasil', 'Manajemen staff dan akses pengguna'] },
  admin: { label: 'Admin', title: 'Kelola tiket dan laporan harian lebih teratur.', description: 'Selesaikan pekerjaan administrasi dengan alur yang lebih cepat, rapi, dan mudah dipantau.', points: ['Kelola produk dan kategori tiket', 'Riwayat transaksi terpusat', 'Laporan operasional siap cetak'] },
  cashier: { label: 'Kasir / Loket', title: 'Layani pengunjung lebih cepat di gerbang.', description: 'Buat transaksi, validasi tiket, dan lihat rekap kasir dengan alur yang sederhana.', points: ['Penjualan tiket di loket', 'Scan QR untuk validasi tiket', 'Rekap shift dan tutup kasir'] },
};

const calendarHighlights: Record<number, string> = { 11: 'dot', 14: 'dot', 16: 'dot', 20: 'dot', 25: 'dot', 26: 'on', 29: 'ring' };
const dashCalendar = [
  ...[26, 27, 28, 29, 30, 31].map((d) => ({ d, cls: 'mu' })),
  ...Array.from({ length: 30 }, (_, i) => ({ d: i + 1, cls: calendarHighlights[i + 1] ?? '' })),
  ...[1, 2, 3, 4, 5, 6].map((d) => ({ d, cls: 'mu' })),
];
const dashWeekdays = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];
const sparkline = 'M0,22 Q8,8 16,18 T32,12 T48,20 T64,8 T80,14';

// keep in sync with public/qr-daftar.svg, which encodes this address
const REGISTER_URL = 'https://xploria-fe.vercel.app/';

const navItems = [
  ['beranda', 'Beranda'],
  ['fitur', 'Fitur'],
  ['aplikasi', 'Lihat tampilan'],
  ['cara-kerja', 'Cara kerja'],
  ['peran', 'Untuk siapa?'],
  ['cerita', 'Cerita pengguna'],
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

  const goTo = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="marketing-site">
      <header className="marketing-header">
        <a className="marketing-brand" href="#beranda"><img className="brand-logo" src="/logo.svg" alt="Ploria" /></a>
        <nav className={menuOpen ? 'marketing-nav open' : 'marketing-nav'}>{navItems.map(([id, label]) => <button key={id} className={activeSection === id ? 'active' : ''} onClick={() => goTo(id)}>{label}</button>)}</nav>
        <div className="marketing-actions"><a className="marketing-button small" href="https://xploria-fe.vercel.app/" target="_blank" rel="noopener noreferrer">Daftarkan wisata <ArrowRight size={15} /></a></div>
        <button className="marketing-menu" onClick={() => setMenuOpen((open) => !open)} aria-label="Buka menu">{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
      </header>

      <main>
        <section className="marketing-hero" id="beranda"><div className="hero-content"><div className="marketing-eyebrow"><span className="eyebrow-dot" /> SISTEM OPERASIONAL DESTINASI WISATA</div><h1>Kelola destinasi.<br /><em>Tumbuhkan kunjungan.</em></h1><p>Platform terpadu untuk mengelola tiket, transaksi, validasi gerbang, laporan, dan tim operasional destinasi wisata Anda.</p><div className="hero-buttons"><button className="outline-button" onClick={() => goTo('fitur')}>Jelajahi fitur <ArrowRight size={16} /></button></div><div className="hero-proof"><div className="proof-avatars"><span>BN</span><span>TP</span><span>KA</span><span>+</span></div><div><strong>Dipakai oleh 80+ destinasi</strong><small>untuk operasional yang lebih siap</small></div></div></div><div className="hero-dashboard"><div className="dash-root">
<aside className="dash-side">
<div className="dash-brand"><img src="/logo.svg" alt="Ploria" /><small>Pemesanan Tiket Wisata</small></div>
<div className="dash-nav active"><LayoutDashboard size={11} />Dasbor</div>
<div className="dash-nav"><Ticket size={11} />Tiketing &amp; Transaksi<ChevronDown size={9} className="dash-chev" /></div>
<div className="dash-nav"><FileBarChart size={11} />Manajemen Data &amp; laporan<ChevronDown size={9} className="dash-chev" /></div>
<div className="dash-nav"><Info size={11} />Profil Destinasi Wisata</div>
<div className="dash-nav"><MessageCircle size={11} />Ulasan &amp; Pengaduan</div>
<div className="dash-nav"><Users size={11} />Manajemen Akun Staff</div>
<div className="dash-site"><i />pantai kapuk</div>
<div className="dash-foot"><small>ROLE PENGGUNA AKTIF</small><strong>MANAJER</strong></div>
<div className="dash-logout"><LogOut size={8} /> Logout Sesi</div>
</aside>
<div className="dash-main">
<div className="dash-top"><span className="dash-burger"><Menu size={10} /></span><div className="dash-search"><Search size={9} />Cari menu, tiket, atau nama pengunjung...</div><span className="dash-bell"><Bell size={10} /><b>2</b></span><div className="dash-user"><span className="dash-avatar">FA</span><div><strong>faris</strong><small>Manajer • pantai kapuk</small></div></div></div>
<div className="dash-title"><div><h4>Dasbor Overview</h4><p>Ringkasan statistik pengunjung, transaksi penjualan tiket, dan operasional wisata.</p></div><span className="dash-status"><i />Sistem Operasional Aktif</span></div>
<div className="dash-kpis">
<div className="dash-kpi k1"><span className="dash-ic"><Ticket size={10} /></span><small>Total Tiket Terjual</small><strong>0</strong><em>+12%</em><svg viewBox="0 0 80 30"><path d={sparkline} /></svg></div>
<div className="dash-kpi k2"><span className="dash-ic"><Check size={10} /></span><small>Tiket Tervalidasi Masuk</small><strong>0</strong><em>+15%</em><svg viewBox="0 0 80 30"><path d={sparkline} /></svg></div>
<div className="dash-kpi k3"><span className="dash-ic"><Users size={10} /></span><small>Pengunjung Hari Ini</small><strong>0</strong><em>+18%</em><svg viewBox="0 0 80 30"><path d={sparkline} /></svg></div>
<div className="dash-kpi k4"><span className="dash-ic"><Wallet size={10} /></span><small>Pendapatan Tiket</small><strong>Rp 0</strong><em>+20%</em><svg viewBox="0 0 80 30"><path d={sparkline} /></svg></div>
</div>
<div className="dash-grid">
<div className="dash-card">
<div className="dash-card-head"><span className="dash-card-ic"><BarChart3 size={9} /></span><div><h5>Ringkasan Aktivitas</h5><small>Rata-rata 1.383 pengunjung per hari</small></div><span className="dash-select">7 Hari Terakhir <ChevronDown size={7} /></span></div>
<svg className="dash-chart" viewBox="0 0 300 110" preserveAspectRatio="none">
<defs><linearGradient id="dashFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0079ea" stopOpacity=".22" /><stop offset="1" stopColor="#0079ea" stopOpacity="0" /></linearGradient></defs>
<path d="M0,95 C30,90 40,35 60,35 S90,88 110,85 S140,30 170,35 S200,42 230,28 S270,20 300,8 L300,110 L0,110 Z" fill="url(#dashFill)" />
<path d="M0,95 C30,90 40,35 60,35 S90,88 110,85 S140,30 170,35 S200,42 230,28 S270,20 300,8" fill="none" stroke="#0079ea" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
</svg>
<div className="dash-guide" />
<div className="dash-tip"><small>Rab</small><strong>1.000 Pengunjung</strong></div>
<div className="dash-xaxis">{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => <span key={x}>{x}</span>)}</div>
</div>
<div className="dash-card">
<div className="dash-card-head"><span className="dash-card-ic"><Calendar size={9} /></span><div><h5>November 2026</h5><small>Kalender mendatang Kasir</small></div><span className="dash-arrows"><ChevronLeft size={8} /><ChevronRight size={8} /></span></div>
<div className="dash-cal">{dashWeekdays.map((w) => <span key={w} className={w === 'SAB' || w === 'MIN' ? 'hd red' : 'hd'}>{w}</span>)}{dashCalendar.map((c, i) => <span key={i} className={c.cls}>{c.d}</span>)}</div>
</div>
</div>
</div>
</div></div>
<div className="floating-card card-two"><span><Zap size={16} /></span><div><strong>Lebih efisien</strong><small>Hemat waktu operasional</small></div></div></section>


        <AppPreviewSection index={previewIndex} onIndexChange={setPreviewIndex} />

        <section className="features-section" id="fitur"><div className="section-intro"><span className="section-label">SATU PLATFORM, SEMUA KEBUTUHAN</span><h2>Operasional rapi,<br /><em>pengunjung happy.</em></h2><p>Ploria membantu tim destinasi bekerja lebih terarah, dari penjualan tiket pertama hingga laporan akhir hari.</p></div><div className="feature-cards"><article><span className="feature-icon blue"><Ticket size={21} /></span><h3>Ticketing terpusat</h3><p>Kelola jenis tiket, harga, kategori, dan seluruh transaksi dalam satu alur yang mudah dipahami.</p><a href="#peran">Pelajari fitur <ArrowRight size={14} /></a></article><article><span className="feature-icon peach"><QrCode size={21} /></span><h3>Validasi gerbang cepat</h3><p>Scan QR tiket pengunjung di gerbang dan pastikan setiap kunjungan tercatat secara akurat.</p><a href="#peran">Pelajari fitur <ArrowRight size={14} /></a></article><article><span className="feature-icon green"><BarChart3 size={21} /></span><h3>Laporan lebih bermakna</h3><p>Ubah data operasional menjadi insight untuk mengambil keputusan yang lebih baik.</p><a href="#peran">Pelajari fitur <ArrowRight size={14} /></a></article></div></section>

        <section className="roles-section" id="peran"><div className="roles-visual"><div className="role-window"><div className="role-window-header"><span>Menu operasional</span><span>...</span></div><div className="role-menu-item active"><LayoutDashboard size={16} /> Ringkasan destinasi</div><div className="role-menu-item"><Ticket size={16} /> Kelola tiket</div><div className="role-menu-item"><ClipboardCheck size={16} /> Validasi tiket</div><div className="role-menu-item"><FileBarChart size={16} /> Laporan keuangan</div><div className="role-menu-item"><Users size={16} /> Akun staff</div></div><div className="role-stat"><span className="role-stat-icon"><MonitorSmartphone size={17} /></span><div><strong>Satu akun, banyak peran</strong><small>Kolaborasi lebih lancar</small></div></div></div><div className="roles-content"><span className="section-label">DIBUAT UNTUK TIM ANDA</span><h2>Setiap peran punya<br /><em>ruang untuk bekerja.</em></h2><p>Satu sistem yang menyesuaikan kebutuhan setiap orang di destinasi Anda.</p><div className="role-tabs">{(Object.keys(roleFeatures) as RoleKey[]).map((key) => <button key={key} className={activeRole === key ? 'role-tab active' : 'role-tab'} onClick={() => setActiveRole(key)}>{roleFeatures[key].label}</button>)}</div><div className="role-detail"><h3>{role.title}</h3><p>{role.description}</p><ul>{role.points.map((point) => <li key={point}><span><Check size={13} /></span>{point}</li>)}</ul></div></div></section>

        <section className="process-section" id="cara-kerja"><div className="section-centered"><span className="section-label">MULAI TANPA RIBET</span><h2>Dari daftar sampai siap<br /><em>melayani pengunjung.</em></h2></div><div className="process-grid"><div className="process-card"><span>01</span><strong>Daftarkan destinasi</strong><p>Lengkapi profil tempat wisata dan kebutuhan operasional Anda.</p></div><div className="process-line" /><div className="process-card"><span>02</span><strong>Atur sistem tiket</strong><p>Sesuaikan kategori tiket, jadwal, harga, dan akses tim.</p></div><div className="process-line" /><div className="process-card"><span>03</span><strong>Mulai berkembang</strong><p>Pantau performa dan berikan pengalaman terbaik bagi pengunjung.</p></div></div></section>

        <section className="testimonial-section" id="cerita"><div className="quote-symbol">“</div><blockquote>“Sebelum pakai Ploria, kami mengelola banyak hal secara manual. Sekarang tim bisa fokus melayani pengunjung karena semua data sudah lebih teratur.”</blockquote><div className="testimonial-author"><span>RN</span><div><strong>Raka Nugraha</strong><small>Manajer Operasional, Blue Nusa Park</small></div></div></section>

        <section className="join-section" id="daftar">
          <div className="join-inner">
            <div className="join-text">
              <span className="join-badge">DAFTAR AKUN</span>
              <h2>Satu platform untuk semua operasional wisata Anda. Yuk, daftar sekarang!</h2>
              <p>Buat akun Xploria dengan memindai QR code menggunakan kamera HP, atau klik tombol di bawah ini.</p>
              <a className="join-button" href={REGISTER_URL} target="_blank" rel="noopener noreferrer">Daftarkan akun <ArrowRight size={16} /></a>
            </div>
            <div className="join-phone">
              <div className="join-screen">
                <span className="join-island" />
                <img className="join-logo" src="/logo.svg" alt="Xploria" />
                <small>Pemesanan Tiket Wisata</small>
                <img className="join-qr" src="/qr-daftar.svg" alt="QR code menuju halaman pendaftaran akun" />
                <strong>Pindai untuk mendaftar</strong>
                <span className="join-wave" />
              </div>
            </div>
          </div>
        </section>

        <RatingSection />

      </main>

      <footer className="marketing-footer"><div className="footer-brand"><a className="marketing-brand" href="#beranda"><img className="brand-logo" src="/logo.svg" alt="Ploria" /></a><p>Platform operasional untuk destinasi wisata yang lebih siap.</p></div><div className="footer-links"><a href="#fitur">Fitur</a><a href="#cara-kerja">Cara kerja</a><a href="#peran">Untuk siapa?</a><a href="#cerita">Cerita pengguna</a></div><div className="footer-contact"><span>Hubungi kami</span><strong>halo@xploria.id</strong><small>Senin–Jumat, 09.00–17.00</small></div><div className="footer-bottom"><span>© 2025 Ploria. Seluruh hak dilindungi.</span><span>Privasi <i /> Ketentuan layanan</span></div></footer>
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
  return <MarketingPage />;
}

export default App;
