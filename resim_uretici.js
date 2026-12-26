/**
 * Türkçe Metinden Resim Çizen Yapay Zeka (Sahne Oluşturucu) - Saf JavaScript, çıktı: SVG
 * Hiçbir dış kütüphane gerektirmez. Hem Node.js'te hem tarayıcıda çalışır.
 *
 * DÜRÜST NOT: Bu bir difüzyon / görüntü modeli DEĞİLDİR. Türkçe isteği ayrıştırır
 * (nesne, renk, adet, zaman), her nesneyi elle yazılmış vektör çizim fonksiyonuyla çizer
 * ve bunları bir sahneye yerleştirir. Yani "bildiği nesneleri istediğin renk ve sayıda
 * bir araya getiren" bir sahne ressamıdır; bilmediği bir şeyi çizemez.
 *
 * Kullanım:
 *   node resim_uretici.js "güneşli bir günde kırmızı ev ve üç ağaç"
 *   node resim_uretici.js "gece ay ve yıldızlar altında mavi bir deniz ve tekne" --ac
 *   node resim_uretici.js            (etkileşimli mod)
 */

const RESIM_W = 800;
const RESIM_H = 500;
const RESIM_UFUK = 330;

const RENK_SOZLUGU = {
  'kırmızı': '#e53935', 'mavi': '#1e88e5', 'yeşil': '#43a047', 'sarı': '#fdd835', 'turuncu': '#fb8c00',
  'mor': '#8e24aa', 'pembe': '#ec407a', 'siyah': '#263238', 'beyaz': '#fafafa', 'gri': '#9e9e9e',
  'kahverengi': '#6d4c41', 'turkuaz': '#00acc1', 'altın': '#ffb300', 'lacivert': '#1a237e',
};

const SAYI_SOZLUGU = { bir: 1, iki: 2, 'üç': 3, 'dört': 4, 'beş': 5, 'altı': 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10 };

// tip, katman, kök deseni
const NESNE_TANIMLARI = [
  { tip: 'gunes', ad: 'güneş', katman: 'gok', desen: /^güneş/ },
  { tip: 'ay', ad: 'ay', katman: 'gok', desen: /^ay(lar|ı|ın|da)?$/ },
  { tip: 'yildiz', ad: 'yıldız', katman: 'gok', desen: /^yıldız/ },
  { tip: 'bulut', ad: 'bulut', katman: 'gok', desen: /^bulut/ },
  { tip: 'gokkusagi', ad: 'gökkuşağı', katman: 'gok', desen: /^gökkuşağ/ },
  { tip: 'kus', ad: 'kuş', katman: 'gok', desen: /^kuş/ },
  { tip: 'balon', ad: 'balon', katman: 'gok', desen: /^balon/ },
  { tip: 'dag', ad: 'dağ', katman: 'arka', desen: /^dağ/ },
  { tip: 'ev', ad: 'ev', katman: 'zemin', desen: /^ev(ler|i|in|de|e)?$/ },
  { tip: 'agac', ad: 'ağaç', katman: 'zemin', desen: /^ağaç/ },
  { tip: 'kedi', ad: 'kedi', katman: 'zemin', desen: /^kedi/ },
  { tip: 'cicek', ad: 'çiçek', katman: 'zemin', desen: /^çiçek/ },
  { tip: 'araba', ad: 'araba', katman: 'zemin', desen: /^(araba|otomobil|araç)/ },
  { tip: 'robot', ad: 'robot', katman: 'zemin', desen: /^robot/ },
  { tip: 'balik', ad: 'balık', katman: 'su', desen: /^balık/ },
  { tip: 'tekne', ad: 'tekne', katman: 'su', desen: /^(tekne|gemi)/ },
  { tip: 'kalp', ad: 'kalp', katman: 'sekil', desen: /^kalp/ },
  { tip: 'daire', ad: 'daire', katman: 'sekil', desen: /^(daire|çember)/ },
  { tip: 'kare', ad: 'kare', katman: 'sekil', desen: /^kare/ },
  { tip: 'ucgen', ad: 'üçgen', katman: 'sekil', desen: /^üçgen/ },
  { tip: 'roket', ad: 'roket', katman: 'gok', desen: /^(roket|füze)/ },
  { tip: 'gezegen', ad: 'gezegen', katman: 'gok', desen: /^(gezegen|satürn|mars|dünya)/ },
  { tip: 'ucak', ad: 'uçak', katman: 'gok', desen: /^uçak/ },
  { tip: 'kelebek', ad: 'kelebek', katman: 'gok', desen: /^kelebek/ },
  { tip: 'kale', ad: 'kale', katman: 'zemin', desen: /^(kale|şato)/ },
  { tip: 'kopru', ad: 'köprü', katman: 'zemin', desen: /^köprü/ },
  { tip: 'kopek', ad: 'köpek', katman: 'zemin', desen: /^köpek/ },
  { tip: 'mantar', ad: 'mantar', katman: 'zemin', desen: /^mantar/ },
  { tip: 'kaktus', ad: 'kaktüs', katman: 'zemin', desen: /^kaktüs/ },
  { tip: 'kardan_adam', ad: 'kardan adam', katman: 'zemin', desen: /^kardan/ },
  { tip: 'cadir', ad: 'çadır', katman: 'zemin', desen: /^çadır/ },
  { tip: 'fener', ad: 'fener', katman: 'zemin', desen: /^fener/ },
];

