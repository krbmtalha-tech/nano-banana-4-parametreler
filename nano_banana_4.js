/**
 * Nano Banana 4 — Yerel HD Görsel Üretim Motoru (Scene-IR + SVG Çıktısı)
 * Hiçbir dış kütüphane, eklenti veya internet bağlantısı gerektirmez.
 *
 * Mimari:
 *   1. Türkçe İstek -> Detaylı Sahne Planı (Scene IR):
 *      - 5 Sanat Stili: sinematik, siberpunk, suluboya, piksel, anime
 *      - 8 Ortam: uzay, sehir, deniz, col, kis, orman, aurora, doga
 *      - 3 Zaman: gunduz, aksam, gece
 *      - 4 Hava Efekti: yagmur, kar, sis, gokkusagi
 *      - 24 Nesne: renk (14), adet (1-10), boyut (büyük/küçük), konum (sol/orta/sağ)
 *   2. Deterministik seed (tohum) ile tekrarlanabilir kompozisyon
 *   3. Hem tarayıcıda HD Canvas2D (nano_banana_4.html) hem Node CLI'da SVG üretimi
 *
 * Kullanım:
 *   node nano_banana_4.js "siberpunk gecede yağmurlu şehirde sağda büyük kırmızı araba ve solda robot"
 */

const NB4_W = 1280;
const NB4_H = 720;
const NB4_UFUK = 470;

const NB4_RENKLER = {
  'kırmızı': '#ef4444', 'mavi': '#3b82f6', 'yeşil': '#22c55e', 'sarı': '#facc15',
  'turuncu': '#f97316', 'mor': '#a855f7', 'pembe': '#ec4899', 'siyah': '#1e293b',
  'beyaz': '#f8fafc', 'gri': '#94a3b8', 'kahverengi': '#92400e', 'turkuaz': '#06b6d4',
  'altın': '#fbbf24', 'lacivert': '#1e3a8a',
};

const NB4_SAYILAR = {
  bir: 1, iki: 2, 'üç': 3, 'dört': 4, 'beş': 5, 'altı': 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10,
};

const NB4_NESNELER = [
  { tip: 'roket', ad: 'roket', katman: 'gok', desen: /^(roket|füze)/ },
  { tip: 'gezegen', ad: 'gezegen', katman: 'gok', desen: /^(gezegen|satürn|mars|dünya|jüpiter)/ },
  { tip: 'ufo', ad: 'ufo', katman: 'gok', desen: /^(ufo|uzaygemisi|uçan)/ },
  { tip: 'ucak', ad: 'uçak', katman: 'gok', desen: /^uçak/ },
  { tip: 'kus', ad: 'kuş', katman: 'gok', desen: /^kuş/ },
  { tip: 'balon', ad: 'balon', katman: 'gok', desen: /^balon/ },
  { tip: 'kelebek', ad: 'kelebek', katman: 'gok', desen: /^kelebek/ },
  { tip: 'dag', ad: 'dağ', katman: 'arka', desen: /^dağ/ },
  { tip: 'kale', ad: 'kale', katman: 'zemin', desen: /^(kale|şato)/ },
  { tip: 'ev', ad: 'ev', katman: 'zemin', desen: /^(ev|evler|evi|evin|evde|kulübe|villa)$/ },
  { tip: 'agac', ad: 'ağaç', katman: 'zemin', desen: /^(ağaç|çam)/ },
  { tip: 'palmiye', ad: 'palmiye', katman: 'zemin', desen: /^palmiye/ },
  { tip: 'kaktus', ad: 'kaktüs', katman: 'zemin', desen: /^kaktüs/ },
  { tip: 'cadir', ad: 'çadır', katman: 'zemin', desen: /^(çadır|kamp)/ },
  { tip: 'fener', ad: 'fener', katman: 'zemin', desen: /^fener/ },
  { tip: 'kopru', ad: 'köprü', katman: 'zemin', desen: /^köprü/ },
  { tip: 'araba', ad: 'araba', katman: 'zemin', desen: /^(araba|otomobil|araç)/ },
  { tip: 'robot', ad: 'robot', katman: 'zemin', desen: /^robot/ },
  { tip: 'kedi', ad: 'kedi', katman: 'zemin', desen: /^kedi/ },
  { tip: 'kopek', ad: 'köpek', katman: 'zemin', desen: /^köpek/ },
  { tip: 'kardan_adam', ad: 'kardan adam', katman: 'zemin', desen: /^kardan/ },
  { tip: 'mantar', ad: 'mantar', katman: 'zemin', desen: /^mantar/ },
  { tip: 'tekne', ad: 'tekne', katman: 'su', desen: /^(tekne|gemi|yat|yelkenli)/ },
  { tip: 'balik', ad: 'balık', katman: 'su', desen: /^balık/ },
];

