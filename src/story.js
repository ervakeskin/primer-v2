// Hikâyenin tek kaynağı. Uygulama, testler ve eval betiği bu dosyayı okur.
// Sonuç metinleri sabittir; LLM üretmez (spec.md §3.5).
(function (root) {
  const STORY = {
    profile: [
      {
        key: 'level',
        question: 'Yazılım mühendisliğinde neredesin?',
        options: [
          { id: 'new', label: 'Yeni başladım' },
          { id: 'mid', label: 'Biraz deneyimim var' },
          { id: 'pro', label: 'Deneyimliyim' },
        ],
      },
      {
        key: 'role',
        question: 'Bu sabah hangi şapkayı takıyorsun?',
        options: [
          { id: 'backend', label: 'Backend geliştirici' },
          { id: 'qa', label: 'Test mühendisi' },
          { id: 'devops', label: 'DevOps / nöbetçi' },
        ],
      },
      {
        key: 'goal',
        question: 'Bugün en çok neyi öğrenmek istiyorsun?',
        options: [
          { id: 'arch', label: 'Mimari' },
          { id: 'test', label: 'Test' },
          { id: 'kvkk', label: 'KVKK' },
        ],
      },
    ],

    timerSeconds: 60,

    intro: {
      tag: 'BAŞLANGIÇ · KRİZ',
      title: 'Pazartesi 08:00. Randevu sistemi çöktü.',
      text:
        'Karadeniz Şehir Hastanesi. Dün gece 23:00\'te randevu sisteminin v2.4 sürümü yayına çıktı. ' +
        'Bu sabah 08:00\'de randevu ekranı "500 Internal Server Error" veriyor. Danışmada 300 hasta bekliyor. ' +
        'Nöbetçi mühendis sensin.',
      roleLine: {
        backend: 'v2.4\'ün randevu servisini sen yazdın; bu sabah kodun seni çağırıyor.',
        qa: 'v2.4 senin test paketinden geçmişti. Testler yeşildi, sistem kırmızı.',
        devops: 'Çağrı cihazın 07:58\'de öttü. Dağıtımı dün gece sen yapmıştın.',
      },
    },

    decisions: [
      {
        id: 'd1',
        topic: 'arch',
        tag: 'KARAR 1 · MİMARİ',
        time: '08:05',
        title: 'Geri mi döneceksin, yama mı yapacaksın?',
        text:
          'Log şunu söylüyor: randevu kaydedilirken SMS onay servisi null dönüyor ve istek düşüyor. ' +
          'v2.4, randevu tablosuna "sms_onay" adında yeni bir kolon ekleyen bir veritabanı migration\'ı da içeriyordu.',
        roleLine: {
          backend: 'SMS çağrısını randevu kaydının içine sen koymuştun.',
          qa: 'Test ortamında SMS servisi sahte (mock) bir servisti.',
          devops: 'Bir önceki sürüm v2.3\'ün imajı hâlâ kayıt defterinde duruyor.',
        },
        hint: 'Geri dönmeden önce kendine sor: yeni sürüm veritabanında neyi değiştirdi?',
        offlineTutor: [
          'Geri dönmeden önce veritabanı şemasının değişip değişmediğini nasıl anlarsın?',
          'Canlı sunucuda yaptığın bir değişikliği yarın kim, nereden görecek?',
          'Hatanın kök nedeni kodda mı, yoksa kodun bağlandığı bir dış serviste mi olabilir? Bunu hangi logla ayırt edersin?',
        ],
        tutorNotes:
          'İyi bir gerekçe şunları tartar: migration geri uyumlu mu (yeni kolon nullable mı)? Geri dönüş bilinen-iyi duruma dönmektir. ' +
          'Canlıda yama MTTR\'yi kısaltabilir ama kod incelemesini, CI\'ı ve sürüm kontrolünü atlar. Kök neden dış SMS servisi olabilir; ' +
          'yama belirtiyi bastırır. İki seçenek de savunulabilir; zayıf gerekçe, şemayı kontrol etmeden geri dönmek ya da izlenemeyen bir yama yapmaktır.',
        choices: {
          A: {
            label: 'Eski sürüme (v2.3) geri dön',
            what: '08:12\'de v2.3 ayakta, randevular açılıyor. Eski sürüm yeni "sms_onay" kolonunu görmezden geldi.',
            why:
              'Geri dönüş, bilinen-iyi duruma dönmektir; ama yalnızca şema değişikliği geri uyumluysa güvenlidir. ' +
              'Bu kez migration\'ı yazan kişi kolonu boş bırakılabilir (nullable) eklemişti, yani eski kod yeni şemayla çalışabildi. ' +
              'Kolon zorunlu olsaydı v2.3 her kayıtta hata verecekti.',
          },
          B: {
            label: 'Canlıda yama yap',
            what:
              '08:20\'de hatayı buldun, sunucuda bir null kontrolü ekleyip derledin. 08:24\'te randevular açıldı; ' +
              'ama SMS onayları hiç gitmiyor.',
            why:
              'Canlıda yama, kurtarma süresini kısaltabilir ama kod incelemesini, CI\'ı ve sürüm kontrolünü atlar. ' +
              'Kök neden (SMS sağlayıcısının değişen API anahtarı) çözülmedi; belirtiyi bastırdın. ' +
              'Değişiklik şu an hiçbir depoda kayıtlı değil.',
          },
        },
        deepDive:
          'Mimari kaderdir: v2.4\'te SMS servisi, randevu kaydının senkron yolundaydı. Dış servis düşünce randevu da düştü. ' +
          'SMS bir kuyruğa (asenkron) bırakılsaydı onay gecikirdi ama randevu çalışırdı. ' +
          'Güvenilirlik kodda değil, bileşenlerin birbirine nasıl bağlandığında başlar (Sommerville, Bölüm 6).',
      },
      {
        id: 'd2',
        topic: 'test',
        tag: 'KARAR 2 · TEST',
        time: '08:30',
        title: 'Düzeltme hazır. Test mi, hemen yayın mı?',
        text:
          'Ekip, SMS sorununu düzelten v2.4.1\'i paketledi. Başhekimlik arıyor: "SMS onayları da çalışsın, hemen." ' +
          'Kısa bir duman testi (smoke test) 5 dakika sürüyor; tam regresyon paketi 25 dakika.',
        roleLine: {
          backend: 'Kod değişikliği küçük: 14 satır. "Bu kadarcık şey bozmaz" diye düşünüyorsun.',
          qa: 'Duman testi senin yazdığın 3 Cypress senaryosu: randevu al, listele, iptal et.',
          devops: 'Dağıtım hattında "testleri atla" bayrağı var. Kimse kullanma demedi.',
        },
        hint: 'Bu değişiklik ters giderse kaç hasta etkilenir, ve geri almak ne kadar sürer?',
        offlineTutor: [
          'Bu değişiklik ters giderse kaç hasta etkilenir, ve geri almak ne kadar sürer?',
          'Değişikliğin küçük olması, etkisinin küçük olduğu anlamına mı gelir? Hangi ekranlar bu koda dokunuyor?',
          '5 dakikalık testin maliyetini, ikinci bir kesintinin maliyetiyle nasıl karşılaştırırsın?',
        ],
        tutorNotes:
          'İyi bir gerekçe, testin maliyetini (5 dk) yanlış yayının maliyetiyle (300 hasta, ikinci kesinti) karşılaştırır. ' +
          'Değişikliğin küçük olması etki alanının küçük olduğu anlamına gelmez. Duman testi en kritik yolları dener. ' +
          'Kademeli yayın (canary) bir orta yoldur. Zayıf gerekçe: "kod küçük, bozmaz" ya da "baskı var, test sonra".',
        choices: {
          A: {
            label: 'Önce 5 dk duman testi koş',
            what:
              'Duman testi 3. adımda patladı: yeni kod randevu iptal ekranını kırıyordu. 10 dakikada düzeltildi, ' +
              'v2.4.1 08:47\'de güvenle yayında.',
            why:
              'Duman testi en kritik yolları dakikalar içinde dener. 5 dakikalık maliyet, 300 hastalık ikinci bir kesintiyi önledi. ' +
              'Test hızın düşmanı değil; geri alması pahalı değişikliklerin sigortasıdır.',
          },
          B: {
            label: 'Hemen yayına al',
            what: 'v2.4.1 08:31\'de yayında. Kimse test etmedi. Şimdilik her şey sessiz.',
            why:
              'Test edilmemiş bir değişikliği canlıya almak riski ortadan kaldırmaz; onu ertelemeye ve kullanıcıya devreder. ' +
              'Sessizlik çalıştığının kanıtı değildir: ölçmeyen, algıyla karar verir.',
          },
        },
        deepDive:
          'Duman testi şu soruyu sorar: "Sistem ayakta mı ve en kritik 3 yol çalışıyor mu?" Randevu al, listele, iptal et. ' +
          'Cypress ile bu 3 yol 40 saniyede koşar. Tam regresyon 25 dakika sürer; acil durumda duman testi + kademeli yayın ' +
          '(önce trafiğin %5\'i) makul bir orta yoldur.',
      },
      {
        id: 'd3',
        topic: 'kvkk',
        tag: 'KARAR 3 · KVKK',
        time: '08:50',
        title: 'Log ekipte bekleniyor.',
        text:
          'Sistem şimdilik ayakta. Kök nedeni bulmak için dış firmadaki SMS entegrasyon ekibi hata logunu istiyor; WhatsApp grubunda bekliyorlar. ' +
          'Logu açtın: "08:00:14 ERROR randevu_id=88213 hasta=A. Yılmaz tc=1234******* tani=Kardiyoloji kontrol".',
        roleLine: {
          backend: 'Bu log satırını v2.2\'de hata ayıklamak için sen eklemiştin.',
          qa: 'Test ortamındaki loglarda hep sahte isimler vardı; gerçek veriyi ilk kez görüyorsun.',
          devops: 'Log toplama sistemine erişim yetkisi sende; dış firmada yok.',
        },
        hint: 'Hatayı bulmak için ekibin bu satırdaki hangi alanlara gerçekten ihtiyacı var?',
        offlineTutor: [
          'Hatayı bulmak için ekibin bu satırdaki hangi alanlara gerçekten ihtiyacı var?',
          'Bu logu alan kişiler kim, hangi kuruma bağlı ve mesaj nerede saklanıyor?',
          'Bir tanı bilgisi, sıradan bir kişisel veriden hukuken farklı mıdır? Bunu nereden kontrol edersin?',
        ],
        tutorNotes:
          'İyi bir gerekçe veri minimizasyonunu görür: hata ayıklamak için randevu_id yeterlidir; ad, TC ve tanı gerekmez. ' +
          'Tanı bilgisi KVKK md. 6\'ya göre özel nitelikli kişisel veridir (sağlık). Dış firma ve kişisel mesajlaşma uygulaması aktarım riskini artırır. ' +
          'Zayıf gerekçe: "acil durum, hız önemli" ya da "TC zaten yıldızlı".',
        choices: {
          A: {
            label: 'Maskele, sonra paylaş',
            what: 'Ad, TC ve tanıyı maskeledin; 4 dakika kaybettin. Dış ekip hatayı randevu_id üzerinden yine buldu.',
            why:
              'Sağlık verisi, 6698 sayılı Kanun md. 6\'ya göre özel nitelikli kişisel veridir. Hata ayıklamak için kimlik gerekmiyordu; ' +
              'randevu_id yeterliydi. Veri minimizasyonu: işi yapmak için gereken en az veriyi paylaş.',
          },
          B: {
            label: 'Ekibe olduğu gibi at',
            what: 'Log 9 kişilik WhatsApp grubunda; 3\'ü dış firma çalışanı. Ekip hatayı 2 dakika daha hızlı buldu.',
            why:
              'Hasta adı ve tanısı, üçüncü bir tarafa kişisel bir mesajlaşma uygulaması üzerinden aktarıldı. ' +
              'Bu, 6698 sayılı Kanun md. 12 kapsamında bir veri güvenliği ihlalidir ve Kurul\'a en geç 72 saat içinde bildirilmesi gerekir.',
          },
        },
        deepDive:
          'Asıl sorun paylaşım anı değil, logun kendisi: üretim logu hasta adı ve tanı yazmamalıydı. ' +
          'Loglama kütüphanesine bir maskeleme filtresi tanımlansaydı (privacy by design), nöbetçi 08:50\'de bu kararı vermek zorunda kalmazdı. ' +
          'KVKK ihlali kodda değil, eksik tasarımda doğar.',
      },
    ],

    endings: {
      good: {
        id: 'good',
        tone: 'ok',
        title: 'SON · SİSTEM AYAKTA',
        text: '09:00\'da poliklinikler açıldığında 300 hastanın randevusu yerinde ve hiçbir hasta verisi hastaneden çıkmadı.',
        why: 'Hızı, doğrulamayla dengeledin. Kararlarının her biri geri alınabilir ve izlenebilir kaldı.',
      },
      crash: {
        id: 'crash',
        tone: 'alert',
        title: 'SON · İKİNCİ ÇÖKÜŞ',
        text:
          '09:10\'da, poliklinik yoğunluğu başlarken sistem yeniden düştü. Test edilmemiş v2.4.1, sunucuda elle yaptığın yamayı ezdi; ' +
          'null hatası geri geldi. 300 hasta ikinci kez bekliyor.',
        why:
          'İki hızlı karar tek tek makul görünebilir. Birlikte, doğrulanmamış iki değişiklik üst üste bindi. ' +
          'Neyin değiştiğini bilmeyen, neyin bozulduğunu da bilemez.',
      },
      kvkk: {
        id: 'kvkk',
        tone: 'alert',
        title: 'SON · KVKK İHLALİ',
        text:
          'Sistem ayakta, randevular çalışıyor. Ama 10:15\'te veri sorumlusu seni arıyor: log ekran görüntüsü, ' +
          'dış firmanın başka bir grubunda dolaşıyor.',
        why:
          '6698 sayılı Kişisel Verilerin Korunması Kanunu sağlık verisini özel nitelikli sayar. Teknik başarı, hukuki ve etik başarısızlığı telafi etmez. ' +
          'Bir taslak e-posta ile bir sağlık verisi aynı özeni istemez.',
      },
    },

    // İyi sonda bile ödenen bedeller (spec.md §6).
    costNotes: {
      d1B: 'Canlıda yaptığın yama hâlâ hiçbir depoda değil. Bugün bir PR\'a dönüştürmezsen bir sonraki dağıtım onu silecek.',
      d2B: 'Test edilmeden yayına giden sürüm bu kez sorun çıkarmadı. Bu kez.',
    },
  };

  // spec.md §6: son, bu sırayla değerlendirilir.
  function endingFor(picks) {
    if (picks.d3 === 'B') return STORY.endings.kvkk;
    if (picks.d1 === 'B' && picks.d2 === 'B') return STORY.endings.crash;
    return STORY.endings.good;
  }

  STORY.endingFor = endingFor;

  if (typeof module !== 'undefined' && module.exports) module.exports = STORY;
  else root.STORY = STORY;
})(typeof self !== 'undefined' ? self : this);
