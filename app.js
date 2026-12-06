// =========================================================================
// KONFIGURASI BACKEND PHP + MYSQL REST API (Auto-detect ./api/ atau root)
// =========================================================================
let API_BASE = './php/index.php?route=';
const LOCAL_DB_KEY = 'sougen_mysql_fallback_v2';
const TOKEN_KEY = 'sougen_auth_token_v1';

// =========================================================================
// SUPABASE CLIENT (PostgreSQL + Storage + Google OAuth)
// =========================================================================
let sbClient = null;
function initSupabaseClient() {
  const url = (window.SOUGEN_SUPABASE_URL || '').trim();
  const key = (window.SOUGEN_SUPABASE_ANON_KEY || '').trim();
  if (url && key && window.supabase && typeof window.supabase.createClient === 'function') {
    sbClient = window.supabase.createClient(url, key);
    return true;
  }
  return false;
}

function mapSbEvent(r) {
  return {
    id: Number(r.id),
    slug: r.slug,
    title: r.title,
    status: r.status || 'upcoming',
    isPaid: Boolean(r.is_paid),
    price: Number(r.price || 0),
    priceLabel: r.price_label || (r.is_paid ? formatRupiah(r.price) : 'Gratis'),
    badgeText: r.badge_text || (r.is_paid ? 'BERBAYAR' : 'GRATIS'),
    date: r.event_date || '',
    dayNum: r.day_num || '15',
    monthYear: r.month_year || 'NOV\n2026',
    shortDate: r.short_date || r.event_date || '',
    time: r.event_time || '10.00–21.00 WITA',
    location: r.location || '',
    city: r.city || 'Makassar',
    posterNum: r.poster_num || '01',
    kanji: r.kanji || '祭り',
    posterTitle: r.poster_title || (r.title || '').toUpperCase(),
    posterBg: r.poster_bg || '#93C5FD',
    quota: r.quota || 'PENDAFTARAN DIBUKA',
    themeGrad: r.theme_grad || 'linear-gradient(135deg, #93C5FD 0%, #38BDF8 100%)',
    posterImage: r.poster_image || '',
    desc: r.description || ''
  };
}

function mapSbTicket(r) {
  return {
    id: Number(r.id),
    code: r.code,
    userId: null,
    ownerEmail: r.owner_email || '',
    eventTitle: r.event_title || '',
    date: r.event_date || '',
    location: r.location || '',
    holder: r.holder || '',
    contact: r.contact || '',
    category: r.category || 'Tiket Presale',
    type: r.ticket_type || '',
    boothSlot: r.booth_slot || null,
    amount: Number(r.amount || 0),
    method: r.method || 'QRIS',
    status: r.status || 'LUNAS',
    time: r.order_time || '',
    checkedIn: Boolean(r.checked_in),
    checkInTime: r.check_in_time || null
  };
}

async function uploadImageToSupabase(dataUrl, folder) {
  if (!sbClient || !dataUrl || !dataUrl.startsWith('data:image/')) return dataUrl || '';
  try {
    const bucket = window.SOUGEN_SUPABASE_BUCKET || 'sougen-media';
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const ext = blob.type.includes('png') ? 'png' : (blob.type.includes('webp') ? 'webp' : 'jpg');
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await sbClient.storage.from(bucket).upload(filePath, blob, {
      contentType: blob.type,
      upsert: true
    });
    if (error) return dataUrl;
    const { data } = sbClient.storage.from(bucket).getPublicUrl(filePath);
    return (data && data.publicUrl) ? data.publicUrl : dataUrl;
  } catch (e) {
    return dataUrl;
  }
}

const DEFAULT_EVENTS = [
  {
    id: 1,
    slug: 'sakura-night-market',
    title: 'Sakura Night Market',
    status: 'upcoming',
    isPaid: false,
    price: 0,
    priceLabel: 'Gratis',
    badgeText: 'GRATIS',
    date: 'Min, 6 Des 2026',
    dayNum: '06',
    monthYear: 'DES\n2026',
    shortDate: '06. 12. 2026',
    time: '15.00–22.00 WIB',
    location: 'Lapangan Sabuga, Bandung',
    city: 'Bandung',
    posterNum: '02',
    kanji: 'さくら',
    posterTitle: 'SAKURA\nNIGHT',
    posterBg: '#BAE6FD',
    quota: 'PENDAFTARAN DIBUKA',
    themeGrad: 'linear-gradient(135deg, #BAE6FD 0%, #7DD3FC 100%)',
    desc: 'Pasar malam bertema sakura dengan lampu gantung, stan jajanan Jepang, dan area foto. Masuk gratis, tetapi pengunjung tetap mengambil e-ticket agar antrean check-in lebih cepat.'
  },
  {
    id: 2,
    slug: 'matsuri-sougen-vol-4',
    title: 'Matsuri Sougen Vol. 4 · 1st Anniversary',
    status: 'upcoming',
    isPaid: true,
    price: 35000,
    priceLabel: 'Rp 35.000',
    badgeText: 'BERBAYAR · Rp 35.000',
    date: 'Min, 15 Nov 2026',
    dayNum: '15',
    monthYear: 'NOV\n2026',
    shortDate: '15. 11. 2026',
    time: '10.00–21.30 WITA',
    location: 'Phinisi Point Mall, Makassar',
    city: 'Makassar',
    posterNum: '01',
    kanji: '祭り',
    posterTitle: 'MATSURI\nSOUGEN',
    posterBg: '#93C5FD',
    quota: '375 / 500 Tiket Presale',
    themeGrad: 'linear-gradient(135deg, #93C5FD 0%, #38BDF8 100%)',
    desc: 'Festival ulang tahun pertama Sougen Creative dengan panggung musik Jepang, dekorasi lentera matsuri, dan 45+ booth tenant kuliner serta merchandise.'
  },
  {
    id: 3,
    slug: 'sougen-anisong-night-2026',
    title: 'Sougen Year-End Anisong Party',
    status: 'upcoming',
    isPaid: true,
    price: 45000,
    priceLabel: 'Rp 45.000',
    badgeText: 'BERBAYAR · Rp 45.000',
    date: 'Min, 20 Des 2026',
    dayNum: '20',
    monthYear: 'DES\n2026',
    shortDate: '20. 12. 2026',
    time: '16.00–22.30 WITA',
    location: 'UpperHills Convention Hall',
    city: 'Makassar',
    posterNum: '03',
    kanji: '音楽',
    posterTitle: 'ANISONG\nPARTY',
    posterBg: '#A5F3FC',
    quota: '210 / 400 Tiket Presale',
    themeGrad: 'linear-gradient(135deg, #A5F3FC 0%, #38BDF8 100%)',
    desc: 'Konser penutup tahun bersama band komunitas Jepang, DJ Anisong, dan bazar kuliner malam.'
  },
  {
    id: 4,
    slug: 'matsuri-sougen-vol-3',
    title: 'Matsuri Sougen Vol. 3 · Summer Fest',
    status: 'past',
    isPaid: true,
    price: 30000,
    priceLabel: 'Rp 30.000 (Selesai)',
    badgeText: 'SUDAH LEWAT · BERBAYAR',
    date: '16 Agustus 2026',
    dayNum: '16',
    monthYear: 'AGU\n2026',
    shortDate: '16. 08. 2026',
    time: '10.00–21.00 WITA',
    location: 'Trans Studio Mall (1.250 Pengunjung)',
    city: 'Makassar',
    posterNum: '00',
    kanji: '夏祭',
    posterTitle: 'SUMMER\nFEST',
    posterBg: '#BFDBFE',
    quota: 'Selesai Terlaksana',
    themeGrad: 'linear-gradient(135deg, #E2E8F0 0%, #BAE6FD 100%)',
    desc: 'Event sudah lewat (Berbayar): Festival musim panas yang dihadiri 1.250+ pengunjung dan 38 booth UMKM.'
  },
  {
    id: 5,
    slug: 'sougen-ramadhan-fest-2026',
    title: 'Sougen Ramadhan Charity Matsuri',
    status: 'past',
    isPaid: false,
    price: 0,
    priceLabel: 'Gratis (Selesai)',
    badgeText: 'SUDAH LEWAT · GRATIS',
    date: '15 Maret 2026',
    dayNum: '15',
    monthYear: 'MAR\n2026',
    shortDate: '15. 03. 2026',
    time: '15.30–21.00 WITA',
    location: 'Public Space Courtyard (640 Pengunjung)',
    city: 'Makassar',
    posterNum: '00',
    kanji: '春祭',
    posterTitle: 'CHARITY\nMATSURI',
    posterBg: '#E0F2FE',
    quota: 'Selesai Terlaksana',
    themeGrad: 'linear-gradient(135deg, #E2E8F0 0%, #CBD5E1 100%)',
    desc: 'Event sudah lewat (Tidak Berbayar / Gratis): Buka puasa bersama komunitas dan bazar amal kreatif.'
  }
];

const DEFAULT_SLOTS = [
  { code: 'A-01', area: 'Zona Kuliner', available: true },
  { code: 'A-02', area: 'Zona Kuliner', available: false },
  { code: 'A-03', area: 'Zona Kuliner', available: true },
  { code: 'A-04', area: 'Zona Kuliner', available: true },
  { code: 'B-01', area: 'Hall Merch', available: true },
  { code: 'B-02', area: 'Hall Merch', available: true },
  { code: 'B-03', area: 'Hall Merch', available: false },
  { code: 'B-04', area: 'Hall Merch', available: true },
  { code: 'VIP-1', area: 'Depan Stage', available: true },
  { code: 'VIP-2', area: 'Depan Stage', available: true }
];

const DEFAULT_TICKETS = [
  {
    id: 1, code: 'SG-2026-8841', ownerEmail: 'user@gmail.com', eventTitle: 'Matsuri Sougen Vol. 4 · 1st Anniversary', date: '15 November 2026',
    location: 'Phinisi Point Mall, Makassar', holder: 'Pengunjung Sougen', contact: '081234567890',
    category: 'Tiket Presale', type: 'Tiket Presale (x1)', boothSlot: null, amount: 35000,
    method: 'QRIS', status: 'LUNAS · QRIS', time: '04 Nov 2026 · 19:20 WITA', checkedIn: false, checkInTime: null
  },
  {
    id: 2, code: 'TNT-2026-502', ownerEmail: 'takoyaki.tenant@gmail.com', eventTitle: 'Matsuri Sougen Vol. 4 · Booth Tenant', date: '15 November 2026',
    location: 'Phinisi Point Mall, Makassar', holder: 'Takoyaki Matsuri Makassar', contact: '081355667788',
    category: 'Sewa Tenant', type: 'Stand Kuliner F&B (Rp 350.000) [Slot A-02]', boothSlot: 'A-02', amount: 350000,
    method: 'Transfer VA', status: 'LUNAS · Transfer VA', time: '04 Nov 2026 · 18:45 WITA', checkedIn: true, checkInTime: '18:55 WITA'
  },
  {
    id: 3, code: 'SG-2026-7719', ownerEmail: 'alya.nabila@gmail.com', eventTitle: 'Matsuri Sougen Vol. 4 · 1st Anniversary', date: '15 November 2026',
    location: 'Phinisi Point Mall, Makassar', holder: 'Alya Nabila', contact: '082199887766',
    category: 'Tiket Presale', type: 'Tiket Presale (x2)', boothSlot: null, amount: 70000,
    method: 'E-wallet', status: 'LUNAS · E-wallet', time: '04 Nov 2026 · 17:10 WITA', checkedIn: false, checkInTime: null
  },
  {
    id: 4, code: 'FREE-2026-309', ownerEmail: 'rizky.pratama@gmail.com', eventTitle: 'Sakura Night Market', date: 'Min, 6 Des 2026',
    location: 'Lapangan Sabuga, Bandung', holder: 'Rizky Pratama', contact: '085244332211',
    category: 'Tiket Gratis', type: 'Free Entry Pass (x1)', boothSlot: null, amount: 0,
    method: 'Gratis (Rp 0)', status: 'FREE PASS · GRATIS', time: '04 Nov 2026 · 16:05 WITA', checkedIn: false, checkInTime: null
  }
];

const DEFAULT_GALLERY = [
  { id: 1, cat: 'event',  title: 'Matsuri Sougen Vol. 3 · Summer Fest', meta: 'Trans Studio Mall · 16 Agustus 2026', glyph: '祭', tone: '' },
  { id: 2, cat: 'event',  title: 'Sougen Ramadhan Charity Matsuri', meta: 'Public Space Courtyard · 15 Maret 2026', glyph: '桜', tone: 'v2' },
  { id: 3, cat: 'event',  title: 'Panggung Band & DJ Anisong', meta: 'Dokumentasi pertunjukan musik', glyph: '音', tone: 'v3' },
  { id: 4, cat: 'event',  title: 'Kompetisi Cosplay', meta: 'Dokumentasi lomba komunitas', glyph: '衣', tone: 'v2' },
  { id: 5, cat: 'tenant', title: 'Stand Kuliner Jepang', meta: 'Tenant UMKM kuliner', glyph: '食', tone: 'v3' },
  { id: 6, cat: 'tenant', title: 'Booth Merchandise & Ilustrator', meta: 'Tenant komunitas kreatif', glyph: '絵', tone: '' }
];

const DEFAULT_PARTNERS = [
  { name: 'Komunitas Cosplay', type: 'Komunitas', ini: 'KC' },
  { name: 'Anisong Community', type: 'Komunitas', ini: 'AC' },
  { name: 'UMKM Kuliner', type: 'Tenant', ini: 'UK' },
  { name: 'Studio Ilustrator', type: 'Tenant', ini: 'SI' },
  { name: 'Sponsor Utama', type: 'Sponsor', ini: 'SU' },
  { name: 'Media Partner', type: 'Media', ini: 'MP' },
  { name: 'Kampus Mitra', type: 'Pendidikan', ini: 'KM' },
  { name: 'Hobby Store', type: 'Sponsor', ini: 'HS' }
];

const DEFAULT_TEAM = [
  { id: 1, name: 'Owner Sougen', role: 'Founder & Event Director', division: 'Manajemen EO', photo: '' },
  { id: 2, name: 'Koordinator Coswalk', role: 'Penanggung Jawab Lomba & Juri', division: 'Divisi Acara', photo: '' },
  { id: 3, name: 'Koordinator Tenant', role: 'Manajemen Booth & UMKM', division: 'Divisi Tenant', photo: '' },
  { id: 4, name: 'Tim Media & Gate', role: 'Dokumentasi & Check-in QR', division: 'Divisi Operasional', photo: '' }
];

const BOOTH_PACKAGES = [
  {
    id: 'pkg-kuliner',
    name: 'Stand Kuliner F&B (Ukuran Besar 3x3m)',
    shortName: 'Stand Kuliner F&B (Rp 350.000)',
    price: 350000,
    size: '3m x 3m (Area Food Court Utama)',
    remaining: 'Sisa 6 Slot',
    badge: 'PALING LARIS · F&B',
    features: [
      'Tenda Sarnafil / Partisi 3x3 Meter + Meja Lebar & 2 Kursi',
      'Instalasi Listrik hingga 4 Ampere (Aman untuk kompor listrik/chiller)',
      '3 ID Card Akses Panitia Tenant + QR E-Ticket Gate Khusus',
      'Promosi Brand UMKM di Instagram @sougen.creative'
    ]
  },
  {
    id: 'pkg-merch',
    name: 'Booth Merchandise, Komunitas & Ilustrator (2x2m)',
    shortName: 'Merchandise & Hobi (Rp 250.000)',
    price: 250000,
    size: '2m x 2m (Hall Dalam Mall)',
    remaining: 'Sisa 9 Slot',
    badge: 'FAVORIT KREATOR',
    features: [
      'Meja Display 2x2 Meter + Taplak Hitam & 2 Kursi Lipat',
      'Instalasi Listrik 2 Ampere + Lampu Penerangan Booth',
      '2 ID Card Akses Tenant + Bukti Sewa Digital Resmi',
      'Lokasi strategis di jalur utama pengunjung cosplay & panggung'
    ]
  },
  {
    id: 'pkg-premium',
    name: 'Booth Island / Sponsor Corner (4x3m)',
    shortName: 'Booth Island Premium (Rp 500.000)',
    price: 500000,
    size: '4m x 3m (Depan Panggung Utama)',
    remaining: 'Sisa 2 Slot',
    badge: 'POSISI VIP DEPAN STAGE',
    features: [
      'Area Terbuka 2 Sisi (4x3 Meter) tepat di depan Main Stage',
      'Listrik 6 Ampere + 4 ID Card Akses VIP Tenant',
      'Ad-libs MC di panggung & penempatan logo pada denah acara',
      'Prioritas loading barang H-1 sebelum acara dimulai'
    ]
  }
];

const VA_BANKS = [
  { id: 'BCA', label: 'BCA Virtual Account', prefix: '3901' },
  { id: 'BRI', label: 'BRI BRIVA', prefix: '8881' },
  { id: 'Mandiri', label: 'Mandiri Virtual Account', prefix: '8950' },
  { id: 'BNI', label: 'BNI Virtual Account', prefix: '8808' }
];

const EWALLET_PROVIDERS = ['GoPay', 'OVO', 'DANA', 'ShopeePay'];

const DEMO_ADMIN = { email: 'admin@sougen.com', password: 'admin123' };
const DEMO_USER = { email: 'user@gmail.com', password: 'user123' };

const state = {
  apiConnected: false,
  supabaseConnected: false,
  authToken: localStorage.getItem(TOKEN_KEY) || '',
  currentRoute: window.location.hash || '#/',
  isLoggedIn: false,
  userId: null,
  userEmail: '',
  userName: '',
  userPhone: '',
  userRole: 'visitor',
  adminSubTab: 'scanner',
  ticketSubTab: 'qr', // 'qr' | 'history'
  adminSearch: '',
  filter: 'all',
  galleryFilter: 'semua',
  payMethod: 'QRIS',
  vaBank: 'BCA',
  ewalletProvider: 'GoPay',
  pendingOrder: null,
  paymentExpiresAt: null,
  paymentExpired: false,
  paymentProvider: 'sandbox',
  isSubmitting: false,
  cameraActive: false,
  scanResult: null,
  superSelectOpen: false,
  authMode: 'login',
  selectedBoothPkg: BOOTH_PACKAGES[0].shortName,
  selectedBoothSlot: 'A-01',
  ticketQty: 1,
  openAcc: { terms: false, checkin: false },
  events: JSON.parse(JSON.stringify(DEFAULT_EVENTS)),
  boothSlots: JSON.parse(JSON.stringify(DEFAULT_SLOTS)),
  tickets: JSON.parse(JSON.stringify(DEFAULT_TICKETS)),
  galleryItems: JSON.parse(JSON.stringify(DEFAULT_GALLERY)),
  partners: JSON.parse(JSON.stringify(DEFAULT_PARTNERS)),
  teamMembers: JSON.parse(JSON.stringify(DEFAULT_TEAM)),
  qrisImage: '',
  qrisMerchantName: 'Sougen Creative Management',
  registeredUsers: [
    { name: 'Pengunjung Sougen', email: 'user@gmail.com', phone: '081234567890', password: 'user123', role: 'visitor' }
  ]
};

function escapeHTML(str) {
  return String(str === undefined || str === null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// =========================================================================
// GENERATOR QR CODE UNIK PER TIKET / USER (High-Contrast #000000 on #FFFFFF)
// =========================================================================
function renderUniqueQR(seedText) {
  const str = String(seedText || 'SOUGEN-QR');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const size = 21;
  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
  let cells = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFinder(r, c)) continue;
      if ((r === 7 && c < 8) || (c === 7 && r < 8) || (r === 7 && c >= size - 8) || (c === size - 8 && r < 8) || (r === size - 8 && c < 8) || (c === 7 && r >= size - 8)) continue;
      h ^= (r * 37 + c * 91 + 13);
      h = Math.imul(h, 16777619);
      if ((h >>> 0) % 2 === 0) {
        cells += `<rect x="${4 + c * 4}" y="${4 + r * 4}" width="4" height="4" fill="#000000"/>`;
      }
    }
  }
  const finder = (x, y) => `
    <rect x="${x}" y="${y}" width="28" height="28" fill="#000000"/>
    <rect x="${x + 4}" y="${y + 4}" width="20" height="20" fill="#FFFFFF"/>
    <rect x="${x + 8}" y="${y + 8}" width="12" height="12" fill="#000000"/>
  `;
  return `
    <svg viewBox="0 0 92 92" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR Code ${escapeHTML(str)}">
      <rect width="92" height="92" fill="#FFFFFF"/>
      ${finder(4, 4)}
      ${finder(60, 4)}
      ${finder(4, 60)}
      ${cells}
    </svg>
  `;
}

// Ambil hanya tiket & riwayat milik user yang sedang login (tidak tercampur dengan user lain)
function getMyTickets() {
  if (!state.isLoggedIn) return [];
  const email = (state.userEmail || '').trim().toLowerCase();
  return state.tickets.filter(t => {
    const tOwner = (t.ownerEmail || '').trim().toLowerCase();
    if (state.userId && t.userId && Number(t.userId) === Number(state.userId)) return true;
    if (email && tOwner && tOwner === email) return true;
    return false;
  });
}

function saveLocalFallback() {
  try {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify({
      events: state.events,
      boothSlots: state.boothSlots,
      tickets: state.tickets,
      galleryItems: state.galleryItems,
      teamMembers: state.teamMembers,
      qrisImage: state.qrisImage,
      qrisMerchantName: state.qrisMerchantName,
      registeredUsers: state.registeredUsers
    }));
  } catch (e) {
    if (e && (e.name === 'QuotaExceededError' || e.code === 22)) {
      showToast('Penyimpanan lokal browser penuh. Gunakan foto berukuran lebih kecil atau jalankan via XAMPP MySQL.');
    }
  }
}

function showGlobalErrorBanner(msg) {
  let el = document.getElementById('global-error-banner');
  if (!el) {
    el = document.createElement('div');
    el.id = 'global-error-banner';
    el.className = 'global-error-banner';
    el.setAttribute('role', 'alert');
    document.body.appendChild(el);
  }
  el.innerHTML = `
    <span>⚠️ ${escapeHTML(msg)}</span>
    <button type="button" class="btn btn-ghost btn-sm" style="padding:3px 9px;" onclick="this.parentElement.remove()">Tutup</button>
  `;
}