function nb4Kucult(m) {
  return String(m || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
}

function nb4Rng(tohumMetin) {
  let h = 2166136261;
  const s = String(tohumMetin || 'nb4');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function nb4RenkBul(k) {
  if (/^altın(da|a|dan|ı|ım|ın)?$/.test(k) && k !== 'altın') return null;
  for (const ad in NB4_RENKLER) {
    if (k === ad || (ad !== 'altın' && k.indexOf(ad) === 0)) return { ad, hex: NB4_RENKLER[ad] };
  }
  return null;
}

function nb4SayiBul(k) {
  if (/^\d+$/.test(k)) return Math.max(1, Math.min(parseInt(k, 10), 10));
  return NB4_SAYILAR[k] || null;
}

function nb4NesneBul(k) {
  for (const t of NB4_NESNELER) {
    if (t.desen.test(k)) return t;
  }
  return null;
}

/**
 * Türkçe metinden ayrıntılı Sahne Planı (Scene IR) çıkarır.
 */
function sahnePlanla(istek, ayarlar = {}) {
  const temiz = nb4Kucult(istek).replace(/[^a-zçğıöşü0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const kelimeler = temiz.split(' ').filter(Boolean);
  const metin = ' ' + temiz + ' ';
  const seed = ayarlar.seed !== undefined && ayarlar.seed !== null ? Number(ayarlar.seed) : 42;

  // Stil algılama
  let stil = ayarlar.stil && ayarlar.stil !== 'otomatik' ? ayarlar.stil : null;
  if (!stil) {
    if (/siberpunk|cyberpunk|neon|synthwave|gelecek/.test(metin)) stil = 'siberpunk';
    else if (/suluboya|pastel|yağlıboya|tablo/.test(metin)) stil = 'suluboya';
    else if (/piksel|pixel|retro|8bit/.test(metin)) stil = 'piksel';
    else if (/anime|manga|çizgi film|japon/.test(metin)) stil = 'anime';
    else stil = 'sinematik';
  }

  // Zaman algılama
  let zaman = 'gunduz';
  if (/gece|karanlık|yıldız|dolunay|ay\b|uzay|aurora|kuzey/.test(metin)) zaman = 'gece';
  else if (/akşam|batım|batan|alacakaranlık|altın saat|kızıl/.test(metin)) zaman = 'aksam';

  // Hava efektleri
  const hava = {
    yagmur: /yağmur|fırtına|sağanak/.test(metin),
    kar: /karlı|\bkar\b|kış|kardan/.test(metin),
    sis: /\bsis\b|sisli|puslu/.test(metin),
    gokkusagi: /gökkuşağ/.test(metin),
  };

  // Ortam (biome) algılama
  let ortam = 'doga';
  if (/uzay|galaksi|evren|nebula|gezegen|roket/.test(metin)) ortam = 'uzay';
  else if (/kuzey ışık|aurora|kutup/.test(metin)) ortam = 'aurora';
  else if (/şehir|metropol|cadde|gökdelen|siberpunk|neon/.test(metin)) ortam = 'sehir';
  else if (/deniz|okyanus|sahil|kıyı|tekne|gemi|balık|ada|palmiye/.test(metin)) ortam = 'deniz';
  else if (/çöl|kum|vaha|kaktüs/.test(metin)) ortam = 'col';
  else if (hava.kar) ortam = 'kis';
  else if (/orman|kamp|çadır|mantar/.test(metin)) ortam = 'orman';

  // Nesneleri çıkar (renk, adet, boyut, konum)
  const nesneler = [];
  for (let i = 0; i < kelimeler.length; i++) {
    // "kamp çadırı" çift geçerse çadırı bir kez ekle
    const t = nb4NesneBul(kelimeler[i]);
    if (!t) continue;
    if (kelimeler[i] === 'kamp' && kelimeler[i + 1] && /^çadır/.test(kelimeler[i + 1])) continue;
    if (kelimeler[i] === 'kardan' && kelimeler[i + 1] && /^adam/.test(kelimeler[i + 1])) {
      // devam et, kardan_adam olarak işlenecek
    }

    let renk = null;
    let renkAd = null;
    let adet = null;
    let boyut = 1.0;
    let konum = null;

    for (let j = i - 1; j >= Math.max(0, i - 4); j--) {
      const kw = kelimeler[j];
      if (nb4NesneBul(kw) && !(kw === 'kamp' && t.tip === 'cadir')) break;
      if (!renk) {
        const rb = nb4RenkBul(kw);
        if (rb) { renk = rb.hex; renkAd = rb.ad; continue; }
      }
      if (!adet) {
        const n = nb4SayiBul(kw);
        if (n) { adet = n; continue; }
      }
      if (boyut === 1.0 && /^büyük|^koca|^dev|^iri/.test(kw)) { boyut = 1.35; continue; }
      if (boyut === 1.0 && /^küçük|^minik|^ufak/.test(kw)) { boyut = 0.72; continue; }
      if (!konum && /^sol/.test(kw)) { konum = 'sol'; continue; }
      if (!konum && /^sağ/.test(kw)) { konum = 'sağ'; continue; }
      if (!konum && /^orta/.test(kw)) { konum = 'orta'; continue; }
    }

    nesneler.push({
      tip: t.tip,
      ad: t.ad,
      katman: t.katman,
      renk,
      renkAd,
      adet: adet || 1,
      boyut,
      konum,
    });
  }

  return { istek: String(istek || ''), seed, stil, ortam, zaman, hava, nesneler };
}

function nb4Kacis(m) {
  return String(m).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function nb4F(n) {
  return Math.round(n * 10) / 10;
}

/**
 * Node CLI ve tarayıcı SVG indirme için yüksek kaliteli vektör (SVG) dışa aktarım.
 */
function nb4SvgUret(istek, ayarlar = {}) {
  const plan = sahnePlanla(istek, ayarlar);
  const rng = nb4Rng(plan.seed + ':' + plan.istek);
  const W = NB4_W, H = NB4_H, UF = NB4_UFUK;

  const paletler = {
    gunduz: ['#0284c7', '#7dd3fc', '#e0f2fe'],
    aksam: ['#312e81', '#c026d3', '#fb923c'],
    gece: ['#020617', '#0f172a', '#1e3a8a'],
  };
  let [g1, g2, g3] = paletler[plan.zaman];
  if (plan.ortam === 'uzay') { g1 = '#02030a'; g2 = '#0b0a24'; g3 = '#2e1065'; }
  else if (plan.ortam === 'aurora') { g1 = '#020617'; g2 = '#064e3b'; g3 = '#0f172a'; }
  else if (plan.stil === 'siberpunk') { g1 = '#09001a'; g2 = '#2e0854'; g3 = '#be185d'; }
  else if (plan.hava.yagmur && plan.zaman === 'gunduz') { g1 = '#334155'; g2 = '#64748b'; g3 = '#94a3b8'; }

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
  svg += `<title>${nb4Kacis(plan.istek)}</title><defs>`;
  svg += `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset="0.58" stop-color="${g2}"/><stop offset="1" stop-color="${g3}"/></linearGradient>`;
  svg += `<radialGradient id="glow"><stop offset="0" stop-color="#fef08a" stop-opacity="0.95"/><stop offset="0.4" stop-color="#fbbf24" stop-opacity="0.35"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>`;
  svg += `<linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0ea5e9"/><stop offset="1" stop-color="#0c4a6e"/></linearGradient>`;
  svg += `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.72"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.38"/></radialGradient>`;
  svg += `</defs>`;

  // Gökyüzü
  svg += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;

  // Yıldızlar
  if (plan.zaman === 'gece' || plan.ortam === 'uzay' || plan.ortam === 'aurora') {
    const adet = plan.ortam === 'uzay' ? 85 : 55;
    for (let i = 0; i < adet; i++) {
      const sx = nb4F(rng() * W), sy = nb4F(rng() * (plan.ortam === 'uzay' ? H : UF - 30));
      const sr = nb4F(0.8 + rng() * 2.2);
      svg += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#fff" opacity="${nb4F(0.45 + rng() * 0.55)}"/>`;
    }
  }

  // Nebula / Aurora
  if (plan.ortam === 'uzay') {
    svg += `<ellipse cx="380" cy="260" rx="320" ry="150" fill="#7c3aed" opacity="0.20"/>`;
    svg += `<ellipse cx="860" cy="400" rx="300" ry="140" fill="#06b6d4" opacity="0.18"/>`;
  }
  if (plan.ortam === 'aurora') {
    svg += `<path d="M0,180 Q320,60 640,170 T1280,120 L1280,260 Q960,290 640,220 T0,270 Z" fill="#10b981" opacity="0.28"/>`;
    svg += `<path d="M0,140 Q380,220 760,110 T1280,160 L1280,230 Q840,190 420,250 T0,200 Z" fill="#8b5cf6" opacity="0.22"/>`;
  }

  // Güneş / Ay
  if (plan.ortam !== 'uzay' && !plan.hava.yagmur) {
    const lx = plan.zaman === 'aksam' ? 640 : 1040;
    const ly = plan.zaman === 'aksam' ? UF - 40 : 120;
    svg += `<circle cx="${lx}" cy="${ly}" r="140" fill="url(#glow)"/>`;
    if (plan.zaman === 'gece') {
      svg += `<circle cx="${lx}" cy="${ly}" r="42" fill="#fef9c3"/>`;
      svg += `<circle cx="${lx + 16}" cy="${ly - 10}" r="36" fill="${g1}" opacity="0.92"/>`;
    } else {
      svg += `<circle cx="${lx}" cy="${ly}" r="46" fill="#fde047"/>`;
    }
  }

  // Dağlar (çok katmanlı)
  if (plan.ortam !== 'uzay') {
    const d1 = plan.zaman === 'gece' ? '#1e293b' : '#475569';
    const d2 = plan.zaman === 'gece' ? '#0f172a' : '#334155';
    svg += `<path d="M0,${UF} L180,290 L380,410 L620,250 L880,390 L1100,275 L1280,360 L1280,${UF} Z" fill="${d1}" opacity="0.82"/>`;
    svg += `<path d="M0,${UF} L140,350 L320,420 L540,320 L760,410 L1020,305 L1280,400 L1280,${UF} Z" fill="${d2}" opacity="0.92"/>`;
  }

  // Şehir silüeti
  if (plan.ortam === 'sehir') {
    for (let x = 20; x < W - 40; x += 68) {
      const bw = 46 + Math.floor(rng() * 20);
      const bh = 90 + Math.floor(rng() * 210);
      const by = UF - bh;
      svg += `<rect x="${x}" y="${by}" width="${bw}" height="${bh}" fill="#0f172a" stroke="${plan.stil === 'siberpunk' ? '#22d3ee' : '#334155'}" stroke-width="1"/>`;
      for (let wy = by + 12; wy < UF - 18; wy += 18) {
        for (let wx = x + 8; wx < x + bw - 10; wx += 14) {
          if (rng() > 0.45) {
            const wc = plan.stil === 'siberpunk' ? (rng() > 0.5 ? '#22d3ee' : '#f472b6') : '#fde68a';
            svg += `<rect x="${wx}" y="${wy}" width="7" height="10" fill="${wc}" opacity="0.85"/>`;
          }
        }
      }
    }
  }

  // Zemin
  if (plan.ortam !== 'uzay') {
    if (plan.ortam === 'deniz') {
      svg += `<rect x="0" y="${UF}" width="${W}" height="${H - UF}" fill="url(#water)"/>`;
    } else if (plan.ortam === 'col') {
      svg += `<path d="M0,${UF} Q320,${UF - 30} 640,${UF + 10} T1280,${UF - 10} L1280,${H} L0,${H} Z" fill="#eab308" opacity="0.9"/>`;
    } else if (plan.ortam === 'kis' || plan.hava.kar) {
      svg += `<rect x="0" y="${UF}" width="${W}" height="${H - UF}" fill="#e2e8f0"/>`;
    } else if (plan.ortam === 'sehir') {
      svg += `<rect x="0" y="${UF}" width="${W}" height="${H - UF}" fill="#1e293b"/>`;
    } else {
      svg += `<rect x="0" y="${UF}" width="${W}" height="${H - UF}" fill="${plan.zaman === 'gece' ? '#14532d' : '#3f6212'}"/>`;
    }
  }

  // Nesneleri basit ama net vektör olarak yerleştir (konum: sol/orta/sağ destekli)
  const ornekler = [];
  for (const n of plan.nesneler) {
    for (let i = 0; i < n.adet; i++) ornekler.push({ ...n, i });
  }
  ornekler.forEach((o, idx) => {
    let x = ((idx + 0.5) / Math.max(ornekler.length, 1)) * (W - 220) + 110;
    if (o.konum === 'sol') x = 180 + rng() * 140;
    else if (o.konum === 'orta') x = 560 + rng() * 160;
    else if (o.konum === 'sağ') x = 940 + rng() * 180;

    const y = o.katman === 'gok'
      ? (plan.ortam === 'uzay' ? 210 + rng() * 280 : 140 + rng() * 160)
      : (o.katman === 'su' ? UF + 70 + rng() * 110 : UF + 90 + rng() * 120);
    const s = o.boyut;
    const c = o.renk || '#ef4444';

    if (o.katman === 'zemin') {
      svg += `<ellipse cx="${nb4F(x)}" cy="${nb4F(y + 4)}" rx="${nb4F(48 * s)}" ry="${nb4F(12 * s)}" fill="#000" opacity="0.22"/>`;
    }
    svg += `<g transform="translate(${nb4F(x)},${nb4F(y)}) scale(${nb4F(s)})">`;
    if (o.tip === 'roket') {
      svg += `<polygon points="-12,42 0,88 12,42" fill="#f97316"/><path d="M-22,42 L-22,-22 Q0,-76 22,-22 L22,42 Z" fill="${o.renk || '#f8fafc'}"/><circle cx="0" cy="-6" r="10" fill="#38bdf8"/>`;
    } else if (o.tip === 'gezegen') {
      svg += `<ellipse cx="0" cy="0" rx="82" ry="20" fill="none" stroke="#fde68a" stroke-width="7" transform="rotate(-14)" opacity="0.65"/><circle cx="0" cy="0" r="44" fill="${o.renk || '#a855f7'}"/>`;
    } else if (o.tip === 'ufo') {
      svg += `<polygon points="-24,10 -64,130 64,130 24,10" fill="#38bdf8" opacity="0.22"/><ellipse cx="0" cy="-8" rx="22" ry="18" fill="#7dd3fc"/><ellipse cx="0" cy="4" rx="52" ry="14" fill="${o.renk || '#94a3b8'}"/>`;
    } else if (o.tip === 'kale') {
      svg += `<rect x="-70" y="-90" width="140" height="90" fill="${o.renk || '#cbd5e1'}"/><rect x="-86" y="-125" width="34" height="125" fill="${o.renk || '#cbd5e1'}"/><rect x="52" y="-125" width="34" height="125" fill="${o.renk || '#cbd5e1'}"/><polygon points="-90,-125 -69,-170 -48,-125" fill="#2563eb"/><polygon points="48,-125 69,-170 90,-125" fill="#2563eb"/><path d="M-20,0 L-20,-42 A20,20 0 0 1 20,-42 L20,0 Z" fill="#451a03"/>`;
    } else if (o.tip === 'araba') {
      svg += `<rect x="-66" y="-44" width="132" height="30" rx="8" fill="${c}"/><polygon points="-34,-44 -20,-74 26,-74 42,-44" fill="${c}"/><circle cx="-38" cy="-14" r="14" fill="#0f172a"/><circle cx="38" cy="-14" r="14" fill="#0f172a"/><polygon points="64,-34 190,-62 190,-10 64,-24" fill="#fef08a" opacity="0.24"/>`;
    } else if (o.tip === 'robot') {
      svg += `<rect x="-32" y="-76" width="64" height="58" rx="8" fill="${o.renk || '#94a3b8'}"/><rect x="-24" y="-118" width="48" height="38" rx="7" fill="${o.renk || '#94a3b8'}"/><circle cx="-10" cy="-98" r="6" fill="#22d3ee"/><circle cx="10" cy="-98" r="6" fill="#22d3ee"/><rect x="-22" y="-18" width="14" height="18" fill="#475569"/><rect x="8" y="-18" width="14" height="18" fill="#475569"/>`;
    } else if (o.tip === 'cadir') {
      svg += `<polygon points="-64,0 0,-90 64,0" fill="${o.renk || '#f97316'}"/><polygon points="-18,0 0,-48 18,0" fill="#451a03"/><circle cx="88" cy="-8" r="14" fill="#fb923c" opacity="0.85"/>`;
    } else if (o.tip === 'agac' || o.tip === 'palmiye') {
      svg += `<rect x="-9" y="-78" width="18" height="78" fill="#78350f"/><circle cx="0" cy="-110" r="46" fill="${o.renk || '#16a34a'}"/><circle cx="-28" cy="-84" r="32" fill="${o.renk || '#15803d'}"/><circle cx="28" cy="-84" r="32" fill="${o.renk || '#16a34a'}"/>`;
    } else if (o.tip === 'ev') {
      svg += `<rect x="-64" y="-88" width="128" height="88" fill="${c}"/><polygon points="-76,-88 0,-148 76,-88" fill="#78350f"/><rect x="-14" y="-48" width="28" height="48" fill="#451a03"/><rect x="-46" y="-68" width="22" height="22" fill="#fef08a"/><rect x="24" y="-68" width="22" height="22" fill="#fef08a"/>`;
    } else if (o.tip === 'fener') {
      svg += `<polygon points="-24,0 -14,-140 14,-140 24,0" fill="#f8fafc"/><polygon points="-20,-40 -17,-74 17,-74 20,-40" fill="#ef4444"/><rect x="-16" y="-160" width="32" height="20" fill="#fef08a"/><polygon points="16,-152 240,-210 240,-94" fill="#fef08a" opacity="0.24"/>`;
    } else if (o.tip === 'tekne') {
      svg += `<polygon points="-56,-18 56,-18 40,2 -40,2" fill="${o.renk || '#92400e'}"/><polygon points="4,-96 4,-24 54,-24" fill="#f8fafc"/>`;
    } else if (o.tip === 'kardan_adam') {
      svg += `<circle cx="0" cy="-32" r="32" fill="#fff"/><circle cx="0" cy="-76" r="24" fill="#fff"/><circle cx="0" cy="-112" r="17" fill="#fff"/><rect x="-14" y="-146" width="28" height="20" fill="#0f172a"/><polygon points="0,-112 20,-108 0,-104" fill="#f97316"/>`;
    } else if (o.tip === 'kaktus') {
      svg += `<rect x="-12" y="-96" width="24" height="96" rx="12" fill="#15803d"/><path d="M-12,-46 L-34,-46 L-34,-74" stroke="#15803d" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M12,-58 L34,-58 L34,-82" stroke="#15803d" stroke-width="14" stroke-linecap="round" fill="none"/>`;
    } else {
      svg += `<circle cx="0" cy="-36" r="28" fill="${c}" opacity="0.9"/>`;
    }
    svg += `</g>`;
  });

  // Yağmur / Kar
  if (plan.hava.yagmur) {
    for (let i = 0; i < 90; i++) {
      const rx = nb4F(rng() * W), ry = nb4F(rng() * H);
      svg += `<line x1="${rx}" y1="${ry}" x2="${nb4F(rx - 10)}" y2="${nb4F(ry + 28)}" stroke="#bae6fd" stroke-width="1.4" opacity="0.45"/>`;
    }
  }
  if (plan.hava.kar) {
    for (let i = 0; i < 70; i++) {
      svg += `<circle cx="${nb4F(rng() * W)}" cy="${nb4F(rng() * H)}" r="${nb4F(1.8 + rng() * 2.8)}" fill="#fff" opacity="0.82"/>`;
    }
  }

  // Sinematik vignette
  svg += `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  svg += `</svg>`;
  return { plan, svg };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { NB4_W, NB4_H, NB4_UFUK, NB4_RENKLER, NB4_NESNELER, sahnePlanla, nb4Rng, nb4SvgUret };
}

if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  const fs = require('fs');
  const path = require('path');
  const istek = process.argv.slice(2).join(' ').trim();
  if (!istek) {
    console.log('Kullanım: node nano_banana_4.js "siberpunk gecede yağmurlu şehirde sağda büyük kırmızı araba ve solda robot"');
    process.exit(1);
  }
  const { plan, svg } = nb4SvgUret(istek);
  const klasor = path.join(__dirname, 'resimler');
  if (!fs.existsSync(klasor)) fs.mkdirSync(klasor);
  const ad = nb4Kucult(istek).replace(/[^a-z0-9çğıöşü]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'sahne';
  const dosya = path.join(klasor, 'nb4_' + ad + '.svg');
  fs.writeFileSync(dosya, svg, 'utf8');
  console.log('=== Nano Banana 4 Sahne Planı (Scene IR) ===');
  console.log(JSON.stringify({ stil: plan.stil, ortam: plan.ortam, zaman: plan.zaman, hava: plan.hava, nesneler: plan.nesneler.map((n) => ({ ad: n.ad, adet: n.adet, renk: n.renkAd, boyut: n.boyut, konum: n.konum })) }, null, 2));
  console.log('Kaydedildi:', dosya);
}
