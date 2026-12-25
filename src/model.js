// Riskli seçim modeli: model.onnx'i tarayıcıda çalıştırır (spec.md §10-§14).
// Model yüklenemezse tahmin() null döner ve oyun v1 davranışıyla sürer.
(function (root) {
  const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
  // Sürüm kaynağı. Rollback: bu satırı önceki commit'in URL'sine çevir (RELEASE.md).
  const KAYNAK = 'model/';

  let hazir = null;

  function ortYukle() {
    if (root.ort) return Promise.resolve(root.ort);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = ORT + 'ort.wasm.min.js';
      s.onload = () => resolve(root.ort);
      s.onerror = () => reject(new Error('onnxruntime-web yüklenemedi'));
      document.head.append(s);
    });
  }

  async function getir(ad) {
    const r = await fetch(KAYNAK + ad);
    if (!r.ok) throw new Error(`${ad}: HTTP ${r.status}`);
    return r;
  }

  function yukle() {
    hazir ??= (async () => {
      const [ort, config, bayt] = await Promise.all([
        ortYukle(),
        getir('config.json').then((r) => r.json()),
        getir('model.onnx').then((r) => r.arrayBuffer()),
      ]);
      ort.env.wasm.wasmPaths = ORT;
      ort.env.wasm.numThreads = 1;
      const oturum = await ort.InferenceSession.create(new Uint8Array(bayt), { executionProviders: ['wasm'] });
      return { ort, config, oturum };
    })().catch((err) => { console.warn('Model kapalı, v1 davranışı:', err); return null; });
    return hazir;
  }

  // Dönüş: { p, riskli } ya da model yoksa null.
  async function tahmin(girdi) {
    const m = await yukle();
    if (!m) return null;
    try {
      const x = Float32Array.from(m.config.features, (o) => girdi[o.name]);
      if (x.some(Number.isNaN)) throw new Error('eksik girdi');
      const cikti = await m.oturum.run({ input: new m.ort.Tensor('float32', x, [1, x.length]) });
      const p = cikti.probabilities.data[1];
      return { p, riskli: p >= m.config.decision_threshold };
    } catch (err) {
      console.warn('Tahmin yapılamadı, v1 davranışı:', err);
      return null;
    }
  }

  root.MODEL = { KAYNAK, yukle, tahmin };
})(self);