window.addEventListener('error', (ev) => {
  if (ev && ev.message) {
    showGlobalErrorBanner('Terjadi gangguan tampilan: ' + ev.message);
  }
});

window.addEventListener('unhandledrejection', (ev) => {
  const reason = ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'Kesalahan jaringan tak terduga.';
  showGlobalErrorBanner(reason);
});

function loadLocalFallback() {
  try {
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (Array.isArray(d.events)) state.events = d.events;
    if (Array.isArray(d.boothSlots)) state.boothSlots = d.boothSlots;
    if (Array.isArray(d.tickets)) state.tickets = d.tickets;
    if (Array.isArray(d.galleryItems)) state.galleryItems = d.galleryItems;
    if (Array.isArray(d.teamMembers)) state.teamMembers = d.teamMembers;
    if (typeof d.qrisImage === 'string') state.qrisImage = d.qrisImage;
    if (typeof d.qrisMerchantName === 'string' && d.qrisMerchantName) state.qrisMerchantName = d.qrisMerchantName;
    if (Array.isArray(d.registeredUsers)) state.registeredUsers = d.registeredUsers;
  } catch (e) {}
}

async function apiRequest(route, method = 'GET', body = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.authToken) headers['Authorization'] = 'Bearer ' + state.authToken;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
  const opts = { method, headers, signal: controller ? controller.signal : undefined };
  if (body !== null) opts.body = JSON.stringify(body);
  try {
    const res = await fetch(API_BASE + encodeURIComponent(route), opts);
    const data = await res.json().catch(() => ({ ok: false, error: 'Respons API bukan JSON valid.' }));
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || ('HTTP ' + res.status));
    }
    return data;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Koneksi ke server melebihi batas waktu (10 detik). Periksa XAMPP/jaringan Anda.');
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function refreshFromSupabase() {
  if (!sbClient) return false;
  const [evRes, slRes, tkRes, glRes, ptRes, tmRes, stRes] = await Promise.all([
    sbClient.from('events').select('*').order('id', { ascending: true }),
    sbClient.from('booth_slots').select('*').order('code', { ascending: true }),
    sbClient.from('tickets').select('*').order('id', { ascending: false }),
    sbClient.from('gallery_items').select('*').order('id', { ascending: false }),
    sbClient.from('partners').select('*').order('id', { ascending: true }),
    sbClient.from('team_members').select('*').order('id', { ascending: true }),
    sbClient.from('site_settings').select('*')
  ]);
  if (evRes.error) throw new Error(evRes.error.message);
  if (Array.isArray(evRes.data) && evRes.data.length) state.events = evRes.data.map(mapSbEvent);
  if (Array.isArray(slRes.data) && slRes.data.length) {
    state.boothSlots = slRes.data.map(s => ({ code: s.code, area: s.area, available: Boolean(s.available) }));
  }
  if (Array.isArray(tkRes.data)) state.tickets = tkRes.data.map(mapSbTicket);
  if (Array.isArray(glRes.data)) {
    state.galleryItems = glRes.data.map(g => ({
      id: Number(g.id), cat: g.cat, title: g.title, meta: g.meta,
      glyph: g.glyph || '祭', tone: g.tone || '', image: g.image || ''
    }));
  }
  if (Array.isArray(ptRes.data) && ptRes.data.length) state.partners = ptRes.data;
  if (Array.isArray(tmRes.data) && tmRes.data.length) {
    state.teamMembers = tmRes.data.map(m => ({
      id: Number(m.id), name: m.name, role: m.role, division: m.division, photo: m.photo || ''
    }));
  }
  if (Array.isArray(stRes.data)) {
    for (const sr of stRes.data) {
      if (sr.setting_key === 'qris_image') state.qrisImage = sr.setting_value || '';
      if (sr.setting_key === 'qris_merchant_name' && sr.setting_value) state.qrisMerchantName = sr.setting_value;
    }
  }
  const firstAvail = state.boothSlots.find(s => s.available);
  if (firstAvail && !state.boothSlots.find(s => s.code === state.selectedBoothSlot && s.available)) {
    state.selectedBoothSlot = firstAvail.code;
  }
  return true;
}

async function bootstrapFromServer() {
  // 1. Prioritaskan Supabase jika URL & Anon Key sudah diisi di js/supabase-config.js
  if (initSupabaseClient()) {
    try {
      await refreshFromSupabase();
      state.supabaseConnected = true;
      state.apiConnected = false;

      // Pulihkan sesi Google OAuth Supabase jika user baru saja kembali dari login Google
      const { data: sessionData } = await sbClient.auth.getSession();
      if (sessionData && sessionData.session && sessionData.session.user) {
        const u = sessionData.session.user;
        state.isLoggedIn = true;
        state.userEmail = (u.email || '').toLowerCase();
        state.userName = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name))
          || (state.userEmail.split('@')[0] || 'Pengunjung');
        state.userPhone = u.phone || '';
        state.userRole = 'visitor';
      }

      sbClient.auth.onAuthStateChange((_event, session) => {
        if (session && session.user && state.userRole !== 'admin') {
          const u = session.user;
          state.isLoggedIn = true;
          state.userEmail = (u.email || '').toLowerCase();
          state.userName = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name))
            || (state.userEmail.split('@')[0] || 'Pengunjung');
          state.userRole = 'visitor';
          router();
        }
      });

      router();
      return;
    } catch (sbErr) {
      console.warn('Supabase bootstrap fallback:', sbErr.message);
      state.supabaseConnected = false;
    }
  }

  // 2. Jika Supabase belum dikonfigurasi, cek PHP + MySQL lokal (XAMPP)
  const candidates = ['./php/index.php?route=', './api/index.php?route=', './index.php?route='];
  let loaded = false;
  for (const base of candidates) {
    try {
      API_BASE = base;
      const data = await apiRequest('bootstrap', 'GET');
      state.apiConnected = true;
      if (Array.isArray(data.events)) state.events = data.events;
      if (Array.isArray(data.boothSlots)) state.boothSlots = data.boothSlots;
      if (Array.isArray(data.gallery)) state.galleryItems = data.gallery;
      if (Array.isArray(data.partners) && data.partners.length) state.partners = data.partners;
      if (Array.isArray(data.team) && data.team.length) state.teamMembers = data.team;
      if (data.settings) {
        if (typeof data.settings.qris_image === 'string') state.qrisImage = data.settings.qris_image;
        if (data.settings.qris_merchant_name) state.qrisMerchantName = data.settings.qris_merchant_name;
      }
      if (Array.isArray(data.tickets)) state.tickets = data.tickets;
      if (data.user) {
        state.isLoggedIn = true;
        state.userId = data.user.id || null;
        state.userEmail = data.user.email;
        state.userName = data.user.name;
        state.userPhone = data.user.phone || '';
        state.userRole = data.user.role;
      }
      const firstAvail = state.boothSlots.find(s => s.available);
      if (firstAvail && !state.boothSlots.find(s => s.code === state.selectedBoothSlot && s.available)) {
        state.selectedBoothSlot = firstAvail.code;
      }
      loaded = true;
      break;
    } catch (err) {
      // Coba kandidat berikutnya
    }
  }
  if (!loaded) {
    state.apiConnected = false;
    loadLocalFallback();
  }
  router();
}

// =========================================================================
// SEO DYNAMIC UPDATER (Title, Meta Description, Open Graph, Schema.org JSON-LD)
// =========================================================================
function updateSEO(route, evObj) {
  let title = 'Sougen Creative · Event Jepang di Indonesia';
  let desc = 'Katalog event Sougen Creative, tiket presale, sewa booth tenant UMKM, dan e-ticket QR otomatis dalam satu alur.';
  if (route.startsWith('#/event/') && evObj) {
    title = `${evObj.title} · Tiket & Info | Sougen Creative`;
    desc = `${evObj.title} (${evObj.date} di ${evObj.location}). ${evObj.desc}`;
  } else if (route.startsWith('#/pembayaran')) {
    title = 'Metode Pembayaran · Payment Gateway Sougen Creative';
    desc = 'Pilih metode pembayaran QRIS, Transfer Virtual Account, atau E-Wallet untuk menerbitkan E-Ticket QR otomatis.';
  } else if (route.startsWith('#/tenant')) {
    title = 'Sewa Booth Tenant UMKM · Sougen Creative Management';
    desc = 'Daftar sewa booth kuliner, merchandise, dan VIP Island di event Sougen Creative lengkap dengan denah slot dan Payment Gateway.';
  } else if (route.startsWith('#/gallery')) {
    title = 'Gallery & Portofolio Event · Sougen Creative Management';
    desc = 'Dokumentasi event Matsuri, tenant UMKM, komunitas cosplay, dan sponsor Sougen Creative Management.';
  } else if (route.startsWith('#/tentang')) {
    title = 'Tentang Kami · Sougen Creative Management';
    desc = 'Profil resmi Sougen Creative Management, Event Organizer festival budaya Jepang dan bazar ekonomi kreatif UMKM.';
  } else if (route.startsWith('#/tiket')) {
    title = 'E-Ticket & Riwayat Pembayaran Saya · Sougen Creative';
  } else if (route.startsWith('#/admin')) {
    title = 'Dashboard Admin EO · Sougen Creative Management';
  }
  document.title = title;
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', desc);
  const ogt = document.querySelector('meta[property="og:title"]');
  if (ogt) ogt.setAttribute('content', title);
  const ogd = document.querySelector('meta[property="og:description"]');
  if (ogd) ogd.setAttribute('content', desc);

  const ldEl = document.getElementById('seo-jsonld');
  if (ldEl) {
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          'name': 'Sougen Creative Management',
          'url': 'https://sougencreative.com/',
          'sameAs': ['https://instagram.com/sougen.creative'],
          'description': 'Event Organizer festival budaya Jepang, bazar UMKM, dan E-Ticketing terpadu.'
        },
        ...state.events.filter(e => e.status === 'upcoming').map(e => ({
          '@type': 'Event',
          'name': e.title,
          'description': e.desc,
          'location': { '@type': 'Place', 'name': e.location, 'address': e.city || 'Indonesia' },
          'offers': {
            '@type': 'Offer',
            'price': e.isPaid ? e.price : 0,
            'priceCurrency': 'IDR',
            'availability': 'https://schema.org/InStock'
          }
        }))
      ]
    };
    ldEl.textContent = JSON.stringify(schema);
  }
}

