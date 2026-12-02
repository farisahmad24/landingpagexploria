import { useEffect, useState, type ReactNode } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  FileBarChart,
  History,
  Info,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Printer,
  QrCode,
  Receipt,
  Search,
  Share2,
  Tag,
  Ticket,
  TrendingDown,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { DashboardPage, ProfilePage, ReportPage, ReviewPage, StaffPage, TicketPage } from './pages';
import './app.css';

export type AppRoute = 'dashboard' | 'profil' | 'tiket' | 'ulasan' | 'laporan' | 'staff';

const ROUTES: AppRoute[] = ['dashboard', 'profil', 'tiket', 'ulasan', 'laporan', 'staff'];

export function routeFromHash(hash: string): AppRoute {
  const name = hash.replace(/^#\/app\/?/, '').split('/')[0] as AppRoute;
  return ROUTES.includes(name) ? name : 'dashboard';
}

type SubItem = { label: string; icon: LucideIcon };

type NavItem = {
  key: string;
  route: AppRoute;
  label: string;
  icon: LucideIcon;
  children?: SubItem[];
};

// Urutan dan isi menu mengikuti sidebar web Xploria
const NAV: NavItem[] = [
  { key: 'dashboard', route: 'dashboard', label: 'Dasbor', icon: LayoutDashboard },
  {
    key: 'tiket',
    route: 'tiket',
    label: 'Tiketing & Transaksi',
    icon: Ticket,
    children: [
      { label: 'Mengelola Tiket', icon: Wrench },
      { label: 'Kategori Tiket', icon: Layers },
      { label: 'Penjualan / Pesan', icon: Tag },
      { label: 'Validasi Tiket', icon: QrCode },
      { label: 'Riwayat Penjualan', icon: History },
      { label: 'Rekap & Close Order', icon: Receipt },
      { label: 'Kalender Jadwal Mendatang', icon: CalendarDays },
    ],
  },
  {
    key: 'laporan',
    route: 'laporan',
    label: 'Manajemen Data & laporan',
    icon: FileBarChart,
    children: [
      { label: 'Kategori Pengunjung', icon: Users },
      { label: 'Laporan Keuangan', icon: Wallet },
      { label: 'Pembagian Hasil', icon: Share2 },
      { label: 'Pengeluaran Operasional', icon: TrendingDown },
      { label: 'Penjualan Tiket', icon: Ticket },
      { label: 'Cetak Laporan', icon: Printer },
    ],
  },
  { key: 'profil', route: 'profil', label: 'Profil Destinasi Wisata', icon: Info },
  { key: 'ulasan', route: 'ulasan', label: 'Ulasan & Pengaduan', icon: MessageCircle },
  { key: 'staff', route: 'staff', label: 'Manajemen Akun Staff', icon: Users },
];

// Sub-menu yang sedang aktif per halaman
const ACTIVE_SUB: Record<string, string> = { tiket: 'Penjualan / Pesan', laporan: 'Laporan Keuangan' };

const PAGE_HASH: Record<AppRoute, string> = {
  dashboard: '#/app/dashboard',
  profil: '#/app/profil',
  tiket: '#/app/tiket',
  ulasan: '#/app/ulasan',
  laporan: '#/app/laporan',
  staff: '#/app/staff',
};

export default function XploriaApp({ hash }: { hash: string }) {
  const route = routeFromHash(hash);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [route]);

  const pages: Record<AppRoute, ReactNode> = {
    dashboard: <DashboardPage />,
    profil: <ProfilePage />,
    tiket: <TicketPage />,
    ulasan: <ReviewPage />,
    laporan: <ReportPage />,
    staff: <StaffPage />,
  };

  return (
    <div className="ap-root">
      <Sidebar route={route} open={menuOpen} />
      {menuOpen && <div className="ap-scrim" onClick={() => setMenuOpen(false)} />}
      <div className="ap-main">
        <header className="ap-header">
          <button className="ap-icon-btn ap-menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-label="Buka menu">
            <Menu size={20} />
          </button>
          <div className="ap-search">
            <Search size={16} />
            <input placeholder="Cari menu, tiket, atau nama pengunjung..." />
          </div>
          <button className="ap-icon-btn ap-bell" aria-label="Notifikasi">
            <Bell size={18} />
            <span>4</span>
          </button>
          <div className="ap-user">
            <span className="ap-avatar">MW</span>
            <div>
              <strong>Manajer Wisata 1</strong>
              <small>Manajer</small>
            </div>
          </div>
        </header>
        <main className="ap-content">{pages[route]}</main>
      </div>
    </div>
  );
}

export function Sidebar({ route, open }: { route: AppRoute; open: boolean }) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const [activeSub, setActiveSub] = useState<Record<string, string>>(ACTIVE_SUB);

  return (
    <aside className={open ? 'ap-side open' : 'ap-side'}>
      <a className="ap-brand" href="#beranda">
        <img src="/logo.svg" alt="Xploria" />
        <small>Pemesanan Tiket Wisata</small>
      </a>

      <nav className="ap-nav">
        {NAV.map((item) => {
          const active = item.route === route;
          const Icon = item.icon;

          if (!item.children) {
            return (
              <a key={item.key} className={active ? 'ap-nav-item active' : 'ap-nav-item'} href={PAGE_HASH[item.route]}>
                <Icon size={18} />
                <span>{item.label}</span>
              </a>
            );
          }

          const isOpen = toggled[item.key] ?? active;
          return (
            <div key={item.key} className="ap-nav-group">
              <button
                className={active ? 'ap-nav-item active' : 'ap-nav-item'}
                onClick={() => setToggled((t) => ({ ...t, [item.key]: !isOpen }))}
                aria-expanded={isOpen}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {isOpen ? <ChevronUp size={16} className="chev" /> : <ChevronDown size={16} className="chev" />}
              </button>
              {isOpen && (
                <div className="ap-sub">
                  {item.children.map((c) => {
                    const CIcon = c.icon;
                    const on = activeSub[item.route] === c.label;
                    return (
                      <a
                        key={c.label}
                        className={on ? 'ap-sub-link active' : 'ap-sub-link'}
                        href={PAGE_HASH[item.route]}
                        onClick={() => setActiveSub((s) => ({ ...s, [item.route]: c.label }))}
                      >
                        <CIcon size={15} />
                        {c.label}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="ap-side-foot">
        <div className="ap-site"><i />Xploria Wisata Aktif</div>
        <div className="ap-role">
          <small>ROLE PENGGUNA AKTIF</small>
          <strong>MANAJER</strong>
        </div>
        <a className="ap-logout" href="#beranda">
          <LogOut size={16} /> Logout Sesi
        </a>
      </div>
    </aside>
  );
}