function resimKucult(m) {
  return String(m || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
}

function resimRng(tohumMetin) {
  let h = 2166136261;
  for (let i = 0; i < tohumMetin.length; i++) {
    h ^= tohumMetin.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rf(n) { return Math.round(n * 10) / 10; }
function kacis(m) { return String(m).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// ---------------------------------------------------------------------------
// ÇİZİM FONKSİYONLARI  (x,y: zemin nesnelerinde alt-orta, diğerlerinde merkez)
// ---------------------------------------------------------------------------
const CIZIMLER = {
  gunes(x, y, s, r) {
    const c = r || '#ffca28', R = 38 * s;
    let isin = '<circle cx="' + rf(x) + '" cy="' + rf(y) + '" r="' + rf(R * 1.9) + '" fill="url(#gunesIsik)" opacity="0.55"/>';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      isin += '<line x1="' + rf(x + Math.cos(a) * (R + 7 * s)) + '" y1="' + rf(y + Math.sin(a) * (R + 7 * s)) +
        '" x2="' + rf(x + Math.cos(a) * (R + 20 * s)) + '" y2="' + rf(y + Math.sin(a) * (R + 20 * s)) +
        '" stroke="' + c + '" stroke-width="' + rf(4 * s) + '" stroke-linecap="round"/>';
    }
    return '<g>' + isin + '<circle cx="' + rf(x) + '" cy="' + rf(y) + '" r="' + rf(R) + '" fill="' + c + '"/></g>';
  },
  ay(x, y, s, r, ctx) {
    const R = 34 * s;
    return '<g><circle cx="' + rf(x) + '" cy="' + rf(y) + '" r="' + rf(R) + '" fill="' + (r || '#fff59d') + '"/>' +
      '<circle cx="' + rf(x + 15 * s) + '" cy="' + rf(y - 8 * s) + '" r="' + rf(R * 0.85) + '" fill="' + ctx.gokAlt + '"/></g>';
  },
  yildiz(x, y, s, r) {
    const R = 11 * s, ri = R / 2.5, p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 === 0 ? R : ri;
      p.push(rf(x + Math.cos(a) * rr) + ',' + rf(y + Math.sin(a) * rr));
    }
    return '<polygon points="' + p.join(' ') + '" fill="' + (r || '#fff176') + '"/>';
  },
  bulut(x, y, s, r) {
    return '<g fill="' + (r || '#ffffff') + '" opacity="0.95"><ellipse cx="' + rf(x) + '" cy="' + rf(y) + '" rx="' + rf(55 * s) + '" ry="' + rf(22 * s) + '"/>' +
      '<circle cx="' + rf(x - 25 * s) + '" cy="' + rf(y - 12 * s) + '" r="' + rf(24 * s) + '"/>' +
      '<circle cx="' + rf(x + 8 * s) + '" cy="' + rf(y - 22 * s) + '" r="' + rf(28 * s) + '"/>' +
      '<circle cx="' + rf(x + 35 * s) + '" cy="' + rf(y - 8 * s) + '" r="' + rf(20 * s) + '"/></g>';
  },
  gokkusagi(x, y, s) {
    const renkler = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#3949ab', '#8e24aa'];
    let o = '';
    renkler.forEach((c, i) => {
      const r = 230 * s - i * 10 * s;
      o += '<path d="M' + rf(x - r) + ' ' + rf(y) + ' A' + rf(r) + ' ' + rf(r) + ' 0 0 1 ' + rf(x + r) + ' ' + rf(y) +
        '" stroke="' + c + '" stroke-width="' + rf(10 * s) + '" fill="none" opacity="0.85"/>';
    });
    return '<g>' + o + '</g>';
  },
  kus(x, y, s, r) {
    return '<path d="M' + rf(x - 16 * s) + ' ' + rf(y) + ' q ' + rf(8 * s) + ' ' + rf(-12 * s) + ' ' + rf(16 * s) + ' 0 q ' + rf(8 * s) + ' ' + rf(-12 * s) + ' ' + rf(16 * s) +
      ' 0" stroke="' + (r || '#37474f') + '" stroke-width="' + rf(3 * s) + '" fill="none" stroke-linecap="round"/>';
  },
  balon(x, y, s, r) {
    const c = r || '#e53935';
    return '<g><path d="M' + rf(x) + ' ' + rf(y + 30 * s) + ' q ' + rf(-6 * s) + ' ' + rf(25 * s) + ' ' + rf(4 * s) + ' ' + rf(50 * s) + '" stroke="#757575" stroke-width="1.5" fill="none"/>' +
      '<ellipse cx="' + rf(x) + '" cy="' + rf(y) + '" rx="' + rf(24 * s) + '" ry="' + rf(30 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + rf(x) + ',' + rf(y + 30 * s) + ' ' + rf(x - 5 * s) + ',' + rf(y + 38 * s) + ' ' + rf(x + 5 * s) + ',' + rf(y + 38 * s) + '" fill="' + c + '"/>' +
      '<ellipse cx="' + rf(x - 8 * s) + '" cy="' + rf(y - 10 * s) + '" rx="' + rf(5 * s) + '" ry="' + rf(9 * s) + '" fill="#fff" opacity="0.35"/></g>';
  },
  dag(x, y, s, r) {
    const h = 170 * s, hw = 150 * s, c = r || '#78909c', cw = hw * (55 / 170) * 0.95;
    return '<g><polygon points="' + rf(x - hw) + ',' + rf(y) + ' ' + rf(x) + ',' + rf(y - h) + ' ' + rf(x + hw) + ',' + rf(y) + '" fill="' + c + '"/>' +
      '<polygon points="' + rf(x) + ',' + rf(y - h) + ' ' + rf(x - cw) + ',' + rf(y - h + 55 * s) + ' ' + rf(x - cw * 0.4) + ',' + rf(y - h + 45 * s) + ' ' + rf(x) + ',' + rf(y - h + 58 * s) +
      ' ' + rf(x + cw * 0.45) + ',' + rf(y - h + 44 * s) + ' ' + rf(x + cw) + ',' + rf(y - h + 55 * s) + '" fill="#ffffff"/></g>';
  },
  ev(x, y, s, r) {
    const w = 120 * s, h = 80 * s, c = r || '#ef5350';
    return '<g><rect x="' + rf(x - w / 2) + '" y="' + rf(y - h) + '" width="' + rf(w) + '" height="' + rf(h) + '" fill="' + c + '"/>' +
      '<polygon points="' + rf(x - w / 2 - 10 * s) + ',' + rf(y - h) + ' ' + rf(x) + ',' + rf(y - h - 55 * s) + ' ' + rf(x + w / 2 + 10 * s) + ',' + rf(y - h) + '" fill="#6d4c41"/>' +
      '<rect x="' + rf(x - 12 * s) + '" y="' + rf(y - 45 * s) + '" width="' + rf(24 * s) + '" height="' + rf(45 * s) + '" fill="#4e342e"/>' +
      '<rect x="' + rf(x + 26 * s) + '" y="' + rf(y - 58 * s) + '" width="' + rf(22 * s) + '" height="' + rf(22 * s) + '" fill="#b3e5fc" stroke="#fff" stroke-width="' + rf(2 * s) + '"/>' +
      '<rect x="' + rf(x - 48 * s) + '" y="' + rf(y - 58 * s) + '" width="' + rf(22 * s) + '" height="' + rf(22 * s) + '" fill="#b3e5fc" stroke="#fff" stroke-width="' + rf(2 * s) + '"/></g>';
  },
  agac(x, y, s, r) {
    const c = r || '#2e7d32';
    return '<g><rect x="' + rf(x - 8 * s) + '" y="' + rf(y - 70 * s) + '" width="' + rf(16 * s) + '" height="' + rf(70 * s) + '" fill="#6d4c41"/>' +
      '<circle cx="' + rf(x) + '" cy="' + rf(y - 100 * s) + '" r="' + rf(45 * s) + '" fill="' + c + '"/>' +
      '<circle cx="' + rf(x - 28 * s) + '" cy="' + rf(y - 75 * s) + '" r="' + rf(32 * s) + '" fill="' + c + '"/>' +
      '<circle cx="' + rf(x + 28 * s) + '" cy="' + rf(y - 75 * s) + '" r="' + rf(32 * s) + '" fill="' + c + '"/></g>';
  },
  kedi(x, y, s, r) {
    const c = r || '#ff9800';
    return '<g><path d="M' + rf(x - 36 * s) + ' ' + rf(y - 30 * s) + ' q ' + rf(-34 * s) + ' ' + rf(-30 * s) + ' ' + rf(-12 * s) + ' ' + rf(-52 * s) + '" stroke="' + c + '" stroke-width="' + rf(8 * s) + '" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="' + rf(x) + '" cy="' + rf(y - 28 * s) + '" rx="' + rf(38 * s) + '" ry="' + rf(26 * s) + '" fill="' + c + '"/>' +
      '<rect x="' + rf(x - 26 * s) + '" y="' + rf(y - 14 * s) + '" width="' + rf(10 * s) + '" height="' + rf(14 * s) + '" fill="' + c + '"/>' +
      '<rect x="' + rf(x + 16 * s) + '" y="' + rf(y - 14 * s) + '" width="' + rf(10 * s) + '" height="' + rf(14 * s) + '" fill="' + c + '"/>' +
      '<circle cx="' + rf(x + 34 * s) + '" cy="' + rf(y - 60 * s) + '" r="' + rf(22 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + rf(x + 18 * s) + ',' + rf(y - 76 * s) + ' ' + rf(x + 22 * s) + ',' + rf(y - 98 * s) + ' ' + rf(x + 34 * s) + ',' + rf(y - 80 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + rf(x + 50 * s) + ',' + rf(y - 76 * s) + ' ' + rf(x + 46 * s) + ',' + rf(y - 98 * s) + ' ' + rf(x + 34 * s) + ',' + rf(y - 80 * s) + '" fill="' + c + '"/>' +
      '<circle cx="' + rf(x + 27 * s) + '" cy="' + rf(y - 63 * s) + '" r="' + rf(3.2 * s) + '" fill="#263238"/>' +
      '<circle cx="' + rf(x + 41 * s) + '" cy="' + rf(y - 63 * s) + '" r="' + rf(3.2 * s) + '" fill="#263238"/>' +
      '<polygon points="' + rf(x + 31 * s) + ',' + rf(y - 55 * s) + ' ' + rf(x + 37 * s) + ',' + rf(y - 55 * s) + ' ' + rf(x + 34 * s) + ',' + rf(y - 51 * s) + '" fill="#e91e63"/></g>';
  },
  cicek(x, y, s, r) {
    const c = r || '#ec407a', cy = y - 80 * s;
    let yaprak = '';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      yaprak += '<circle cx="' + rf(x + Math.cos(a) * 17 * s) + '" cy="' + rf(cy + Math.sin(a) * 17 * s) + '" r="' + rf(13 * s) + '" fill="' + c + '"/>';
    }
    return '<g><line x1="' + rf(x) + '" y1="' + rf(y) + '" x2="' + rf(x) + '" y2="' + rf(cy) + '" stroke="#388e3c" stroke-width="' + rf(4 * s) + '"/>' +
      '<ellipse cx="' + rf(x + 12 * s) + '" cy="' + rf(y - 30 * s) + '" rx="' + rf(12 * s) + '" ry="' + rf(5 * s) + '" fill="#43a047"/>' +
      yaprak + '<circle cx="' + rf(x) + '" cy="' + rf(cy) + '" r="' + rf(10 * s) + '" fill="#fdd835"/></g>';
  },
  araba(x, y, s, r) {
    const c = r || '#1e88e5';
    return '<g><rect x="' + rf(x - 60 * s) + '" y="' + rf(y - 40 * s) + '" width="' + rf(120 * s) + '" height="' + rf(28 * s) + '" rx="' + rf(8 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + rf(x - 30 * s) + ',' + rf(y - 40 * s) + ' ' + rf(x - 18 * s) + ',' + rf(y - 66 * s) + ' ' + rf(x + 22 * s) + ',' + rf(y - 66 * s) + ' ' + rf(x + 38 * s) + ',' + rf(y - 40 * s) + '" fill="' + c + '"/>' +
      '<polygon points="' + rf(x - 24 * s) + ',' + rf(y - 42 * s) + ' ' + rf(x - 15 * s) + ',' + rf(y - 61 * s) + ' ' + rf(x + 4 * s) + ',' + rf(y - 61 * s) + ' ' + rf(x + 4 * s) + ',' + rf(y - 42 * s) + '" fill="#b3e5fc"/>' +
      '<polygon points="' + rf(x + 9 * s) + ',' + rf(y - 42 * s) + ' ' + rf(x + 9 * s) + ',' + rf(y - 61 * s) + ' ' + rf(x + 20 * s) + ',' + rf(y - 61 * s) + ' ' + rf(x + 31 * s) + ',' + rf(y - 42 * s) + '" fill="#b3e5fc"/>' +
      '<circle cx="' + rf(x - 34 * s) + '" cy="' + rf(y - 12 * s) + '" r="' + rf(13 * s) + '" fill="#212121"/><circle cx="' + rf(x - 34 * s) + '" cy="' + rf(y - 12 * s) + '" r="' + rf(5 * s) + '" fill="#bdbdbd"/>' +
      '<circle cx="' + rf(x + 34 * s) + '" cy="' + rf(y - 12 * s) + '" r="' + rf(13 * s) + '" fill="#212121"/><circle cx="' + rf(x + 34 * s) + '" cy="' + rf(y - 12 * s) + '" r="' + rf(5 * s) + '" fill="#bdbdbd"/></g>';
  },
  robot(x, y, s, r) {
    const c = r || '#90a4ae';
    return '<g><rect x="' + rf(x - 22 * s) + '" y="' + rf(y - 20 * s) + '" width="' + rf(14 * s) + '" height="' + rf(20 * s) + '" fill="#546e7a"/>' +
      '<rect x="' + rf(x + 8 * s) + '" y="' + rf(y - 20 * s) + '" width="' + rf(14 * s) + '" height="' + rf(20 * s) + '" fill="#546e7a"/>' +
      '<rect x="' + rf(x - 32 * s) + '" y="' + rf(y - 76 * s) + '" width="' + rf(64 * s) + '" height="' + rf(58 * s) + '" rx="' + rf(6 * s) + '" fill="' + c + '"/>' +
      '<rect x="' + rf(x - 46 * s) + '" y="' + rf(y - 72 * s) + '" width="' + rf(12 * s) + '" height="' + rf(40 * s) + '" fill="#546e7a"/>' +
      '<rect x="' + rf(x + 34 * s) + '" y="' + rf(y - 72 * s) + '" width="' + rf(12 * s) + '" height="' + rf(40 * s) + '" fill="#546e7a"/>' +
      '<rect x="' + rf(x - 25 * s) + '" y="' + rf(y - 118 * s) + '" width="' + rf(50 * s) + '" height="' + rf(38 * s) + '" rx="' + rf(6 * s) + '" fill="' + c + '"/>' +
      '<circle cx="' + rf(x - 10 * s) + '" cy="' + rf(y - 100 * s) + '" r="' + rf(6 * s) + '" fill="#00e5ff"/><circle cx="' + rf(x + 10 * s) + '" cy="' + rf(y - 100 * s) + '" r="' + rf(6 * s) + '" fill="#00e5ff"/>' +
      '<line x1="' + rf(x) + '" y1="' + rf(y - 118 * s) + '" x2="' + rf(x) + '" y2="' + rf(y - 132 * s) + '" stroke="#546e7a" stroke-width="' + rf(3 * s) + '"/>' +
      '<circle cx="' + rf(x) + '" cy="' + rf(y - 135 * s) + '" r="' + rf(5 * s) + '" fill="#ff5252"/>' +
      '<rect x="' + rf(x - 12 * s) + '" y="' + rf(y - 62 * s) + '" width="' + rf(24 * s) + '" height="' + rf(14 * s) + '" fill="#37474f"/></g>';
  },
  balik(x, y, s, r) {
    const c = r || '#ff7043';
    return '<g><polygon points="' + rf(x - 28 * s) + ',' + rf(y) + ' ' + rf(x - 58 * s) + ',' + rf(y - 18 * s) + ' ' + rf(x - 58 * s) + ',' + rf(y + 18 * s) + '" fill="' + c + '"/>' +
      '<ellipse cx="' + rf(x) + '" cy="' + rf(y) + '" rx="' + rf(34 * s) + '" ry="' + rf(20 * s) + '" fill="' + c + '"/>' +
      '<circle cx="' + rf(x + 18 * s) + '" cy="' + rf(y - 5 * s) + '" r="' + rf(4 * s) + '" fill="#fff"/><circle cx="' + rf(x + 19 * s) + '" cy="' + rf(y - 5 * s) + '" r="' + rf(2 * s) + '" fill="#000"/></g>';
  },
  tekne(x, y, s, r) {
    const c = r || '#8d6e63';
    return '<g><line x1="' + rf(x) + '" y1="' + rf(y - 18 * s) + '" x2="' + rf(x) + '" y2="' + rf(y - 92 * s) + '" stroke="#5d4037" stroke-width="' + rf(3 * s) + '"/>' +
      '<polygon points="' + rf(x + 4 * s) + ',' + rf(y - 88 * s) + ' ' + rf(x + 4 * s) + ',' + rf(y - 26 * s) + ' ' + rf(x + 46 * s) + ',' + rf(y - 26 * s) + '" fill="#ffffff"/>' +
      '<polygon points="' + rf(x - 50 * s) + ',' + rf(y - 18 * s) + ' ' + rf(x + 50 * s) + ',' + rf(y - 18 * s) + ' ' + rf(x + 35 * s) + ',' + rf(y) + ' ' + rf(x - 35 * s) + ',' + rf(y) + '" fill="' + c + '"/></g>';
  },
  kalp(x, y, s, r) {
    return '<path d="M' + rf(x) + ' ' + rf(y + 30 * s) + ' C' + rf(x - 50 * s) + ' ' + rf(y - 5 * s) + ',' + rf(x - 28 * s) + ' ' + rf(y - 42 * s) + ',' + rf(x) + ' ' + rf(y - 14 * s) +
      ' C' + rf(x + 28 * s) + ' ' + rf(y - 42 * s) + ',' + rf(x + 50 * s) + ' ' + rf(y - 5 * s) + ',' + rf(x) + ' ' + rf(y + 30 * s) + 'Z" fill="' + (r || '#e91e63') + '"/>';
  },
  daire(x, y, s, r) { return '<circle cx="' + rf(x) + '" cy="' + rf(y) + '" r="' + rf(40 * s) + '" fill="' + (r || '#42a5f5') + '"/>'; },
  kare(x, y, s, r) { return '<rect x="' + rf(x - 40 * s) + '" y="' + rf(y - 40 * s) + '" width="' + rf(80 * s) + '" height="' + rf(80 * s) + '" fill="' + (r || '#66bb6a') + '"/>'; },
  ucgen(x, y, s, r) {
    return '<polygon points="' + rf(x) + ',' + rf(y - 44 * s) + ' ' + rf(x - 46 * s) + ',' + rf(y + 34 * s) + ' ' + rf(x + 46 * s) + ',' + rf(y + 34 * s) + '" fill="' + (r || '#ffa726') + '"/>';
  },
  roket(x, y, s, r) {
    const c = r || '#eceff1';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') rotate(-20) scale(' + rf(s) + ')">' +
      '<polygon points="-10,36 0,72 10,36" fill="#ff9800"/><polygon points="-6,36 0,58 6,36" fill="#fff176"/>' +
      '<polygon points="-18,16 -34,42 -14,34" fill="#e53935"/><polygon points="18,16 34,42 14,34" fill="#e53935"/>' +
      '<path d="M-18,36 L-18,-18 Q0,-64 18,-18 L18,36 Z" fill="' + c + '"/>' +
      '<path d="M-11,-30 Q0,-64 11,-30 Z" fill="#e53935"/>' +
      '<circle cx="0" cy="-4" r="9" fill="#38bdf8" stroke="#37474f" stroke-width="3"/></g>';
  },
  gezegen(x, y, s, r) {
    const c = r || '#ab47bc';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<ellipse cx="0" cy="0" rx="64" ry="16" fill="none" stroke="#ffe082" stroke-width="6" transform="rotate(-14)" opacity="0.6"/>' +
      '<circle cx="0" cy="0" r="34" fill="' + c + '"/>' +
      '<path d="M-32,-8 Q0,4 32,-8" stroke="#fff" stroke-width="3" fill="none" opacity="0.25"/>' +
      '<path d="M-30,10 Q0,20 30,10" stroke="#000" stroke-width="3" fill="none" opacity="0.18"/>' +
      '<path d="M-62,15 Q0,30 62,-15" fill="none" stroke="#ffe082" stroke-width="5" opacity="0.85"/></g>';
  },
  ucak(x, y, s, r) {
    const c = r || '#fafafa';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<polygon points="-46,-2 -58,-24 -34,-2" fill="#e53935"/>' +
      '<polygon points="-8,2 -22,22 6,2" fill="#90a4ae"/>' +
      '<ellipse cx="0" cy="0" rx="52" ry="12" fill="' + c + '"/>' +
      '<polygon points="-6,-2 -18,-22 10,-2" fill="#cfd8dc"/>' +
      '<circle cx="28" cy="-2" r="4" fill="#38bdf8"/><circle cx="14" cy="-2" r="3.5" fill="#38bdf8"/><circle cx="0" cy="-2" r="3.5" fill="#38bdf8"/></g>';
  },
  kelebek(x, y, s, r) {
    const c = r || '#ff7043';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<ellipse cx="-16" cy="-8" rx="18" ry="12" fill="' + c + '" transform="rotate(-20 -16 -8)"/>' +
      '<ellipse cx="16" cy="-8" rx="18" ry="12" fill="' + c + '" transform="rotate(20 16 -8)"/>' +
      '<ellipse cx="-12" cy="10" rx="12" ry="9" fill="' + c + '" opacity="0.85"/>' +
      '<ellipse cx="12" cy="10" rx="12" ry="9" fill="' + c + '" opacity="0.85"/>' +
      '<circle cx="-17" cy="-9" r="4" fill="#fff176"/><circle cx="17" cy="-9" r="4" fill="#fff176"/>' +
      '<rect x="-2.5" y="-14" width="5" height="28" rx="3" fill="#263238"/>' +
      '<path d="M-2,-14 Q-10,-26 -14,-24 M2,-14 Q10,-26 14,-24" stroke="#263238" stroke-width="1.6" fill="none"/></g>';
  },
  kale(x, y, s, r) {
    const c = r || '#b0bec5';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<rect x="-66" y="-82" width="132" height="82" fill="' + c + '"/>' +
      '<rect x="-80" y="-114" width="32" height="114" fill="' + c + '"/><rect x="48" y="-114" width="32" height="114" fill="' + c + '"/>' +
      '<polygon points="-86,-114 -64,-154 -42,-114" fill="#1e88e5"/><polygon points="42,-114 64,-154 86,-114" fill="#1e88e5"/>' +
      '<rect x="-18" y="-130" width="36" height="48" fill="' + c + '"/><polygon points="-24,-130 0,-168 24,-130" fill="#e53935"/>' +
      '<line x1="0" y1="-168" x2="0" y2="-192" stroke="#37474f" stroke-width="2.5"/><polygon points="0,-192 22,-184 0,-176" fill="#fdd835"/>' +
      '<path d="M-18,0 L-18,-36 A18,18 0 0 1 18,-36 L18,0 Z" fill="#4e342e"/>' +
      '<rect x="-69" y="-92" width="10" height="16" rx="4" fill="#263238"/><rect x="59" y="-92" width="10" height="16" rx="4" fill="#263238"/></g>';
  },
  kopru(x, y, s, r) {
    const c = r || '#8d6e63';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<path d="M-95,0 L-95,-48 Q0,-76 95,-48 L95,0 L62,0 A28,28 0 0 0 12,0 L-12,0 A28,28 0 0 0 -62,0 Z" fill="' + c + '"/>' +
      '<path d="M-95,-48 Q0,-76 95,-48" stroke="#5d4037" stroke-width="6" fill="none"/></g>';
  },
  kopek(x, y, s, r) {
    const c = r || '#8d6e63';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<path d="M-38,-32 Q-60,-52 -46,-68" stroke="' + c + '" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="-4" cy="-26" rx="38" ry="24" fill="' + c + '"/>' +
      '<rect x="-30" y="-12" width="11" height="14" fill="' + c + '"/><rect x="14" y="-12" width="11" height="14" fill="' + c + '"/>' +
      '<circle cx="32" cy="-58" r="22" fill="' + c + '"/>' +
      '<ellipse cx="14" cy="-54" rx="8" ry="18" fill="#5d4037" transform="rotate(15 14 -54)"/>' +
      '<ellipse cx="50" cy="-54" rx="8" ry="18" fill="#5d4037" transform="rotate(-15 50 -54)"/>' +
      '<circle cx="25" cy="-62" r="3" fill="#212121"/><circle cx="39" cy="-62" r="3" fill="#212121"/>' +
      '<ellipse cx="32" cy="-52" rx="5" ry="3.5" fill="#212121"/></g>';
  },
  mantar(x, y, s, r) {
    const c = r || '#e53935';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<rect x="-12" y="-36" width="24" height="36" rx="6" fill="#fff8e1"/>' +
      '<path d="M-40,-34 A40,34 0 0 1 40,-34 Z" fill="' + c + '"/>' +
      '<circle cx="-18" cy="-48" r="6" fill="#fff"/><circle cx="8" cy="-56" r="7" fill="#fff"/><circle cx="22" cy="-44" r="5" fill="#fff"/></g>';
  },
  kaktus(x, y, s, r) {
    const c = r || '#2e7d32';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<rect x="-12" y="-96" width="24" height="96" rx="12" fill="' + c + '"/>' +
      '<path d="M-12,-46 L-34,-46 L-34,-74" stroke="' + c + '" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<path d="M12,-58 L34,-58 L34,-82" stroke="' + c + '" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '<circle cx="0" cy="-98" r="5" fill="#f06292"/></g>';
  },
  kardan_adam(x, y, s) {
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<circle cx="0" cy="-28" r="30" fill="#fff" stroke="#cfd8dc" stroke-width="1.5"/>' +
      '<circle cx="0" cy="-70" r="22" fill="#fff" stroke="#cfd8dc" stroke-width="1.5"/>' +
      '<rect x="-18" y="-92" width="36" height="8" rx="4" fill="#e53935"/><rect x="6" y="-88" width="8" height="22" rx="3" fill="#e53935"/>' +
      '<circle cx="0" cy="-104" r="16" fill="#fff" stroke="#cfd8dc" stroke-width="1.5"/>' +
      '<rect x="-18" y="-120" width="36" height="5" fill="#263238"/><rect x="-11" y="-140" width="22" height="22" fill="#263238"/>' +
      '<circle cx="-6" cy="-108" r="2.5" fill="#263238"/><circle cx="6" cy="-108" r="2.5" fill="#263238"/>' +
      '<polygon points="0,-103 18,-100 0,-97" fill="#fb8c00"/>' +
      '<circle cx="0" cy="-74" r="2.5" fill="#263238"/><circle cx="0" cy="-62" r="2.5" fill="#263238"/></g>';
  },
  cadir(x, y, s, r) {
    const c = r || '#ff7043';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<polygon points="-58,0 0,-84 58,0" fill="' + c + '"/>' +
      '<polygon points="-16,0 0,-46 16,0" fill="#3e2723"/></g>';
  },
  fener(x, y, s, r) {
    const c = r || '#e53935';
    return '<g transform="translate(' + rf(x) + ',' + rf(y) + ') scale(' + rf(s) + ')">' +
      '<polygon points="-24,0 -14,-130 14,-130 24,0" fill="#fafafa"/>' +
      '<polygon points="-21,-32 -18,-62 18,-62 21,-32" fill="' + c + '"/>' +
      '<polygon points="-17,-86 -15,-112 15,-112 17,-86" fill="' + c + '"/>' +
      '<rect x="-15" y="-150" width="30" height="20" fill="#fff176"/>' +
      '<polygon points="-20,-150 0,-172 20,-150" fill="#263238"/>' +
      '<polygon points="15,-144 120,-172 120,-116" fill="#fff59d" opacity="0.28"/></g>';
  },
};

// ---------------------------------------------------------------------------
// İSTEK AYRIŞTIRMA
// ---------------------------------------------------------------------------
function resimIstekAyristir(metin) {
  const kelimeler = resimKucult(metin).replace(/[^a-zçğıöşü0-9\s]/g, ' ').split(/\s+/).filter(Boolean);

  let zaman = 'gunduz';
  let kar = false;
  let yagmur = false;
  let uzay = false;
  let col = false;
  for (const k of kelimeler) {
    if (/^(uzay|galaksi|evren)/.test(k)) uzay = true;
    else if (/^gece/.test(k)) zaman = 'gece';
    else if (/^(akşam|batım|batar|batan)/.test(k) && zaman !== 'gece') zaman = 'aksam';
    else if (/^karlı$|^kar$/.test(k)) kar = true;
    else if (/^yağmur/.test(k)) yagmur = true;
    else if (/^(çöl|çölde|kaktüs)/.test(k)) col = true;
  }

  const renkBul = (k) => {
    for (const ad in RENK_SOZLUGU) if (k.indexOf(ad) === 0) return RENK_SOZLUGU[ad];
    return null;
  };
  const sayiBul = (k) => {
    if (/^\d+$/.test(k)) return Math.min(parseInt(k, 10), 12);
    return SAYI_SOZLUGU[k] || null;
  };
  const nesneBul = (k) => {
    for (const t of NESNE_TANIMLARI) if (t.desen.test(k)) return t;
    return null;
  };

  const nesneler = [];
  for (let i = 0; i < kelimeler.length; i++) {
    const t = nesneBul(kelimeler[i]);
    if (!t) continue;
    let renk = null, adet = null, boyut = 1;
    for (let j = i - 1; j >= Math.max(0, i - 3); j--) {
      if (nesneBul(kelimeler[j])) break;
      if (!renk) { const r = renkBul(kelimeler[j]); if (r) { renk = r; continue; } }
      if (!adet) { const n = sayiBul(kelimeler[j]); if (n) { adet = n; continue; } }
      if (boyut === 1 && /^büyük|^koca|^dev/.test(kelimeler[j])) { boyut = 1.35; continue; }
      if (boyut === 1 && /^küçük|^minik|^ufak/.test(kelimeler[j])) { boyut = 0.72; continue; }
    }
    nesneler.push({ ...t, renk, adet: adet || 1, boyut });
  }
  return { zaman, kar, yagmur, uzay, col, nesneler };
}

// ---------------------------------------------------------------------------
// SAHNE OLUŞTURMA
// ---------------------------------------------------------------------------
function resimUret(istek) {
  const { zaman, kar, yagmur, uzay, col, nesneler } = resimIstekAyristir(istek);
  const rng = resimRng(resimKucult(istek));

  if (nesneler.length === 0) {
    const bilinen = NESNE_TANIMLARI.map((t) => t.ad).join(', ');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + RESIM_W + ' ' + RESIM_H + '" width="' + RESIM_W + '" height="' + RESIM_H + '">' +
      '<rect width="100%" height="100%" fill="#eceff1"/><text x="400" y="240" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#455a64">Bu isteği çizemedim.</text>' +
      '<text x="400" y="275" font-family="sans-serif" font-size="14" text-anchor="middle" fill="#78909c">Çizebildiklerim: ' + kacis(bilinen) + '</text></svg>';
    return { basarili: false, svg, aciklama: 'İstekte tanıdığım bir nesne yok. Çizebildiklerim: ' + bilinen + '.', nesneler: [], zaman };
  }

  const tipler = new Set(nesneler.map((n) => n.tip));
  const katmanVar = (k) => nesneler.some((n) => n.katman === k);
  const sahneModu = !uzay && (katmanVar('gok') || katmanVar('arka') || katmanVar('zemin') || katmanVar('su'));
  const denizVar = !uzay && katmanVar('su');

  // Gökyüzü renkleri
  let gokUst = '#4fc3f7', gokAlt = '#e1f5fe';
  if (uzay) { gokUst = '#030512'; gokAlt = '#1a1140'; }
  else if (zaman === 'gece') { gokUst = '#070b24'; gokAlt = '#283593'; }
  else if (zaman === 'aksam') { gokUst = '#5c3b8a'; gokAlt = '#ffb74d'; }
  else if (yagmur) { gokUst = '#455a64'; gokAlt = '#90a4ae'; }
  if (!sahneModu && !uzay) { gokUst = '#fafafa'; gokAlt = '#eceff1'; }

  // Örnekleri (instance) oluştur
  const ornekler = [];
  for (const n of nesneler) for (let i = 0; i < n.adet; i++) ornekler.push({ tip: n.tip, katman: n.katman, renk: n.renk, boyut: n.boyut || 1 });

  // Otomatik tamamlayıcılar (sahne gerçekçi görünsün)
  const eklenenler = [];
  if (uzay) {
    if (!tipler.has('yildiz')) {
      for (let i = 0; i < 28; i++) ornekler.push({ tip: 'yildiz', katman: 'gok', renk: null, boyut: 0.6 + rng() * 0.9 });
      eklenenler.push('yıldızlar');
    }
  } else if (sahneModu) {
    if (zaman === 'gece') {
      if (!tipler.has('ay')) { ornekler.push({ tip: 'ay', katman: 'gok', renk: null, boyut: 1 }); eklenenler.push('ay'); }
      if (!tipler.has('yildiz')) { for (let i = 0; i < 16; i++) ornekler.push({ tip: 'yildiz', katman: 'gok', renk: null, boyut: 1 }); eklenenler.push('yıldızlar'); }
    } else if (!yagmur && !tipler.has('gunes') && !tipler.has('ay')) {
      ornekler.push({ tip: 'gunes', katman: 'gok', renk: null, aksam: zaman === 'aksam', boyut: 1 });
      eklenenler.push('güneş');
    }
  }

  const parcalar = [];
  const ctx = { gokAlt };
  const zeminBaz = denizVar ? RESIM_H - 28 : null;

  // 1) Gökyüzü katmanı
  const gok = ornekler.filter((o) => o.katman === 'gok');
  const gokSirali = gok.slice().sort((a, b) => (a.tip === 'gokkusagi' ? -1 : 0) - (b.tip === 'gokkusagi' ? -1 : 0));
  let gunesAy = 0;
  const digerGok = gokSirali.filter((o) => o.tip !== 'gunes' && o.tip !== 'ay' && o.tip !== 'gokkusagi');
  const gokKonum = [];
  gokSirali.forEach((o) => {
    if (o.tip === 'gokkusagi') {
      gokKonum.push({ o, x: 330 + rng() * 140, y: RESIM_UFUK + 5, s: 0.95 });
    } else if (o.tip === 'gunes' || o.tip === 'ay') {
      const x = gunesAy === 0 ? 690 : 80 + rng() * 640;
      const y = o.aksam || (zaman === 'aksam') ? RESIM_UFUK - 55 : (gunesAy === 0 ? 75 : 60 + rng() * 80);
      gokKonum.push({ o, x, y, s: 1 });
      gunesAy++;
    }
  });
  const n2 = digerGok.length;
  digerGok.forEach((o, i) => {
    let x, y, s;
    const b = o.boyut || 1;
    if (o.tip === 'yildiz') { x = 20 + rng() * 760; y = 18 + rng() * (uzay ? 460 : 190); s = (0.65 + rng() * 0.85) * b; }
    else if (o.tip === 'bulut') { x = ((i + 0.5) / Math.max(n2, 1)) * 700 + 40 + rng() * 40; y = 60 + rng() * 90; s = (0.8 + rng() * 0.5) * b; }
    else if (o.tip === 'kus') { x = 60 + rng() * 680; y = 90 + rng() * 120; s = (0.9 + rng() * 0.6) * b; }
    else if (uzay) { x = 140 + ((i + 0.5) / Math.max(n2, 1)) * 520; y = 140 + rng() * 220; s = 1.15 * b; }
    else { x = 80 + ((i + 0.5) / Math.max(n2, 1)) * 640; y = 120 + rng() * 100; s = b; }
    gokKonum.push({ o, x, y, s });
  });

  // 2) Arka plan (dağ)
  const dagKonum = ornekler.filter((o) => o.katman === 'arka').map((o, i, arr) => ({
    o, x: ((i + 0.5) / arr.length) * 800 + (rng() - 0.5) * 60, y: RESIM_UFUK + 4, s: 0.9 + rng() * 0.7,
  }));

  // 3) Zemin nesneleri (+ sahne modunda şekiller)
  let zemin = ornekler.filter((o) => o.katman === 'zemin' || (sahneModu && o.katman === 'sekil'));
  zemin = zemin.slice().sort(() => rng() - 0.5);
  const nz = zemin.length;
  const zeminKonum = zemin.map((o, i) => {
    const yMin = denizVar ? RESIM_H - 55 : RESIM_UFUK + 55;
    const yMax = denizVar ? RESIM_H - 18 : RESIM_H - 22;
    const y = yMin + rng() * (yMax - yMin);
    const derinlik = 0.85 + ((y - yMin) / Math.max(yMax - yMin, 1)) * 0.4;
    const kalabalik = Math.max(0.6, 1.15 - nz * 0.05);
    const s = (o.katman === 'sekil' ? 0.9 : 1) * derinlik * kalabalik * (o.boyut || 1);
    const x = ((i + 0.5) / nz) * 740 + 30 + (rng() - 0.5) * (360 / Math.max(nz, 1)) * 0.5;
    return { o, x, y, s };
  }).sort((a, b) => a.y - b.y);

  // 4) Su nesneleri
  const su = ornekler.filter((o) => o.katman === 'su');
  const suKonum = su.map((o, i) => ({
    o, x: ((i + 0.5) / su.length) * 720 + 40 + (rng() - 0.5) * 40,
    y: o.tip === 'tekne' ? RESIM_UFUK + 55 + rng() * 25 : RESIM_UFUK + 50 + rng() * 55,
    s: 0.9 + rng() * 0.4,
  }));

  // 5) Sahne modu dışı: şekiller ortada
  const sekilKonum = [];
  if (!sahneModu) {
    const sekiller = ornekler.filter((o) => o.katman === 'sekil');
    sekiller.forEach((o, i) => {
      sekilKonum.push({ o, x: ((i + 0.5) / sekiller.length) * 760 + 20, y: RESIM_H / 2, s: Math.max(0.8, 1.9 - sekiller.length * 0.12) });
    });
  }

  // SVG birleştirme
  const ciz = (k) => CIZIMLER[k.o.tip](k.x, k.y, k.s, k.o.renk, ctx);
  let svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + RESIM_W + ' ' + RESIM_H + '" width="' + RESIM_W + '" height="' + RESIM_H + '">';
  svg += '<title>' + kacis(istek) + '</title><defs>' +
    '<linearGradient id="gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + gokUst + '"/><stop offset="1" stop-color="' + gokAlt + '"/></linearGradient>' +
    '<linearGradient id="su" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#29b6f6"/><stop offset="1" stop-color="#0d47a1"/></linearGradient>' +
    '<radialGradient id="gunesIsik"><stop offset="0" stop-color="#fff59d" stop-opacity="0.9"/><stop offset="1" stop-color="#ffca28" stop-opacity="0"/></radialGradient></defs>';
  svg += '<rect width="' + RESIM_W + '" height="' + RESIM_H + '" fill="url(#gok)"/>';

  if (uzay) {
    // Nebula bulutsusu
    svg += '<ellipse cx="260" cy="210" rx="220" ry="120" fill="#7c3aed" opacity="0.16"/>';
    svg += '<ellipse cx="560" cy="300" rx="200" ry="110" fill="#0ea5e9" opacity="0.14"/>';
    gokKonum.filter((k) => k.o.tip === 'yildiz').forEach((k) => { svg += ciz(k); });
    gokKonum.filter((k) => k.o.tip !== 'yildiz').forEach((k) => { svg += ciz(k); });
  } else if (sahneModu) {
    gokKonum.filter((k) => k.o.tip === 'yildiz' || k.o.tip === 'gunes' || k.o.tip === 'ay' || k.o.tip === 'gokkusagi').forEach((k) => { svg += ciz(k); });
    gokKonum.filter((k) => !['yildiz', 'gunes', 'ay', 'gokkusagi'].includes(k.o.tip)).forEach((k) => { svg += ciz(k); });
    dagKonum.forEach((k) => { svg += ciz(k); });

    if (denizVar) {
      svg += '<rect x="0" y="' + RESIM_UFUK + '" width="' + RESIM_W + '" height="' + (RESIM_H - RESIM_UFUK) + '" fill="url(#su)"/>';
      for (let i = 0; i < 6; i++) {
        const wy = RESIM_UFUK + 20 + i * 24;
        svg += '<path d="M0 ' + wy + ' q 25 -9 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0" stroke="#e1f5fe" stroke-width="1.6" fill="none" opacity="0.45"/>';
      }
      suKonum.forEach((k) => { svg += ciz(k); });
      svg += '<rect x="0" y="' + (RESIM_H - 48) + '" width="' + RESIM_W + '" height="48" fill="' + (kar ? '#eceff1' : '#ffe082') + '"/>';
    } else if (col) {
      svg += '<path d="M0,' + (RESIM_UFUK + 12) + ' Q220,' + (RESIM_UFUK - 26) + ' 460,' + (RESIM_UFUK + 8) + ' T800,' + (RESIM_UFUK - 8) + ' L800,' + RESIM_H + ' L0,' + RESIM_H + ' Z" fill="#f4c27a"/>';
      svg += '<path d="M0,' + (RESIM_UFUK + 55) + ' Q300,' + (RESIM_UFUK + 22) + ' 620,' + (RESIM_UFUK + 64) + ' T800,' + (RESIM_UFUK + 45) + ' L800,' + RESIM_H + ' L0,' + RESIM_H + ' Z" fill="#e6a95c" opacity="0.6"/>';
    } else {
      const zeminRenk = kar ? '#eceff1' : (zaman === 'gece' ? '#2e5e1f' : '#7cb342');
      svg += '<rect x="0" y="' + RESIM_UFUK + '" width="' + RESIM_W + '" height="' + (RESIM_H - RESIM_UFUK) + '" fill="' + zeminRenk + '"/>';
      svg += '<rect x="0" y="' + RESIM_UFUK + '" width="' + RESIM_W + '" height="6" fill="#000" opacity="0.08"/>';
    }
    // Yer gölgeleri + nesneler
    zeminKonum.forEach((k) => {
      svg += '<ellipse cx="' + rf(k.x) + '" cy="' + rf(k.y + 2) + '" rx="' + rf(38 * k.s) + '" ry="' + rf(9 * k.s) + '" fill="#000" opacity="0.16"/>';
      svg += ciz(k);
    });
    if (yagmur) {
      for (let i = 0; i < 60; i++) {
        const rx = rng() * RESIM_W, ry = rng() * RESIM_H;
        svg += '<line x1="' + rf(rx) + '" y1="' + rf(ry) + '" x2="' + rf(rx - 8) + '" y2="' + rf(ry + 22) + '" stroke="#e0f2fe" stroke-width="1.3" opacity="0.45"/>';
      }
    }
    if (kar) {
      for (let i = 0; i < 45; i++) {
        svg += '<circle cx="' + rf(rng() * RESIM_W) + '" cy="' + rf(rng() * RESIM_H) + '" r="' + rf(1.8 + rng() * 2.5) + '" fill="#fff" opacity="0.85"/>';
      }
    }
  } else {
    sekilKonum.forEach((k) => { svg += ciz(k); });
  }
  svg += '</svg>';

  const ozet = nesneler.map((n) => n.adet + '× ' + (n.boyut > 1.1 ? 'büyük ' : (n.boyut < 0.85 ? 'küçük ' : '')) + n.ad + (n.renk ? ' (' + (Object.keys(RENK_SOZLUGU).find((a) => RENK_SOZLUGU[a] === n.renk) || n.renk) + ')' : '')).join(', ');
  const ortam = uzay ? 'uzay' : (col ? 'çöl' : (zaman === 'gece' ? 'gece' : (zaman === 'aksam' ? 'akşam üzeri' : 'gündüz')));
  const efektler = [kar ? 'Kar' : '', yagmur ? 'Yağmur' : ''].filter(Boolean).join(', ');
  const aciklama = 'Algılanan: ' + ozet + ' | Ortam: ' + ortam + (efektler ? ' | Efekt: ' + efektler : '') +
    (eklenenler.length ? ' | Otomatik eklenen: ' + eklenenler.join(', ') : '');
  return { basarili: true, svg, aciklama, nesneler, zaman };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { resimUret, resimIstekAyristir, NESNE_TANIMLARI, RENK_SOZLUGU };
}

// ---------------------------------------------------------------------------
// KOMUT SATIRI
// ---------------------------------------------------------------------------
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  const fs = require('fs');
  const path = require('path');
  const readline = require('readline');
  const { exec } = require('child_process');

  const klasor = path.join(__dirname, 'resimler');

  const kaydet = (istek, ac) => {
    const r = resimUret(istek);
    if (!fs.existsSync(klasor)) fs.mkdirSync(klasor);
    const ad = resimKucult(istek).replace(/[^a-z0-9çğıöşü]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'resim';
    const dosya = path.join(klasor, ad + '.svg');
    fs.writeFileSync(dosya, r.svg, 'utf8');
    console.log('\n' + r.aciklama);
    console.log('Kaydedildi: ' + dosya + '\n');
    if (ac) exec('start "" "' + dosya + '"');
    return r;
  };

  const args = process.argv.slice(2);
  const ac = args.includes('--ac');
  const istek = args.filter((a) => a !== '--ac').join(' ').trim();

  if (istek) {
    const r = kaydet(istek, ac);
    process.exit(r.basarili ? 0 : 1);
  } else {
    console.log('=== Türkçe Metinden Resim Çizen Yapay Zeka (SVG) ===');
    console.log('Örnek: "güneşli bir günde kırmızı ev ve üç ağaç" | Çıkış: /cikis\n');
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.on('close', () => process.exit(0));
    const sor = () => rl.question('Ne çizeyim? > ', (h) => {
      const g = h.trim();
      if (g === '/cikis') return rl.close();
      if (g) kaydet(g, true);
      sor();
    });
    sor();
  }
}
