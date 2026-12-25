// SE Primer — durum makinesi (spec.md §7) ve ekranlar.
// Ekranlar: profile → intro → decision ⇄ result (×3) → ending → profile
(function () {
  const S = window.STORY;
  const T = window.TUTOR;
  const V = window.VERI;
  const M = window.MODEL;
  const app = document.getElementById('app');
  const KEY_STORE = 'primer.geminiKey';
  const VERI_MODU = new URLSearchParams(location.search).get('veri') === '1';

  let state;
  let timerId = null;
  // Tamamlanan oturumların satırları. Yalnızca bellekte; sayfa yenilenirse gider (spec.md §4).
  const toplanan = [];
  let oturum = null;
  let kararBasladi = 0;
  let tutorSayisi = 0;
  const SEVIYE = { new: 0, mid: 1, pro: 2 };
  // Tahmin bundan geç gelirse ekran oyuncunun önünde değişmesin; v1 davranışı sürer.
  const GEC_KALMA_MS = 3000;

  function reset() {
    stopTimer();
    oturum = VERI_MODU ? V.newSession(crypto) : null;
    state = {
      screen: 'profile',
      profile: { level: null, role: null, goal: null },
      idx: 0,
      picks: {},
      timedOut: {},
      remaining: S.timerSeconds,
      tutor: { open: false, history: [], busy: false, turn: 0 },
      gecmis: { sure: 0, riskli: 0, tutor: 0 },
      model: null,
    };
    render();
  }

  // ---------- yardımcılar ----------

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'cy') n.dataset.cy = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) n.append(kid);
    return n;
  }

  function getKey() {
    if (window.PRIMER_CONFIG && window.PRIMER_CONFIG.apiKey) return window.PRIMER_CONFIG.apiKey;
    try { return localStorage.getItem(KEY_STORE) || ''; } catch { return ''; }
  }

  function decision() { return S.decisions[state.idx]; }

  function progress() {
    return el('div', { class: 'progress', 'aria-label': `Karar ${state.idx + 1} / ${S.decisions.length}` },
      S.decisions.map((_, i) => el('i', { class: i <= state.idx ? 'on' : '' })));
  }

  // ---------- zamanlayıcı (yalnızca "Deneyimliyim") ----------

  function startTimer() {
    stopTimer();
    timerId = setInterval(() => {
      state.remaining -= 1;
      if (state.remaining <= 0) {
        stopTimer();
        // spec.md K2: süre biterse riskli seçenek (B) uygulanır.
        choose('B', true);
      } else {
        updateTimer();
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  function updateTimer() {
    const bar = app.querySelector('[data-cy=timer] .bar i');
    const txt = app.querySelector('[data-cy=timer-text]');
    if (bar) bar.style.width = `${(state.remaining / S.timerSeconds) * 100}%`;
    if (txt) txt.textContent = `${state.remaining} sn`;
  }

  // ---------- geçişler ----------

  function go(screen) {
    state.screen = screen;
    state.remaining = S.timerSeconds;
    state.tutor = { open: false, history: [], busy: false, turn: 0 };
    render();
    window.scrollTo(0, 0);
  }

  function choose(letter, timedOut = false) {
    stopTimer();
    const d = decision();
    state.picks[d.id] = letter;
    state.timedOut[d.id] = timedOut;
    const sureSn = (performance.now() - kararBasladi) / 1000;
    state.gecmis.sure = Math.round(sureSn * 10) / 10;
    state.gecmis.riskli += letter === 'B' ? 1 : 0;
    state.gecmis.tutor += tutorSayisi;
    if (oturum) {
      V.addDecision(oturum, {
        sahneNo: state.idx + 1,
        level: state.profile.level,
        goal: state.profile.goal,
        topic: d.topic,
        secim: letter,
        sureDoldu: timedOut,
        sureSn,
        tutorSayisi,
      });
    }
    go('result');
  }

  function next() {
    if (state.idx < S.decisions.length - 1) {
      state.idx += 1;
      startDecision();
    } else {
      if (oturum) toplanan.push(...oturum.rows);
      go('ending');
    }
  }

  function startDecision() {
    kararBasladi = performance.now();
    tutorSayisi = 0;
    state.model = null;
    go('decision');
    // Veri toplarken model kapalı: kararı oyuncunun davranışını değiştirir (spec.md §15).
    if (!VERI_MODU) modeleSor();
  }

  // Girdiler karardan önce bilinen değerler; sıra config.features'tan gelir (spec.md §10).
  async function modeleSor() {
    const s = state;
    const idx = s.idx;
    const basladi = kararBasladi;
    const sonuc = await M.tahmin({
      sahne_no: idx + 1,
      seviye: SEVIYE[s.profile.level],
      hedef_eslesiyor: s.profile.goal === decision().topic ? 1 : 0,
      onceki_karar_suresi_sn: s.gecmis.sure,
      onceki_riskli_sayisi: s.gecmis.riskli,
      onceki_tutor_sayisi: s.gecmis.tutor,
    });
    if (!sonuc || state !== s || s.screen !== 'decision' || s.idx !== idx) return;
    if (performance.now() - basladi > GEC_KALMA_MS) return;
    s.model = sonuc;
    const alan = app.querySelector('[data-cy=p]');
    if (alan) alan.textContent = sonuc.p.toFixed(6);
    if (!sonuc.riskli || s.tutor.open) return;
    // K7 ve K9: süre baskısı kalkar, tutor kendiliğinden bir soru sorar; doğru seçeneği söylemez.
    stopTimer();
    s.tutor.open = true;
    s.tutor.otomatik = true;
    s.tutor.history.push({ role: 'model', text: T.offlineReply(decision(), 0), otomatik: true });
    render();
  }

  function downloadCsv() {
    const url = URL.createObjectURL(new Blob([V.toCsv(toplanan)], { type: 'text/csv;charset=utf-8' }));
    const a = el('a', { href: url, download: 'oturumlar-indirilen.csv' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- ekranlar ----------

  function profileScreen() {
    const p = state.profile;
    const ready = p.level && p.role && p.goal;
    return el('section', {},
      el('div', { class: 'tag' }, 'YZM301 · SE PRIMER'),
      el('h1', {}, 'Pazartesi 08:00'),
      el('p', { class: 'sub' }, 'Oynanan bir yazılım mühendisliği kitabı. Kararı sen verirsin, kitap sonucunu gösterir.'),
      S.profile.map((q) => [
        el('p', { class: 'q' }, q.question),
        el('div', { class: 'chips', role: 'group', 'aria-label': q.question },
          q.options.map((o) => el('button', {
            class: 'chip', type: 'button', cy: `opt-${q.key}-${o.id}`,
            'aria-pressed': String(p[q.key] === o.id),
            onclick: () => { p[q.key] = o.id; render(); },
          }, o.label))),
      ]),
      el('button', { class: 'btn', cy: 'profile-start', disabled: !ready, onclick: () => go('intro') }, 'Nöbeti devral'),
      el('div', { class: 'foot' },
        getKey() ? 'Tutor: Gemini bağlı. ' : 'Tutor: çevrimdışı mod. ',
        el('button', { class: 'linkbtn', cy: 'tutor-settings', onclick: askKey }, 'Tutor anahtarı')),
    );
  }

  function askKey() {
    const v = window.prompt('Gemini API anahtarı (yalnızca bu tarayıcıda saklanır). Boş bırakırsan tutor çevrimdışı çalışır.', getKey());
    if (v === null) return;
    try {
      if (v.trim()) localStorage.setItem(KEY_STORE, v.trim());
      else localStorage.removeItem(KEY_STORE);
    } catch { /* depolama kapalıysa anahtar oturumluk kalmaz; çevrimdışı tutor devam eder */ }
    render();
  }

  function introScreen() {
    const i = S.intro;
    return el('section', {},
      el('div', { class: 'tag' }, i.tag),
      el('h2', { cy: 'scene-title' }, i.title),
      el('div', { class: 'card scene', cy: 'scene-text' },
        el('p', {}, i.text),
        el('p', { class: 'role-line', cy: 'role-line' }, i.roleLine[state.profile.role])),
      el('button', { class: 'btn', cy: 'next', onclick: startDecision }, 'Başla'),
    );
  }

  function decisionScreen() {
    const d = decision();
    const lvl = state.profile.level;
    return el('section', {},
      progress(),
      lvl === 'pro' && !(state.model && state.model.riskli) && el('div', { class: 'timer', cy: 'timer', role: 'timer' },
        el('div', { class: 'tag' }, el('span', {}, 'SÜRE'), el('span', { cy: 'timer-text' }, `${state.remaining} sn`)),
        el('div', { class: 'bar' }, el('i', { style: `width:${(state.remaining / S.timerSeconds) * 100}%` }))),
      el('div', { class: 'tag' }, el('span', {}, d.tag), el('span', {}, d.time)),
      el('h2', { cy: 'scene-title' }, d.title),
      el('div', { class: 'card scene', cy: 'scene-text' },
        el('p', {}, d.text),
        el('p', { class: 'role-line', cy: 'role-line' }, d.roleLine[state.profile.role])),
      lvl === 'new' && el('div', { class: 'card hint', cy: 'hint-card' }, el('strong', {}, 'İpucu'), d.hint),
      ['A', 'B'].map((k) => el('button', { class: 'choice', cy: `choice-${k}`, onclick: () => choose(k) },
        el('b', {}, k), el('span', {}, d.choices[k].label))),
      el('button', { class: 'fab', cy: 'tutor-open', 'aria-label': 'Tutor\'a sor', onclick: openTutor }, 'Tutor\'a sor'),
      state.tutor.open && tutorSheet(),
      el('div', { class: 'foot' }, 'Model · riskli seçim olasılığı: ',
        el('code', { cy: 'p' }, state.model ? state.model.p.toFixed(6) : '–')),
    );
  }

  function resultScreen() {
    const d = decision();
    const k = state.picks[d.id];
    const c = d.choices[k];
    return el('section', {},
      progress(),
      el('div', { class: 'tag' }, el('span', {}, d.tag), el('span', {}, `Seçimin: ${k}`)),
      el('h2', { cy: 'scene-title' }, c.label),
      state.timedOut[d.id] && el('p', {}, el('span', { class: 'badge', cy: 'timeout-badge' }, 'SÜRE DOLDU'),
        ' Karar vermemek de bir karardır: ekip beklemedi.'),
      el('div', { class: 'card what', cy: 'result-what' }, el('span', { class: 'label' }, 'Ne oldu'), c.what),
      el('div', { class: 'card why', cy: 'result-why' }, el('span', { class: 'label' }, 'Neden oldu'), c.why),
      d.topic === state.profile.goal &&
        el('div', { class: 'card deep', cy: 'deep-dive' }, el('span', { class: 'label' }, 'Derine in'), d.deepDive),
      el('button', { class: 'btn', cy: 'next', onclick: next },
        state.idx < S.decisions.length - 1 ? 'Devam' : 'Sonu gör'),
    );
  }

  function endingScreen() {
    const e = S.endingFor(state.picks);
    const notes = [];
    if (e.id === 'good') {
      if (state.picks.d1 === 'B') notes.push(S.costNotes.d1B);
      if (state.picks.d2 === 'B') notes.push(S.costNotes.d2B);
    }
    return el('section', { cy: `ending-${e.id}` },
      el('div', { class: 'tag' }, 'SON'),
      el('h2', { class: `ending-title ${e.tone}`, cy: 'ending-title' }, e.title),
      el('div', { class: 'card scene' }, el('p', {}, e.text), el('p', { class: 'sub', style: 'margin:0' }, e.why)),
      notes.length > 0 && el('div', { class: 'card deep', cy: 'cost-notes' },
        el('span', { class: 'label' }, 'Bedeli'), notes.map((n) => el('p', {}, n))),
      el('div', { class: 'card' },
        el('span', { class: 'label' }, 'Kararların'),
        el('ol', { class: 'timeline', cy: 'timeline' },
          S.decisions.map((d) => el('li', {},
            el('time', {}, d.time),
            el('span', {}, `${d.tag.split(' · ')[1]}: ${d.choices[state.picks[d.id]].label}`,
              state.timedOut[d.id] ? ' (süre doldu)' : ''))))),
      el('button', { class: 'btn', cy: 'restart', onclick: reset }, 'Baştan oyna'),
      VERI_MODU && el('div', { class: 'card', cy: 'veri-paneli' },
        el('span', { class: 'label' }, 'Veri toplama'),
        el('p', { class: 'sub', style: 'margin:0' },
          `${toplanan.length / S.decisions.length} oturum bu sekmede bekliyor. Ad, e-posta ya da cihaz kimliği yok; sayfayı yenilersen silinir.`),
        el('button', { class: 'linkbtn', cy: 'veri-indir', onclick: downloadCsv }, 'CSV indir')),
    );
  }

  // ---------- tutor ----------

  function openTutor() { state.tutor.open = true; state.tutor.otomatik = false; render(); focusTutor(); }
  function closeTutor() { state.tutor.open = false; render(); }
  function focusTutor() { const i = app.querySelector('[data-cy=tutor-input]'); if (i) i.focus(); }

  function tutorSheet() {
    const t = state.tutor;
    const send = (e) => {
      e.preventDefault();
      const input = app.querySelector('[data-cy=tutor-input]');
      const text = input.value.trim();
      if (!text || t.busy) return;
      askTutor(text);
    };
    // Modelin açtığı tutor akışın içinde durur; seçenekleri örtmez, kararı oyuncu verir.
    return el('div', {},
      !t.otomatik && el('div', { class: 'sheet-backdrop', onclick: closeTutor }),
      el('div', { class: t.otomatik ? 'sheet otomatik' : 'sheet', role: 'dialog', 'aria-label': 'Tutor', cy: 'tutor-sheet' },
        el('header', {},
          el('strong', {}, 'Tutor'),
          el('button', { cy: 'tutor-close', 'aria-label': 'Kapat', onclick: closeTutor }, '×')),
        el('div', { class: 'msgs' },
          t.history.length === 0 && el('div', { class: 'msg model' },
            'Ne düşünüyorsun? Hangi seçeneğe yöneldiğini ve nedenini yaz; ben cevabı söylemem, birlikte düşünürüz.'),
          t.history.map((m) => el('div', { class: `msg ${m.role}`, cy: m.role === 'model' ? 'tutor-reply' : 'tutor-msg' },
            m.text,
            m.offline && el('small', { cy: 'tutor-offline' }, 'çevrimdışı tutor'),
            m.error && el('small', {}, 'Gemini\'ye ulaşılamadı, çevrimdışı tutor yanıtladı'))),
          t.busy && el('div', { class: 'msg model', cy: 'tutor-typing' }, '…')),
        el('form', { class: 'composer', onsubmit: send },
          el('input', { cy: 'tutor-input', placeholder: 'Düşünceni yaz…', autocomplete: 'off', 'aria-label': 'Tutor\'a mesaj' }),
          el('button', { cy: 'tutor-send', type: 'submit', disabled: t.busy }, 'Gönder'))));
  }

  async function askTutor(text) {
    const t = state.tutor;
    const d = decision();
    t.history.push({ role: 'user', text });
    tutorSayisi += 1;
    t.busy = true;
    render();
    const key = getKey();
    let reply;
    if (key) {
      try {
        const history = t.history.filter((m) => !m.otomatik).map(({ role, text }) => ({ role, text }));
        reply = { role: 'model', text: await T.askGemini({ apiKey: key, decision: d, history }) };
      } catch (err) {
        console.warn('Tutor:', err);
        reply = { role: 'model', text: T.offlineReply(d, t.turn), offline: true, error: true };
      }
    } else {
      reply = { role: 'model', text: T.offlineReply(d, t.turn), offline: true };
    }
    // Kullanıcı bu sırada karar verip ekrandan çıktıysa yanıtı bırak.
    if (state.tutor !== t) return;
    t.turn += 1;
    t.history.push(reply);
    t.busy = false;
    render();
    const msgs = app.querySelector('.msgs');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
    focusTutor();
  }

  // ---------- render ----------

  const screens = { profile: profileScreen, intro: introScreen, decision: decisionScreen, result: resultScreen, ending: endingScreen };

  function render() {
    const wasDecision = app.dataset.screen === 'decision' && app.dataset.idx === String(state.idx);
    app.replaceChildren(screens[state.screen]());
    app.dataset.screen = state.screen;
    app.dataset.idx = String(state.idx);
    // Zamanlayıcı yalnızca karar ekranına ilk girişte başlar; tutor açıp kapamak onu sıfırlamaz.
    if (state.screen === 'decision' && state.profile.level === 'pro' && !wasDecision) startTimer();
  }

  // Parite testi: ?girdi={...} verilen girdiyi modele sorar ve olasılığı [data-cy=p]'ye yazar.
  async function pariteEkrani(girdi) {
    const alan = el('code', { cy: 'p' }, '…');
    app.replaceChildren(el('section', {}, el('h2', {}, 'Model çıktısı'), alan));
    const sonuc = await M.tahmin(girdi);
    alan.textContent = sonuc ? sonuc.p.toFixed(6) : 'model yok';
  }

  const girdi = new URLSearchParams(location.search).get('girdi');
  if (girdi) {
    pariteEkrani(JSON.parse(girdi));
  } else {
    if (!VERI_MODU) M.yukle();
    reset();
  }
})();
