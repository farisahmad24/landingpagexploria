import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  History,
  MessageCircle,
  Ticket,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Printer,
  QrCode,
  Receipt,
  Save,
  Send,
  Shield,
  Star,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  Minus,
  Lock,
  Info,
} from 'lucide-react';
import {
  calendarEvents,
  ledger,
  reviews as initialReviews,
  staffMembers as initialStaff,
  ticketTypes,
  weeklyVisitors,
  type Review,
  type StaffMember,
} from './data';

// ---------- helpers ----------

function rupiah(n: number) {
  return 'Rp ' + (n < 0 ? '-' : '') + Math.abs(n).toLocaleString('id-ID');
}

function linePath(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return d;
}

function PageHead({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="ap-page-head">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children && <div className="ap-page-actions">{children}</div>}
    </div>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <span className="ap-stars" aria-label={`${value} dari 5 bintang`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={14} className={i <= value ? 'on' : ''} fill={i <= value ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

// ---------- Dashboard ----------

export function DashboardPage() {
  const kpis = [
    { cls: 'k1', icon: <Ticket size={20} />, label: 'Tiket Terjual Hari Ini', value: '13', trend: '+30% dari kemarin' },
    { cls: 'k2', icon: <Check size={20} />, label: 'Tiket Masuk Hari Ini', value: '5', trend: '+0% dari kemarin' },
    { cls: 'k3', icon: <Users size={20} />, label: 'Pengunjung Hari Ini', value: '10', trend: '+100% dari kemarin' },
    { cls: 'k4', icon: <Wallet size={20} />, label: 'Pendapatan Hari Ini', value: rupiah(598500), trend: '-9% dari kemarin' },
  ];

  const W = 600, H = 240, top = 20, bottom = 220;
  const maxV = 12;
  const pts: [number, number][] = weeklyVisitors.map((d, i) => [
    (i * W) / (weeklyVisitors.length - 1),
    bottom - (d.value / maxV) * (bottom - top),
  ]);
  const area = linePath(pts) + ` L${W},${bottom} L0,${bottom} Z`;

  // Kalender November 2026 (Senin di kolom pertama)
  const first = new Date(2026, 10, 1);
  const offset = (first.getDay() + 6) % 7;
  const prevDays = new Date(2026, 10, 0).getDate();
  const cells = Array.from({ length: 42 }, (_, i) => {
    const day = i - offset + 1;
    if (day < 1) return { d: prevDays + day, mu: true, cls: '' };
    if (day > 30) return { d: day - 30, mu: true, cls: '' };
    const cls = day === 29 ? 'today' : calendarEvents.includes(day) ? 'dot' : '';
    return { d: day, mu: false, cls };
  });

  return (
    <>
      <PageHead title="Dasbor Overview" subtitle="Ringkasan statistik pengunjung, transaksi penjualan tiket, dan operasional wisata.">
        <span className="ap-status"><i />Sistem Operasional Aktif</span>
      </PageHead>

      <div className="ap-kpi-grid">
        {kpis.map((k) => (
          <div key={k.label} className={`ap-kpi ${k.cls}`}>
            <span className="ap-kpi-ic">{k.icon}</span>
            <small>{k.label}</small>
            <strong>{k.value}</strong>
            <em>{k.trend}</em>
            <svg viewBox="0 0 80 30" aria-hidden><path d="M0,22 Q8,8 16,18 T32,12 T48,20 T64,8 T80,14" /></svg>
          </div>
        ))}
      </div>

      <div className="ap-two-col">
        <section className="ap-card ap-pad">
          <div className="ap-card-head">
            <span className="ap-card-ic"><BarChart3 size={18} /></span>
            <div>
              <h2>Ringkasan Aktivitas</h2>
              <small>Rata-rata 4 pengunjung per hari</small>
            </div>
            <span className="ap-select">7 Hari Terakhir <ChevronDown size={14} /></span>
          </div>
          <div className="ap-chart">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Grafik pengunjung 7 hari">
              <defs>
                <linearGradient id="apFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#0079ea" stopOpacity=".22" />
                  <stop offset="1" stopColor="#0079ea" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 3, 6, 9, 12].map((v) => {
                const y = bottom - (v / maxV) * (bottom - top);
                return <line key={v} x1="0" x2={W} y1={y} y2={y} className="ap-grid-line" />;
              })}
              <path d={area} fill="url(#apFill)" />
              <path d={linePath(pts)} fill="none" stroke="#0079ea" strokeWidth="3" vectorEffect="non-scaling-stroke" />
              {pts.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="5" className="ap-dot-pt" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <div className="ap-yaxis">{[12, 9, 6, 3, 0].map((v) => <span key={v}>{v.toLocaleString('id-ID')}</span>)}</div>
          </div>
          <div className="ap-xaxis">{weeklyVisitors.map((d) => <span key={d.day}>{d.day}</span>)}</div>
        </section>

        <section className="ap-card ap-pad">
          <div className="ap-card-head">
            <span className="ap-card-ic"><Calendar size={18} /></span>
            <div>
              <h2>November 2026</h2>
              <small>Kalender mendatang Kasir</small>
            </div>
            <span className="ap-arrows"><ChevronLeft size={16} /><ChevronRight size={16} /></span>
          </div>
          <div className="ap-cal">
            {['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'].map((w) => (
              <span key={w} className={`hd ${w === 'SAB' || w === 'MIN' ? 'red' : ''}`}>{w}</span>
            ))}
            {cells.map((c, i) => (
              <span key={i} className={`${c.mu ? 'mu' : ''} ${c.cls}`}>{c.d}</span>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

// ---------- Profil Destinasi ----------

const facilities = ['Toilet', 'Musala', 'Area parkir', 'Gazebo', 'Warung makan', 'Penyewaan alat', 'Pusat informasi', 'Akses kursi roda'];

export function ProfilePage() {
  const [saved, setSaved] = useState('');
  const [name, setName] = useState('Pantai Xploria Indah');
  const [category, setCategory] = useState('Pantai & Bahari');
  const [address, setAddress] = useState('Jl. Bahari Nusantara No. 88, Karang Indah, Kalianda, Kabupaten Lampung Selatan, Lampung');
  const [desc, setDesc] = useState('Pantai dengan pemandangan sunset, dermaga kayu, dan area keluarga yang tertata rapi.');
  const [activeFacilities, setActiveFacilities] = useState<string[]>(['Toilet', 'Area parkir', 'Gazebo', 'Warung makan']);

  const toggleFacility = (f: string) =>
    setActiveFacilities((list) => (list.includes(f) ? list.filter((x) => x !== f) : [...list, f]));

  return (
    <>
      <PageHead title="Kelola Profil & Informasi Wisata" subtitle="Perbarui data lengkap destinasi wisata mulai dari deskripsi, operasional, hingga fasilitas.">
        <button className="ap-btn primary" onClick={() => setSaved('Perubahan profil disimpan.')}><Save size={16} /> Simpan Perubahan</button>
      </PageHead>
      {saved && <div className="ap-notice">{saved}</div>}

      <section className="ap-card ap-pad">
        <div className="ap-card-head">
          <span className="ap-card-ic"><Lock size={18} /></span>
          <div>
            <h2>Data Resmi Tempat Wisata</h2>
            <small>Sudah diverifikasi. Perubahan perlu persetujuan Super Admin.</small>
          </div>
          <button className="ap-btn ghost" onClick={() => setSaved('Pengajuan perubahan dikirim ke Super Admin.')}><Pencil size={15} /> Ajukan Perubahan</button>
        </div>

        <div className="ap-form-grid">
          <label className="ap-field">
            <span>Nama tempat (objek wisata)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="ap-field">
            <span>Kategori</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Pantai & Bahari</option>
              <option>Taman Alam</option>
              <option>Budaya & Sejarah</option>
            </select>
          </label>
          <label className="ap-field wide">
            <span>Lokasi & alamat lengkap</span>
            <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>
          <label className="ap-field wide">
            <span>Deskripsi singkat</span>
            <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} />
          </label>
        </div>

        <div className="ap-map" role="img" aria-label="Peta lokasi (placeholder)">
          <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="800" height="300" fill="#e9f1f8" />
            <path d="M0,0 H260 Q300,120 250,300 H0 Z" fill="#a9d4ea" />
            <path d="M270,0 L300,300 M420,0 L380,300 M0,110 H800 M0,210 Q400,160 800,230" stroke="#fff" strokeWidth="14" fill="none" />
            <path d="M270,0 L300,300 M420,0 L380,300 M0,110 H800 M0,210 Q400,160 800,230" stroke="#d9e3ee" strokeWidth="4" fill="none" />
          </svg>
          <span className="ap-marker"><MapPin size={22} /></span>
          <div className="ap-map-zoom"><button aria-label="Perbesar"><Plus size={16} /></button><button aria-label="Perkecil"><Minus size={16} /></button></div>
          <small className="ap-map-note">Titik: -5.73810, 105.59120 • peta placeholder</small>
        </div>
      </section>

      <div className="ap-two-col">
        <section className="ap-card ap-pad">
          <h2 className="ap-h2">Fasilitas</h2>
          <p className="ap-muted">Pilih fasilitas yang tersedia di lokasi.</p>
          <div className="ap-chips">
            {facilities.map((f) => (
              <button key={f} className={activeFacilities.includes(f) ? 'ap-chip on' : 'ap-chip'} onClick={() => toggleFacility(f)}>
                {activeFacilities.includes(f) && <Check size={13} />} {f}
              </button>
            ))}
          </div>
        </section>

        <section className="ap-card ap-pad">
          <h2 className="ap-h2"><Clock size={16} /> Jam Operasional</h2>
          <table className="ap-mini-table">
            <tbody>
              <tr><td>Senin – Jumat</td><td>08.00 – 17.00</td></tr>
              <tr><td>Sabtu – Minggu</td><td>07.00 – 18.00</td></tr>
              <tr><td>Hari libur nasional</td><td>07.00 – 19.00</td></tr>
            </tbody>
          </table>
          <h2 className="ap-h2 mt"><Info size={16} /> Himbauan Pengunjung</h2>
          <p className="ap-muted">Dilarang membuang sampah sembarangan dan wajib menjaga kebersihan area pantai.</p>
        </section>
      </div>
    </>
  );
}

// ---------- Tiketing & Transaksi ----------

export function TicketPage() {
  const [txType, setTxType] = useState<'today' | 'upcoming'>('today');
  const [qty, setQty] = useState<Record<string, number>>({ dw: 0, ac: 0, fk: 0 });
  const [notice, setNotice] = useState('');

  const total = ticketTypes.reduce((sum, t) => sum + t.price * (qty[t.id] ?? 0), 0);
  const count = ticketTypes.reduce((sum, t) => sum + (qty[t.id] ?? 0), 0);
  const change = (id: string, d: number) => setQty((q) => ({ ...q, [id]: Math.max(0, (q[id] ?? 0) + d) }));

  return (
    <>
      <PageHead title="Pemesanan Tiket & Loket Transaksi" subtitle="Pusat pengelolaan kategori tiket, tarif wisata, transaksi loket, validasi gerbang, dan pembukaan sesi.">
        <span className="ap-status"><i />Petugas: Manajer Wisata 1</span>
      </PageHead>

      <section className="ap-card ap-pad ap-session">
        <span className="ap-session-ic"><Clock size={20} /></span>
        <div>
          <strong className="ap-green"><i /> SESI KASIR AKTIF (SESSION OPEN)</strong>
          <small>Kasir: <b>Manajer Wisata 1</b> • Buka sejak: 07:30 WIB</small>
        </div>
        <div className="ap-page-actions">
          <button className="ap-btn ghost"><History size={15} /> Riwayat Penjualan</button>
          <button className="ap-btn danger" onClick={() => setNotice('Kasir ditutup. Rekap sesi siap dicetak.')}><Lock size={15} /> Close Order (Tutup Kasir)</button>
        </div>
      </section>

      {notice && <div className="ap-notice">{notice}</div>}

      <section className="ap-card ap-pad">
        <p className="ap-eyebrow">PILIH TIPE TRANSAKSI PEMESANAN</p>
        <div className="ap-tx-grid">
          <button className={txType === 'today' ? 'ap-tx on' : 'ap-tx'} onClick={() => setTxType('today')}>
            <span className="ap-tx-ic"><Ticket size={20} /></span>
            <div>
              <strong>Pemesanan Hari ini <em>Langsung Aktif</em></strong>
              <small>Tanggal terkunci otomatis pada hari ini (29 November 2026). Tiket langsung siap dipindai di gerbang.</small>
            </div>
          </button>
          <button className={txType === 'upcoming' ? 'ap-tx on' : 'ap-tx'} onClick={() => setTxType('upcoming')}>
            <span className="ap-tx-ic"><Calendar size={20} /></span>
            <div>
              <strong>Pemesanan mendatang <em className="muted">Terjadwal</em></strong>
              <small>Pilih tanggal kunjungan di masa depan. Tiket berlaku mulai tanggal tersebut.</small>
            </div>
          </button>
        </div>
      </section>

      <div className="ap-two-col wide-left">
        <section className="ap-card ap-pad">
          <div className="ap-card-head">
            <span className="ap-card-ic"><Ticket size={20} /></span>
            <h2>Pilih Jumlah & Jenis Tiket</h2>
          </div>
          <div className="ap-ticket-grid">
            {ticketTypes.map((t) => (
              <div key={t.id} className="ap-ticket">
                <span className="ap-tag">{t.label}</span>
                <h3>{t.name}</h3>
                <small>{t.desc}</small>
                <strong className="ap-price">{rupiah(t.price)}</strong>
                <div className="ap-stepper">
                  <span>Jumlah</span>
                  <button onClick={() => change(t.id, -1)} aria-label="Kurangi"><Minus size={14} /></button>
                  <b>{qty[t.id] ?? 0}</b>
                  <button className="primary" onClick={() => change(t.id, 1)} aria-label="Tambah"><Plus size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="ap-card ap-pad">
          <div className="ap-card-head">
            <span className="ap-card-ic"><Receipt size={18} /></span>
            <h2>Ringkasan Pesanan</h2>
          </div>
          <div className="ap-summary-row"><span>Tipe transaksi</span><b>{txType === 'today' ? 'Hari ini' : 'Mendatang'}</b></div>
          {count === 0 ? (
            <p className="ap-muted">Belum ada tiket yang dipilih.</p>
          ) : (
            ticketTypes.filter((t) => (qty[t.id] ?? 0) > 0).map((t) => (
              <div key={t.id} className="ap-summary-row"><span>{t.name} × {qty[t.id]}</span><b>{rupiah(t.price * qty[t.id])}</b></div>
            ))
          )}
          <div className="ap-summary-row"><span>Subtotal ({count} tiket)</span><b>{rupiah(total)}</b></div>
          <div className="ap-summary-total"><span>Total</span><strong>{rupiah(total)}</strong></div>
          <button
            className="ap-btn primary block"
            disabled={count === 0}
            onClick={() => setNotice(`Transaksi ${count} tiket senilai ${rupiah(total)} dicatat (demo).`)}
          >
            <QrCode size={16} /> Proses Pembayaran
          </button>
        </section>
      </div>
    </>
  );
}

// ---------- Ulasan & Pengaduan ----------

export function ReviewPage() {
  const [items, setItems] = useState<Review[]>(initialReviews);
  const [filter, setFilter] = useState<'all' | 5 | 4 | 3 | 'unanswered'>('all');
  const [drafts, setDrafts] = useState<Record<number, string>>({});

  const shown = items.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'unanswered') return !r.reply;
    return r.rating === filter;
  });
  const average = (items.reduce((s, r) => s + r.rating, 0) / items.length).toFixed(1);

  const sendReply = (id: number) => {
    const text = (drafts[id] ?? '').trim();
    if (!text) return;
    setItems((list) =>
      list.map((r) =>
        r.id === id ? { ...r, reply: { by: 'Manajer Wisata 1', role: 'Manager Operasional', text, date: '29 Nov 2026' } } : r,
      ),
    );
    setDrafts((d) => ({ ...d, [id]: '' }));
  };

  const pills: { key: typeof filter; label: string }[] = [
    { key: 'all', label: 'Semua Bintang' },
    { key: 5, label: '5 ★' },
    { key: 4, label: '4 ★' },
    { key: 3, label: '3 ★' },
    { key: 'unanswered', label: 'Belum Dibalas' },
  ];

  return (
    <>
      <PageHead title="Ulasan Pengunjung & Tanggapan" subtitle="Pantau testimoni pengunjung dan berikan tanggapan resmi MANAJER.">
        <div className="ap-segment">
          {pills.map((p) => (
            <button key={String(p.key)} className={filter === p.key ? 'on' : ''} onClick={() => setFilter(p.key)}>{p.label}</button>
          ))}
        </div>
      </PageHead>

      <section className="ap-card">
        <div className="ap-list-head">
          <span className="ap-card-ic"><MessageCircle size={18} /></span>
          <div>
            <h2>Daftar Ulasan & Testimoni Wisata</h2>
            <small>Menampilkan {shown.length} dari total {items.length} ulasan pengunjung</small>
          </div>
          <span className="ap-rating-badge"><Star size={14} fill="currentColor" /> Rata-rata {average} / 5.0</span>
        </div>

        {shown.length === 0 && <p className="ap-pad ap-muted">Tidak ada ulasan untuk filter ini.</p>}

        {shown.map((r) => (
          <article key={r.id} className="ap-review">
            <div className="ap-review-top">
              <span className="ap-avatar sm">{r.initials}</span>
              <div>
                <strong>{r.name}</strong>
                <small>Tiket: <code>{r.ticket}</code> • {r.date}</small>
              </div>
              <div className="ap-review-rate"><Stars value={r.rating} /><b>{r.rating.toFixed(1)}</b></div>
            </div>
            <blockquote>“{r.text}”</blockquote>

            {r.reply ? (
              <div className="ap-reply">
                <div className="ap-reply-head">
                  <span className="ap-reply-arrow">↳</span>
                  <strong>{r.reply.by}</strong>
                  <em>{r.reply.role}</em>
                  <small>{r.reply.date}</small>
                </div>
                <p>{r.reply.text}</p>
              </div>
            ) : (
              <div className="ap-reply-form">
                <textarea
                  rows={2}
                  placeholder="Tulis tanggapan resmi..."
                  value={drafts[r.id] ?? ''}
                  onChange={(e) => setDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
                />
                <button className="ap-btn primary" onClick={() => sendReply(r.id)}><Send size={14} /> Kirim</button>
              </div>
            )}
          </article>
        ))}
      </section>
    </>
  );
}

// ---------- Laporan Keuangan ----------

export function ReportPage() {
  const totalIn = ledger.reduce((s, r) => s + r.debit, 0);
  const totalOut = ledger.reduce((s, r) => s + r.credit, 0);
  const profit = totalIn - totalOut;
  const visitors = 115;
  const margin = totalIn ? Math.round((profit / totalIn) * 100) : 0;

  const cards = [
    { cls: 'c1', label: 'Total Pengunjung', value: `${visitors} Orang`, note: 'Dari 35 transaksi', icon: <Users size={18} /> },
    { cls: 'c2', label: 'Pendapatan Tiket', value: rupiah(totalIn), note: 'Seluruh periode', icon: <Wallet size={18} /> },
    { cls: 'c3', label: 'Biaya Operasional', value: rupiah(totalOut), note: `${ledger.length - 1} pos biaya terdaftar`, icon: <Receipt size={18} /> },
    { cls: 'c4', label: 'Laba Bersih', value: rupiah(profit), note: `Margin laba ${margin}%`, icon: <BarChart3 size={18} /> },
  ];

  return (
    <>
      <PageHead title="Laporan Keuangan & Pendapatan" subtitle="Data analitik terintegrasi untuk evaluasi kinerja dan akuntabilitas wisata.">
        <button className="ap-btn ghost" onClick={() => window.print()}><Printer size={15} /> Cetak Laporan</button>
        <button className="ap-btn primary" onClick={() => window.print()}><Download size={15} /> Unduh PDF</button>
      </PageHead>

      <div className="ap-report-kpi">
        {cards.map((c) => (
          <div key={c.label} className={`ap-report-card ${c.cls}`}>
            <div>
              <small>{c.label}</small>
              <strong className={c.cls === 'c4' && profit < 0 ? 'neg' : ''}>{c.value}</strong>
              <em>{c.note}</em>
            </div>
            <span>{c.icon}</span>
          </div>
        ))}
      </div>

      <section className="ap-card">
        <div className="ap-list-head">
          <div>
            <h2>Buku Laporan Arus Keuangan</h2>
            <small>Rekapitulasi pemasukan tiket dan beban operasional destinasi wisata.</small>
          </div>
        </div>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Kode / No</th>
                <th>Keterangan / Transaksi</th>
                <th>Jenis</th>
                <th className="num">Debit (masuk)</th>
                <th className="num">Kredit (keluar)</th>
              </tr>
            </thead>
            <tbody>
              {ledger.map((r) => (
                <tr key={r.code}>
                  <td><code className={r.debit ? 'green' : 'red'}>{r.code}</code></td>
                  <td>
                    {r.desc}
                    {r.note && <small className="ap-muted block">{r.note}</small>}
                  </td>
                  <td><span className={r.debit ? 'ap-badge green' : 'ap-badge red'}>{r.type}</span></td>
                  <td className="num green">{r.debit ? rupiah(r.debit) : '–'}</td>
                  <td className="num red">{r.credit ? rupiah(r.credit) : '–'}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}><b>Total</b></td>
                <td className="num green"><b>{rupiah(totalIn)}</b></td>
                <td className="num red"><b>{rupiah(totalOut)}</b></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </>
  );
}

// ---------- Manajemen Akun Staf ----------

const roleOptions = ['Manager Operasional', 'Admin Manajer', 'Petugas Kasir Tiket', 'Petugas Gerbang'];

export function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>(initialStaff);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: roleOptions[2] });

  const addStaff = () => {
    if (!form.name.trim() || !form.email.trim()) return;
    const initials = form.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const member: StaffMember = {
      id: `st-${String(staff.length + 1).padStart(2, '0')}`,
      name: form.name.trim(),
      initials,
      role: form.role,
      email: form.email.trim(),
      phone: '-',
      joined: '29 Nov 2026',
      status: 'Aktif',
    };
    setStaff((list) => [...list, member]);
    setForm({ name: '', email: '', role: roleOptions[2] });
    setAdding(false);
  };

  const toggleStatus = (id: string) =>
    setStaff((list) => list.map((s) => (s.id === id ? { ...s, status: s.status === 'Aktif' ? 'Nonaktif' : 'Aktif' } : s)));
  const remove = (id: string) => setStaff((list) => list.filter((s) => s.id !== id));

  return (
    <>
      <PageHead title="Kelola Akun Staf Wisata" subtitle="Manajemen akun petugas loket kasir, administrator, dan hak akses operasional.">
        <button className="ap-btn primary" onClick={() => setAdding((a) => !a)}><UserPlus size={16} /> Tambah Akun Staf</button>
      </PageHead>

      {adding && (
        <section className="ap-card ap-pad ap-form-row">
          <label className="ap-field"><span>Nama lengkap</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="ap-field"><span>Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="ap-field"><span>Role / posisi</span>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {roleOptions.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <button className="ap-btn primary" onClick={addStaff}><Save size={15} /> Simpan Akun</button>
        </section>
      )}

      <section className="ap-card">
        <div className="ap-list-head">
          <span className="ap-card-ic"><Shield size={18} /></span>
          <div>
            <h2>Daftar Personel & Hak Akses</h2>
            <small>Total {staff.length} akun staf terdaftar pada sistem.</small>
          </div>
        </div>
        <div className="ap-table-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Nama Staf</th>
                <th>Role / Posisi</th>
                <th>Kontak</th>
                <th>Tanggal Bergabung</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="ap-person">
                      <span className="ap-avatar sm soft">{s.initials}</span>
                      <div><strong>{s.name}</strong><small className="ap-muted block">{s.id}</small></div>
                    </div>
                  </td>
                  <td><span className="ap-badge blue"><Shield size={12} /> {s.role}</span></td>
                  <td>
                    <div className="ap-contact">{s.email}</div>
                    <div className="ap-contact muted"><Phone size={12} /> {s.phone}</div>
                  </td>
                  <td className="muted">{s.joined}</td>
                  <td>
                    <button className={s.status === 'Aktif' ? 'ap-badge green toggle' : 'ap-badge gray toggle'} onClick={() => toggleStatus(s.id)}>
                      <Check size={12} /> {s.status}
                    </button>
                  </td>
                  <td>
                    <div className="ap-row-actions">
                      <button aria-label="Ubah"><Pencil size={15} /></button>
                      <button aria-label="Hapus" onClick={() => remove(s.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

