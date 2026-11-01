# Veri sözlüğü: data/oturumlar.csv

**Durum: YER TUTUCU.** CSV'de şimdilik yalnızca başlık satırı var, veri yok. Özellik ve hedef sütunları model hedefi seçilince eklenecek.

| Sütun | Tür | Anlamı | Değerler |
|---|---|---|---|
| `oturum` | metin | Rastgele üretilmiş oturum kimliği; kişiyle ilişkilendirilemez | ör. `a7f3` |
| `sahne_no` | tam sayı | Kararın verildiği sahne | YER TUTUCU |
| `kaynak` | metin | Satırın nereden geldiği (zorunlu) | `gercek` \| `sentetik` |
| YER TUTUCU: özellikler | | | |
| YER TUTUCU: hedef | | | |

## Kurallar

- Her karar bir satır. En az 15 gerçek oturum (ör. 3 kişiye 5'er).
- Ad, e-posta, cihaz kimliği yok.
- Yalnızca sentetik veri kullanılırsa puanın yarısı alınır.

## Sentetik veri (kullanılırsa)

Kural ve tohum: YER TUTUCU
