# The Primer v2

> YZM301 · Ödev 7 · Hikâyene küçük bir model ekle: eğit, yayınla, her yerde aynı sonucu kanıtla.
> Teslim: 6 Kasım 2026, 23:59 · Form: https://forms.gle/pr9QVEfLJuaFiXw39

**Durum:** Ödev 6 uygulaması ve E2E testleri taşındı, veri kaydı eklendi (`?veri=1`; toplam 27 test). Model hedefi: riskli seçim. Model eğitilmedi, gerçek veri toplanmadı, hiçbir şey yayınlanmadı. Kalan işleri görmek için:

```bash
git grep -n "YER TUTUCU"
```

| Ekip | YER TUTUCU: ad soyad, numara |
|---|---|

## Linkler (forma girecek dört link)

| Teslim | Link |
|---|---|
| GitHub repo | YER TUTUCU |
| HF model (commit'li URL) | YER TUTUCU |
| AI Studio uygulama | YER TUTUCU |
| Demo videosu (60-90 sn) | YER TUTUCU |

## Puanlama → repodaki kanıt

| Ölçüt | Kanıt | Puan | Durum |
|---|---|---|---|
| Spec ve kabul örnekleri | [spec.md](spec.md) | 10 | YER TUTUCU |
| Veri | [data/oturumlar.csv](data/oturumlar.csv), [data/SOZLUK.md](data/SOZLUK.md) | 10 | YER TUTUCU |
| Eğitim ve eval kapısı | [train.py](train.py) | 15 | YER TUTUCU |
| Artefakt ve model kartı | [model/](model/) | 10 | YER TUTUCU |
| Yayın | HF reposu, [RELEASE.md](RELEASE.md) | 15 | YER TUTUCU |
| Uygulamada çıkarım | [src/](src/) (model henüz bağlı değil) | 15 | YER TUTUCU |
| Parite ve E2E testleri | [tests/](tests/), [cypress/](cypress/) | 15 | YER TUTUCU |
| Demo ve README | Video, bu dosya | 10 | YER TUTUCU |
| Bonus: sunucu tüketicisi | Yok | +10 | Karar verilmedi |

[SINAV_TASARIMI.md](SINAV_TASARIMI.md) puan tablosunda yer almıyor; kapsamı için dosyanın başına bakın.

## Kurulum (en fazla 3 komut)

```bash
npm ci
npm start
npm test
```

YER TUTUCU: Python tarafı (`train.py`, `tests/parite.py`) yazılınca toplam 3 komuta indirilecek.

## Repo yapısı

```
index.html, src/     Ödev 6 uygulaması (story.js, tutor.js, app.js)
spec.md              Ödev 6 spec'i + §10-16: model gereksinimi, eşikler, 3 yeni kabul örneği (eğitimden önce)
data/oturumlar.csv   oturum verisi; kaynak sütunu gercek | sentetik
data/SOZLUK.md       her sütun ne demek
train.py             tek komut: eğit, ölç, eşik altında dur, model/ üret
model/               model.onnx + config.json + README.md (model kartı)
RELEASE.md           v2.0: ne değişti, geri alma, yayın stratejisi, ödünleşim matrisi
tests/parite.py      Python kâhini: parite.json'daki beklenen olasılıkları üretir
tests/parite.json    5 referans girdi ve beklenen olasılık
cypress/             parite testi ve geçen haftanın E2E regresyonu
SINAV_TASARIMI.md    özgün vize sorusu (en fazla 1 sayfa)
```

## Hangi araç hangi adımda kullanıldı, ne elle düzeltildi

YER TUTUCU: ödev bitince 3-5 madde. İskelet Claude Code ile açıldı; hedef, eşikler ve veri kararları ekibe bırakıldı.

## Kaynakça

1. @seyyah (2026). huggingface-hello-web. github.com/seyyah/huggingface-hello-web
2. @seyyah (2026, 30 Ekim). Modelden Ürüne (ders sunumu).
3. Mitchell, M. vd. (2019). Model cards for model reporting. ACM FAT*.
4. Breck, E. vd. (2017). The ML test score. IEEE Big Data.
5. 6698 sayılı Kişisel Verilerin Korunması Kanunu (2016). kvkk.gov.tr