function navigateTo(hash) {
  state.currentRoute = hash || '#/';
  state.superSelectOpen = false;
  renderSuperSelectPopover();
  try {
    if (window.location.hash !== state.currentRoute) {
      window.history.replaceState(null, '', state.currentRoute);
    }
  } catch (err) {}
  router();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

function renderHeaderAndDock() {
  const navEl = document.getElementById('main-head-nav');
  const authEl = document.getElementById('head-auth-area');
  const footerEl = document.getElementById('public-footer');
  const stripEl = document.getElementById('top-preview-strip');
  const subEl = document.getElementById('brand-subtitle');
  const brandLink = document.getElementById('brand-home-link');
  const isAdmin = state.isLoggedIn && state.userRole === 'admin';

  document.body.classList.toggle('admin-mode', isAdmin);
  const payCol = document.getElementById('foot-pay');
  if (payCol) payCol.style.display = state.isLoggedIn ? '' : 'none';

  const footBar = document.querySelector('.foot-bar');
  if (footBar) {
    let adminFootLink = document.getElementById('footer-admin-portal-link');
    if (!isAdmin) {
      if (!adminFootLink) {
        adminFootLink = document.createElement('a');
        adminFootLink.id = 'footer-admin-portal-link';
        adminFootLink.href = '#/admin';
        adminFootLink.textContent = 'Portal Admin';
        adminFootLink.style.cssText = 'color:#0369A1;font-weight:700;text-decoration:underline;margin-left:12px;';
        footBar.lastElementChild?.appendChild(adminFootLink);
      }
      adminFootLink.style.display = 'inline';
    } else if (adminFootLink) {
      adminFootLink.style.display = 'none';
    }
  }

  if (isAdmin) {
    if (subEl) subEl.textContent = 'Creative management';
    if (brandLink) brandLink.setAttribute('href', '#/admin');
    if (footerEl) footerEl.style.display = 'block';
    if (stripEl) stripEl.style.display = 'none';

    if (navEl) {
      navEl.innerHTML = `
        <button type="button" class="nav-btn ${state.adminSubTab === 'scanner' ? 'active' : ''}" onclick="setAdminSubTab('scanner')">Scan QR Gate</button>
        <button type="button" class="nav-btn ${state.adminSubTab === 'events' ? 'active' : ''}" onclick="setAdminSubTab('events')">Kelola Event</button>
        <button type="button" class="nav-btn ${state.adminSubTab === 'transactions' ? 'active' : ''}" onclick="setAdminSubTab('transactions')">Rekap Tiket</button>
        <button type="button" class="nav-btn ${state.adminSubTab === 'tenants' ? 'active' : ''}" onclick="setAdminSubTab('tenants')">Data Tenant</button>
        <button type="button" class="nav-btn ${state.adminSubTab === 'gallery' ? 'active' : ''}" onclick="setAdminSubTab('gallery')">Gallery</button>
        <button type="button" class="nav-btn ${state.adminSubTab === 'team_qris' ? 'active' : ''}" onclick="setAdminSubTab('team_qris')">Panitia &amp; QRIS</button>
      `;
    }

    if (authEl) {
      authEl.innerHTML = `
        <span class="badge ${(state.supabaseConnected || state.apiConnected) ? 'badge-free' : 'badge-past'}" title="Status koneksi database">
          ${state.supabaseConnected ? '● Supabase Terhubung' : (state.apiConnected ? '● MySQL Terhubung' : '○ Mode Lokal')}
        </span>
        <button type="button" class="btn btn-gold btn-sm" onclick="exportAdminCSV()">Ekspor CSV</button>
        <button type="button" class="role-chip" onclick="logoutUser()" title="Keluar dari Panel Admin">Admin - Out</button>
      `;
    }
    return;
  }

  if (subEl) subEl.textContent = 'Creative Management';
  if (brandLink) brandLink.setAttribute('href', '#/');
  if (footerEl) footerEl.style.display = 'block';
  if (stripEl) {
    stripEl.style.display = 'block';
    stripEl.textContent = state.supabaseConnected
      ? 'Sougen Creative Management · Terhubung ke Database Cloud (Supabase)'
      : (state.apiConnected
        ? 'Terhubung ke Backend PHP + MySQL · Data tersimpan real-time di database'
        : 'Pratinjau lokal · isi js/supabase-config.js agar data & foto sinkron ke semua HP');
  }

  if (navEl) {
    const r = state.currentRoute || '#/';
    const isHome = r === '#/' || r === '' || r === '#';
    navEl.innerHTML = `
      <a href="#/" data-nav="beranda" class="${isHome ? 'active' : ''}">Beranda</a>
      <a href="#/tentang" data-nav="tentang" class="${r.startsWith('#/tentang') ? 'active' : ''}">Tentang</a>
      <a href="#/gallery" data-nav="gallery" class="${r.startsWith('#/gallery') ? 'active' : ''}">Gallery</a>
      <a href="#/" data-scroll="sponsor">Sponsor</a>
      ${state.isLoggedIn ? `<a href="#/tiket" data-nav="tiket" class="${r.startsWith('#/tiket') ? 'active' : ''}">E-Ticket Saya</a>` : ''}
    `;
  }

  const firstPaid = state.events.find(e => e.status === 'upcoming' && e.isPaid) || state.events[0];
  if (authEl) {
    authEl.innerHTML = `
      ${state.isLoggedIn && firstPaid ? `<a class="btn btn-gold btn-sm" href="#/event/${escapeHTML(firstPaid.slug)}">Beli tiket</a>` : ''}
      <button type="button" class="super-select-icon-btn ${state.superSelectOpen ? 'open' : ''}" onclick="toggleSuperSelect(event)" aria-label="Buka Menu Pilihan" title="Menu Pilihan">
        <span class="icon-bars" aria-hidden="true">
          <span></span>
          <span></span>
          <span class="underline-bar"></span>
        </span>
      </button>
      ${!state.isLoggedIn ? `
        <button type="button" class="btn btn-ghost btn-sm" onclick="openAuthModal('login')">Masuk</button>
      ` : `
      ${window.renderGoogleProfileMenu(state.userName, state.userEmail)}
      `}
    `;
  }

  renderSuperSelectPopover();
}

window.toggleSuperSelect = function(e) {
  if (e) e.stopPropagation();
  state.superSelectOpen = !state.superSelectOpen;
  renderHeaderAndDock();
};

window.selectSuperOption = function(route) {
  state.superSelectOpen = false;
  renderSuperSelectPopover();
  navigateTo(route);
};

function renderSuperSelectPopover() {
  const root = document.getElementById('super-select-root');
  if (!root) return;
  const firstPaid = state.events.find(e => e.status === 'upcoming' && e.isPaid) || state.events[0];
  const superItems = [['Gallery', '#/gallery'], ['Tentang', '#/tentang']]
    .concat(state.isLoggedIn && firstPaid ? [['Beli tiket', '#/event/' + firstPaid.slug]] : [])
    .concat(state.isLoggedIn ? [['Sewa booth', '#/tenant'], ['E-Ticket & Riwayat', '#/tiket']] : []);
  root.innerHTML = `
    <div class="super-select-panel ${state.superSelectOpen ? 'show' : ''}" onclick="event.stopPropagation()">
      <div class="super-select-grid">
        ${superItems.map((it, i) => `<button type="button" class="super-item" onclick="selectSuperOption('${it[1]}')"><span class="super-item-idx">${String(i + 1).padStart(2, '0')}</span><span>${it[0]}</span></button>`).join('')}
      </div>
    </div>
  `;
}

window.setEventFilter = function(f) {
  state.filter = f;
  router();
};

function renderHomeCard(ev) {
  const badgeClass = ev.status === 'past' ? 'badge-past' : (ev.isPaid ? 'badge-paid' : 'badge-free');
  const actionBtn = ev.status === 'past'
    ? '<span style="font-size:0.76rem;color:var(--muted);font-weight:700;display:block;margin-top:8px;">✓ Event Selesai Terlaksana</span>'
    : (ev.isPaid
      ? `<a class="btn btn-gold btn-sm" style="width:100%;margin-top:10px;" href="#/event/${escapeHTML(ev.slug)}">Beli Tiket (${formatRupiah(ev.price)})</a>`
      : `<a class="btn btn-tosca btn-sm" style="width:100%;margin-top:10px;" href="#/event/${escapeHTML(ev.slug)}">Ambil Tiket Gratis (Rp 0)</a>`);
  return `
    <article class="event-card">
      <div class="event-thumb ${ev.posterImage ? 'has-photo' : ''}" style="background:${ev.posterImage ? `linear-gradient(180deg, rgba(12,74,110,0.25) 0%, rgba(12,74,110,0.78) 100%), url('${ev.posterImage}') center/cover no-repeat` : ev.themeGrad};">
        <div class="badge-row">
          <span class="badge ${badgeClass}">${escapeHTML(ev.badgeText)}</span>
          <span class="badge badge-date">${escapeHTML(ev.date)}</span>
        </div>
        <div style="position:absolute;bottom:10px;left:12px;right:12px;font-size:0.74rem;color:${ev.posterImage ? '#FFFFFF' : '#0C4A6E'};font-weight:700;${ev.posterImage ? 'text-shadow:0 1px 4px rgba(0,0,0,0.65);' : ''}"><span>📍 ${escapeHTML(ev.location)}</span></div>
      </div>
      <div class="event-body">
        <div>
          <h3 class="event-title">${escapeHTML(ev.title)}</h3>
          <p class="event-desc">${escapeHTML(ev.desc)}</p>
        </div>
        ${actionBtn}
      </div>
    </article>
  `;
}

function renderHome() {
  const f = state.filter || 'all';
  const upcoming = state.events.filter(e => {
    if (f === 'upcoming') return e.status === 'upcoming';
    if (f === 'past') return e.status === 'past';
    if (f === 'paid') return e.isPaid && e.status === 'upcoming';
    if (f === 'free') return !e.isPaid && e.status === 'upcoming';
    return true;
  });
  const firstPaid = state.events.find(e => e.status === 'upcoming' && e.isPaid) || state.events[0];

  return `
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <span class="eyebrow">✦ Sougen Creative Management</span>
          <h1>Festival Budaya Jepang &amp; <span class="accent">E-Ticket Terpadu</span></h1>
          <p class="hero-lead">
            Katalog event mendatang (berbayar &amp; gratis), sewa booth UMKM, serta e-ticket QR otomatis dalam satu halaman ringkas.
          </p>
          <div class="hero-actions">
            ${state.isLoggedIn && firstPaid ? `<a class="btn btn-gold" href="#/event/${escapeHTML(firstPaid.slug)}">Beli / Ambil Tiket →</a>` : '<button type="button" class="btn btn-gold" onclick="openAuthModal(\'login\')">Beli / Ambil Tiket →</button>'}
            <a class="btn btn-ghost" href="#/" data-scroll="jadwal">Semua Katalog &amp; Arsip</a>
          </div>
          ${state.isLoggedIn ? `
          <div class="hero-stats">
            <div class="stat-box"><strong>12+ Event</strong><span>Telah Terlaksana</span></div>
            <div class="stat-box"><strong>15.000+</strong><span>Total Pengunjung</span></div>
            <div class="stat-box"><strong>QRIS &amp; VA</strong><span>E-Ticket Instan</span></div>
          </div>
          ` : ''}
        </div>
      </div>
    </section>

    <section class="section wrap">
      <div class="section-head">
        <div>
          <h2 id="jadwal" class="section-title">Katalog &amp; Jadwal Event</h2>
          <p class="section-sub">Filter event akan datang (berbayar/gratis) maupun arsip event yang telah terlaksana.</p>
        </div>
        <div class="filter-bar" role="tablist" aria-label="Filter Katalog Event">
          <button type="button" class="filter-chip ${f === 'all' ? 'active' : ''}" onclick="setEventFilter('all')">Semua</button>
          <button type="button" class="filter-chip ${f === 'upcoming' ? 'active' : ''}" onclick="setEventFilter('upcoming')">Akan Datang</button>
          <button type="button" class="filter-chip ${f === 'past' ? 'active' : ''}" onclick="setEventFilter('past')">Sudah Lewat</button>
          <button type="button" class="filter-chip ${f === 'paid' ? 'active' : ''}" onclick="setEventFilter('paid')">Berbayar</button>
          <button type="button" class="filter-chip ${f === 'free' ? 'active' : ''}" onclick="setEventFilter('free')">Gratis</button>
        </div>
      </div>
      <div class="cards-grid">
        ${upcoming.length ? upcoming.map(renderHomeCard).join('') : '<p style="color:var(--muted);">Belum ada event pada kategori ini.</p>'}
      </div>
    </section>

    ${state.isLoggedIn ? '' : homeGallerySection()}

    ${homeTeamSection()}

    <section id="tentang" class="section wrap">
      <div class="panel" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px;padding:16px 20px;">
        <div style="max-width:560px;">
          <strong style="font-family:var(--font-serif);font-size:1.1rem;display:block;margin-bottom:2px;">Tentang &amp; Sponsorship Sougen Creative</strong>
          <p style="color:var(--muted);font-size:0.82rem;">
            EO festival Jepang &amp; bazar UMKM (rata-rata 1.200+ pengunjung/acara). Hubungi kami untuk kerja sama sponsor atau informasi acara.
          </p>
        </div>
        <div id="sponsor" style="display:flex;flex-wrap:wrap;gap:8px;">
          <a class="btn btn-tosca btn-sm" href="https://wa.me/6281234567890?text=Halo%20Admin%20Sougen%20Creative" target="_blank" rel="noopener">WhatsApp Admin</a>
          <a class="btn btn-ghost btn-sm" href="https://instagram.com/sougen.creative" target="_blank" rel="noopener">@sougen.creative</a>
        </div>
      </div>
    </section>
    ${state.isLoggedIn ? homeGallerySection() : ''}
  `;
}

function renderEventCheckout(slug) {
  const ev = state.events.find(e => e.slug === slug) || state.events[0];
  const totalNominal = (ev.price || 0) * state.ticketQty;
const quota = getAccountTicketUsage(ev);
if (quota.remaining > 0 && (state.ticketQty || 1) > quota.remaining) state.ticketQty = quota.remaining;
  return `
    <section class="section wrap" style="padding-top:28px;">
      <div style="margin-bottom:24px;">
        <a href="#/" style="font-size:0.9rem;color:var(--muted);font-weight:600;display:inline-flex;align-items:center;gap:8px;">
          <span>←</span> Kembali ke Beranda
        </a>
      </div>

      <div class="video-detail-grid">
        <div>
          <div class="video-poster-card ${ev.posterImage ? 'has-photo' : ''}" style="background:${ev.posterImage ? `linear-gradient(180deg, rgba(12,74,110,0.38) 0%, rgba(12,74,110,0.78) 100%), url('${ev.posterImage}') center/cover no-repeat` : (ev.posterBg || '#BAE6FD')};">
            <div>
              <div class="video-poster-top">
                <div>
                  <div style="font-size:0.74rem;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;opacity:0.85;">SOUGEN CREATIVE</div>
                  <div class="video-poster-date">
                    <span class="day">${escapeHTML(ev.dayNum || '15')}</span>
                    <span class="month-year">${escapeHTML(ev.monthYear || 'NOV\n2026').replace(/\n/g, '<br>')}</span>
                  </div>
                  <div style="font-size:0.76rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;opacity:0.85;line-height:1.45;">
                    ${escapeHTML(ev.city || 'MAKASSAR')}<br>${escapeHTML(ev.location)}
                  </div>
                </div>
                <div class="video-poster-kanji">${escapeHTML(ev.kanji || '祭り')}</div>
              </div>
            </div>
            <div class="video-poster-bottom">
              <div class="video-poster-title">${escapeHTML(ev.posterTitle || ev.title).replace(/\n/g, '<br>')}</div>
              <div class="video-poster-num">${escapeHTML(ev.posterNum || '01')}</div>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:var(--muted);margin-top:10px;padding:0 4px;">
            <span>Poster acara</span>
            <span style="font-family:monospace;">${escapeHTML(ev.shortDate || ev.date)}</span>
          </div>
        </div>

        <div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <span class="badge ${ev.isPaid ? 'badge-paid' : 'badge-free'}" style="font-size:0.72rem;padding:5px 12px;">
              ${ev.isPaid ? 'BERBAYAR' : 'GRATIS'}
            </span>
            <span class="badge badge-date" style="font-size:0.72rem;padding:5px 12px;">PENDAFTARAN DIBUKA</span>
          </div>

          <h1 style="font-family:var(--font-serif);font-size:clamp(1.75rem, 3.2vw, 2.35rem);line-height:1.15;color:var(--text);margin-bottom:10px;">
            ${escapeHTML(ev.title)}
          </h1>
          <p style="color:var(--muted);font-size:0.9rem;line-height:1.55;margin-bottom:6px;">
            ${escapeHTML(ev.desc)}
          </p>

          <div class="video-meta-grid">
            <div class="video-meta-item"><span>TANGGAL</span><strong>${escapeHTML(ev.date)}</strong></div>
            <div class="video-meta-item"><span>WAKTU</span><strong>${escapeHTML(ev.time || '10.00–21.00 WITA')}</strong></div>
            <div class="video-meta-item"><span>LOKASI</span><strong>${escapeHTML(ev.location)}</strong></div>
            <div class="video-meta-item"><span>KOTA</span><strong>${escapeHTML(ev.city || 'Makassar')}</strong></div>
          </div>

          <div style="margin-top:8px;">
            <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:var(--muted);margin-bottom:8px;">PILIH TIPE TIKET</div>
            <div class="ticket-tier-box">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="tier-radio"></span>
                <div>
                  <strong style="display:block;font-size:0.94rem;color:var(--text);">${ev.isPaid ? 'Tiket presale reguler' : 'Tiket masuk'}</strong>
                  <span style="font-size:0.8rem;color:var(--muted);">
                    ${ev.isPaid ? 'Akses masuk festival + QR E-Ticket instan' : 'Gratis, tetap perlu e-ticket untuk check-in'}
                  </span>
                </div>
              </div>
              <strong style="font-size:1rem;color:var(--gold);white-space:nowrap;">
                ${ev.isPaid ? formatRupiah(ev.price) : 'Gratis'}
              </strong>
            </div>

            <div class="qty-action-row">
              <div class="qty-stepper" aria-label="Jumlah tiket">
                <button type="button" onclick="changeTicketQty(-1)" aria-label="Kurangi jumlah">−</button>
                <span>${state.ticketQty}</span>
                <button type="button" onclick="changeTicketQty(1, ${quota.remaining})">+</button>
              </div>
              <button type="button" class="btn btn-gold" style="height:42px;padding:0 22px;border-radius:9px;font-size:0.88rem;" onclick="openQuickTicketCheckout('${escapeHTML(ev.slug)}')">
                ${ev.isPaid ? `Beli tiket (${formatRupiah(totalNominal)})` : 'Ambil tiket gratis'}
              </button>
            </div><p style="font-size:0.76rem;color:var(--muted);margin-bottom:12px;">
     ${quota.remaining === 0
       ? `<span style="color:#dc2626;font-weight:700;">Batas maksimal ${quota.max} tiket per akun untuk event ini sudah tercapai (${quota.used}/${quota.max}).</span>`
       : `Maksimal ${quota.max} tiket per akun untuk event ini (Terpakai: ${quota.used}/${quota.max} · Sisa kuota: ${quota.remaining}). E-ticket QR terbit terpisah per peserta.`
     }
   </p>
   ${quota.remaining > 0 ? renderAttendeeInputs(state.ticketQty || 1) : ''}
          </div>

          <div class="video-accordion">
            <div class="video-acc-item">
              <button type="button" class="video-acc-trigger" onclick="toggleVideoAcc('terms')">
                <span>Ketentuan tiket</span><span class="plus">${state.openAcc.terms ? '−' : '+'}</span>
              </button>
              ${state.openAcc.terms ? `
                <div class="video-acc-body">
                  1. Satu E-Ticket ber-QR Code unik berlaku untuk satu kali scan di pintu masuk (Anti-Duplicate Check-in).<br>
                  2. Tiket &amp; riwayat pembayaran tersimpan terpisah khusus untuk akun Anda sendiri.
                </div>` : ''}
            </div>
            <div class="video-acc-item">
              <button type="button" class="video-acc-trigger" onclick="toggleVideoAcc('checkin')">
                <span>Check-in dan lokasi</span><span class="plus">${state.openAcc.checkin ? '−' : '+'}</span>
              </button>
              ${state.openAcc.checkin ? `
                <div class="video-acc-body">
                  Lokasi: <strong>${escapeHTML(ev.location)}</strong> (${escapeHTML(ev.city || 'Indonesia')}).<br>
                  Siapkan kode QR pada ponsel Anda saat tiba di gate agar proses pemindaian panitia selesai kurang dari 10 detik.
                </div>` : ''}
            </div>
          </div>

          <div class="video-booth-callout">
            <div>
              <h3>Mau buka booth di acara ini?</h3>
              <p>Booth UMKM, merchandise, dan kuliner dibuka lewat halaman tenant.</p>
            </div>
            <a class="video-booth-btn" href="#/tenant">Sewa booth</a>
          </div>
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// HALAMAN METODE PEMBAYARAN (TUJUAN LANGSUNG DARI "LAKUKAN SIMULASI PEMBAYARAN")
// =========================================================================
function renderPaymentPage() {
  const order = state.pendingOrder;
  if (!order) {
    return `
      <section class="section wrap" style="padding-top:28px;">
        <div class="panel" style="max-width:520px;margin:0 auto;text-align:center;padding:28px;">
          <h1 style="font-family:var(--font-serif);font-size:1.5rem;margin-bottom:8px;">Belum Ada Tagihan Aktif</h1>
          <p style="color:var(--muted);font-size:0.86rem;margin-bottom:18px;">
            Silakan pilih tiket acara atau paket sewa booth terlebih dahulu untuk melanjutkan ke metode pembayaran.
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <a class="btn btn-gold btn-sm" href="#/">Lihat Event</a>
            <a class="btn btn-tosca btn-sm" href="#/tenant">Sewa Booth</a>
          </div>
        </div>
      </section>
    `;
  }

  const activeBank = VA_BANKS.find(b => b.id === state.vaBank) || VA_BANKS[0];
  const cleanPhone = (order.contact || '081234567890').replace(/\D/g, '') || '081234567890';
  const vaNumber = activeBank.prefix + cleanPhone.slice(-10).padStart(10, '0');
  const isQRIS = state.payMethod === 'QRIS';
  const isVA = state.payMethod === 'Transfer VA';
  const isEW = state.payMethod === 'E-wallet';

  return `
    <section class="section wrap" style="padding-top:24px;">
      <div style="margin-bottom:18px;">
        <a href="#/" style="font-size:0.88rem;color:var(--muted);font-weight:700;display:inline-flex;align-items:center;gap:8px;">
          <span>←</span> Batalkan &amp; Kembali
        </a>
      </div>

      <div class="checkout-grid">
        <!-- Kolom Kiri: Pilih Metode Pembayaran & Instruksi -->
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <span class="us-pill">PAYMENT GATEWAY · ${escapeHTML((state.paymentProvider || 'sandbox').toUpperCase())}</span>
            <span style="font-family:monospace;font-size:0.78rem;color:var(--muted);">${escapeHTML(order.invoiceId)}</span>
          </div>
          <div class="pay-timer-box ${state.paymentExpired ? 'expired' : ''}" id="pay-timer-box">
            <span>${state.paymentExpired ? '⛔ Tagihan Kedaluwarsa (Expired)' : '⏳ Batas Waktu Pembayaran'}</span>
            <span id="pay-countdown-label" style="font-family:monospace;font-size:0.95rem;">${state.paymentExpired ? '00:00' : formatPaymentRemaining()}</span>
          </div>
          <h1 style="font-family:var(--font-serif);font-size:1.55rem;color:var(--text);margin-bottom:4px;">Metode Pembayaran</h1>
          <p style="font-size:0.84rem;color:var(--muted);margin-bottom:16px;">
            Pilih salah satu metode pembayaran di bawah ini, lalu tekan tombol konfirmasi untuk menerbitkan E-Ticket QR khusus akun Anda.
          </p>

          <div class="form-label" style="margin-bottom:8px;">1. PILIH KANAL PEMBAYARAN</div>
          <div class="pay-methods" style="margin-bottom:16px;">
            <button type="button" class="pay-option ${isQRIS ? 'active' : ''}" onclick="selectPayMethod('QRIS')">QRIS (Instan)</button>
            <button type="button" class="pay-option ${isVA ? 'active' : ''}" onclick="selectPayMethod('Transfer VA')">Transfer VA</button>
            <button type="button" class="pay-option ${isEW ? 'active' : ''}" onclick="selectPayMethod('E-wallet')">E-Wallet</button>
          </div>

          ${isQRIS ? `
            <div style="background:#F0F9FF;border:1.5px solid var(--line-strong);border-radius:12px;padding:18px;text-align:center;">
              <div style="display:flex;justify-content:center;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                <span style="font-size:0.78rem;font-weight:800;color:#0369A1;letter-spacing:0.06em;">QRIS · ${escapeHTML((state.qrisMerchantName || 'Sougen Creative Management').toUpperCase())}</span>
                <span class="badge ${state.qrisImage ? 'badge-free' : 'badge-paid'}">${state.qrisImage ? 'QRIS ASLI' : 'MODE SIMULASI'}</span>
              </div>
              <div style="background:#FFFFFF;padding:10px;border-radius:12px;width:${state.qrisImage ? '220px' : '168px'};height:${state.qrisImage ? 'auto' : '168px'};min-height:168px;margin:0 auto 10px;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;">
                ${state.qrisImage
                  ? `<img src="${state.qrisImage}" alt="QRIS ${escapeHTML(state.qrisMerchantName)}" style="width:100%;max-height:260px;object-fit:contain;border-radius:8px;display:block;">`
                  : renderUniqueQR('QRIS|' + order.invoiceId + '|' + order.amount)
                }
              </div>
              <div style="font-size:0.82rem;color:var(--text);font-weight:700;">Scan kode QRIS di atas melalui GoPay, OVO, DANA, ShopeePay, atau Mobile Banking</div>
              <div style="font-size:0.75rem;color:var(--muted);margin-top:4px;">
                ${state.qrisImage
                  ? `Pastikan nama penerima <strong>${escapeHTML(state.qrisMerchantName)}</strong> dan nominal tepat <strong>${formatRupiah(order.amount)}</strong>.`
                  : 'Mode simulasi aktif · Admin dapat mengunggah gambar QRIS asli melalui menu Panitia &amp; QRIS.'
                }
              </div>
            </div>
          ` : isVA ? `
            <div style="background:#F0F9FF;border:1.5px solid var(--line-strong);border-radius:12px;padding:16px;">
              <div class="form-label" style="margin-bottom:8px;">2. PILIH BANK VIRTUAL ACCOUNT</div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px;">
                ${VA_BANKS.map(b => `
                  <button type="button" class="pay-option ${state.vaBank === b.id ? 'active' : ''}" onclick="selectVaBank('${b.id}')">${b.label}</button>
                `).join('')}
              </div>
              <div style="background:#FFFFFF;border:1px solid var(--line-strong);border-radius:10px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <div style="font-size:0.72rem;color:var(--muted);font-weight:700;">NOMOR VIRTUAL ACCOUNT (${escapeHTML(activeBank.id)})</div>
                  <div style="font-family:monospace;font-size:1.18rem;font-weight:800;color:#0284C7;letter-spacing:0.06em;">${escapeHTML(vaNumber)}</div>
                </div>
                <button type="button" class="btn btn-tosca btn-sm" onclick="copyTextToClipboard('${escapeHTML(vaNumber)}', 'Nomor VA disalin!')">Salin VA</button>
              </div>
              <p style="font-size:0.76rem;color:var(--muted);margin-top:8px;">Transfer sesuai total tagihan ke nomor Virtual Account di atas (penerima: Sougen Creative Management).</p>
            </div>
          ` : `
            <div style="background:#F0F9FF;border:1.5px solid var(--line-strong);border-radius:12px;padding:16px;">
              <div class="form-label" style="margin-bottom:8px;">2. PILIH APLIKASI E-WALLET</div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px;">
                ${EWALLET_PROVIDERS.map(ew => `
                  <button type="button" class="pay-option ${state.ewalletProvider === ew ? 'active' : ''}" onclick="selectEwalletProvider('${ew}')">${ew}</button>
                `).join('')}
              </div>
              <div style="background:#FFFFFF;border:1px solid var(--line-strong);border-radius:10px;padding:12px 14px;">
                <div style="font-size:0.72rem;color:var(--muted);font-weight:700;">AKUN ${escapeHTML(state.ewalletProvider.toUpperCase())} TERHUBUNG</div>
                <div style="font-family:monospace;font-size:1.05rem;font-weight:800;color:#0C4A6E;margin-top:2px;">${escapeHTML(order.contact)}</div>
                <div style="font-size:0.75rem;color:var(--muted);margin-top:4px;">Notifikasi konfirmasi akan dikirim ke aplikasi ${escapeHTML(state.ewalletProvider)} Anda.</div>
              </div>
            </div>
          `}
        </div>

        <!-- Kolom Kanan: Ringkasan Tagihan & Tombol Konfirmasi Bayar -->
        <div class="panel">
          <h2 style="font-family:var(--font-serif);font-size:1.25rem;color:var(--text);margin-bottom:12px;">Ringkasan Tagihan</h2>
          <div style="display:grid;gap:10px;font-size:0.85rem;margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--line);">
              <span style="color:var(--muted);">Akun Pemesan</span>
              <strong>${escapeHTML(state.userName)} (${escapeHTML(state.userEmail)})</strong>
            </div>
            <div style="display:flex;justify-content:space-between;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--line);">
              <span style="color:var(--muted);">Nama Pemegang / Brand</span>
              <strong>${escapeHTML(order.holder)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--line);">
              <span style="color:var(--muted);">Acara / Layanan</span>
              <strong style="text-align:right;">${escapeHTML(order.eventTitle)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--line);">
              <span style="color:var(--muted);">Rincian</span>
              <strong style="text-align:right;">${escapeHTML(order.type)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;gap:10px;padding-bottom:8px;border-bottom:1px solid var(--line);">
              <span style="color:var(--muted);">Metode Dipilih</span>
              <strong style="color:#0284C7;">${escapeHTML(isVA ? `Transfer VA (${state.vaBank})` : (isEW ? `E-Wallet (${state.ewalletProvider})` : 'QRIS'))}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:4px;">
              <span style="font-weight:700;color:var(--text);">Total Pembayaran</span>
              <strong style="font-family:var(--font-serif);font-size:1.35rem;color:#0284C7;">${formatRupiah(order.amount)}</strong>
            </div>
          </div>

          <div style="display:grid;gap:8px;">
            ${state.paymentExpired ? `
              <button type="button" class="btn btn-gold" style="width:100%;height:46px;font-size:0.94rem;" onclick="regeneratePaymentInvoice()">
                🔄 Buat Ulang Tagihan Pembayaran
              </button>
            ` : `
              <button type="button" class="btn btn-gold" style="width:100%;height:46px;font-size:0.94rem;" ${state.isSubmitting ? 'disabled' : ''} onclick="completeSimulatedPayment()">
                ${state.isSubmitting ? 'Memverifikasi Pembayaran...' : `✓ Konfirmasi &amp; Bayar Sekarang (${formatRupiah(order.amount)})`}
              </button>
            `}
            <button type="button" class="btn btn-ghost btn-sm" style="width:100%;" ${state.isSubmitting ? 'disabled' : ''} onclick="cancelPendingOrder()">
              Batalkan Transaksi
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderTenant() {
  const activePkg = BOOTH_PACKAGES.find(p => p.shortName === state.selectedBoothPkg) || BOOTH_PACKAGES[0];
  return `
    <section class="section wrap" style="padding-top:20px;">
      <div style="margin-bottom:18px;">
        <a href="#/" style="font-size:0.88rem;color:var(--muted);font-weight:700;display:inline-flex;align-items:center;gap:8px;">
          <span>←</span> Kembali ke Beranda
        </a>
      </div>

      <div class="video-detail-grid">
        <div>
          <div class="panel" style="padding:22px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <span class="badge badge-paid">REGISTRASI TENANT DIBUKA</span>
              <span class="badge badge-date">OTOMATIS VIA PAYMENT GATEWAY</span>
            </div>
            <h1 style="font-family:var(--font-serif);font-size:clamp(1.55rem, 2.6vw, 2.05rem);color:var(--text);margin-bottom:8px;line-height:1.2;">
              Sewa Booth UMKM, Merchandise &amp; Kuliner
            </h1>
            <p style="color:var(--muted);font-size:0.88rem;margin-bottom:16px;">
              Pilih paket ukuran stand di sebelah kanan dan klik nomor ketersediaan slot booth di bawah ini. Slot terpilih otomatis terkunci di database MySQL setelah pembayaran.
            </p>

            <div style="font-size:0.74rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#0369A1;margin-bottom:8px;">
              PILIH NOMOR SLOT BOOTH (TERPILIH: ${escapeHTML(state.selectedBoothSlot)})
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-bottom:18px;">
              ${state.boothSlots.map(s => {
                const isSel = state.selectedBoothSlot === s.code;
                const borderCol = isSel ? '#0284C7' : (s.available ? 'rgba(2,132,199,0.35)' : 'rgba(225,29,72,0.3)');
                const bgCol = isSel ? '#0284C7' : (s.available ? '#F0F9FF' : '#FFE4E6');
                const txtCol = isSel ? '#FFFFFF' : (s.available ? '#0C4A6E' : '#BE123C');
                return `
                <button type="button"
                  style="padding:10px 8px;border-radius:10px;border:1.5px solid ${borderCol};background:${bgCol};color:${txtCol};font-weight:800;cursor:${s.available ? 'pointer' : 'not-allowed'};opacity:${s.available ? '1' : '0.6'};transition:all 0.15s ease;"
                  ${!s.available ? 'disabled' : ''} onclick="selectBoothSlot('${escapeHTML(s.code)}')">
                  <div style="font-size:0.92rem;">${escapeHTML(s.code)}</div>
                  <div style="font-size:0.68rem;opacity:0.9;">${s.available ? escapeHTML(s.area) : 'TERISI'}</div>
                </button>`;
              }).join('')}
            </div>

            <div style="background:#F0F9FF;border:1.5px solid var(--line-strong);border-radius:12px;padding:16px;font-size:0.85rem;display:grid;gap:7px;">
              <strong style="color:#0369A1;font-size:0.92rem;">Fasilitas Termasuk:</strong>
              ${activePkg.features.map(f => `<div style="color:#0C4A6E;font-weight:600;">✓ ${escapeHTML(f)}</div>`).join('')}
            </div>
          </div>
        </div>

        <div>
          <div style="font-size:0.75rem;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#0369A1;margin-bottom:10px;">
            PILIH TIPE BOOTH TENANT
          </div>

          ${BOOTH_PACKAGES.map(pkg => {
            const isSelected = pkg.shortName === activePkg.shortName;
            return `
              <div class="ticket-tier-box ${isSelected ? '' : 'unselected'}" onclick="selectBoothPkgCard('${escapeHTML(pkg.shortName)}')">
                <div style="display:flex;align-items:center;gap:14px;">
                  <span class="tier-radio"></span>
                  <div>
                    <strong style="display:block;font-size:0.96rem;color:#0C4A6E;font-weight:800;margin-bottom:2px;">${escapeHTML(pkg.name)}</strong>
                    <span style="font-size:0.8rem;color:#334155;font-weight:600;">${escapeHTML(pkg.size)} · <span style="color:#0284C7;font-weight:700;">${escapeHTML(pkg.remaining)}</span></span>
                  </div>
                </div>
                <strong style="font-size:1.02rem;color:#0284C7;font-weight:800;white-space:nowrap;">${formatRupiah(pkg.price)}</strong>
              </div>`;
          }).join('')}

          <div class="panel" style="margin-top:16px;" data-form-handler="submitTenantOrder">
            <h2 style="font-family:var(--font-serif);font-size:1.25rem;color:var(--text);margin-bottom:12px;">Data Pendaftaran Tenant (Slot ${escapeHTML(state.selectedBoothSlot)})</h2>
            <div class="form-group">
              <label class="form-label" for="tenant-name">Nama Brand / UMKM</label>
              <input class="form-input" id="tenant-name" required value="${escapeHTML(state.userName || 'Takoyaki Matsuri Makassar')}" placeholder="Contoh: Takoyaki Senpai">
            </div>
            <div class="form-group">
              <label class="form-label" for="tenant-contact">Nomor WhatsApp Aktif</label>
              <input class="form-input" id="tenant-contact" required value="${escapeHTML(state.userPhone || '081355667788')}" placeholder="0813...">
            </div>
            <input type="hidden" id="tenant-pkg" value="${escapeHTML(activePkg.shortName)}">
            <button type="button" onclick="submitTenantOrder({ preventDefault() {} })" class="btn btn-gold" style="width:100%;height:48px;border-radius:10px;font-size:0.95rem;">
              Lanjut ke Pembayaran Sewa Booth (${formatRupiah(activePkg.price)})
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// HALAMAN E-TICKET & RIWAYAT PEMBAYARAN (TERPISAH PER USER & TAB TERPISAH)
// =========================================================================
function renderTickets() {
  const myTickets = getMyTickets();
  const activeTab = state.ticketSubTab || 'qr';

  return `
    <section class="section wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow">04 · AKUN: ${escapeHTML(state.userName)} (${escapeHTML(state.userEmail)})</span>
          <h1 class="section-title">E-Ticket &amp; Riwayat Saya</h1>
          <p class="section-sub">Setiap akun memiliki QR E-Ticket dan riwayat pembayaran masing-masing secara terpisah.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${myTickets.length && activeTab === 'qr' ? '<button type="button" class="btn btn-tosca btn-sm" onclick="window.print()">🖨️ Unduh / Cetak PDF</button>' : ''}
        </div>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">
        <button type="button" class="btn ${activeTab === 'qr' ? 'btn-gold' : 'btn-ghost'} btn-sm" onclick="setTicketSubTab('qr')">
          🎟️ E-Ticket &amp; QR Saya (${myTickets.length})
        </button>
        <button type="button" class="btn ${activeTab === 'history' ? 'btn-gold' : 'btn-ghost'} btn-sm" onclick="setTicketSubTab('history')">
          🧾 Riwayat Pembayaran Saya (${myTickets.length})
        </button>
      </div>

      ${myTickets.length === 0 ? `
        <div class="panel" style="text-align:center;padding:32px 20px;">
          <h2 style="font-family:var(--font-serif);font-size:1.3rem;margin-bottom:6px;">Belum Ada E-Ticket atau Riwayat Pembayaran</h2>
          <p style="font-size:0.86rem;color:var(--muted);margin-bottom:16px;">
            Akun <strong>${escapeHTML(state.userEmail)}</strong> belum melakukan pembelian tiket maupun sewa booth.
          </p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <a class="btn btn-gold btn-sm" href="#/">Lihat Jadwal Event</a>
            <a class="btn btn-tosca btn-sm" href="#/tenant">Sewa Booth UMKM</a>
          </div>
        </div>
      ` : activeTab === 'qr' ? `
        ${myTickets.map((t) => `
          <article class="ticket-card">
            <div class="ticket-main">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
                <span class="badge ${t.amount > 0 ? 'badge-paid' : 'badge-free'}">${escapeHTML(t.status)}</span>
                <span style="font-family:monospace;color:var(--gold);font-weight:700;">#${escapeHTML(t.code)}</span>
              </div>
              <h2 style="font-family:var(--font-serif);font-size:1.45rem;margin-bottom:12px;">${escapeHTML(t.eventTitle)}</h2>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;font-size:0.85rem;">
                <div><span style="color:var(--muted);display:block;">Nama Pemegang</span><strong>${escapeHTML(t.holder)}</strong></div>
                <div><span style="color:var(--muted);display:block;">Kategori</span><strong style="color:var(--tosca);">${escapeHTML(t.type)}</strong></div>
                <div><span style="color:var(--muted);display:block;">Status Gate</span><strong style="color:${t.checkedIn ? '#15803D' : 'var(--gold)'};">${t.checkedIn ? `SUDAH CHECK-IN ✓ (${escapeHTML(t.checkInTime || 'Valid')})` : 'SIAP DIPINDAI DI GATE'}</strong></div>
              </div>
              <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line);font-size:0.78rem;color:var(--muted);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <span>📍 Lokasi: ${escapeHTML(t.location)} · ${escapeHTML(t.date)}</span>
                <button type="button" class="btn btn-tosca btn-sm" style="padding:5px 10px;font-size:0.74rem;" onclick="shareTicketWhatsApp('${escapeHTML(t.code)}')">📲 Kirim ke WhatsApp</button>
              </div>
            </div>
            <div class="ticket-stub">
              <div style="background:#FFFFFF;padding:8px;border-radius:12px;width:126px;height:126px;margin-bottom:8px;border:1px solid var(--line);">
                ${renderUniqueQR(t.code + '|' + (t.ownerEmail || state.userEmail))}
              </div>
              <span style="font-family:monospace;font-size:0.76rem;font-weight:700;color:var(--text);">${escapeHTML(t.code)}</span>
              <span style="font-size:0.68rem;color:var(--muted);margin-top:2px;">QR Unik Akun Anda</span>
            </div>
          </article>
        `).join('')}
      ` : `
        <div class="panel" style="padding:18px;">
          <div style="margin-bottom:12px;">
            <h2 style="font-family:var(--font-serif);font-size:1.25rem;">Riwayat Pembayaran (${escapeHTML(state.userName)})</h2>
            <p style="font-size:0.8rem;color:var(--muted);">Daftar transaksi yang terverifikasi khusus untuk akun <strong>${escapeHTML(state.userEmail)}</strong>.</p>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kode Transaksi</th>
                  <th>Waktu</th>
                  <th>Acara / Booth</th>
                  <th>Metode</th>
                  <th>Nominal</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${myTickets.map(t => `
                  <tr>
                    <td style="font-family:monospace;font-weight:700;color:var(--gold);">#${escapeHTML(t.code)}</td>
                    <td>${escapeHTML(t.time)}</td>
                    <td><strong>${escapeHTML(t.eventTitle)}</strong><div style="font-size:0.74rem;color:var(--muted);">${escapeHTML(t.type)}</div></td>
                    <td>${escapeHTML(t.method)}</td>
                    <td><strong>${formatRupiah(t.amount)}</strong></td>
                    <td><span class="badge ${t.amount > 0 ? 'badge-paid' : 'badge-free'}">${escapeHTML(t.status)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    </section>
  `;
}

// =========================================================================
// DASHBOARD ADMIN (CRUD LENGKAP TERHUBUNG PHP + MYSQL)
// =========================================================================
function renderAdminDashboard() {
  if (!state.isLoggedIn || state.userRole !== 'admin') {
    return `
      <section class="section wrap" style="padding-top:32px;">
        <div class="admin-card" style="max-width:430px;margin:16px auto 32px;padding:26px;" data-form-handler="handleAdminLoginSubmit">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="us-pill">OPSI 2 · PORTAL ADMIN (#/admin)</span>
            <a href="#/" style="font-size:0.78rem;color:var(--muted);font-weight:700;">← Beranda</a>
          </div>
          <h1 style="font-family:var(--font-serif);font-size:1.5rem;color:var(--text);margin-bottom:4px;">Login Khusus Admin EO</h1>
          <p style="font-size:0.82rem;color:var(--muted);margin-bottom:16px;">
            Halaman terpisah khusus panitia Sougen Creative untuk membuka Scan QR Gate dan CRUD database.
          </p>
          <div class="form-group">
            <label class="form-label" for="admin-login-email">Email Admin</label>
            <input type="email" class="form-input" id="admin-login-email" placeholder="admin@sougen.com" required>
          </div>
          <div class="form-group" style="margin-bottom:14px;">
            <label class="form-label" for="admin-login-password">Password Admin</label>
            <input type="password" class="form-input" id="admin-login-password" placeholder="••••••••" required>
          </div>
          <p id="admin-login-error" class="field-error" role="alert"></p>
          <button type="button" class="btn btn-gold" style="width:100%;height:44px;" onclick="handleAdminLoginSubmit({ preventDefault() {} })">
            Masuk ke Dashboard Admin
          </button>
          <div style="margin-top:14px;padding:10px 12px;border:1px dashed var(--line-strong);border-radius:10px;background:#F8FAFC;font-size:0.78rem;color:var(--muted);">
            <strong style="color:var(--text);">Akun Demo Admin:</strong> admin@sougen.com / admin123
            <div style="margin-top:8px;">
              <button type="button" class="btn btn-tosca btn-sm" style="width:100%;" onclick="fillAdminPortalDemo()">
                Isi Otomatis Akun Demo Admin
              </button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  const totalRevenue = state.tickets.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const visitorTickets = state.tickets.filter(t => t.category !== 'Sewa Tenant');
  const tenantBookings = state.tickets.filter(t => t.category === 'Sewa Tenant');
  const checkedInCount = state.tickets.filter(t => t.checkedIn).length;
  const res = state.scanResult;
  const q = (state.adminSearch || '').trim().toLowerCase();

  let tabBody = '';

  if (state.adminSubTab === 'scanner') {
    tabBody = `
      <div class="checkout-grid">
        <div class="admin-card">
          <span class="us-pill" style="margin-bottom:8px;">MODUL PANITIA · GATE CHECK-IN</span>
          <h2 style="font-family:var(--font-serif);font-size:1.4rem;margin-bottom:6px;">Scan QR E-Ticket</h2>
          <p style="font-size:0.82rem;color:var(--muted);margin-bottom:16px;">
            Masukkan atau pindai kode QR tiket pengunjung/tenant untuk validasi pintu masuk. Sistem otomatis menolak tiket duplikat.
          </p>
          <div class="scan-box">
            <div style="font-size:2rem;margin-bottom:8px;">📷</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;" data-form-handler="handleManualScan">
              <input class="form-input" id="scan-code-input" style="flex:1;font-family:monospace;font-weight:700;font-size:1rem;background:#FFFFFF;text-align:center;" placeholder="Ketik Kode QR (misal: SG-2026-8841)" value="${escapeHTML(state.tickets[0]?.code || 'SG-2026-8841')}" required>
              <button type="button" onclick="handleManualScan({ preventDefault() {} })" class="btn btn-gold" style="width:100%;">Validasi &amp; Check-In Sekarang</button>
              <button type="button" onclick="toggleCameraScanner()" class="btn ${state.cameraActive ? 'btn-crimson' : 'btn-tosca'} btn-sm" style="width:100%;">
                ${state.cameraActive ? '⏹ Tutup Kamera Scanner' : '📹 Buka Kamera Scan QR (Web API)'}
              </button>
            </div>
            ${state.cameraActive ? `
              <div class="camera-box">
                <video id="qr-camera-video" autoplay playsinline muted></video>
                <div id="qr-camera-status" style="padding:8px 10px;font-size:0.75rem;color:#E0F2FE;font-weight:600;">Arahkan kamera ke QR Code E-Ticket pengunjung...</div>
              </div>
            ` : ''}
          </div>
          ${res ? `
            <div style="margin-top:16px;padding:16px;border-radius:12px;border:2px solid ${res.type === 'success' ? '#15803D' : 'var(--crimson)'};background:${res.type === 'success' ? '#DCFCE7' : '#FFE4E6'};">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span class="badge ${res.type === 'success' ? 'badge-free' : 'badge-paid'}" style="${res.type !== 'success' ? 'background:var(--crimson);color:#fff;' : ''}">${escapeHTML(res.badge)}</span>
                <span style="font-size:0.74rem;color:var(--muted);">Respon &lt; 1 dtk</span>
              </div>
              <h3 style="font-family:var(--font-serif);font-size:1.15rem;color:var(--text);margin-bottom:4px;">${escapeHTML(res.title)}</h3>
              <p style="font-size:0.84rem;color:var(--text);">${escapeHTML(res.message)}</p>
            </div>` : ''}
        </div>

        <div class="admin-card">
          <h3 style="font-family:var(--font-serif);font-size:1.2rem;margin-bottom:4px;">Daftar Antrean Gate (${checkedInCount}/${state.tickets.length} Hadir)</h3>
          <p style="font-size:0.78rem;color:var(--muted);margin-bottom:12px;">Klik tombol di samping nama untuk simulasi scan langsung.</p>
          <div style="display:grid;gap:10px;">
            ${state.tickets.map(t => `
              <div style="padding:12px 14px;border-radius:10px;border:1px solid var(--line);background:#F0F9FF;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <div style="font-family:monospace;font-weight:800;color:var(--gold);font-size:0.86rem;">#${escapeHTML(t.code)} · ${escapeHTML(t.holder)}</div>
                  <div style="font-size:0.76rem;color:var(--muted);">
                    ${escapeHTML(t.type)} —
                    <strong style="color:${t.checkedIn ? '#15803D' : 'var(--text)'};">
                      ${t.checkedIn ? `SUDAH MASUK ✓ (${escapeHTML(t.checkInTime || 'Valid')})` : 'BELUM CHECK-IN'}
                    </strong>
                  </div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn ${t.checkedIn ? 'btn-crimson' : 'btn-gold'} btn-sm" onclick="verifyTicketCode('${escapeHTML(t.code)}')">
                    ${t.checkedIn ? 'Uji Scan Ulang' : '📷 Scan Masuk'}
                  </button>
                  ${t.checkedIn ? `<button type="button" class="btn btn-ghost btn-sm" onclick="resetTicketCheckIn('${escapeHTML(t.code)}')">Reset</button>` : ''}
                </div>
              </div>`).join('')}
          </div>
        </div>
      </div>
    `;
  } else if (state.adminSubTab === 'events') {
    const list = state.events.filter(e => !q || e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q));
    tabBody = `
      <div class="admin-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <h2 style="font-family:var(--font-serif);font-size:1.35rem;">CRUD Kelola Event (${list.length})</h2>
            <p style="font-size:0.8rem;color:var(--muted);">Tambah, ubah, dan hapus katalog event langsung ke tabel <code>events</code> MySQL.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="admin-search-input" class="form-input" style="width:210px;padding:7px 10px;" placeholder="Cari judul/lokasi..." value="${escapeHTML(state.adminSearch)}" oninput="setAdminSearch(this.value)">
            <button type="button" class="btn btn-gold btn-sm" onclick="openEventCrudModal()">+ Tambah Event</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Latar</th><th>Judul Event</th><th>Tanggal &amp; Lokasi</th><th>Status</th><th>Harga</th><th>Aksi CRUD</th></tr></thead>
            <tbody>
              ${list.map(ev => `
                <tr>
                  <td style="width:72px;">
                    ${ev.posterImage
                      ? `<img src="${ev.posterImage}" alt="${escapeHTML(ev.title)}" style="width:56px;height:40px;object-fit:cover;border-radius:8px;border:1px solid var(--line);display:block;">`
                      : `<div style="width:56px;height:40px;border-radius:8px;background:${ev.themeGrad};border:1px solid var(--line);"></div>`
                    }
                  </td>
                  <td><strong>${escapeHTML(ev.title)}</strong><div style="font-size:0.74rem;color:var(--muted);">${escapeHTML(ev.quota)}</div></td>
                  <td>${escapeHTML(ev.date)}<div style="font-size:0.74rem;color:var(--muted);">${escapeHTML(ev.location)}</div></td>
                  <td><span class="badge ${ev.status === 'past' ? 'badge-past' : (ev.isPaid ? 'badge-paid' : 'badge-free')}">${ev.status === 'past' ? 'Arsip' : (ev.isPaid ? 'Berbayar' : 'Gratis')}</span></td>
                  <td><strong>${ev.isPaid ? formatRupiah(ev.price) : 'Gratis'}</strong></td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-tosca btn-sm" onclick="openEventCrudModal(${ev.id})">Edit</button>
                    <button type="button" class="btn btn-crimson btn-sm" onclick="deleteEventItem(${ev.id})">Hapus</button>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (state.adminSubTab === 'transactions' || state.adminSubTab === 'tenants') {
    const isTenantTab = state.adminSubTab === 'tenants';
    const baseList = isTenantTab ? tenantBookings : visitorTickets;
    const list = baseList.filter(t => !q || t.code.toLowerCase().includes(q) || t.holder.toLowerCase().includes(q));
    tabBody = `
      <div class="admin-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <h2 style="font-family:var(--font-serif);font-size:1.35rem;">${isTenantTab ? `CRUD Data Booth Tenant (${list.length})` : `CRUD Rekap Tiket Pengunjung (${list.length})`}</h2>
            <p style="font-size:0.8rem;color:var(--muted);">Kelola transaksi di tabel <code>tickets</code> MySQL. Menghapus tenant otomatis membuka kembali slot booth.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="admin-search-input" class="form-input" style="width:210px;padding:7px 10px;" placeholder="Cari kode/nama..." value="${escapeHTML(state.adminSearch)}" oninput="setAdminSearch(this.value)">
            <button type="button" class="btn btn-gold btn-sm" onclick="exportAdminCSV('${isTenantTab ? 'tenants' : 'transactions'}')">📥 Unduh CSV</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Kode</th><th>Nama / Brand</th><th>Detail</th><th>Nominal</th><th>Status</th><th>Aksi CRUD</th></tr></thead>
            <tbody>
              ${list.map(t => `
                <tr>
                  <td style="font-family:monospace;font-weight:700;color:var(--gold);">#${escapeHTML(t.code)}</td>
                  <td><strong>${escapeHTML(t.holder)}</strong><div style="font-size:0.74rem;color:var(--muted);">${escapeHTML(t.ownerEmail || t.contact)}</div></td>
                  <td>${escapeHTML(t.type)}<div style="font-size:0.74rem;color:var(--muted);">${escapeHTML(t.eventTitle)}</div></td>
                  <td><strong>${formatRupiah(t.amount)}</strong></td>
                  <td><span class="badge ${t.checkedIn ? 'badge-free' : 'badge-paid'}">${escapeHTML(t.status)}</span></td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-tosca btn-sm" onclick="openTicketCrudModal(${t.id})">Edit</button>
                    <button type="button" class="btn btn-crimson btn-sm" onclick="deleteTicketItem(${t.id})">Hapus</button>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (state.adminSubTab === 'team_qris') {
    tabBody = `
      <div class="checkout-grid">
        <div class="admin-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <div>
              <h2 style="font-family:var(--font-serif);font-size:1.3rem;">Tim &amp; Panitia Sougen (${state.teamMembers.length})</h2>
              <p style="font-size:0.79rem;color:var(--muted);">Kelola foto dan profil panitia yang tampil di halaman Beranda &amp; Tentang.</p>
            </div>
            <button type="button" class="btn btn-gold btn-sm" onclick="openTeamCrudModal()">+ Tambah Panitia</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Foto</th><th>Nama &amp; Jabatan</th><th>Divisi</th><th>Aksi</th></tr></thead>
              <tbody>
                ${state.teamMembers.map(m => `
                  <tr>
                    <td style="width:64px;">
                      ${m.photo
                        ? `<img src="${m.photo}" alt="${escapeHTML(m.name)}" style="width:46px;height:46px;object-fit:cover;border-radius:50%;border:1px solid var(--line);display:block;">`
                        : `<div style="width:46px;height:46px;border-radius:50%;background:#E0F2FE;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-weight:800;color:#0369A1;">${escapeHTML(getInitials(m.name))}</div>`
                      }
                    </td>
                    <td><strong>${escapeHTML(m.name)}</strong><div style="font-size:0.74rem;color:var(--muted);">${escapeHTML(m.role)}</div></td>
                    <td><span class="badge badge-paid">${escapeHTML(m.division)}</span></td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-tosca btn-sm" onclick="openTeamCrudModal(${m.id})">Edit</button>
                      <button type="button" class="btn btn-crimson btn-sm" onclick="deleteTeamMember(${m.id})">Hapus</button>
                    </td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="admin-card">
          <span class="us-pill" style="margin-bottom:8px;">PENGATURAN PEMBAYARAN</span>
          <h2 style="font-family:var(--font-serif);font-size:1.3rem;margin-bottom:4px;">Gambar QRIS Asli</h2>
          <p style="font-size:0.79rem;color:var(--muted);margin-bottom:14px;">
            Unggah foto QRIS resmi Sougen Creative agar otomatis menggantikan QRIS simulasi pada halaman pembayaran.
          </p>
          <div class="form-group">
            <label class="form-label" for="qris-merchant-input">Nama Merchant QRIS</label>
            <input class="form-input" id="qris-merchant-input" value="${escapeHTML(state.qrisMerchantName || 'Sougen Creative Management')}" placeholder="Sougen Creative Management">
          </div>
          <div class="form-group">
            <label class="form-label" for="qris-photo-file">Upload Gambar QRIS (JPG / PNG / WEBP)</label>
            <input type="file" class="form-input" id="qris-photo-file" accept="image/*" onchange="handleQrisPhotoUpload(this)" style="padding:7px 10px;background:#FFFFFF;">
          </div>
          <div id="qris-admin-preview" style="margin:10px 0 14px;text-align:center;">
            ${state.qrisImage
              ? `<div style="background:#F0F9FF;border:1.5px solid var(--line-strong);border-radius:12px;padding:12px;">
                   <img src="${state.qrisImage}" alt="Pratinjau QRIS" style="max-width:210px;max-height:240px;object-fit:contain;border-radius:8px;margin:0 auto;display:block;background:#fff;padding:6px;border:1px solid var(--line);">
                   <div style="font-size:0.74rem;color:#15803D;font-weight:700;margin-top:8px;">✓ QRIS Asli Aktif di Halaman Pembayaran</div>
                 </div>`
              : `<div style="padding:16px;border:1.5px dashed var(--line-strong);border-radius:12px;background:#F8FAFC;font-size:0.78rem;color:var(--muted);">
                   Belum ada gambar QRIS asli · Saat ini memakai QRIS Simulasi
                 </div>`
            }
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-gold btn-sm" style="flex:1;" onclick="saveQrisSettings()">Simpan Pengaturan QRIS</button>
            ${state.qrisImage ? `<button type="button" class="btn btn-crimson btn-sm" onclick="clearQrisSettings()">Pakai Simulasi</button>` : ''}
          </div>
        </div>
      </div>
    `;
  } else {
    const list = state.galleryItems.filter(g => !q || g.title.toLowerCase().includes(q) || g.meta.toLowerCase().includes(q));
    tabBody = `
      <div class="admin-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <div>
            <h2 style="font-family:var(--font-serif);font-size:1.35rem;">CRUD Kelola Gallery (${list.length})</h2>
            <p style="font-size:0.8rem;color:var(--muted);">Tambah, ubah, dan hapus item dokumentasi di tabel <code>gallery_items</code> MySQL.</p>
          </div>
          <button type="button" class="btn btn-gold btn-sm" onclick="openGalleryCrudModal()">+ Tambah Gallery</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Foto</th><th>Judul</th><th>Keterangan</th><th>Aksi CRUD</th></tr></thead>
            <tbody>
              ${list.map(g => `
                <tr>
                  <td style="width:74px;">
                    ${g.image
                      ? `<img src="${g.image}" alt="${escapeHTML(g.title)}" style="width:56px;height:42px;object-fit:cover;border-radius:8px;border:1px solid var(--line);display:block;">`
                      : `<div style="width:56px;height:42px;border-radius:8px;background:#E0F2FE;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:0.72rem;color:#0369A1;font-weight:700;">Foto</div>`
                    }
                  </td>
                  <td><strong>${escapeHTML(g.title)}</strong></td>
                  <td>${escapeHTML(g.meta)}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-tosca btn-sm" onclick="openGalleryCrudModal(${g.id})">Edit</button>
                    <button type="button" class="btn btn-crimson btn-sm" onclick="deleteGalleryItem(${g.id})">Hapus</button>
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return `
    <section class="section wrap" style="padding-top:24px;">
      ${tabBody}
    </section>
  `;
}

// =========================================================================
// MODAL CRUD HANDLERS (EVENTS, TICKETS/TENANTS, GALLERY)
// =========================================================================
function readCompressedImageFile(input, maxW, quality, onDone) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('File harus berupa gambar (JPG, PNG, atau WEBP).');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() {
      const scale = img.width > maxW ? (maxW / img.width) : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
      onDone(canvas.toDataURL(mime, quality));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

window.__eventDraftPoster = '';

window.updateEventPosterPreview = function() {
  const box = document.getElementById('ev-poster-preview');
  if (!box) return;
  if (window.__eventDraftPoster) {
    box.innerHTML = `
      <div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--line-strong);background:#F0F9FF;">
        <img src="${window.__eventDraftPoster}" alt="Pratinjau Latar Event" style="width:100%;height:130px;object-fit:cover;display:block;">
        <button type="button" class="btn btn-crimson btn-sm" style="position:absolute;top:6px;right:6px;background:rgba(255,255,255,0.92);" onclick="clearEventDraftPoster()">Hapus Foto</button>
      </div>
    `;
  } else {
    box.innerHTML = `
      <div style="padding:10px;border:1.5px dashed var(--line-strong);border-radius:10px;background:#F8FAFC;text-align:center;font-size:0.76rem;color:var(--muted);">
        Opsional · Unggah foto latar belakang kartu event (JPG/PNG/WEBP)
      </div>
    `;
  }
};

window.clearEventDraftPoster = function() {
  window.__eventDraftPoster = '';
  const f = document.getElementById('ev-poster-file');
  if (f) f.value = '';
  window.updateEventPosterPreview();
};

window.handleEventPosterUpload = function(input) {
  readCompressedImageFile(input, 960, 0.82, (dataUrl) => {
    window.__eventDraftPoster = dataUrl;
    window.updateEventPosterPreview();
  });
};

window.openEventCrudModal = function(editId) {
  const ev = editId ? state.events.find(e => e.id === editId) : null;
  window.__eventDraftPoster = ev && ev.posterImage ? ev.posterImage : '';
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="modal-backdrop" id="crud-backdrop">
      <div class="modal-box" style="max-width:490px;max-height:92vh;overflow-y:auto;">
        <h3 style="font-family:var(--font-serif);font-size:1.35rem;margin-bottom:12px;">${ev ? 'Edit Event' : 'Tambah Event Baru'}</h3>
        <div class="form-group"><label class="form-label">Judul Event</label><input class="form-input" id="ev-title" value="${escapeHTML(ev ? ev.title : '')}" placeholder="Contoh: Matsuri Sougen Vol. 5"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="form-group"><label class="form-label">Tanggal</label><input class="form-input" id="ev-date" value="${escapeHTML(ev ? ev.date : 'Min, 24 Jan 2027')}"></div>
          <div class="form-group"><label class="form-label">Kota</label><input class="form-input" id="ev-city" value="${escapeHTML(ev ? ev.city : 'Makassar')}"></div>
        </div>
        <div class="form-group"><label class="form-label">Lokasi Venue</label><input class="form-input" id="ev-loc" value="${escapeHTML(ev ? ev.location : 'Phinisi Point Mall, Makassar')}"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
          <div class="form-group"><label class="form-label">Status</label>
            <select class="form-input" id="ev-status">
              <option value="upcoming" ${!ev || ev.status === 'upcoming' ? 'selected' : ''}>Akan Datang</option>
              <option value="past" ${ev && ev.status === 'past' ? 'selected' : ''}>Sudah Lewat</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Biaya</label>
            <select class="form-input" id="ev-paid">
              <option value="1" ${!ev || ev.isPaid ? 'selected' : ''}>Berbayar</option>
              <option value="0" ${ev && !ev.isPaid ? 'selected' : ''}>Gratis (Rp 0)</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Harga (Rp)</label><input type="number" class="form-input" id="ev-price" value="${ev ? ev.price : 35000}"></div>
        </div>
        <div class="form-group"><label class="form-label">Deskripsi</label><textarea class="form-input" id="ev-desc" rows="2">${escapeHTML(ev ? ev.desc : '')}</textarea></div>
        <div class="form-group">
          <label class="form-label" for="ev-poster-file">Upload Foto Latar Belakang / Poster Event</label>
          <input type="file" class="form-input" id="ev-poster-file" accept="image/*" onchange="handleEventPosterUpload(this)" style="padding:7px 10px;background:#FFFFFF;">
          <div id="ev-poster-preview" style="margin-top:8px;"></div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="closeModal()">Batal</button>
          <button type="button" class="btn btn-gold btn-sm" onclick="saveEventCrud(${ev ? ev.id : 'null'})">Simpan ke Database</button>
        </div>
      </div>
    </div>
  `;
  window.updateEventPosterPreview();
  document.getElementById('crud-backdrop')?.addEventListener('click', (e) => { if (e.target.id === 'crud-backdrop') closeModal(); });
};

window.saveEventCrud = async function(editId) {
  const payload = {
    title: document.getElementById('ev-title').value.trim(),
    date: document.getElementById('ev-date').value.trim(),
    city: document.getElementById('ev-city').value.trim(),
    location: document.getElementById('ev-loc').value.trim(),
    status: document.getElementById('ev-status').value,
    isPaid: document.getElementById('ev-paid').value === '1',
    price: Number(document.getElementById('ev-price').value || 0),
    desc: document.getElementById('ev-desc').value.trim(),
    posterImage: window.__eventDraftPoster || ''
  };
  if (!payload.title || !payload.date || !payload.location) {
    showToast('Judul, tanggal, dan lokasi wajib diisi.');
    return;
  }
  try {
    if (state.supabaseConnected && sbClient) {
      const priceLabel = payload.isPaid ? formatRupiah(payload.price) : 'Gratis';
      const badgeText = payload.status === 'past'
        ? ('SUDAH LEWAT · ' + (payload.isPaid ? 'BERBAYAR' : 'GRATIS'))
        : (payload.isPaid ? ('BERBAYAR · ' + priceLabel) : 'GRATIS');
      const finalPoster = await uploadImageToSupabase(payload.posterImage, 'events');
      const rowData = {
        title: payload.title,
        status: payload.status,
        is_paid: payload.isPaid,
        price: payload.isPaid ? payload.price : 0,
        price_label: priceLabel,
        badge_text: badgeText,
        event_date: payload.date,
        location: payload.location,
        city: payload.city || 'Makassar',
        poster_image: finalPoster,
        description: payload.desc || 'Acara komunitas Sougen Creative Management.'
      };
      if (editId) {
        const { data, error } = await sbClient.from('events').update(rowData).eq('id', editId).select().single();
        if (error) throw new Error(error.message);
        state.events = state.events.map(e => e.id === editId ? mapSbEvent(data) : e);
      } else {
        rowData.slug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (Date.now() % 10000);
        rowData.poster_title = payload.title.toUpperCase().slice(0, 24);
        const { data, error } = await sbClient.from('events').insert(rowData).select().single();
        if (error) throw new Error(error.message);
        state.events.push(mapSbEvent(data));
      }
    } else if (state.apiConnected) {
      if (editId) {
        const res = await apiRequest('events/' + editId, 'PUT', payload);
        state.events = state.events.map(e => e.id === editId ? res.data : e);
      } else {
        const res = await apiRequest('events', 'POST', payload);
        state.events.push(res.data);
      }
    } else {
      const priceLabel = payload.isPaid ? formatRupiah(payload.price) : 'Gratis';
      const badgeText = payload.status === 'past' ? ('SUDAH LEWAT · ' + (payload.isPaid ? 'BERBAYAR' : 'GRATIS')) : (payload.isPaid ? ('BERBAYAR · ' + priceLabel) : 'GRATIS');
      if (editId) {
        state.events = state.events.map(e => e.id === editId ? { ...e, ...payload, priceLabel, badgeText } : e);
      } else {
        state.events.push({
          id: Date.now(), slug: payload.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (Date.now() % 1000),
          ...payload, priceLabel, badgeText, dayNum: '15', monthYear: 'NOV\n2026', shortDate: payload.date,
          time: '10.00–21.00 WITA', posterNum: '04', kanji: '祭り', posterTitle: payload.title.toUpperCase(),
          posterBg: '#93C5FD', quota: 'PENDAFTARAN DIBUKA', themeGrad: 'linear-gradient(135deg, #93C5FD 0%, #38BDF8 100%)'
        });
      }
      saveLocalFallback();
    }
    closeModal();
    showToast(editId ? 'Event berhasil diperbarui!' : 'Event baru berhasil disimpan!');
    router();
  } catch (err) {
    showToast('Gagal menyimpan: ' + err.message);
  }
};

window.deleteEventItem = async function(id) {
  if (!confirm('Hapus event ini dari database?')) return;
  try {
    if (state.supabaseConnected && sbClient) {
      const { error } = await sbClient.from('events').delete().eq('id', id);
      if (error) throw new Error(error.message);
    } else if (state.apiConnected) {
      await apiRequest('events/' + id, 'DELETE');
    }
    state.events = state.events.filter(e => e.id !== id);
    if (!state.supabaseConnected && !state.apiConnected) saveLocalFallback();
    showToast('Event berhasil dihapus.');
    router();
  } catch (err) {
    showToast('Gagal menghapus: ' + err.message);
  }
};

window.openTicketCrudModal = function(id) {
  const t = state.tickets.find(x => x.id === id);
  if (!t) return;
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-backdrop">
      <div class="modal-box" style="max-width:440px;">
        <h3 style="font-family:var(--font-serif);font-size:1.3rem;margin-bottom:12px;">Edit Transaksi #${escapeHTML(t.code)}</h3>
        <div class="form-group"><label class="form-label">Nama Pemegang / Brand</label><input class="form-input" id="tk-holder" value="${escapeHTML(t.holder)}"></div>
        <div class="form-group"><label class="form-label">Kontak</label><input class="form-input" id="tk-contact" value="${escapeHTML(t.contact)}"></div>
        <div class="form-group"><label class="form-label">Jenis Tiket / Booth</label><input class="form-input" id="tk-type" value="${escapeHTML(t.type)}"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="form-group"><label class="form-label">Nominal (Rp)</label><input type="number" class="form-input" id="tk-amount" value="${t.amount}"></div>
          <div class="form-group"><label class="form-label">Status</label><input class="form-input" id="tk-status" value="${escapeHTML(t.status)}"></div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="closeModal()">Batal</button>
          <button type="button" class="btn btn-gold btn-sm" onclick="saveTicketCrud(${t.id})">Simpan Perubahan</button>
        </div>
      </div>
    </div>
  `;
};

window.saveTicketCrud = async function(id) {
  const payload = {
    holder: document.getElementById('tk-holder').value.trim(),
    contact: document.getElementById('tk-contact').value.trim(),
    type: document.getElementById('tk-type').value.trim(),
    amount: Number(document.getElementById('tk-amount').value || 0),
    status: document.getElementById('tk-status').value.trim()
  };
  try {
    if (state.supabaseConnected && sbClient) {
      const { data, error } = await sbClient.from('tickets').update({
        holder: payload.holder, contact: payload.contact, ticket_type: payload.type,
        amount: payload.amount, status: payload.status
      }).eq('id', id).select().single();
      if (error) throw new Error(error.message);
      state.tickets = state.tickets.map(t => t.id === id ? mapSbTicket(data) : t);
    } else if (state.apiConnected) {
      const res = await apiRequest('tickets/' + id, 'PUT', payload);
      state.tickets = state.tickets.map(t => t.id === id ? res.data : t);
    } else {
      state.tickets = state.tickets.map(t => t.id === id ? { ...t, ...payload } : t);
      saveLocalFallback();
    }
    closeModal();
    showToast('Data transaksi diperbarui!');
    router();
  } catch (err) {
    showToast('Gagal memperbarui: ' + err.message);
  }
};

window.deleteTicketItem = async function(id) {
  if (!confirm('Hapus transaksi ini dari database?')) return;
  try {
    const target = state.tickets.find(t => t.id === id);
    if (state.supabaseConnected && sbClient) {
      const { error } = await sbClient.from('tickets').delete().eq('id', id);
      if (error) throw new Error(error.message);
      if (target && target.boothSlot) {
        await sbClient.from('booth_slots').update({ available: true }).eq('code', target.boothSlot);
        state.boothSlots = state.boothSlots.map(s => s.code === target.boothSlot ? { ...s, available: true } : s);
      }
    } else if (state.apiConnected) {
      await apiRequest('tickets/' + id, 'DELETE');
      const sl = await apiRequest('booth-slots', 'GET');
      state.boothSlots = sl.data;
    } else if (target && target.boothSlot) {
      state.boothSlots = state.boothSlots.map(s => s.code === target.boothSlot ? { ...s, available: true } : s);
    }
    state.tickets = state.tickets.filter(t => t.id !== id);
    if (!state.supabaseConnected && !state.apiConnected) saveLocalFallback();
    showToast('Transaksi berhasil dihapus.');
    router();
  } catch (err) {
    showToast('Gagal menghapus: ' + err.message);
  }
};

window.__galleryDraftImage = '';

window.updateGalleryPhotoPreview = function() {
  const box = document.getElementById('gl-photo-preview');
  if (!box) return;
  if (window.__galleryDraftImage) {
    box.innerHTML = `
      <div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--line-strong);background:#F0F9FF;">
        <img src="${window.__galleryDraftImage}" alt="Pratinjau Foto" style="width:100%;height:160px;object-fit:cover;display:block;">
        <button type="button" class="btn btn-crimson btn-sm" style="position:absolute;top:8px;right:8px;background:rgba(255,255,255,0.92);" onclick="clearGalleryDraftPhoto()">Hapus Foto</button>
      </div>
    `;
  } else {
    box.innerHTML = `
      <div style="padding:14px;border:1.5px dashed var(--line-strong);border-radius:10px;background:#F8FAFC;text-align:center;font-size:0.78rem;color:var(--muted);">
        Belum ada foto dipilih · Format JPG, PNG, atau WEBP
      </div>
    `;
  }
};

window.clearGalleryDraftPhoto = function() {
  window.__galleryDraftImage = '';
  const fileInput = document.getElementById('gl-photo-file');
  if (fileInput) fileInput.value = '';
  window.updateGalleryPhotoPreview();
};

window.handleGalleryPhotoUpload = function(input) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('File harus berupa gambar (JPG, PNG, atau WEBP).');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = function(ev) {
    const img = new Image();
    img.onload = function() {
      const maxW = 900;
      const scale = img.width > maxW ? (maxW / img.width) : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      window.__galleryDraftImage = canvas.toDataURL('image/jpeg', 0.82);
      window.updateGalleryPhotoPreview();
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
};

window.openGalleryCrudModal = function(editId) {
  const g = editId ? state.galleryItems.find(x => x.id === editId) : null;
  window.__galleryDraftImage = g && g.image ? g.image : '';
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-backdrop" id="gl-crud-backdrop">
      <div class="modal-box" style="max-width:460px;">
        <h3 style="font-family:var(--font-serif);font-size:1.3rem;margin-bottom:12px;">${g ? 'Edit Gallery' : 'Tambah Item Gallery'}</h3>
        <div class="form-group">
          <label class="form-label" for="gl-title">Judul Dokumentasi</label>
          <input class="form-input" id="gl-title" placeholder="Contoh: Matsuri Sougen Vol. 4" value="${escapeHTML(g ? g.title : '')}">
        </div>
        <div class="form-group">
          <label class="form-label" for="gl-meta">Keterangan / Tanggal</label>
          <input class="form-input" id="gl-meta" placeholder="Contoh: Phinisi Point Mall · 15 Nov 2026" value="${escapeHTML(g ? g.meta : '')}">
        </div>
        <div class="form-group">
          <label class="form-label" for="gl-photo-file">Tambah / Upload Foto</label>
          <input type="file" class="form-input" id="gl-photo-file" accept="image/*" onchange="handleGalleryPhotoUpload(this)" style="padding:7px 10px;background:#FFFFFF;">
          <div id="gl-photo-preview" style="margin-top:8px;"></div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="closeModal()">Batal</button>
          <button type="button" class="btn btn-gold btn-sm" onclick="saveGalleryCrud(${g ? g.id : 'null'})">Simpan</button>
        </div>
      </div>
    </div>
  `;
  window.updateGalleryPhotoPreview();
  document.getElementById('gl-crud-backdrop')?.addEventListener('click', (ev) => {
    if (ev.target.id === 'gl-crud-backdrop') closeModal();
  });
};

window.saveGalleryCrud = async function(editId) {
  const existing = editId ? state.galleryItems.find(x => x.id === editId) : null;
  const payload = {
    title: document.getElementById('gl-title').value.trim(),
    meta: document.getElementById('gl-meta').value.trim(),
    cat: existing ? existing.cat : 'event',
    glyph: existing ? (existing.glyph || '祭') : '祭',
    tone: existing ? (existing.tone || 'v2') : 'v2',
    image: window.__galleryDraftImage || ''
  };
  if (!payload.title || !payload.meta) { showToast('Judul dan keterangan wajib diisi.'); return; }
  try {
    if (state.supabaseConnected && sbClient) {
      const finalImg = await uploadImageToSupabase(payload.image, 'gallery');
      const rowData = {
        title: payload.title, meta: payload.meta, cat: payload.cat,
        glyph: payload.glyph, tone: payload.tone, image: finalImg
      };
      if (editId) {
        const { data, error } = await sbClient.from('gallery_items').update(rowData).eq('id', editId).select().single();
        if (error) throw new Error(error.message);
        state.galleryItems = state.galleryItems.map(g => g.id === editId ? { ...data, id: Number(data.id) } : g);
      } else {
        const { data, error } = await sbClient.from('gallery_items').insert(rowData).select().single();
        if (error) throw new Error(error.message);
        state.galleryItems.unshift({ ...data, id: Number(data.id) });
      }
    } else if (state.apiConnected) {
      if (editId) {
        const res = await apiRequest('gallery/' + editId, 'PUT', payload);
        state.galleryItems = state.galleryItems.map(g => g.id === editId ? res.data : g);
      } else {
        const res = await apiRequest('gallery', 'POST', payload);
        state.galleryItems.unshift(res.data);
      }
    } else {
      if (editId) {
        state.galleryItems = state.galleryItems.map(g => g.id === editId ? { ...g, ...payload } : g);
      } else {
        state.galleryItems.unshift({ id: Date.now(), ...payload });
      }
      saveLocalFallback();
    }
    window.__galleryDraftImage = '';
    closeModal();
    showToast('Gallery berhasil diperbarui!');
    router();
  } catch (err) {
    showToast('Gagal menyimpan gallery: ' + err.message);
  }
};

window.deleteGalleryItem = async function(id) {
  if (!confirm('Hapus item gallery ini?')) return;
  try {
    if (state.supabaseConnected && sbClient) {
      const { error } = await sbClient.from('gallery_items').delete().eq('id', id);
      if (error) throw new Error(error.message);
    } else if (state.apiConnected) {
      await apiRequest('gallery/' + id, 'DELETE');
    }
    state.galleryItems = state.galleryItems.filter(g => g.id !== id);
    if (!state.supabaseConnected && !state.apiConnected) saveLocalFallback();
    showToast('Item gallery dihapus.');
    router();
  } catch (err) {
    showToast('Gagal menghapus: ' + err.message);
  }
};


// =========================================================================
// CRUD TIM PANITIA & PENGATURAN QRIS ASLI
// =========================================================================
function getInitials(name) {
  return String(name || 'SC').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'SC';
}

window.__teamDraftPhoto = '';

window.updateTeamPhotoPreview = function() {
  const box = document.getElementById('tm-photo-preview');
  if (!box) return;
  if (window.__teamDraftPhoto) {
    box.innerHTML = `
      <div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--line-strong);background:#F0F9FF;">
        <img src="${window.__teamDraftPhoto}" alt="Pratinjau Foto Panitia" style="width:100%;height:160px;object-fit:cover;display:block;">
        <button type="button" class="btn btn-crimson btn-sm" style="position:absolute;top:8px;right:8px;background:rgba(255,255,255,0.92);" onclick="clearTeamDraftPhoto()">Hapus Foto</button>
      </div>
    `;
  } else {
    box.innerHTML = `
      <div style="padding:12px;border:1.5px dashed var(--line-strong);border-radius:10px;background:#F8FAFC;text-align:center;font-size:0.78rem;color:var(--muted);">
        Belum ada foto dipilih · Format JPG, PNG, atau WEBP
      </div>
    `;
  }
};

window.clearTeamDraftPhoto = function() {
  window.__teamDraftPhoto = '';
  const f = document.getElementById('tm-photo-file');
  if (f) f.value = '';
  window.updateTeamPhotoPreview();
};

window.handleTeamPhotoUpload = function(input) {
  readCompressedImageFile(input, 640, 0.84, (dataUrl) => {
    window.__teamDraftPhoto = dataUrl;
    window.updateTeamPhotoPreview();
  });
};

window.openTeamCrudModal = function(editId) {
  const m = editId ? state.teamMembers.find(x => x.id === editId) : null;
  window.__teamDraftPhoto = m && m.photo ? m.photo : '';
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="modal-backdrop" id="tm-crud-backdrop">
      <div class="modal-box" style="max-width:460px;">
        <h3 style="font-family:var(--font-serif);font-size:1.3rem;margin-bottom:12px;">${m ? 'Edit Data Panitia' : 'Tambah Panitia Sougen'}</h3>
        <div class="form-group">
          <label class="form-label" for="tm-name">Nama Panitia</label>
          <input class="form-input" id="tm-name" placeholder="Contoh: Andi Pratama" value="${escapeHTML(m ? m.name : '')}">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="form-group">
            <label class="form-label" for="tm-role">Jabatan / Peran</label>
            <input class="form-input" id="tm-role" placeholder="Contoh: Event Director" value="${escapeHTML(m ? m.role : '')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="tm-div">Divisi</label>
            <input class="form-input" id="tm-div" placeholder="Contoh: Divisi Acara" value="${escapeHTML(m ? m.division : 'Panitia Inti')}">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="tm-photo-file">Upload Foto Panitia</label>
          <input type="file" class="form-input" id="tm-photo-file" accept="image/*" onchange="handleTeamPhotoUpload(this)" style="padding:7px 10px;background:#FFFFFF;">
          <div id="tm-photo-preview" style="margin-top:8px;"></div>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
          <button type="button" class="btn btn-ghost btn-sm" onclick="closeModal()">Batal</button>
          <button type="button" class="btn btn-gold btn-sm" onclick="saveTeamCrud(${m ? m.id : 'null'})">Simpan</button>
        </div>
      </div>
    </div>
  `;
  window.updateTeamPhotoPreview();
  document.getElementById('tm-crud-backdrop')?.addEventListener('click', (ev) => {
    if (ev.target.id === 'tm-crud-backdrop') closeModal();
  });
};

window.saveTeamCrud = async function(editId) {
  const payload = {
    name: document.getElementById('tm-name').value.trim(),
    role: document.getElementById('tm-role').value.trim(),
    division: document.getElementById('tm-div').value.trim() || 'Panitia Inti',
    photo: window.__teamDraftPhoto || ''
  };
  if (!payload.name || !payload.role) {
    showToast('Nama dan jabatan panitia wajib diisi.');
    return;
  }
  try {
    if (state.supabaseConnected && sbClient) {
      const finalPhoto = await uploadImageToSupabase(payload.photo, 'team');
      const rowData = { name: payload.name, role: payload.role, division: payload.division, photo: finalPhoto };
      if (editId) {
        const { data, error } = await sbClient.from('team_members').update(rowData).eq('id', editId).select().single();
        if (error) throw new Error(error.message);
        state.teamMembers = state.teamMembers.map(x => x.id === editId ? { ...data, id: Number(data.id) } : x);
      } else {
        const { data, error } = await sbClient.from('team_members').insert(rowData).select().single();
        if (error) throw new Error(error.message);
        state.teamMembers.push({ ...data, id: Number(data.id) });
      }
    } else if (state.apiConnected) {
      if (editId) {
        const res = await apiRequest('team/' + editId, 'PUT', payload);
        state.teamMembers = state.teamMembers.map(x => x.id === editId ? res.data : x);
      } else {
        const res = await apiRequest('team', 'POST', payload);
        state.teamMembers.push(res.data);
      }
    } else {
      if (editId) {
        state.teamMembers = state.teamMembers.map(x => x.id === editId ? { ...x, ...payload } : x);
      } else {
        state.teamMembers.push({ id: Date.now(), ...payload });
      }
      saveLocalFallback();
    }
    window.__teamDraftPhoto = '';
    closeModal();
    showToast('Data panitia berhasil disimpan!');
    router();
  } catch (err) {
    showToast('Gagal menyimpan data panitia: ' + err.message);
  }
};

window.deleteTeamMember = async function(id) {
  if (!confirm('Hapus data panitia ini?')) return;
  try {
    if (state.supabaseConnected && sbClient) {
      const { error } = await sbClient.from('team_members').delete().eq('id', id);
      if (error) throw new Error(error.message);
    } else if (state.apiConnected) {
      await apiRequest('team/' + id, 'DELETE');
    }
    state.teamMembers = state.teamMembers.filter(x => x.id !== id);
    if (!state.supabaseConnected && !state.apiConnected) saveLocalFallback();
    showToast('Data panitia dihapus.');
    router();
  } catch (err) {
    showToast('Gagal menghapus: ' + err.message);
  }
};

window.__qrisDraftImage = null;

window.handleQrisPhotoUpload = function(input) {
  readCompressedImageFile(input, 720, 0.9, (dataUrl) => {
    window.__qrisDraftImage = dataUrl;
    const prev = document.getElementById('qris-admin-preview');
    if (prev) {
      prev.innerHTML = `
        <div style="background:#F0F9FF;border:1.5px solid var(--line-strong);border-radius:12px;padding:12px;">
          <img src="${dataUrl}" alt="Pratinjau QRIS Baru" style="max-width:210px;max-height:240px;object-fit:contain;border-radius:8px;margin:0 auto;display:block;background:#fff;padding:6px;border:1px solid var(--line);">
          <div style="font-size:0.74rem;color:#0369A1;font-weight:700;margin-top:8px;">Siap disimpan · Klik "Simpan Pengaturan QRIS" di bawah</div>
        </div>
      `;
    }
  });
};

window.saveQrisSettings = async function() {
  const merchant = (document.getElementById('qris-merchant-input')?.value || '').trim() || 'Sougen Creative Management';
  const imgData = window.__qrisDraftImage !== null ? window.__qrisDraftImage : (state.qrisImage || '');
  try {
    if (state.supabaseConnected && sbClient) {
      const finalQris = await uploadImageToSupabase(imgData, 'qris');
      const { error } = await sbClient.from('site_settings').upsert([
        { setting_key: 'qris_merchant_name', setting_value: merchant },
        { setting_key: 'qris_image', setting_value: finalQris }
      ], { onConflict: 'setting_key' });
      if (error) throw new Error(error.message);
      state.qrisMerchantName = merchant;
      state.qrisImage = finalQris;
    } else if (state.apiConnected) {
      const res = await apiRequest('settings', 'POST', { qris_merchant_name: merchant, qris_image: imgData });
      state.qrisMerchantName = res.data.qris_merchant_name;
      state.qrisImage = res.data.qris_image;
    } else {
      state.qrisMerchantName = merchant;
      state.qrisImage = imgData;
      saveLocalFallback();
    }
    window.__qrisDraftImage = null;
    showToast(state.qrisImage ? 'Gambar QRIS asli berhasil disimpan!' : 'Nama merchant QRIS diperbarui.');
    router();
  } catch (err) {
    showToast('Gagal menyimpan QRIS: ' + err.message);
  }
};

window.clearQrisSettings = async function() {
  if (!confirm('Hapus gambar QRIS asli dan kembali ke mode QRIS simulasi?')) return;
  try {
    const merchant = state.qrisMerchantName || 'Sougen Creative Management';
    if (state.supabaseConnected && sbClient) {
      const { error } = await sbClient.from('site_settings').upsert([
        { setting_key: 'qris_merchant_name', setting_value: merchant },
        { setting_key: 'qris_image', setting_value: '' }
      ], { onConflict: 'setting_key' });
      if (error) throw new Error(error.message);
    } else if (state.apiConnected) {
      await apiRequest('settings', 'POST', { qris_merchant_name: merchant, qris_image: '' });
    }
    state.qrisImage = '';
    window.__qrisDraftImage = null;
    if (!state.supabaseConnected && !state.apiConnected) saveLocalFallback();
    showToast('QRIS dikembalikan ke mode simulasi.');
    router();
  } catch (err) {
    showToast('Gagal mereset QRIS: ' + err.message);
  }
};

// =========================================================================
// CHECKOUT, METODE PEMBAYARAN, AUTH & GATE SCANNER
// =========================================================================
window.selectPayMethod = function(m) { state.payMethod = m; router(); };
window.selectVaBank = function(b) { state.vaBank = b; router(); };
window.selectEwalletProvider = function(ew) { state.ewalletProvider = ew; router(); };
window.setTicketSubTab = function(tab) { state.ticketSubTab = tab; router(); };

window.copyTextToClipboard = function(txt, toastMsg) {
  try {
    navigator.clipboard.writeText(txt);
  } catch (e) {}
  showToast(toastMsg || 'Berhasil disalin!');
};

window.changeTicketQty = function(delta, maxLimit) {
  const limit = typeof maxLimit === 'number' ? Math.min(MAX_TIKET_PER_AKUN, maxLimit) : MAX_TIKET_PER_AKUN;
  if (limit <= 0) {
    showToast(`Kuota maksimal ${MAX_TIKET_PER_AKUN} tiket per akun untuk event ini sudah penuh.`);
    return;
  }
  const next = (state.ticketQty || 1) + delta;
  const quota = getAccountTicketUsage(ev);
  if (qty > quota.remaining) {
    showToast(
      quota.remaining === 0
        ? `Akun Anda sudah mencapai batas maksimal ${quota.max} tiket untuk event ini.`
        : `Sisa kuota akun Anda untuk event ini tinggal ${quota.remaining} tiket.`
    );
    return;
  }
  const attendees = [];
  for (let i = 0; i < qty; i++) {
    const customName = (state.attendeeNames && state.attendeeNames[i] ? state.attendeeNames[i].trim() : '');
    attendees.push(customName || (i === 0 ? holderName : `${holderName} (Peserta ${i + 1})`));
  }
  if (next < 1 || next > limit) {
    if (next > limit) showToast(`Maksimal ${limit} tiket lagi untuk akun Anda pada event ini.`);
    return;
  }
  state.ticketQty = next;
  router();
};
window.toggleVideoAcc = function(key) { state.openAcc[key] = !state.openAcc[key]; router(); };

window.openQuickTicketCheckout = async function(slug) {
  const ev = state.events.find(x => x.slug === slug) || state.events[0];
  const qty = state.ticketQty || 1;
  const holderName = state.isLoggedIn && state.userName ? state.userName : 'Pengunjung Sougen';
  const totalAmount = (ev.price || 0) * qty;
const quota = getAccountTicketUsage(ev);
  if (qty > quota.remaining) {
    showToast(
      quota.remaining === 0
        ? `Akun Anda sudah mencapai batas maksimal ${quota.max} tiket untuk event ini.`
        : `Sisa kuota akun Anda untuk event ini tinggal ${quota.remaining} tiket.`
    );
    return;
  }
  const attendees = [];
  for (let i = 0; i < qty; i++) {
    const customName = (state.attendeeNames && state.attendeeNames[i] ? state.attendeeNames[i].trim() : '');
    attendees.push(customName || (i === 0 ? holderName : `${holderName} (Peserta ${i + 1})`));
  }
  const newOrder = {
    invoiceId: 'INV-SOUGEN-' + Math.floor(100000 + Math.random() * 900000),
    ownerEmail: state.userEmail,
    eventTitle: ev.title,
    date: ev.date,
    location: ev.location,
    holder: holderName,
    contact: state.userPhone || state.userEmail || '081234567890',
    category: ev.isPaid ? 'Tiket Presale' : 'Tiket Gratis',
    type: `${ev.isPaid ? 'Tiket Presale' : 'Tiket Masuk Gratis'} (x${qty})`,
    boothSlot: null,
    amount: totalAmount,
    method: ev.isPaid ? state.payMethod : 'Gratis (Rp 0)',
    status: ev.isPaid ? `LUNAS · ${state.payMethod}` : 'FREE PASS · GRATIS',
    qty: qty,
  };

  if (ev.isPaid) {
    openPaymentGatewayModal(newOrder);
  } else {
    await persistNewOrder(newOrder);
    state.ticketSubTab = 'qr';
    navigateTo('#/tiket');
  }
};

async function persistNewOrder(order) {
  const payload = {
    ...order,
    ownerEmail: (state.userEmail || order.ownerEmail || '').toLowerCase()
  };
  if (state.supabaseConnected && sbClient) {
    const prefix = payload.category === 'Sewa Tenant' ? 'TNT-2026-' : (payload.amount > 0 ? 'SG-2026-' : 'FREE-2026-');
    const code = prefix + Math.floor(1000 + Math.random() * 9000);
    const nowTime = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' +
      new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';
    if (payload.boothSlot) {
      const { data: slCheck } = await sbClient.from('booth_slots').select('available').eq('code', payload.boothSlot).single();
      if (slCheck && !slCheck.available) {
        throw new Error('Slot booth ' + payload.boothSlot + ' baru saja diambil orang lain. Pilih slot lain.');
      }
      await sbClient.from('booth_slots').update({ available: false }).eq('code', payload.boothSlot);
    }
    const { data, error } = await sbClient.from('tickets').insert({
      code,
      owner_email: payload.ownerEmail,
      event_title: payload.eventTitle,
      event_date: payload.date,
      location: payload.location,
      holder: payload.holder,
      contact: payload.contact,
      category: payload.category,
      ticket_type: payload.type,
      booth_slot: payload.boothSlot || null,
      amount: Number(payload.amount || 0),
      method: payload.method,
      status: payload.status,
      order_time: nowTime,
      checked_in: false,
      check_in_time: null
    }).select().single();
    if (error) throw new Error(error.message);
    const created = mapSbTicket(data);
    state.tickets.unshift(created);
    if (payload.boothSlot) {
      state.boothSlots = state.boothSlots.map(s => s.code === payload.boothSlot ? { ...s, available: false } : s);
    }
    showToast(`Pembayaran Lunas! E-Ticket #${created.code} tersimpan ke Supabase.`);
    return created;
  } else if (state.apiConnected) {
    const res = await apiRequest('tickets', 'POST', payload);
    state.tickets.unshift(res.data);
    if (payload.boothSlot) {
      const sl = await apiRequest('booth-slots', 'GET');
      state.boothSlots = sl.data;
    }
    showToast(`Pembayaran Lunas! E-Ticket #${res.data.code} tersimpan ke akun Anda.`);
    return res.data;
  } else {
    const prefix = payload.category === 'Sewa Tenant' ? 'TNT-2026-' : (payload.amount > 0 ? 'SG-2026-' : 'FREE-2026-');
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';
    const created = {
      id: Date.now(),
      code: prefix + Math.floor(1000 + Math.random() * 9000),
      userId: state.userId,
      ...payload,
      time: 'Hari ini · ' + nowTime,
      checkedIn: false,
      checkInTime: null
    };
    state.tickets.unshift(created);
    if (payload.boothSlot) {
      state.boothSlots = state.boothSlots.map(s => s.code === payload.boothSlot ? { ...s, available: false } : s);
    }
    saveLocalFallback();
    showToast(`Pembayaran Lunas! E-Ticket #${created.code} diterbitkan.`);
    return created;
  }
}

// Modal ringkasan awal -> menekan "Lakukan Simulasi Pembayaran" langsung mengarahkan ke halaman Metode Pembayaran (#/pembayaran)
window.openPaymentGatewayModal = function(orderData) {
  state.pendingOrder = orderData;
  const root = document.getElementById('modal-root');
  if (!root) return;

  root.innerHTML = `
    <div class="modal-backdrop" id="pg-backdrop">
      <div class="modal-box" style="max-width:440px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="us-pill">PAYMENT GATEWAY</span>
          <span style="font-family:monospace;font-size:0.75rem;color:var(--muted);">${escapeHTML(orderData.invoiceId)}</span>
        </div>
        <h3 style="font-family:var(--font-serif);font-size:1.35rem;color:var(--text);margin-bottom:4px;">Selesaikan Pembayaran</h3>
        <p style="font-size:0.82rem;color:var(--muted);margin-bottom:14px;">${escapeHTML(orderData.eventTitle)} · ${escapeHTML(orderData.type)}</p>
        <div style="background:#F0F9FF;border:1.5px solid var(--line-strong);border-radius:var(--radius-md);padding:16px;margin-bottom:16px;">
          <div style="font-size:0.8rem;color:#0369A1;font-weight:700;text-align:center;margin-bottom:10px;">
            Pilih metode pembayaran (QRIS, Transfer VA, atau E-Wallet) pada tahap berikutnya.
          </div>
          <div style="padding-top:10px;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.82rem;color:var(--muted);">Total Bayar:</span>
            <strong style="font-size:1.25rem;color:var(--gold);">${formatRupiah(orderData.amount)}</strong>
          </div>
        </div>
        <div style="display:grid;gap:8px;">
          <button type="button" class="btn btn-gold" style="width:100%;" onclick="goToPaymentMethodPage()">Lakukan Simulasi Pembayaran</button>
          <button type="button" class="btn btn-ghost btn-sm" style="width:100%;" onclick="closeModal()">Batal</button>
        </div>
      </div>
    </div>
  `;
};

function formatPaymentRemaining() {
  if (!state.paymentExpiresAt) return '15:00';
  const diff = Math.max(0, Math.floor((state.paymentExpiresAt - Date.now()) / 1000));
  const mm = String(Math.floor(diff / 60)).padStart(2, '0');
  const ss = String(diff % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function stopPaymentTimer() {
  if (window.__payTimerInterval) {
    clearInterval(window.__payTimerInterval);
    window.__payTimerInterval = null;
  }
}

function startPaymentTimer() {
  stopPaymentTimer();
  state.paymentExpiresAt = Date.now() + 15 * 60 * 1000;
  state.paymentExpired = false;
  window.__payTimerInterval = setInterval(() => {
    if (!state.pendingOrder || !state.currentRoute.startsWith('#/pembayaran')) {
      stopPaymentTimer();
      return;
    }
    const lbl = document.getElementById('pay-countdown-label');
    if (Date.now() >= state.paymentExpiresAt) {
      state.paymentExpired = true;
      stopPaymentTimer();
      router();
      return;
    }
    if (lbl) lbl.textContent = formatPaymentRemaining();
  }, 1000);
}

window.regeneratePaymentInvoice = function() {
  if (!state.pendingOrder) return;
  state.pendingOrder.invoiceId = 'INV-SOUGEN-' + Math.floor(100000 + Math.random() * 900000);
  startPaymentTimer();
  showToast('Tagihan baru diterbitkan (berlaku 15 menit).');
  router();
};

window.goToPaymentMethodPage = async function() {
  closeModal();
  if (state.pendingOrder && state.apiConnected) {
    try {
      const gw = await apiRequest('payment/create', 'POST', {
        invoiceId: state.pendingOrder.invoiceId,
        amount: state.pendingOrder.amount,
        method: state.payMethod,
        holder: state.pendingOrder.holder,
        email: state.userEmail,
        eventTitle: state.pendingOrder.eventTitle
      });
      if (gw && gw.data) {
        state.paymentProvider = gw.data.provider || 'sandbox';
        if (gw.data.invoiceId) state.pendingOrder.invoiceId = gw.data.invoiceId;
      }
    } catch (e) {
      state.paymentProvider = 'sandbox';
    }
  } else {
    state.paymentProvider = 'sandbox';
  }
  startPaymentTimer();
  navigateTo('#/pembayaran');
};

window.cancelPendingOrder = function() {
  stopPaymentTimer();
  state.pendingOrder = null;
  state.paymentExpired = false;
  showToast('Transaksi dibatalkan.');
  navigateTo('#/');
};

window.completeSimulatedPayment = async function() {
  const order = state.pendingOrder;
  if (!order || state.isSubmitting || state.paymentExpired) return;
  state.isSubmitting = true;
  router();
  const methodDetail = state.payMethod === 'Transfer VA'
    ? `Transfer VA (${state.vaBank})`
    : (state.payMethod === 'E-wallet' ? `E-Wallet (${state.ewalletProvider})` : 'QRIS');
  const finalizedOrder = {
    ...order,
    method: methodDetail,
    status: `LUNAS · ${methodDetail}`
  };
  try {let created = null;
    const isBulkTicket = !finalizedOrder.boothSlot && (finalizedOrder.qty || 1) > 1;
    if (isBulkTicket) {
      const totalQty = finalizedOrder.qty;
      const unitAmount = Math.round((finalizedOrder.amount || 0) / totalQty);
      const names = Array.isArray(finalizedOrder.attendees) ? finalizedOrder.attendees : [];
      for (let i = 0; i < totalQty; i++) {
        const singleOrder = {
          ...finalizedOrder,
          holder: names[i] || `${finalizedOrder.holder || 'Pengunjung'} (Peserta ${i + 1})`,
          qty: 1,
          amount: unitAmount,
          type: `Tiket Event (Peserta ${i + 1}/${totalQty})`
        };
        created = await persistNewOrder(singleOrder);
      }
      state.attendeeNames = [];
      state.ticketQty = 1;
    } else {
      created = await persistNewOrder(finalizedOrder);
      state.attendeeNames = [];
      state.ticketQty = 1;
    }
    if (state.apiConnected && created && created.code) {
      try {
        await apiRequest('payment/webhook', 'POST', {
          invoiceId: order.invoiceId,
          code: created.code,
          status: finalizedOrder.status
        });
      } catch (wErr) {}
    }
    stopPaymentTimer();
    state.pendingOrder = null;
    state.paymentExpired = false;
    state.ticketSubTab = 'qr';
    navigateTo('#/tiket');
  } catch (err) {
    showToast('Gagal memproses pesanan: ' + err.message);
  } finally {
    state.isSubmitting = false;
  }
};

window.shareTicketWhatsApp = function(code) {
  const t = state.tickets.find(x => x.code === code);
  if (!t) return;
  const text = [
    '*E-TICKET RESMI SOUGEN CREATIVE*',
    `Kode Booking: #${t.code}`,
    `Acara: ${t.eventTitle}`,
    `Pemegang: ${t.holder}`,
    `Kategori: ${t.type}`,
    `Lokasi: ${t.location} (${t.date})`,
    `Status: ${t.status}`
  ].join('\n');
  window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
};

function playScanBeep(isOk) {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isOk ? 'sine' : 'sawtooth';
    osc.frequency.value = isOk ? 880 : 220;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (isOk ? 0.14 : 0.28));
  } catch (e) {}
}

window.stopCameraScanner = function() {
  if (window.__qrScanFrame) {
    cancelAnimationFrame(window.__qrScanFrame);
    window.__qrScanFrame = null;
  }
  if (window.__qrCameraStream) {
    window.__qrCameraStream.getTracks().forEach(tr => tr.stop());
    window.__qrCameraStream = null;
  }
  state.cameraActive = false;
};

window.toggleCameraScanner = async function() {
  if (state.cameraActive) {
    stopCameraScanner();
    router();
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast('Browser/perangkat ini tidak mendukung akses kamera. Gunakan input kode manual.');
    return;
  }
  state.cameraActive = true;
  router();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    window.__qrCameraStream = stream;
    const video = document.getElementById('qr-camera-video');
    const statusEl = document.getElementById('qr-camera-status');
    if (video) {
      video.srcObject = stream;
      await video.play();
    }
    if ('BarcodeDetector' in window) {
      const detector = new BarcodeDetector({ formats: ['qr_code'] });
      const scanLoop = async () => {
        if (!state.cameraActive || !video) return;
        try {
          const codes = await detector.detect(video);
          if (codes && codes.length > 0) {
            const rawVal = (codes[0].rawValue || '').split('|')[0].trim();
            if (rawVal) {
              stopCameraScanner();
              await verifyTicketCode(rawVal);
              return;
            }
          }
        } catch (e) {}
        window.__qrScanFrame = requestAnimationFrame(scanLoop);
      };
      window.__qrScanFrame = requestAnimationFrame(scanLoop);
    } else if (statusEl) {
      statusEl.textContent = 'Kamera aktif, tetapi deteksi QR otomatis tidak tersedia di browser ini. Ketik kode QR secara manual di atas.';
    }
  } catch (err) {
    stopCameraScanner();
    router();
    showToast('Izin kamera ditolak atau tidak ditemukan: ' + (err.message || 'Gunakan input manual.'));
  }
};

window.submitTenantOrder = function(e) {
  if (e && e.preventDefault) e.preventDefault();
  const brand = (document.getElementById('tenant-name')?.value || '').trim() || 'Tenant Sougen';
  const contact = (document.getElementById('tenant-contact')?.value || '').trim() || '081355667788';
  const pkg = document.getElementById('tenant-pkg')?.value;
  const foundPkg = BOOTH_PACKAGES.find(p => p.shortName === pkg) || BOOTH_PACKAGES[0];

  openPaymentGatewayModal({
    invoiceId: 'INV-BOOTH-' + Math.floor(100000 + Math.random() * 900000),
    ownerEmail: state.userEmail,
    eventTitle: 'Matsuri Sougen Vol. 4 · Booth Tenant',
    date: '15 November 2026',
    location: `Phinisi Point Mall · Slot ${state.selectedBoothSlot}`,
    holder: brand,
    contact,
    category: 'Sewa Tenant',
    type: `${foundPkg.shortName} [Slot ${state.selectedBoothSlot}]`,
    boothSlot: state.selectedBoothSlot,
    amount: foundPkg.price,
    method: state.payMethod,
    status: `LUNAS · ${state.payMethod}`
  });
};

window.selectBoothPkgCard = function(shortName) { state.selectedBoothPkg = shortName; router(); };
window.selectBoothSlot = function(slotCode) { state.selectedBoothSlot = slotCode; router(); };

window.setAdminSearch = function(val) {
  state.adminSearch = val;
  router();
  const input = document.getElementById('admin-search-input');
  if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
};

function afterAuthRedirect() {
  if (state.pendingRoute) {
    const r = state.pendingRoute;
    state.pendingRoute = null;
    navigateTo(r);
  } else {
    router();
  }
}

window.fillDemoAccount = function(role) {
  const acc = role === 'admin' ? DEMO_ADMIN : DEMO_USER;
  const e = document.getElementById('login-email');
  const p = document.getElementById('login-password');
  if (e) e.value = acc.email;
  if (p) p.value = acc.password;
};

window.handleLoginSubmit = async function(e) {
  if (e && e.preventDefault) e.preventDefault();
  const email = (document.getElementById('login-email')?.value || '').trim().toLowerCase();
  const password = (document.getElementById('login-password')?.value || '').trim();
  const err = document.getElementById('login-error');
  const fail = (msg) => { if (err) { err.textContent = msg; err.style.display = 'block'; } };

  if (!email || !password) { fail('Isi email dan password terlebih dahulu.'); return; }

  if (state.apiConnected) {
    try {
      const res = await apiRequest('auth/login', 'POST', { email, password });
      state.authToken = res.token;
      localStorage.setItem(TOKEN_KEY, res.token);
      state.isLoggedIn = true;
      state.userId = res.user.id || null;
      state.userEmail = res.user.email;
      state.userName = res.user.name;
      state.userPhone = res.user.phone || '';
      state.userRole = res.user.role;
      if (Array.isArray(res.tickets)) state.tickets = res.tickets;
      closeModal();
      showToast(`Selamat datang, ${res.user.name}!`);
      if (res.user.role === 'admin') { state.adminSubTab = 'scanner'; navigateTo('#/admin'); }
      else afterAuthRedirect();
      return;
    } catch (apiErr) {
      fail(apiErr.message);
      return;
    }
  }

  if (email === DEMO_ADMIN.email && password === DEMO_ADMIN.password) {
    state.isLoggedIn = true; state.userId = 1; state.userEmail = email; state.userRole = 'admin'; state.userName = 'Admin Sougen'; state.adminSubTab = 'scanner';
    closeModal(); showToast('Selamat datang di Panel Admin Sougen!'); navigateTo('#/admin'); return;
  }
  const reg = state.registeredUsers.find(u => u.email.toLowerCase() === email && u.password === password);
  if (!reg) { fail('Email atau password salah. Gunakan akun demo di bawah.'); return; }
  state.isLoggedIn = true; state.userId = null; state.userEmail = email; state.userRole = 'visitor'; state.userName = reg.name; state.userPhone = reg.phone || '';
  closeModal(); showToast(`Berhasil masuk sebagai ${state.userName}!`); afterAuthRedirect();
};

window.handleRegisterSubmit = async function(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (state.isSubmitting) return;
  const name = (document.getElementById('reg-name')?.value || '').trim();
  const email = (document.getElementById('reg-email')?.value || '').trim().toLowerCase();
  const phone = (document.getElementById('reg-phone')?.value || '').trim();
  const password = (document.getElementById('reg-password')?.value || '').trim();
  const errEl = document.getElementById('reg-error');
  const fail = (msg) => { if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; } else showToast(msg); };

  if (!name) { fail('Nama lengkap wajib diisi.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fail('Masukkan format alamat email yang valid.'); return; }
  if (password.length < 6) { fail('Password minimal 6 karakter.'); return; }

  state.isSubmitting = true;
  try {
    if (state.apiConnected) {
      const res = await apiRequest('auth/register', 'POST', { name, email, phone, password });
      state.authToken = res.token;
      localStorage.setItem(TOKEN_KEY, res.token);
      state.isLoggedIn = true; state.userId = res.user.id || null; state.userEmail = res.user.email; state.userName = res.user.name; state.userPhone = res.user.phone || ''; state.userRole = 'visitor';
      state.tickets = [];
      closeModal(); showToast(`Registrasi MySQL Berhasil! Selamat datang, ${name}.`); afterAuthRedirect();
      return;
    }

    if (state.registeredUsers.some(u => u.email.toLowerCase() === email)) {
      fail('Email sudah terdaftar. Silakan masuk.');
      return;
    }
    state.registeredUsers.push({ name, email, phone, password, role: 'visitor' });
    saveLocalFallback();
    state.isLoggedIn = true; state.userId = null; state.userEmail = email; state.userName = name; state.userPhone = phone; state.userRole = 'visitor';
    closeModal(); showToast(`Registrasi Berhasil! Selamat datang, ${name}.`); afterAuthRedirect();
  } catch (apiErr) {
    fail(apiErr.message);
  } finally {
    state.isSubmitting = false;
  }
};

window.fillAdminPortalDemo = function() {
  const e = document.getElementById('admin-login-email');
  const p = document.getElementById('admin-login-password');
  if (e) e.value = DEMO_ADMIN.email;
  if (p) p.value = DEMO_ADMIN.password;
};

window.handleAdminLoginSubmit = async function(e) {
  if (e && e.preventDefault) e.preventDefault();
  if (state.isSubmitting) return;
  const email = (document.getElementById('admin-login-email')?.value || '').trim().toLowerCase();
  const password = (document.getElementById('admin-login-password')?.value || '').trim();
  const errEl = document.getElementById('admin-login-error');
  const fail = (msg) => { if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; } else showToast(msg); };

  if (!email || !password) { fail('Isi email dan password Admin terlebih dahulu.'); return; }

  state.isSubmitting = true;
  try {
    if (state.apiConnected) {
      const res = await apiRequest('auth/login', 'POST', { email, password });
      if (!res.user || res.user.role !== 'admin') {
        fail('Akun ini bukan Admin EO. Pengunjung silakan masuk lewat tombol Masuk (Google) di Beranda.');
        return;
      }
      state.authToken = res.token;
      localStorage.setItem(TOKEN_KEY, res.token);
      state.isLoggedIn = true;
      state.userId = res.user.id || null;
      state.userEmail = res.user.email;
      state.userName = res.user.name;
      state.userPhone = res.user.phone || '';
      state.userRole = 'admin';
      state.adminSubTab = 'scanner';
      if (Array.isArray(res.tickets)) state.tickets = res.tickets;
      showToast(`Selamat datang di Dashboard Admin, ${res.user.name}!`);
      navigateTo('#/admin');
      return;
    }

    if (email !== DEMO_ADMIN.email || password !== DEMO_ADMIN.password) {
      fail('Email atau password Admin salah. Gunakan admin@sougen.com / admin123.');
      return;
    }
    state.isLoggedIn = true;
    state.userId = 1;
    state.userEmail = email;
    state.userName = 'Admin Sougen';
    state.userPhone = '081234567890';
    state.userRole = 'admin';
    state.adminSubTab = 'scanner';
    showToast('Selamat datang di Dashboard Admin Sougen!');
    navigateTo('#/admin');
  } catch (err) {
    fail(err.message);
  } finally {
    state.isSubmitting = false;
  }
};

window.handleGoogleOAuth = async function() {
  if (state.isSubmitting) return;
  if (!sbClient) initSupabaseClient();
  if (!sbClient) {
    showToast('Koneksi Supabase belum siap. Muat ulang halaman lalu coba lagi.');
    return;
  }
  const redirectUrl = window.location.origin + window.location.pathname;
  const { error } = await sbClient.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: redirectUrl }
  });
  if (error) {
    showToast('Login Google gagal: ' + error.message);
  }
};
window.handleResetPasswordSubmit = async function(e) {
  if (e && e.preventDefault) e.preventDefault();
  const email = (document.getElementById('rst-email')?.value || '').trim().toLowerCase();
  const phone = (document.getElementById('rst-phone')?.value || '').trim();
  const newPassword = (document.getElementById('rst-pass')?.value || '').trim();
  const errEl = document.getElementById('rst-error');
  const fail = (msg) => { if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; } else showToast(msg); };

  if (!email || !phone || newPassword.length < 6) {
    fail('Lengkapi email, nomor WhatsApp, dan password baru minimal 6 karakter.');
    return;
  }
  try {
    if (state.apiConnected) {
      const res = await apiRequest('auth/reset-password', 'POST', { email, phone, newPassword });
      showToast(res.message || 'Password berhasil diperbarui!');
      switchAuthTab('login');
      return;
    }
    const target = state.registeredUsers.find(u => u.email.toLowerCase() === email);
    if (!target) { fail('Akun tidak ditemukan.'); return; }
    target.password = newPassword;
    saveLocalFallback();
    showToast('Password berhasil diperbarui! Silakan masuk.');
    switchAuthTab('login');
  } catch (err) {
    fail(err.message);
  }
};

window.switchAuthTab = function(mode) { state.authMode = mode; openAuthModal(mode); };

window.logoutUser = async function() { stopCameraScanner(); stopPaymentTimer();
  if (state.supabaseConnected && sbClient) {
    try { await sbClient.auth.signOut(); } catch (e) {}
  }
  if (state.apiConnected && state.authToken) {
    try { await apiRequest('auth/logout', 'POST'); } catch (e) {}
  }
  state.authToken = '';
  localStorage.removeItem(TOKEN_KEY);
  state.isLoggedIn = false; state.userId = null; state.userEmail = ''; state.userName = ''; state.userPhone = ''; state.userRole = 'visitor'; state.scanResult = null; state.pendingOrder = null;
  if (state.apiConnected) state.tickets = [];
  showToast('Anda telah keluar dari akun.');
  navigateTo('#/');
};

window.openAdminPortalFromModal = function() {
  closeModal();
  navigateTo('#/admin');
};

window.openAuthModal = function() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  const googleIconSvg = `
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  `;
  root.innerHTML = `
    <div class="modal-backdrop" id="auth-backdrop">
      <div class="modal-box" style="max-width:400px;text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="us-pill">OPSI 2 · LOGIN PENGUNJUNG</span>
          <button type="button" class="btn btn-ghost btn-sm" style="padding:4px 10px;" onclick="closeModal()">✕</button>
        </div>
        <h3 style="font-family:var(--font-serif);font-size:1.5rem;color:var(--text);margin-bottom:6px;">Masuk ke Sougen Creative</h3>
        <p style="font-size:0.84rem;color:var(--muted);margin-bottom:18px;">
          Cukup satu klik dengan akun Google Anda untuk membeli tiket acara, menyewa booth, dan menyimpan E-Ticket QR.
        </p>

        <button type="button" class="btn btn-google" style="height:46px;font-size:0.92rem;" onclick="handleGoogleOAuth()">
          ${googleIconSvg}
          <span>Lanjutkan dengan Google</span>
        </button>

        <div style="margin-top:14px;padding:10px 12px;border:1px dashed var(--line-strong);border-radius:12px;background:#F8FAFC;">
          <button type="button" class="btn btn-ghost btn-sm" style="width:100%;white-space:normal;text-align:center;" onclick="openAdminPortalFromModal()">
            🛡️ Masuk sebagai Admin
          </button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('auth-backdrop')?.addEventListener('click', (ev) => { if (ev.target.id === 'auth-backdrop') closeModal(); });
};

window.setAdminSubTab = function(tab) { stopCameraScanner(); state.adminSubTab = tab; state.adminSearch = ''; router(); };

window.handleManualScan = function(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById('scan-code-input');
  if (input) verifyTicketCode(input.value.trim().replace(/^#/, ''));
};

window.verifyTicketCode = async function(code) {
  const cleanCode = (code || '').trim().replace(/^#/, '').toUpperCase();
  if (state.supabaseConnected && sbClient) {
    try {
      const { data: found, error } = await sbClient.from('tickets').select('*').ilike('code', cleanCode).maybeSingle();
      if (error) throw new Error(error.message);
      if (!found) {
        state.scanResult = { type: 'error', badge: 'TIDAK VALID', title: `Kode #${cleanCode} Tidak Terdaftar`, message: 'Tiket tidak ditemukan di database Supabase.' };
      } else if (found.checked_in) {
        playScanBeep(false);
        state.scanResult = { type: 'duplicate', badge: 'ANTI-DUPLICATE ALERT · DITOLAK', title: `Tiket #${found.code} Sudah Digunakan!`, message: `${found.holder} sudah check-in pada ${found.check_in_time || 'sesi sebelumnya'}.` };
      } else {
        const nowStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';
        const { data: updated, error: uErr } = await sbClient.from('tickets').update({ checked_in: true, check_in_time: nowStr }).eq('id', found.id).select().single();
        if (uErr) throw new Error(uErr.message);
        const mapped = mapSbTicket(updated);
        state.tickets = state.tickets.map(t => t.code === mapped.code ? mapped : t);
        playScanBeep(true);
        state.scanResult = { type: 'success', badge: 'VALID · CHECK-IN BERHASIL ✓', title: `Selamat Datang, ${mapped.holder}!`, message: `Tiket #${mapped.code} terverifikasi pada ${nowStr}.` };
      }
      router();
      return;
    } catch (err) {
      showToast('Gagal verifikasi: ' + err.message);
      return;
    }
  }
  if (state.apiConnected) {
    try {
      const res = await apiRequest('tickets/verify', 'POST', { code: cleanCode });
      if (res.result === 'not_found') {
        state.scanResult = { type: 'error', badge: 'TIDAK VALID', title: `Kode #${cleanCode} Tidak Terdaftar`, message: 'Tiket tidak ditemukan di database MySQL.' };
      } else if (res.result === 'duplicate') {
        playScanBeep(false); state.scanResult = { type: 'duplicate', badge: 'ANTI-DUPLICATE ALERT · DITOLAK', title: `Tiket #${res.data.code} Sudah Digunakan!`, message: `${res.data.holder} sudah check-in pada ${res.data.checkInTime || 'sesi sebelumnya'}.` };
      } else {
        state.tickets = state.tickets.map(t => t.code === res.data.code ? res.data : t);
        playScanBeep(true); state.scanResult = { type: 'success', badge: 'VALID · CHECK-IN BERHASIL ✓', title: `Selamat Datang, ${res.data.holder}!`, message: `Tiket #${res.data.code} terverifikasi pada ${res.data.checkInTime}.` };
      }
      router();
      return;
    } catch (err) {
      showToast('Gagal verifikasi: ' + err.message);
      return;
    }
  }

  const target = state.tickets.find(t => t.code.toUpperCase() === cleanCode);
  if (!target) {
    state.scanResult = { type: 'error', badge: 'TIDAK VALID', title: `Kode #${cleanCode} Tidak Terdaftar`, message: 'Tiket tidak ditemukan.' };
  } else if (target.checkedIn) {
    playScanBeep(false); state.scanResult = { type: 'duplicate', badge: 'ANTI-DUPLICATE ALERT · DITOLAK', title: `Tiket #${target.code} Sudah Digunakan!`, message: `${target.holder} sudah check-in pada ${target.checkInTime || 'sesi sebelumnya'}.` };
  } else {
    const nowStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';
    target.checkedIn = true; target.checkInTime = nowStr;
    saveLocalFallback();
    playScanBeep(true); state.scanResult = { type: 'success', badge: 'VALID · CHECK-IN BERHASIL ✓', title: `Selamat Datang, ${target.holder}!`, message: `Tiket #${target.code} terverifikasi pada ${nowStr}.` };
  }
  router();
};

