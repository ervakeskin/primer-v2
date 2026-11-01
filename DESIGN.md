# DESIGN.md — SE Primer

> Bu dosya tasarım spec'idir. Token değerleri Google Stitch'in ürettiği [design/stitch/DESIGN.stitch.md](design/stitch/DESIGN.stitch.md) dosyasından alındı; bölüm başlıkları ve "Kurallar" korundu. Ekranlar: `design/stitch/*.png`.
>
> Stitch ekranlarındaki "POST-MORTEM", "3/3 BAŞARILI", "NÖBET DEVİR NOTU" ve her profilde görünen sayaç spec'te yok; uygulamaya alınmaz. Metinlerin tek kaynağı `src/story.js`.

## Ruh hâli

Gece nöbetindeki bir hastane bilgi işlem odası: koyu lacivert arka plan, monitör ışığı gibi sakin metin, tek bir turuncu alarm rengi. Kitap gibi okunur, panik ekranı gibi değil. Beyaz tahta estetiği ders slaytlarıyla aynı aileden: lacivert + turuncu.

## Renk token'ları

Yalnızca koyu tema.

| Token | Değer | Kullanım |
|---|---|---|
| `--bg` | `#0E1A2B` | Sayfa arka planı |
| `--surface` | `#152438` | Sahne kutusu, zaman çizelgesi |
| `--surface-action` | `#1C2F48` | Seçenek kartı, chip |
| `--ink` | `#E2E8F0` | Ana metin |
| `--ink-soft` | `#94A3B8` | İkincil metin |
| `--alert` | `#F07A1A` | Karar etiketi, zamanlayıcı, birincil buton, kötü son |
| `--on-alert` | `#0E1A2B` | Turuncu buton üzerindeki metin |
| `--ok` | `#34D399` | İyi son başlığı (Stitch: `emerald-400`) |
| `--telemetry` | `#38BDF8` | Saat, log etiketi |
| `--line` | `#243B5A` | Kenarlık |

Kontrast ölçüldü: metin/arka plan çiftlerinin en düşüğü `--ink-soft` / `--surface-action` 5,29:1, yani WCAG AA (≥ 4.5:1).

## Tipografi

- Başlık: **Patrick Hand** (el yazısı, tahtadaki ders slaytlarıyla uyumlu), 28/32.
- Metin: **Inter**, 16/24. Sahne metni 17/26.
- Etiket (KARAR 1 · MİMARİ): Inter 12, 600, harf aralığı 0.08em, büyük harf.

## Ekranlar (Stitch'te tasarlanan 3 ekran)

1. **Giriş / Profil** — Kitap kapağı hissi: başlık "SE Primer", alt başlık "Pazartesi 08:00". Üç soru, her biri yatay "chip" grubu. Altta tam genişlikte "Nöbeti devral" butonu.
2. **Sahne / Karar** — Üstte ilerleme (●●○ 2/3), karar etiketi, sahne metni kartı. Altta iki büyük seçenek kartı (A/B), başparmakla erişilebilir alt bölgede. Sağ altta yuvarlak "Tutor" butonu; açılınca alttan yükselen panel. Deneyimli modda üstte turuncu daralan süre çubuğu.
3. **Son** — Büyük son başlığı (iyi: yeşil, kötü: turuncu), "Kararların" zaman çizelgesi (08:00 → 08:40), "Baştan oyna" butonu.

Sonuç ekranı (seçimden sonra) Sahne ekranının bir varyantıdır: seçenekler yerine "Ne oldu" ve "Neden oldu" kartları + "Devam".

## Bileşenler

- **Seçenek kartı:** min yükseklik 72px, radius 16px, solda büyük harf rozeti (A/B), dokunma alanı tüm kart.
- **İpucu kartı:** `--surface` üzerinde 4px sol kenarlık `--brand`, başlık "İpucu".
- **Tutor paneli:** alttan açılan sayfa, max yükseklik %70, sohbet balonları, tek satır girdi + gönder.
- **Süre çubuğu:** 6px yükseklik, `--alert`, 60 sn'de soldan sağa daralır; sayısal kalan süre yanında.

## Kurallar

- Mobil öncelik: 360–430px genişlik birincil hedef. Masaüstünde içerik 480px ortalanır.
- Dokunma hedefi ≥ 44px.
- Her etkileşimli öğede `data-cy` özniteliği (spec.md §8). Seçiciler tasarımdan bağımsızdır.
- Hareket: `prefers-reduced-motion` açıkken geçiş animasyonu yok.
- Gerçek hasta verisi gibi görünen hiçbir şey yok; TC numaraları her zaman yıldızlı.
