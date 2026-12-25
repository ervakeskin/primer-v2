# The Primer v2

> YZM301 · Ödev 7 · Hikâyene küçük bir model ekle.

SE Primer, oynanan bir yazılım mühendisliği kitabı. v2'de tarayıcıda çalışan küçük bir model, oyuncunun bir sonraki kararda riskli seçeneği seçme olasılığını tahmin ediyor. Olasılık yüksekse süre baskısı kalkıyor ve tutor kendiliğinden bir soru soruyor.

| Öğrenci | Erva Nur Keskin · 241478010 |
|---|---|

## Linkler

| Teslim | Link |
|---|---|
| GitHub repo | https://github.com/ervakeskin/primer-v2 |
| Canlı uygulama | https://ervakeskin.github.io/primer-v2/ |
| Hugging Face modeli | Henüz yayınlanmadı; model bu repoda: [model/](model/) |
| Demo videosu (75 sn) | https://ervakeskin.github.io/primer-v2/demo/demo.mp4 |

## Bilinen eksikler

- **Gerçek oyuncu verisi yok.** 400 oturumun tamamı sentetik. Metrikler modelin üretici kuralı ne kadar öğrendiğini gösterir, gerçek oyuncuları değil.
- Hugging Face yayını yok.
- Bonus (sunucu tüketicisi) yapılmadı.

## Puanlama → repodaki kanıt

| Ölçüt | Kanıt |
|---|---|
| Spec ve kabul örnekleri | [spec.md](spec.md) §10-16; eşik ilk eğitimden önceki commit'te |
| Veri | [data/oturumlar.csv](data/oturumlar.csv), [data/SOZLUK.md](data/SOZLUK.md) |
| Eğitim ve eval kapısı | [train.py](train.py): AUC 0,6689 ≥ 0,60; altında kalırsa durur |
| Artefakt ve model kartı | [model/](model/) |
| Yayın planı, ödünleşim matrisi | [RELEASE.md](RELEASE.md) |
| Uygulamada çıkarım | [src/model.js](src/model.js), [src/app.js](src/app.js) |
| Parite ve regresyon testleri | [tests/parite.py](tests/parite.py), [cypress/e2e/](cypress/e2e/) |
| Sınav tasarımı | [SINAV_TASARIMI.md](SINAV_TASARIMI.md) |

## Kurulum

```bash
npm ci
npm test
pip install -r requirements.txt && python train.py && python tests/parite.py --kontrol
```

Oynamak için: `npm start`, sonra http://localhost:5173

## Sentetik veri

`python scripts/sentetik.py`: tohum 13, 400 oturum. Riskli seçimin log-odds'u sahne, seviye, önceki riskli seçim, acele, tutor kullanımı ve hedef eşleşmesinin toplamı; sonuç Bernoulli çekilişi. Kuralın kendisi dosyada. İlk deneme 60 oturumdu ve kapıdan geçmedi; nedeni [RELEASE.md](RELEASE.md)'de.

## Yapay zekâ kullanımı

- Kodu, testleri, belgeleri ve sınav sorusu taslağını Claude Code yazdı.
- Sentetik veri ve model eğitimi Claude Code ile çalıştırıldı.
- Oyundaki tutor, anahtar girilirse Gemini ile çalışır; anahtarsız modda hazır sorular sorar.

## Kaynakça

1. @seyyah (2026). huggingface-hello-web. github.com/seyyah/huggingface-hello-web
2. @seyyah (2026, 30 Ekim). Modelden Ürüne (ders sunumu).
3. Mitchell, M. vd. (2019). Model cards for model reporting. ACM FAT*.
4. Breck, E. vd. (2017). The ML test score. IEEE Big Data.
5. 6698 sayılı Kişisel Verilerin Korunması Kanunu (2016). kvkk.gov.tr