window.resetTicketCheckIn = async function(code) {
  if (state.supabaseConnected && sbClient) {
    const { error } = await sbClient.from('tickets').update({ checked_in: false, check_in_time: null }).eq('code', code);
    if (error) { showToast(error.message); return; }
  } else if (state.apiConnected) {
    try { await apiRequest('tickets/reset-checkin', 'POST', { code }); } catch (err) { showToast(err.message); return; }
  }
  const target = state.tickets.find(t => t.code === code);
  if (target) { target.checkedIn = false; target.checkInTime = null; state.scanResult = null; if (!state.supabaseConnected && !state.apiConnected) saveLocalFallback(); router(); }
};

window.exportAdminCSV = function(kind) {
  const tab = kind || (state.adminSubTab === 'tenants' ? 'tenants' : 'transactions');
  const cell = (v) => '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"';
  const gate = (t) => (t.checkedIn ? 'SUDAH CHECK-IN' + (t.checkInTime ? ' (' + t.checkInTime + ')' : '') : 'BELUM CHECK-IN');
  const list = tab === 'tenants' ? state.tickets.filter(t => t.category === 'Sewa Tenant') : state.tickets.filter(t => t.category !== 'Sewa Tenant');
  const header = ['Kode', 'Waktu', 'Akun Email', 'Nama / Brand', 'Kontak', 'Event', 'Kategori', 'Jenis', 'Metode', 'Nominal', 'Status', 'Gate'];
  const rows = list.map(t => [t.code, t.time, t.ownerEmail || '', t.holder, t.contact, t.eventTitle, t.category, t.type, t.method, t.amount, t.status, gate(t)]);
  const csv = '\ufeff' + [header].concat(rows).map(r => r.map(cell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = tab === 'tenants' ? 'Data_Tenant_Sougen_2026.csv' : 'Rekap_Tiket_Sougen_2026.csv';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('File CSV berhasil diunduh!');
};

window.closeModal = function() { const r = document.getElementById('modal-root'); if (r) r.innerHTML = ''; };

const GALLERY_FILTERS = [['semua', 'Semua'], ['event', 'Dokumentasi Event'], ['mitra', 'Mitra & Sponsor'], ['tenant', 'Tenant UMKM']];
window.setGalleryFilter = function(f) { state.galleryFilter = f; router(); };

function teamGridHTML(limit) {
  const list = limit ? state.teamMembers.slice(0, limit) : state.teamMembers;
  return `<div class="team-grid">${list.map(m => `
    <article class="team-card">
      <div class="team-photo-wrap">
        ${m.photo
          ? `<img src="${m.photo}" alt="${escapeHTML(m.name)}">`
          : `<div class="team-avatar-fallback" aria-hidden="true">${escapeHTML(getInitials(m.name))}</div>`
        }
      </div>
      <div class="team-body">
        <strong>${escapeHTML(m.name)}</strong>
        <span class="team-role">${escapeHTML(m.role)}</span>
        <span class="team-div">${escapeHTML(m.division)}</span>
      </div>
    </article>`).join('')}</div>`;
}

function homeTeamSection() {
  if (!state.teamMembers || !state.teamMembers.length) return '';
  return `
    <section id="panitia-sougen" class="section wrap">
      <div class="section-head">
        <div>
          <h2 class="section-title">Tim &amp; Panitia Sougen Creative</h2>
          <p class="section-sub">Tim pengelola acara, kompetisi cosplay, tenant UMKM, dan gate check-in.</p>
        </div>
        <a class="btn btn-ghost btn-sm" href="#/tentang">Lihat profil lengkap →</a>
      </div>
      ${teamGridHTML(4)}
    </section>
  `;
}

function partnerGridHTML(limit) {
  return `<div class="gl-partners">${state.partners.slice(0, limit || state.partners.length).map(p => `
    <div class="gl-partner">
      <div class="gl-logo">${escapeHTML(p.ini)}</div>
      <strong>${escapeHTML(p.name)}</strong>
      <span>${escapeHTML(p.type)}</span>
    </div>`).join('')}</div>`;
}

function homeGallerySection() {
  return `
    <section id="gallery-mitra" class="section wrap">
      <div class="section-head">
        <div>
          <h2 class="section-title">Gallery Sougen Creative</h2>
          <p class="section-sub">Komunitas, sponsor, dan UMKM yang pernah berkolaborasi di event kami.</p>
        </div>
      </div>
      ${partnerGridHTML(4)}
      <div class="gl-more"><a class="btn btn-ghost btn-sm" href="#/gallery">Lihat semua gallery →</a></div>
    </section>
  `;
}

function renderTentang() {
  const pillars = [
    ['Festival Budaya &amp; Hiburan', 'Menyelenggarakan acara bertema Jepang (<em>Matsuri</em>, <em>Night Market</em>, dan <em>Anisong Party</em>) dengan panggung hiburan komunitas dan dekorasi tematik.'],
    ['Wadah Kreator &amp; Cosplay', 'Memfasilitasi kompetisi <em>Coswalk</em>, <em>Cosplay Competition</em>, serta ruang pamer bagi ilustrator dan kreator independen lokal.'],
    ['Bazar Tenant Kuliner &amp; Merch', 'Menyediakan area <em>booth</em> terkurasi bagi pelaku UMKM kuliner F&amp;B maupun <em>merchandise</em> dengan sistem pemesanan slot online yang transparan.']
  ];
  return `
    <section class="section wrap">
      <div class="panel tn-about">
        <h1>About Us</h1>
        <p><strong>Sougen Creative Management</strong> adalah penyelenggara acara (<em>Event Organizer</em>) yang berfokus pada penyelenggaraan festival budaya Jepang (<em>Matsuri</em>), kompetisi <em>Cosplay &amp; Coswalk</em>, pertunjukan musik <em>Anisong</em>, serta bazar ekonomi kreatif bagi pelaku UMKM lokal.</p>
        <p>Berangkat dari semangat membangun ruang interaksi yang inklusif bagi komunitas maupun keluarga, Sougen Creative terus berinovasi menghadirkan tata kelola acara modern—mulai dari katalog acara transparan, kemudahan penyewaan <em>booth</em> tenant, hingga sistem <em>E-Ticket</em>.</p>
        <div class="gl-stats tn-stats"><div><b>12+ Event</b><span>Telah Terlaksana</span></div><div><b>15.000+</b><span>Total Pengunjung</span></div><div><b>1+</b><span>Tahun Pengalaman</span></div></div>
      </div>
      <div class="tn-vision">
        <div>
          <h2 class="gl-title" style="margin-top:0;">Visi dan Fokus Ekosistem</h2>
          <p style="color:var(--muted);">Menjadi mitra utama komunitas kreatif dan pelaku usaha lokal dalam menciptakan perhelatan pop-culture yang tertib, interaktif, dan berdampak ekonomi nyata.</p>
        </div>
        <div class="tn-img" aria-hidden="true">創</div>
      </div>
      <h2 class="gl-title" style="text-align:center;">Pilar Layanan Sougen Creative</h2>
      <div class="gl-grid">${pillars.map(p => `<article class="tn-card"><strong>${p[0]}</strong><p>${p[1]}</p></article>`).join('')}</div>
      <h2 class="gl-title" style="text-align:center;">Tim &amp; Panitia Sougen Creative</h2>
      ${teamGridHTML()}
    </section>
  `;
}

function renderGallery() {
  const f = state.galleryFilter || 'semua';
  const tiles = state.galleryItems.filter(i => f === 'semua' || f === i.cat);
  const showTiles = f !== 'mitra' && tiles.length > 0;
  const showPartners = f === 'semua' || f === 'mitra';
  return `
    <section class="section wrap">
      <div class="panel gl-hero">
        <div>
          <span class="gl-chip">Tentang Sougen</span>
          <h1>Gallery &amp; Portofolio Sougen Creative</h1>
          <p>EO festival Jepang &amp; bazar UMKM (rata-rata 1.200+ pengunjung/acara). Lihat dokumentasi event, tenant UMKM, serta komunitas dan sponsor yang pernah berkolaborasi bersama kami.</p>
          <div class="gl-stats"><div><b>12+</b><span>Event Telah Terlaksana</span></div><div><b>15.000+</b><span>Total Pengunjung</span></div></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <a class="btn btn-tosca btn-sm" href="https://wa.me/6281234567890?text=Halo%20Admin%20Sougen%20Creative" target="_blank" rel="noopener">WhatsApp Admin</a>
          <a class="btn btn-ghost btn-sm" href="https://instagram.com/sougen.creative" target="_blank" rel="noopener">@sougen.creative</a>
        </div>
      </div>
      <div class="gl-filters" role="tablist" aria-label="Filter gallery">
        ${GALLERY_FILTERS.map(([k, label]) => `<button type="button" class="gl-filter ${f === k ? 'active' : ''}" onclick="setGalleryFilter('${k}')">${label}</button>`).join('')}
      </div>
      ${showTiles ? `<h2 class="gl-title">Dokumentasi &amp; Tenant</h2><div class="gl-grid">${tiles.map(i => `<article class="gl-tile"><div class="gl-photo ${escapeHTML(i.tone)}" style="${i.image ? 'padding:0;' : ''}">${i.image ? `<img src="${i.image}" alt="${escapeHTML(i.title)}" style="width:100%;height:100%;object-fit:cover;display:block;">` : escapeHTML(i.glyph || '📷')}</div><div class="gl-cap"><strong>${escapeHTML(i.title)}</strong><span>${escapeHTML(i.meta)}</span></div></article>`).join('')}</div>` : ''}
      ${showPartners ? `<h2 class="gl-title">Mitra &amp; Sponsor</h2>${partnerGridHTML()}` : ''}
      <div class="video-booth-callout" style="margin-top:22px;">
        <div><h3>Jadi mitra kami</h3><p>Ingin berkolaborasi sebagai sponsor, komunitas, atau tenant UMKM? Hubungi admin Sougen.</p></div>
        <a class="video-booth-btn" href="https://wa.me/6281234567890?text=Halo%20Admin%20Sougen%20Creative" target="_blank" rel="noopener">WhatsApp Admin</a>
      </div>
    </section>
  `;
}

function router() {
  const isAdmin = state.isLoggedIn && state.userRole === 'admin';
  renderHeaderAndDock();
  const main = document.getElementById('main');
  if (!main) return;

  if (isAdmin) {
    updateSEO('#/admin');
    main.innerHTML = renderAdminDashboard();
    return;
  }

  const hash = state.currentRoute || window.location.hash || '#/';
  if (!state.isLoggedIn && (hash.startsWith('#/tenant') || hash.startsWith('#/event/') || hash.startsWith('#/tiket') || hash.startsWith('#/pembayaran'))) {
    state.pendingRoute = hash;
    state.currentRoute = '#/';
    try { window.history.replaceState(null, '', '#/'); } catch (err) {}
    updateSEO('#/');
    main.innerHTML = renderHome();
    setTimeout(() => openAuthModal('login'), 0);
    return;
  }

  if (hash.startsWith('#/event/')) {
    const slug = hash.replace('#/event/', '');
    const ev = state.events.find(e => e.slug === slug) || state.events[0];
    updateSEO(hash, ev);
    main.innerHTML = renderEventCheckout(slug) + `<div style="max-width:1140px;margin:0 auto;padding:0 20px 48px;">${renderInfoLengkapSection(ev)}</div>`;
  } else if (hash.startsWith('#/pembayaran')) {
    updateSEO(hash);
    main.innerHTML = renderPaymentPage();
  } else if (hash.startsWith('#/tentang')) {
    updateSEO(hash);
    main.innerHTML = renderTentang();
  } else if (hash.startsWith('#/gallery')) {
    updateSEO(hash);
    main.innerHTML = renderGallery();
  } else if (hash.startsWith('#/tenant')) {
    updateSEO(hash);
    main.innerHTML = renderTenant();
  } else if (hash.startsWith('#/tiket')) {
    updateSEO(hash);
    main.innerHTML = renderTickets();
  } else if (hash.startsWith('#/admin')) {
    updateSEO(hash);
    main.innerHTML = renderAdminDashboard();
  } else {
    updateSEO('#/');
    main.innerHTML = renderHome();
  }
}

document.addEventListener('keydown', function(ev) {
  if (ev.key !== 'Enter') return;
  const t = ev.target;
  if (!t || t.tagName !== 'INPUT') return;
  const box = t.closest('[data-form-handler]');
  if (!box) return;
  ev.preventDefault();
  const fn = window[box.getAttribute('data-form-handler')];
  if (typeof fn === 'function') fn({ preventDefault() {} });
});

document.addEventListener('click', (e) => {
  if (state.superSelectOpen && !e.target.closest('.super-select-panel') && !e.target.closest('.super-select-icon-btn')) {
    state.superSelectOpen = false;
    renderHeaderAndDock();
  }
  const scrollTarget = e.target.closest('[data-scroll]');
  if (scrollTarget) {
    e.preventDefault();
    const id = scrollTarget.getAttribute('data-scroll');
    if (state.currentRoute !== '#/') navigateTo('#/');
    setTimeout(() => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }, 60);
    return;
  }
  const link = e.target.closest('a[href^="#/"]');
  if (link) {
    e.preventDefault();
    navigateTo(link.getAttribute('href') || '#/');
  }
});

window.addEventListener('hashchange', () => {
  if (window.location.hash && window.location.hash !== state.currentRoute) {
    state.currentRoute = window.location.hash;
    router();
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapFromServer);
} else {
  bootstrapFromServer();
}
// ===== GOOGLE PROFILE DROPDOWN HANDLER =====
window.__sougenAuthUser = null;

(function initGoogleProfileSync() {
  const attach = () => {
    if (typeof sbClient === 'undefined' || !sbClient) return;
    sbClient.auth.getSession().then(({ data }) => {
      if (data && data.session && data.session.user) {
        window.__sougenAuthUser = data.session.user;
      }
    });
    sbClient.auth.onAuthStateChange((_event, session) => {
      window.__sougenAuthUser = session ? session.user : null;
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attach);
  } else {
    attach();
  }
})();

window.renderGoogleProfileMenu = function(fallbackName, fallbackEmail) {
  const u = window.__sougenAuthUser;
  const meta = (u && u.user_metadata) ? u.user_metadata : {};
  const name = meta.full_name || meta.name || fallbackName || 'Pengguna';
  const email = (u && u.email) || fallbackEmail || '';
  const avatar = meta.avatar_url || meta.picture || '';
  const initial = (name.trim()[0] || 'U').toUpperCase();

  const smallAvatar = avatar
    ? `<img src="${avatar}" alt="${name}" referrerpolicy="no-referrer" class="profile-avatar" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex';"><span class="profile-avatar-fallback" style="display:none;">${initial}</span>`
    : `<span class="profile-avatar-fallback">${initial}</span>`;

  const largeAvatar = avatar
    ? `<img src="${avatar}" alt="${name}" referrerpolicy="no-referrer" class="profile-dropdown-avatar" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"><div class="profile-dropdown-avatar-fallback" style="display:none;">${initial}</div>`
    : `<div class="profile-dropdown-avatar-fallback">${initial}</div>`;

  return `
    <div class="profile-menu-wrap" id="sougenProfileMenu">
      <button type="button" class="profile-trigger" onclick="window.toggleSougenProfileMenu(event)" aria-label="Menu Profil">
        ${smallAvatar}
        <span class="profile-trigger-name">${name}</span>
        <span class="profile-caret">▼</span>
      </button>
      <div class="profile-dropdown">
        <div class="profile-dropdown-head">
          ${largeAvatar}
          <p class="profile-dropdown-name">${name}</p>
          ${email ? `<p class="profile-dropdown-email">${email}</p>` : ''}
        </div>
        <div class="profile-dropdown-list">
          <button type="button" class="profile-dropdown-item" onclick="window.goProfileRoute('#/tiket')">
            <span>🎟️</span><span>E-Ticket Saya</span>
          </button>
          <button type="button" class="profile-dropdown-item" onclick="window.switchGoogleAccount()">
            <span>🔄</span><span>Ganti Akun Google</span>
          </button>
          <div class="profile-dropdown-divider"></div>
          <button type="button" class="profile-dropdown-item danger" onclick="window.logoutFromProfileMenu()">
            <span>🚪</span><span>Keluar</span>
          </button>
        </div>
      </div>
    </div>
  `;
};


const SOUGEN_WA_PANITIA = "6281234567890";

function toggleSougenFaq(btn) {
  const item = btn.closest(".sc-faq-item");
  if (item) item.classList.toggle("open");
}

function renderInfoLengkapSection(ev) {
  const title = ev?.title || ev?.name || "Event Sougen Creative";
  const location = ev?.location || ev?.venue || "Phinisi Point Mall, Makassar";
  const address = ev?.address || ev?.city || location;
  const mapsUrl = ev?.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  const waText = encodeURIComponent(`Halo Panitia Sougen Creative, saya ingin bertanya tentang event ${title}.`);

  const rundown = ev?.rundown || [
    { time: "10:00", title: "Open Gate & Penukaran Gelang", note: "Scan E-Ticket QR di gate utama" },
    { time: "13:00", title: "Cosplay Walk (Coswalk)", note: "Panggung utama" },
    { time: "16:00", title: "Guest Star & Anisong Performance", note: "Live stage & interaksi audiens" },
    { time: "20:00", title: "Awarding & Closing", note: "Pengumuman pemenang & foto bersama" }
  ];

  const perks = ev?.perks || [
    "Akses penuh seluruh area panggung utama & bazar UMKM",
    "E-Ticket QR otomatis dengan validasi Anti-Duplicate Check-in",
    "Akses area photobooth & community gathering"
  ];

  const faqs = ev?.faqs || [
    { q: "Aturan Properti Cosplay", a: "Properti berbahan busa hati (EVA foam), kayu ringan, atau PVC diperbolehkan. Senjata tajam asli dan airsoft dilarang masuk." },
    { q: "Kebijakan Refund Tiket", a: "Tiket yang sudah dibeli tidak dapat di-refund, namun dapat dipindahtangankan dengan menunjukkan E-Ticket QR resmi." },
    { q: "Cara Tukar E-Ticket QR", a: "Tunjukkan QR Code dari menu E-Ticket Saya di HP Anda kepada petugas di pintu masuk." }
  ];

  return `
    <section class="sc-info-grid">
      <div class="sc-info-card">
        <h3>Jadwal & Rundown</h3>
        <ul class="sc-rundown-list">
          ${rundown.map(r => `
            <li class="sc-rundown-item">
              <span class="sc-rundown-time">${r.time}</span>
              <div><strong>${r.title}</strong><span>${r.note}</span></div>
            </li>
          `).join("")}
        </ul>
      </div>

      <div class="sc-info-card">
        <h3>Lokasi & Akses Peta</h3>
        <p style="margin:0; font-size:0.86rem; color:#334155;"><strong>${location}</strong><br>${address}</p>
        <div class="sc-map-box">
          <strong>Petunjuk Arah Google Maps</strong><br>
          <span style="color:#64748b; font-size:0.8rem;">Klik tombol di bawah untuk langsung membuka rute lokasi</span>
        </div>
        <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer" class="sc-btn-maps">Buka Google Maps →</a>
      </div>

      <div class="sc-info-card">
        <h3>Aturan & FAQ</h3>
        ${faqs.map((f, i) => `
          <div class="sc-faq-item ${i === 0 ? "open" : ""}">
            <button type="button" class="sc-faq-btn" onclick="toggleSougenFaq(this)">
              <span>${f.q}</span><span>+</span>
            </button>
            <div class="sc-faq-ans">${f.a}</div>
          </div>
        `).join("")}
      </div>

      <div class="sc-info-card">
        <h3>Fasilitas Tiket & Bantuan</h3>
        <ul class="sc-perk-list">
          ${perks.map(p => `<li><strong style="color:#0284c7;">✓</strong><span>${p}</span></li>`).join("")}
        </ul>
        <a href="https://wa.me/${SOUGEN_WA_PANITIA}?text=${waText}" target="_blank" rel="noopener noreferrer" class="sc-btn-wa">
          Tanya Panitia (WhatsApp)
        </a>
      </div>
    </section>
  `;
}
window.toggleSougenProfileMenu = function(e) {
  if (e) e.stopPropagation();
  const wrap = document.getElementById('sougenProfileMenu');
  if (wrap) wrap.classList.toggle('open');
};

window.goProfileRoute = function(hash) {
  const wrap = document.getElementById('sougenProfileMenu');
  if (wrap) wrap.classList.remove('open');
  window.location.hash = hash;
};

window.switchGoogleAccount = async function() {
  const wrap = document.getElementById('sougenProfileMenu');
  if (wrap) wrap.classList.remove('open');
  if (typeof sbClient === 'undefined' || !sbClient) return;
  const redirectUrl = window.location.origin + window.location.pathname;
  await sbClient.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl,
      queryParams: { prompt: 'select_account' }
    }
  });
};

