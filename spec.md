# spec.md: The Primer v2

**Durum: YER TUTUCU.** Bu dosya geçen haftanın spec'ine eklenecek v2 bölümlerinin taslağıdır; o spec repoya henüz taşınmadı.

Sıra önemli: eşikler model eğitilmeden önce yazılır ve commit edilir. Git geçmişi bu sıranın kanıtıdır.

## 1. Model gereksinimi

| Soru | Cevap |
|---|---|
| Model neyi tahmin ediyor? (hedef) | YER TUTUCU |
| Bir satır neye karşılık geliyor? | YER TUTUCU |
| Girdiler (ad, birim, sıra) | YER TUTUCU |
| Model türü (lojistik regresyon, küçük karar ağacı) | YER TUTUCU |
| Modelin kararı oyunda neyi değiştiriyor? | YER TUTUCU |

Ödev sunumundaki ipucu örneği yalnızca taban; hedef ekibin kararıdır. Koşul: tabular veri, küçük model, sklearn → ONNX.

## 2. Metrik ve eşikler

Bunlar iki ayrı sayıdır:

| Eşik | Ne yapar | Değer | Neden bu değer |
|---|---|---|---|
| Kabul eşiği | Altında kalan sürüm yayınlanmaz; `train.py` hata verip durur | YER TUTUCU (metrik ve değer) | YER TUTUCU |
| Karar eşiği | Olasılık bunu geçerse oyun davranışı değişir | YER TUTUCU | YER TUTUCU |

Sabit değerler (ödevden):

- ONNX ile sklearn arasındaki fark ≤ 1e-4.
- Tüketiciler arası parite: |Δ| < 1e-4.

## 3. Kabul örnekleri (Given / When / Then)

Geçen haftanın numaralandırması taşındığında buna göre düzeltilecek.

**K-M1: YER TUTUCU**
- *Given* YER TUTUCU
- *When* YER TUTUCU
- *Then* YER TUTUCU

**K-M2: YER TUTUCU**
- *Given* YER TUTUCU
- *When* YER TUTUCU
- *Then* YER TUTUCU

**K-M3: YER TUTUCU**
- *Given* YER TUTUCU
- *When* YER TUTUCU
- *Then* YER TUTUCU

## 4. Kapsam dışı (v2)

- LLM ince ayarı (fine-tune).
- Ücretli barındırma (Space PRO, GPU).
- Gerçek kişisel ya da hasta verisi.
- Kullanıcı hesabı, giriş.

## 5. Arayüz sözleşmesi (v2 eki)

| Öğe | Seçici |
|---|---|
| Modelin olasılığı (geliştirici alanı) | `[data-cy=p]` |

Model URL'si dalı değil commit'i gösterir: `https://huggingface.co/<repo>/resolve/<commit>/`.

## 6. Veri ve gizlilik

- Ad, e-posta, cihaz kimliği yok. Oturum kimliği rastgele.
- Her satırda `kaynak`: `gercek` ya da `sentetik`.
- Oyuncu satırları nereye yazılıyor? YER TUTUCU. Geçen haftanın spec'i (§4) "oyuncu verisini sunucuya kaydetme"yi kapsam dışı sayıyor; v2'nin veri toplama yolu bununla uyumlu olmalı ya da bu madde gerekçesiyle güncellenmeli.

## 7. İzleme

Yayından önce yazılır: hangi metriğe bakılacak, hangi değerde yeniden eğitilecek? YER TUTUCU
