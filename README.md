# Nano Banana 4 — Yerel HD Görsel Üretim Motoru

Hiçbir eklenti, paket veya internet bağlantısı gerektirmeyen **%100 saf JavaScript** prosedürel görsel üretim motoru ve tüm parametre rehberi.

> **Not:** Bu proje bulut tabanlı bir difüzyon modeli değildir. Türkçe sahne tanımını yapılandırılmış **Scene-IR** planına dönüştürerek **HTML5 Canvas2D (1280×720 HD)** ve **vektör SVG** olarak çizen yerel bir sahne motorudur.

---

## Dosyalar

| Dosya | Açıklama |
|---|---|
| `nano_banana_4.html` | 1280×720 HD Canvas2D görsel stüdyosu (5 stil, 20 adım denoising, canlı animasyon, PNG/SVG indirme) |
| `nano_banana_4.js` | Türkçe Scene-IR ayrıştırıcı ve Node.js SVG üretim aracı |
| `resim_uretici.js` | 32 nesneli SVG sahne üretici (v2) |
| `resim_lab.html` | SVG çizim stüdyosu (tarayıcıda doğrudan açılır) |
| `parametreler.json` | Tüm stil, ortam, nesne, renk ve modifier parametrelerinin JSON şeması |

---

## Desteklenen Parametreler

### 1. Sanat Stilleri (5)
- `sinematik` — Dramatik ışık, vignette ve sıcak/soğuk tonlama
- `siberpunk` — Neon glow, tarama çizgileri ve ıslak yol yansımaları
- `suluboya` — Pastel yıkama efekti
- `piksel` — Gerçek `160×90` offscreen pikselizasyon (`imageSmoothingEnabled = false`)
- `anime` — Canlı kontrast ve parlak vurgu

*(Varsayılan `otomatik` modda prompt içindeki `siberpunk`, `neon`, `suluboya`, `pastel`, `piksel`, `pixel`, `anime` kelimelerinden otomatik seçilir.)*

### 2. Ortamlar (8)
`uzay` · `aurora` (kuzey ışıkları) · `sehir` · `deniz` · `col` · `kis` · `orman` · `doga`

### 3. Zaman (3) ve Hava Efektleri (4)
- **Zaman:** `gunduz` · `aksam` (`gün batımı`, `altın saat`) · `gece`
- **Hava:** `yagmur` · `kar` · `sis` · `gokkusagi`

### 4. Boyut, Adet, Konum ve Seed
- **Boyut:** `büyük / koca / dev` → `1.35×`, `küçük / minik / ufak` → `0.72×`
- **Konum:** `sol` · `orta` · `sağ`
- **Adet:** `1–10` (rakam veya `bir`–`on`)
- **Seed (Tohum):** Aynı prompt + aynı seed her zaman aynı sahneyi üretir.

### 5. Renkler (14)
- `kırmızı` (`#ef4444`)
- `mavi` (`#3b82f6`)
- `yeşil` (`#22c55e`)
- `sarı` (`#facc15`)
- `turuncu` (`#f97316`)
- `mor` (`#a855f7`)
- `pembe` (`#ec4899`)
- `siyah` (`#1e293b`)
- `beyaz` (`#f8fafc`)
- `gri` (`#94a3b8`)
- `kahverengi` (`#92400e`)
- `turkuaz` (`#06b6d4`)
- `altın` (`#fbbf24`)
- `lacivert` (`#1e3a8a`)

### 6. Nesneler
- **Nano Banana 4 (24 nesne):** `roket`, `gezegen`, `ufo`, `uçak`, `kuş`, `balon`, `kelebek`, `dağ`, `kale`, `ev`, `ağaç`, `palmiye`, `kaktüs`, `çadır`, `fener`, `köprü`, `araba`, `robot`, `kedi`, `köpek`, `kardan adam`, `mantar`, `tekne`, `balık`
- **Resim Üretici v2 (32 nesne):** `güneş`, `ay`, `yıldız`, `bulut`, `gökkuşağı`, `kuş`, `balon`, `dağ`, `ev`, `ağaç`, `kedi`, `çiçek`, `araba`, `robot`, `balık`, `tekne`, `kalp`, `daire`, `kare`, `üçgen`, `roket`, `gezegen`, `uçak`, `kelebek`, `kale`, `köprü`, `köpek`, `mantar`, `kaktüs`, `kardan adam`, `çadır`, `fener`

---

## Kullanım

```bash
# Node.js ile SVG üretimi
node nano_banana_4.js "siberpunk gecede yağmurlu şehirde sağda büyük kırmızı araba ve solda robot"
node resim_uretici.js "uzayda büyük kırmızı roket ve mor gezegen" --ac
```

Tarayıcıda doğrudan `nano_banana_4.html` veya `resim_lab.html` dosyasını çift tıklayıp açabilirsiniz.

---

## Örnek Promptlar

- `siberpunk gecede yağmurlu şehirde sağda büyük kırmızı araba ve solda robot`
- `kuzey ışıkları altında karlı dağda ortada kale ve kamp çadırı`
- `uzayda büyük kırmızı roket ve solda mor gezegen ile sağda ufo`
- `gün batımında denizde solda fener ve ortada iki tekne ile üç kuş`
- `piksel sanat gece ormanda çadır, kedi ve mantar`
- `suluboya gündüz doğada kırmızı ev, iki ağaç, gökkuşağı ve kelebek`
- `anime akşam şehirde köprü, uçak ve büyük sarı balon`
- `çölde gün batımında iki kaktüs, ufo ve köpek`
