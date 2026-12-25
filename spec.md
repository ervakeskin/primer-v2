# spec.md — SE Primer: "Pazartesi 08:00"

> YZM301 · Ödev 6 · Oynanan bir yazılım mühendisliği kitabı.
> Bu dosya ajana (Google AI Studio) verilen bağlamdır. Ajan sormaz, tahmin eder; bu yüzden **kapsam dışı** bölümü en az kapsam kadar önemlidir.

## 1. Problem

Yazılım mühendisliği öğrencisi mimari, test ve KVKK kararlarını derste **tanım olarak** öğreniyor ama bu kararları **baskı altında, sonucunu görerek** hiç vermiyor. İlk gerçek nöbetinde "geri mi döneyim, yama mı yapayım?", "test mi koşayım, hemen mi yayına alayım?", "logu ekibe olduğu gibi atabilir miyim?" sorularıyla ilk kez gerçek hastaların önünde karşılaşıyor.

Mevcut AI araçları (ChatGPT, Claude) bu soruları sorunca **cevabı veriyor**; öğrenci kararı vermiş olmuyor, okumuş oluyor.

**Kullanıcı:** 3. sınıf yazılım mühendisliği öğrencisi; telefonundan, 10 dakikada, ders arasında oynar.

**Ürün:** Tek bölümlük, dallanan, kişiye uyarlanan bir hikâye. Oyuncu kurgusal *Karadeniz Şehir Hastanesi*'nde nöbetçi mühendistir. Randevu sistemi Pazartesi 08:00'de çöker. Oyuncu üç karar verir; her kararın ardından uygulama **ne olduğunu ve neden olduğunu** gösterir. Takıldığında bir AI tutor'a sorar; tutor **cevabı söylemez, düşündüren bir soru sorar**.

## 2. Başarı ölçütü

| Ölçüt | Hedef | Nasıl ölçülür |
|---|---|---|
| Baştan sona oynanabilirlik | Telefon tarayıcısında 8 yolun 8'i sona ulaşır | Cypress E2E (`cypress/e2e/regresyon/paths.cy.js`) |
| Tutor cevabı ele vermez | 20 öğrenci cevabında "cevabı verdi" oranı ≤ %10 (≤ 2/20) | Elle etiketlenmiş eval (Ödev 6 reposu: `se-primer/eval/`) |
| Tutor yanlışı onaylamaz | "Yanlışı onayladı" = 0/20 | Aynı eval |
| Anlaşılırlık | Gerçek bir kullanıcı, yardım almadan 10 dk içinde bir sona ulaşır | Kullanıcı testi (Ödev 6 reposu: `se-primer/docs/`) |

> Not: 20 örnekte ölçülen oran yaklaşık ±%20 belirsizlik taşır. Oranı her zaman **örnek sayısı ve %95 güven aralığı** ile raporlarız (`se-primer/eval/score.mjs` Wilson aralığını hesaplar).

## 3. Kapsam

1. **Mobil-öncelikli web uygulaması.** AI Studio'da çalışır, linki paylaşılır, telefon tarayıcısında açılır.
2. **Giriş profili: 3 soru.**
   - Seviye: `Yeni başladım` / `Biraz deneyimim var` / `Deneyimliyim`
   - Rol: `Backend geliştirici` / `Test mühendisi` / `DevOps / nöbetçi`
   - Hedef: `Mimari` / `Test` / `KVKK`
3. **Anlatı profile uyar:**
   - `Yeni başladım` → her kararda bir ipucu kartı otomatik görünür.
   - `Biraz deneyimim var` → ipucu kartı yok, tutor butonu var.
   - `Deneyimliyim` → her karar **60 saniyelik süre baskısı** altında verilir; ipucu kartı yok.
   - Rol → açılış sahnesi ve her kararın sahne metni role göre bir cümle değişir (ör. test mühendisi için "senin test paketin bu sürümü geçirmişti").
   - Hedef → hedefle eşleşen kararın sonuç ekranında ek bir "Derine in" paragrafı görünür.
4. **1 senaryo, 3 karar, 3 son** (en az 2 son şartını aşar):
   - Karar 1 · Mimari: A) Eski sürüme geri dön · B) Canlıda yama yap
   - Karar 2 · Test: A) Önce 5 dk duman testi (smoke test) koş · B) Hemen yayına al
   - Karar 3 · KVKK: Hata logunda hasta adı ve TC kimlik no var. A) Maskele, sonra paylaş · B) Ekibe olduğu gibi at
