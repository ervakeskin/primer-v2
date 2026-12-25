# Sürüm notları

## v2.0 (25 Aralık 2026)

- Model: `model/model.onnx`, `model/config.json` (bu repo)
- Eval: oturum bazlı 5 katlı çapraz doğrulamada AUC 0,6689 (std 0,0267). Kabul eşiği 0,60, eğitimden önce yazıldı.
- Hugging Face model reposu: **henüz yayınlanmadı.** Uygulama modeli şimdilik kendi adresinden (`model/`) indiriyor. Yayınlanınca `src/model.js` içindeki `KAYNAK`, `https://huggingface.co/<repo>/resolve/<commit>/` olacak.

### Ne değişti

- Karar ekranı açılırken tarayıcıda küçük bir lojistik regresyon çalışıyor ve oyuncunun riskli seçeneği seçme olasılığını hesaplıyor.
- Olasılık 0,50 ya da üstündeyse tutor kendiliğinden bir soru soruyor ve süre baskısı kalkıyor.
- Sentetik veri 60 oturumdan 400 oturuma çıktı. İlk eğitim (60 oturum, AUC 0,5574) kapıdan geçmemişti. Eşik değiştirilmedi; 20 farklı tohumla bakıldığında 60 oturumda sonuç şansa bağlıydı (0,60'ı geçme oranı %70), 400 oturumda hepsi geçti.

### Nasıl geri alınır (rollback)

Model ve uygulama aynı repoda sürümlenir. Bir önceki sürüme dönmek için:

```bash
git revert <sürüm-commit'i> && git push
```

Acil durumda `model/model.onnx` kaldırılırsa oyun hata vermez, v1 davranışıyla sürer (`cypress/e2e/model.cy.js` bunu sınar).

## Yayın stratejisi (plan; bu ölçekte uygulanmadı)

| Aşama | Bu projede ne demek | Geçme ölçütü |
|---|---|---|
| Shadow | Yeni model olasılığı hesaplar, oyun davranışını değiştirmez; eski modelle yan yana kaydedilir | İki model arasında karar farkı %10'un altında, hata yok |
| Canary | Oturumların %5'i yeni modeli kullanır (rastgele oturum kimliğine göre) | Riskli seçim oranı eski sürümden kötü değil, model yükleme hatası %1'in altında |
| Progressive | %25 → %50 → %100 | Her adımda aynı iki ölçüt; bozulursa önceki sürüme dön |

## Dağıtım ödünleşim matrisi

| Soru | Tarayıcı | Mobil | Sunucu | Bizim seçim ve nedeni |
|---|---|---|---|---|
| Ağ zorunlu mu, gecikme nasıl? | İlk açılışta model ve çalışma zamanı iner, sonra tahmin ağsız | Model gömülüyse internetsiz | Her tahminde ağ gecikmesi | Tarayıcı: ilk indirme karar ekranından önce, profil seçilirken biter |
| Veri cihazdan çıkar mı? | Hayır | Hayır | Evet, KVKK yükü doğar | Tarayıcı: oyuncunun davranışı hiçbir yere gitmez |
| Model gizli kalır mı? | Hayır, herkes indirebilir | Paketten çıkarılabilir | Dosya gizli, ama istek-yanıtla kopyalanabilir | Gizlilikten vazgeçtik: model gizli bilgi içermiyor |
