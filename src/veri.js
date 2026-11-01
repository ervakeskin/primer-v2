// Veri toplama: her karar bir satır (spec.md §10, data/SOZLUK.md). Yalnızca ?veri=1 ile açılır.
// Girdiler karar verilmeden önce bilinen değerlerdir; model o anda çalışacak.
(function (root) {
  const COLUMNS = [
    'oturum', 'sahne_no', 'seviye', 'hedef_eslesiyor',
    'onceki_karar_suresi_sn', 'onceki_riskli_sayisi', 'onceki_tutor_sayisi',
    'sure_doldu', 'riskli_secim', 'kaynak',
  ];
  const SEVIYE = { new: 0, mid: 1, pro: 2 };

  function newSessionId(cryptoImpl) {
    const bytes = cryptoImpl.getRandomValues(new Uint8Array(4));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  function newSession(cryptoImpl) {
    return { oturum: newSessionId(cryptoImpl), rows: [], oncekiSure: 0, riskli: 0, tutor: 0 };
  }

  // Bir karar bitince çağrılır: satırı önceki durumla yazar, sonra durumu günceller.
  function addDecision(session, { sahneNo, level, goal, topic, secim, sureDoldu, sureSn, tutorSayisi }) {
    session.rows.push({
      oturum: session.oturum,
      sahne_no: sahneNo,
      seviye: SEVIYE[level],
      hedef_eslesiyor: goal === topic ? 1 : 0,
      onceki_karar_suresi_sn: session.oncekiSure,
      onceki_riskli_sayisi: session.riskli,
      onceki_tutor_sayisi: session.tutor,
      sure_doldu: sureDoldu ? 1 : 0,
      riskli_secim: secim === 'B' ? 1 : 0,
      kaynak: 'gercek',
    });
    session.oncekiSure = Math.round(sureSn * 10) / 10;
    if (secim === 'B') session.riskli += 1;
    session.tutor += tutorSayisi;
  }

  function toCsv(rows) {
    return [COLUMNS.join(','), ...rows.map((r) => COLUMNS.map((c) => r[c]).join(','))].join('\n') + '\n';
  }

  const VERI = { COLUMNS, newSession, addDecision, toCsv };

  if (typeof module !== 'undefined' && module.exports) module.exports = VERI;
  else root.VERI = VERI;
})(typeof self !== 'undefined' ? self : this);