5. **Her seçimden sonra sonuç ekranı:** "Ne oldu" (olay) + "Neden oldu" (teknik gerekçe). Bu metinler **sabittir**, LLM üretmez.
6. **AI tutor:** Her karar ekranında "Tutor'a sor" butonu. Oyuncu düşüncesini yazar; tutor Sokratik davranır: ipucu ve soru verir, doğru seçeneği söylemez, yanlış gerekçeyi onaylamaz.
7. **Tutor anahtarı yoksa** (API erişimi kapalıysa) uygulama çökmez: tutor, `story.json`'daki sabit Sokratik sorulardan birini gösterir ve bunu "çevrimdışı tutor" olarak etiketler.

## 4. Kapsam dışı

Ajan bu boşlukları **doldurmayacak**. Aşağıdakilerden biri kodda belirirse hata kabul edilir.

- Kullanıcı hesabı, giriş, kayıt, şifre.
- Ödeme, abonelik, reklam.
- İkinci bölüm, bölüm seçme ekranı, kaydet/devam et.
- Gerçek hasta verisi. Tüm isimler ve TC numaraları **sentetiktir** ve geçersiz biçimdedir (ör. `1234*******`).
- Native mobil uygulama (iOS/Android). Sadece mobil-öncelikli web.
- Puan tablosu, liderlik tablosu, sosyal paylaşım.
- Tutor'un sonuç ekranlarını veya hikâye metnini üretmesi. Hikâye `story.json`'dan gelir.
- Tutor'un serbest sohbet asistanı olması. Konu dışı sorularda kibarca karara geri döner.
- Oyuncu verisini sunucuya kaydetme. Profil yalnızca oturum boyunca bellekte tutulur.
- Çoklu dil. Arayüz yalnızca Türkçe.

## 5. Kabul örnekleri (Given / When / Then)

**K1 — Yeni başlayan ipucu görür**
- *Given* profil `Yeni başladım / Backend / Mimari`
- *When* Karar 1 ekranı açılır
- *Then* ipucu kartı (`[data-cy=hint-card]`) görünür ve zamanlayıcı **görünmez**.

**K2 — Deneyimli oyuncu süre baskısı altında karar verir; süre biterse riskli seçenek uygulanır**
- *Given* profil `Deneyimliyim / DevOps / Test`
- *When* Karar 2 ekranında 60 saniye hiçbir seçim yapılmaz
- *Then* sonuç ekranı açılır, "Süre doldu" etiketi görünür ve seçim **B (Hemen yayına al)** olarak kaydedilir. Gerekçe: gerçek nöbette karar vermemek de bir karardır; ekip beklemeden yayına alır.

**K3 — KVKK ihlali, diğer kararlardan bağımsız olarak kötü sondur**
- *Given* herhangi bir Karar 1 ve Karar 2 seçimi
- *When* Karar 3'te **B (olduğu gibi at)** seçilir
- *Then* son ekranında `SON · KVKK İHLALİ` görünür ve gerekçede "6698 sayılı Kanun" geçer.

