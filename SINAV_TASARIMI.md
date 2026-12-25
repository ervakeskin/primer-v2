# Sınav tasarımı: özgün vize sorusu

Fikir: Sınav ilk cevaba göre dallanır. Herkes aynı senaryoyla başlar; ikinci soru, verdiğin kararın sonucunu savunmanı ister. Ezber ilk soruyu geçirir, ikincisini geçirmez.

## Soru (tek sayfa, 40 dakika)

Bir hastanenin randevu sistemindeki "gelmeme riski" hesabı Python'dan tarayıcıya taşındı. Ekip 300 girdide iki sürümü karşılaştırdı: 297 girdide fark 10⁻⁶'nın altında, 3 girdide 0,02. Bu 3 girdinin hepsinde hasta yaşı boş.

**1 (30 puan).** Yayınlar mısın? Evet ya da hayır de ve tek bir gerekçe yaz.

**2 (40 puan).** Yalnızca kendi dalını cevapla:
- *Evet dediysen:* Toleransı kaç yazdın ve bu sayıyı testi görmeden önce mi seçerdin? 3 hastaya ne olduğunu anlat.
- *Hayır dediysen:* Hangi sürümün doğru olduğunu nereden biliyorsun? Python sürümü de yanlış olabilir mi?

**3 (30 puan).** 300 girdinin 300'ü de eşleşseydi hesabın *doğru* olduğu kanıtlanmış olur muydu? Bir karşı örnek ver.

## Beklenen kavramlar

| Soru | Kavram | Çeldirici |
|---|---|---|
| 1 | Hata toleransı, sınır değer | "%99 başarı yeterli": üç hata rastgele değil, tek bir nedenden |
| 2 | Test kâhini, eşiğin önceden yazılması | "Python referans, demek ki doğru": kâhin eski davranışı gösterir, doğruyu değil |
| 3 | Doğrulama ve geçerleme farkı, karakterizasyon testi | "Hepsi eşleşti, doğru": iki sürüm aynı hatayı paylaşabilir |

Puan, seçilen dala değil gerekçeye verilir.
