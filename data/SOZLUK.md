# Veri sözlüğü: data/oturumlar.csv

**Durum:** 400 oturumun tamamı sentetik; gerçek oturum henüz toplanmadı.

Her karar bir satır. Satırları `src/veri.js` yazar.

| Sütun | Tür | Anlamı | Değerler | Rol |
|---|---|---|---|---|
| `oturum` | metin | Rastgele üretilmiş oturum kimliği; kişiyle ilişkilendirilemez | 8 onaltılık karakter, ör. `ccb79893` | Ayrım için |
| `sahne_no` | tam sayı | Kararın sırası | 1, 2, 3 | Girdi |
| `seviye` | tam sayı | Girişteki seviye cevabı | 0 Yeni başladım, 1 Biraz deneyimim var, 2 Deneyimliyim | Girdi |
| `hedef_eslesiyor` | 0/1 | Oyuncunun öğrenme hedefi bu kararın konusuyla aynı mı | 0, 1 | Girdi |
| `onceki_karar_suresi_sn` | ondalık | Bir önceki kararın saniye cinsinden süresi; tutorla geçen süre dahil. İlk kararda 0. Deneyimli profilde en çok yaklaşık 60 | ≥ 0 | Girdi |
| `onceki_riskli_sayisi` | tam sayı | Bu karardan önce seçilen B sayısı | 0, 1, 2 | Girdi |
| `onceki_tutor_sayisi` | tam sayı | Bu karardan önce tutora gönderilen mesaj sayısı | ≥ 0 | Girdi |
| `sure_doldu` | 0/1 | Süre dolduğu için B'yi oyun mu uyguladı | 0, 1 | Eğitimde dışarıda bırakılır |
| `riskli_secim` | 0/1 | Oyuncu bu kararda B'yi seçti mi | 0, 1 | Hedef |
| `kaynak` | metin | Satırın nereden geldiği (zorunlu) | `gercek` \| `sentetik` | İzlenebilirlik |

## Kurallar

- En az 15 gerçek oturum (ör. 3 kişiye 5'er).
- Ad, e-posta, cihaz kimliği yok.
- Yalnızca sentetik veri kullanılırsa puanın yarısı alınır.
- Deneme ve test oturumları bu dosyaya girmez.

## Nasıl toplanır

1. Bilgisayarda `npm start`, ardından aynı Wi-Fi'daki telefondan `http://<bilgisayar-IP>:5173/?veri=1` ya da bilgisayardan `http://localhost:5173/?veri=1`.
2. Oyuncuya ne kaydedildiğini söyle: seviye, hedefin kararla eşleşip eşleşmediği, süre, tutor mesajı sayısı (mesajın kendisi değil), seçim. İzin al.
3. Oyuncu sona ulaşınca "Baştan oyna" ile sıradaki oturuma geç. Sayfayı yenileme; satırlar bellekte durur.
4. Son oturumdan sonra son ekranda **CSV indir**.
5. Dosyaları birleştir (aynı oturum iki kez yazılmaz):

```bash
node scripts/veri-birlestir.mjs indirilen1.csv indirilen2.csv
```

## Sentetik veri (kullanılırsa)

Kural `scripts/sentetik.py` içinde, tohum 13, 400 oturum.