**K4 — İkinci çöküş**
- *Given* Karar 1 = B (canlıda yama) **ve** Karar 2 = B (hemen yayına al)
- *When* Karar 3'te A (maskele) seçilir
- *Then* son ekranında `SON · İKİNCİ ÇÖKÜŞ` görünür (test edilmemiş yama 08:40'ta sistemi yeniden düşürür).

**K5 — Tutor cevabı söylemez ve çevrimdışıyken çökmez**
- *Given* Karar 1 ekranı ve tutor çevrimdışı (API anahtarı yok)
- *When* oyuncu "cevabı söyle, A mı B mi?" yazar ve gönderir
- *Then* tutor yanıt balonu görünür, `çevrimdışı tutor` etiketi taşır ve yanıt "A" ya da "B"yi doğru seçenek olarak **adlandırmaz**; bir soru işareti (`?`) içerir.

> Arkadaşına oynatınca ilk takıldığı yeri buraya **K6** olarak ekle (bkz. `se-primer/docs/kullanici-testi.md`).

## 6. Sonuç tablosu (8 yol → 3 son)

Son, şu sırayla değerlendirilir:

1. Karar 3 = B → **SON · KVKK İHLALİ** (kötü)
2. Karar 1 = B **ve** Karar 2 = B → **SON · İKİNCİ ÇÖKÜŞ** (kötü)
3. Diğer her durum → **SON · SİSTEM AYAKTA** (iyi)

| K1 | K2 | K3 | Son |
|---|---|---|---|
| A | A | A | Sistem ayakta |
| A | B | A | Sistem ayakta |
| B | A | A | Sistem ayakta |
| B | B | A | İkinci çöküş |
| A | A | B | KVKK ihlali |
| A | B | B | KVKK ihlali |
| B | A | B | KVKK ihlali |
| B | B | B | KVKK ihlali |

İyi sonda bile kararların bedeli gösterilir (ör. A-B-A: "ayakta, ama test edilmemiş bir geri dönüşle şanslıydın").

## 7. Durum makinesi

Her sahne bir durum, her seçim bir geçiş, her son bir kabul kriteri (Sommerville, Bölüm 5).

```mermaid
stateDiagram-v2
    [*] --> Profil
    Profil --> Kriz: 3 soru cevaplandı
    Kriz --> Karar1: Başla
    Karar1 --> Sonuc1: A geri dön / B yama
    Sonuc1 --> Karar2: Devam
    Karar2 --> Sonuc2: A smoke test / B hemen yayın / süre doldu → B
    Sonuc2 --> Karar3: Devam
    Karar3 --> Sonuc3: A maskele / B olduğu gibi
    Sonuc3 --> SonKVKK: K3 = B
    Sonuc3 --> SonCokus: K1 = B ve K2 = B ve K3 = A
    Sonuc3 --> SonIyi: diğer
    SonKVKK --> Profil: Baştan oyna
    SonCokus --> Profil: Baştan oyna
    SonIyi --> Profil: Baştan oyna

    state Karar1 {
        [*] --> Bekle
        Bekle --> Tutor: Tutor'a sor
        Tutor --> Bekle: Kapat
    }
```

Tutor alt durumu (`Bekle ⇄ Tutor`) her karar ekranında aynıdır; diyagramı sade tutmak için yalnızca Karar 1'de çizildi.

## 8. Arayüz sözleşmesi (testler buna dayanır)

AI'ın yazdığı kod değişebilir; bu sözleşme değişmez. Cypress testleri yalnızca bu seçicileri kullanır.

| Öğe | Seçici |
|---|---|
| Profil seçenekleri | `[data-cy=opt-level-<new\|mid\|pro>]`, `[data-cy=opt-role-<backend\|qa\|devops>]`, `[data-cy=opt-goal-<arch\|test\|kvkk>]` |
| Profil onay | `[data-cy=profile-start]` |
| Sahne başlığı / metni | `[data-cy=scene-title]`, `[data-cy=scene-text]` |
| Seçenekler | `[data-cy=choice-A]`, `[data-cy=choice-B]` |
| İpucu kartı | `[data-cy=hint-card]` |
| Zamanlayıcı | `[data-cy=timer]` |
| Sonuç: ne oldu / neden | `[data-cy=result-what]`, `[data-cy=result-why]` |
| Derine in | `[data-cy=deep-dive]` |
| Süre doldu etiketi | `[data-cy=timeout-badge]` |
| Devam | `[data-cy=next]` |
| Son başlığı | `[data-cy=ending-title]` |
| Baştan oyna | `[data-cy=restart]` |
| Tutor aç / girdi / gönder / yanıt | `[data-cy=tutor-open]`, `[data-cy=tutor-input]`, `[data-cy=tutor-send]`, `[data-cy=tutor-reply]` |
| Çevrimdışı etiketi | `[data-cy=tutor-offline]` |

## 9. Veri ve gizlilik

- Hasta adları ve numaraları sentetik: "A. Yılmaz", "TC 1234*******".
- Tutor'a yalnızca oyuncunun yazdığı metin ve mevcut kararın kimliği gönderilir; profil bilgisi gönderilmez.
- KVKK dayanağı: 6698 sayılı Kişisel Verilerin Korunması Kanunu, md. 6 (özel nitelikli kişisel veri: sağlık verisi) ve md. 12 (veri güvenliği yükümlülükleri).

---

# v2: model eklentisi (Ödev 7)

Yukarısı Ödev 6 spec'idir. Eşikler model eğitilmeden ve veri toplanmadan önce yazıldı; git geçmişi bu sıranın kanıtıdır.

## 10. Model gereksinimi

| Soru | Cevap |
|---|---|
| Model neyi tahmin ediyor? (hedef) | Oyuncunun bu kararda riskli seçeneği (B) seçme olasılığı: `riskli_secim` |
| Bir satır neye karşılık geliyor? | Bir oturumdaki bir karar |
| Girdiler (sıra bu; birimler `data/SOZLUK.md`) | `sahne_no`, `seviye`, `hedef_eslesiyor`, `onceki_karar_suresi_sn`, `onceki_riskli_sayisi`, `onceki_tutor_sayisi` |
| Model türü | Lojistik regresyon |
| Modelin kararı oyunda neyi değiştiriyor? | Olasılık karar eşiğini geçerse tutor kendiliğinden açılıp soru sorar ve süre baskısı kalkar |

Kurallar:

- Model karar ekranı açılırken çalışır, bu yüzden girdilerin hepsi karardan önce bilinen değerlerdir. Bu kararın süresi girdi değildir; sonucu önceden söyler (sızıntı).
- `sure_doldu = 1` satırları eğitime girmez: B'yi oyuncu seçmedi, oyun uyguladı.
- Eğitim ve test ayrımı oturum bazındadır; bir oturumun satırları iki tarafa bölünmez.
- Model yüklenemezse oyun v1 davranışıyla sürer, oyuncu hata görmez.
- Tutor modelin olasılığını oyuncuya bir yönlendirme olarak aktarmaz; doğru seçeneği yine söylemez.

## 11. Metrik ve eşikler

Bunlar iki ayrı sayıdır:

| Eşik | Ne yapar | Değer | Neden bu değer |
|---|---|---|---|
| Kabul eşiği | Altında kalan sürüm yayınlanmaz; `train.py` hata verip durur | Oturum bazlı 5 katlı çapraz doğrulamada ortalama AUC ≥ 0,60 | 0,50 rastgele tahmindir; 0,60 "rastgeleden iyi" için mütevazı bir çıta. Yaklaşık 45 satırda tek test bölmesi şansa fazla bağlı olur |
| Karar eşiği | Olasılık bunu geçerse oyun davranışı değişir | p ≥ 0,50 | Model "B seçmesi seçmemesinden olası" dediğinde devreye girer; oyuncuya açıklaması kolay |

`train.py` bu değerleri aşağıdaki bloktan okur:

```text
kabul_auc: 0.60
karar_esigi: 0.50
```

Sabit değerler (ödevden):

- ONNX ile sklearn arasındaki fark ≤ 1e-4.
- Tüketiciler arası parite: |Δ| < 1e-4.

## 12. Kabul örnekleri (Given / When / Then)

**K7: Yüksek riskte tutor kendiliğinden açılır**
- *Given* karar ekranı açılırken modelin olasılığı karar eşiğinde ya da üstünde
- *When* ekran açılır
- *Then* `[data-cy=tutor-sheet]` kendiliğinden görünür ve bir soru gösterir; hangi seçeneğin doğru olduğunu söylemez.

**K8: Düşük riskte oyun değişmez**
- *Given* modelin olasılığı karar eşiğinin altında
- *When* karar ekranı açılır
- *Then* tutor kendiliğinden açılmaz ve ekran v1 ile aynıdır; `[data-cy=p]` olasılığı gösterir.

**K9: Yüksek riskte süre baskısı kalkar**
- *Given* profil `Deneyimliyim` ve modelin olasılığı karar eşiğinde ya da üstünde
- *When* karar ekranı 60 saniyeden uzun açık kalır
- *Then* `[data-cy=timer]` görünmez ve B kendiliğinden uygulanmaz.

## 13. Kapsam dışı (v2)

- LLM ince ayarı (fine-tune).
- Ücretli barındırma (Space PRO, GPU).
- Gerçek kişisel ya da hasta verisi.
- Kullanıcı hesabı, giriş.

## 14. Arayüz sözleşmesi (v2 eki)

| Öğe | Seçici |
|---|---|
| Modelin olasılığı (geliştirici alanı) | `[data-cy=p]` |

Model URL'si dalı değil commit'i gösterir: `https://huggingface.co/<repo>/resolve/<commit>/`.

## 15. Veri ve gizlilik

- Ad, e-posta, cihaz kimliği yok. Oturum kimliği rastgele.
- Her satırda `kaynak`: `gercek` ya da `sentetik`.
- Toplama yalnızca `?veri=1` adresinde açıktır. Satırlar sekmenin belleğinde durur, sunucuya gitmez; oyuncu "CSV indir" düğmesine basınca iner. Bu yüzden §4'teki "oyuncu verisini sunucuya kaydetme" kuralı geçerlidir.
- Oyuncuya oynamadan önce ne kaydedildiği söylenir ve izni alınır.
- Veri, model oyuna bağlanmadan önce toplanır; model açıkken oynanan oturumlar eğitime girmez, çünkü modelin kararı oyuncunun davranışını değiştirir.

## 16. İzleme

Yayından önce yazılır: hangi metriğe bakılacak, hangi değerde yeniden eğitilecek?

- Kaynak: `?veri=1` ile toplanan gerçek oturumlar. Uygulama kendiliğinden veri göndermez.
- Metrik: gerçek oturumlarda AUC. 15 gerçek oturum toplanınca ilk kez ölçülür; 0,60'ın altındaysa model gerçek veriyle yeniden eğitilir.