window.logoutFromProfileMenu = async function() {
  const wrap = document.getElementById('sougenProfileMenu');
  if (wrap) wrap.classList.remove('open');if (typeof logoutUser === 'function') {
    await logoutUser();
  } else if (typeof sbClient !== 'undefined' && sbClient) {
    await sbClient.auth.signOut();
    window.location.hash = '#/';
    window.location.reload();
  }
};

document.addEventListener('click', function(e) {
  const wrap = document.getElementById('sougenProfileMenu');
  if (wrap && !wrap.contains(e.target)) {
    wrap.classList.remove('open');
  }
});


// === BATAS MAKSIMAL 5 TIKET PER AKUN & SKEMA ROMBONGAN ===
const MAX_TIKET_PER_AKUN = 5;

function getAccountTicketUsage(ev) {
  if (!ev || !state.userEmail) {
    return { used: 0, remaining: MAX_TIKET_PER_AKUN, max: MAX_TIKET_PER_AKUN };
  }
  const email = String(state.userEmail).toLowerCase();
  const title = String(ev.title || '').toLowerCase();

  const used = (state.tickets || [])
    .filter(t => {
      const sameOwner = String(t.ownerEmail || t.contact || '').toLowerCase() === email;
      const sameEvent = String(t.eventTitle || '').toLowerCase() === title;
      const isBooth = String(t.type || '').toLowerCase().includes('tenant') || Boolean(t.boothSlot);
      return sameOwner && sameEvent && !isBooth;
    })
    .reduce((sum, t) => {
      const q = Number(t.qty);
      return sum + (q > 0 ? q : 1);
    }, 0);

  return {
    used,
    remaining: Math.max(0, MAX_TIKET_PER_AKUN - used),
    max: MAX_TIKET_PER_AKUN
  };
}

