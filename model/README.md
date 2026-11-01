# Model kartı

**Durum: YER TUTUCU.** Model henüz yok. `model/model.onnx` bilerek oluşturulmadı; `python train.py` üretecek. `config.json` da şimdilik boş sözleşmedir.

## Amaç

YER TUTUCU: model neye karar veriyor, oyunda neyi değiştiriyor.

## Veri

YER TUTUCU: kaç oturum, kaç satır, gerçek ve sentetik oranı.

## Metrikler

YER TUTUCU: `config.json`'daki değerler, kabul eşiği, örnek sayısı.

## Sınırlar

YER TUTUCU: nerede kullanılmaz, küçük örneklemin etkisi.

## Sözleşme

- `model.onnx`: girdi `input` float32 `[n, özellik]` (sıra = `config.features`), çıktı `probabilities` float32 `[n, sınıf]` (sıra = `config.classes`).
- Sabit URL: YER TUTUCU (`https://huggingface.co/<repo>/resolve/<commit>/model.onnx`).
