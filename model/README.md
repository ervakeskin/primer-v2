---
library_name: sklearn
tags:
- onnx
- tabular-classification
pipeline_tag: tabular-classification
---

# The Primer v2: riskli seçim

Küçük lojistik regresyon. Yalnızca bu eğitim oyunu içindir; kişileri değerlendirmek için kullanılmaz.

## Amaç

Oyuncunun bir sonraki kararda riskli seçeneği (B) seçme olasılığını, karar ekranı açılırken tahmin eder.
Olasılık 0.5 ya da üstündeyse oyunda tutor kendiliğinden açılır ve süre baskısı kalkar.

## Veri

400 oturum (0 gerçek), 1161 satır, riskli seçim oranı 0.2214.
Süre dolduğu için oyunun uyguladığı B seçimleri eğitime alınmadı. Kişisel veri yok; oturum kimlikleri rastgele.
**Veri sentetiktir:** `scripts/sentetik.py` kuralıyla üretildi. Metrikler modelin bu kuralı ne kadar geri öğrendiğini gösterir, gerçek oyuncu davranışını değil.

## Girdiler (sıra önemlidir)

- `sahne_no`: Kararın sırası
- `seviye`: Seviye (0, 1, 2)
- `hedef_eslesiyor`: Hedef bu kararla eşleşiyor mu
- `onceki_karar_suresi_sn`: Önceki kararın süresi (sn)
- `onceki_riskli_sayisi`: Önceki B seçimi sayısı
- `onceki_tutor_sayisi`: Önceki tutor mesajı sayısı

## Metrikler

Oturum bazlı 5 katlı çapraz doğrulama, kabul eşiği AUC ≥ 0.6:

| metrik | değer |
|---|---|
| AUC (ortalama) | 0.6689 |
| AUC (std) | 0.0267 |
| Doğruluk (ortalama) | 0.7812 |

## Sınırlar

- Yalnızca bu oyun için bir eğitim demosudur; insanları değerlendirmek için kullanılmaz.
- Metriğin belirsizliği örneklemle sınırlıdır (bkz. AUC std).
- Model açıkken oyuncu davranışı değişebilir; eğitim verisinde model yoktu.
- Tarayıcıda çalıştığı için model dosyası herkes tarafından indirilebilir.

## Sözleşme

- `model.onnx`: girdi `input` float32 `[n, 6]` (sıra = `config.features`), çıktı `probabilities` float32 `[n, 2]` (sıra = `config.classes`).
- Eğitim: scikit-learn 1.9.1, Python 3.12, tohum 13.