window.updateAttendeeName = function(index, value) {
  if (!Array.isArray(state.attendeeNames)) state.attendeeNames = [];
  state.attendeeNames[index] = value;
};

function renderAttendeeInputs(qty) {
  if (qty <= 1) return '';
  if (!Array.isArray(state.attendeeNames)) state.attendeeNames = [];
  const defaultFirst = state.userName || 'Pengunjung Sougen';

  let fields = '';
  for (let i = 0; i < qty; i++) {
    const val = state.attendeeNames[i] !== undefined
      ? state.attendeeNames[i]
      : (i === 0 ? defaultFirst : '');
    fields += `
      <div style="margin-bottom:8px;">
        <label style="display:block;font-size:0.78rem;font-weight:700;color:#0c4a6e;margin-bottom:4px;">
          Nama Peserta ${i + 1} ${i === 0 ? '(Pemesan Utama)' : '(Opsional)'}
        </label>
        <input
          type="text"
          value="${escapeHtml(val)}"
          placeholder="Masukkan nama pemegang tiket #${i + 1}"
          oninput="updateAttendeeName(${i}, this.value)"
          style="width:100%;padding:9px 12px;border:1.5px solid #bae6fd;border-radius:10px;font-size:16px;background:#ffffff;color:#0c4a6e;"
        >
      </div>
    `;
  }

  return `
    <div style="margin:14px 0;padding:14px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;">
      <div style="font-size:0.85rem;font-weight:800;color:#0c4a6e;margin-bottom:4px;">
        Data Pemegang Tiket (Rombongan ${qty} Orang)
      </div>
      <p style="margin:0 0 10px;font-size:0.78rem;color:#64748b;">
        Setiap peserta akan mendapat 1 kode E-Ticket QR terpisah agar tetap bisa check-in meskipun datang berbeda jam.
      </p>
      ${fields}
    </div>
  `;
}
