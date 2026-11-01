"""Riskli seçim modeli: veri → eval kapısı → model.onnx + config.json + model kartı.

    python train.py

Eşikler spec.md §11'den okunur. Kapı geçilmezse metrikler config.json'a yazılır, model.onnx üretilmez
ve betik hata koduyla durur. Taban: huggingface-hello-web/hf_cli.py (cmd_train, onnx_aktar).
"""
import argparse
import csv
import json
import re
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
import sklearn
from skl2onnx import to_onnx
from skl2onnx.common.data_types import FloatTensorType
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, roc_auc_score
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

BURASI = Path(__file__).resolve().parent
SEED = 13
KAT = 5
EN_AZ_GERCEK_OTURUM = 15
ONNX_TOLERANS = 1e-4

OZELLIKLER = [
    ("sahne_no", "Kararın sırası"),
    ("seviye", "Seviye (0, 1, 2)"),
    ("hedef_eslesiyor", "Hedef bu kararla eşleşiyor mu"),
    ("onceki_karar_suresi_sn", "Önceki kararın süresi (sn)"),
    ("onceki_riskli_sayisi", "Önceki B seçimi sayısı"),
    ("onceki_tutor_sayisi", "Önceki tutor mesajı sayısı"),
]
ADLAR = [ad for ad, _ in OZELLIKLER]
HEDEF = "riskli_secim"


def esikleri_oku(spec):
    metin = spec.read_text(encoding="utf-8")
    esikler = {}
    for ad in ("kabul_auc", "karar_esigi"):
        m = re.search(rf"^{ad}: ([0-9.]+)\s*$", metin, re.M)
        if not m:
            sys.exit(f"✗ spec.md içinde {ad} bulunamadı")
        esikler[ad] = float(m.group(1))
    return esikler


def veriyi_oku(yol, en_az_gercek):
    with open(yol, newline="", encoding="utf-8") as f:
        satirlar = list(csv.DictReader(f))
    if {s["kaynak"] for s in satirlar} - {"gercek", "sentetik"}:
        sys.exit("✗ kaynak sütununda gercek ve sentetik dışında değer var")
    gercek = len({s["oturum"] for s in satirlar if s["kaynak"] == "gercek"})
    if not satirlar:
        sys.exit("✗ data/oturumlar.csv boş (bkz. data/SOZLUK.md)")
    if gercek < en_az_gercek:
        print(f"! {gercek} gerçek oturum var, ödevin alt sınırı {en_az_gercek}. Model kartına yazılır; puan kaybı olabilir.")
    # B'yi oyuncu seçmediyse etiket oyuncunun davranışını anlatmaz (spec.md §10).
    satirlar = [s for s in satirlar if s["sure_doldu"] == "0"]
    X = np.array([[float(s[ad]) for ad in ADLAR] for s in satirlar], dtype=np.float64).reshape(-1, len(ADLAR))
    y = np.array([int(s[HEDEF]) for s in satirlar], dtype=int)
    gruplar = np.array([s["oturum"] for s in satirlar])
    return X, y, gruplar, gercek


def yeni_model():
    return Pipeline([("olcek", StandardScaler()), ("lr", LogisticRegression(random_state=SEED))])


def capraz_dogrula(X, y, gruplar):
    """Oturum bazlı çapraz doğrulama: bir oturumun satırları iki tarafa bölünmez."""
    if len(set(gruplar)) < KAT or len(set(y)) < 2:
        sys.exit(f"✗ Çapraz doğrulama için en az {KAT} oturum ve iki sınıf gerekiyor")
    kat = StratifiedGroupKFold(n_splits=KAT, shuffle=True, random_state=SEED)
    auclar, dogruluklar = [], []
    for egitim, test in kat.split(X, y, gruplar):
        if len(set(y[test])) < 2 or len(set(y[egitim])) < 2:
            sys.exit("✗ Bir katta tek sınıf kaldı, AUC hesaplanamıyor; daha çok oturum gerekiyor")
        model = yeni_model().fit(X[egitim], y[egitim])
        auclar.append(roc_auc_score(y[test], model.predict_proba(X[test])[:, 1]))
        dogruluklar.append(accuracy_score(y[test], model.predict(X[test])))
    return {
        "auc_ortalama": round(float(np.mean(auclar)), 4),
        "auc_std": round(float(np.std(auclar)), 4),
        "accuracy_ortalama": round(float(np.mean(dogruluklar)), 4),
    }


def onnx_aktar(model, X, yol):
    onx = to_onnx(model, initial_types=[("input", FloatTensorType([None, X.shape[1]]))],
                  options={id(model): {"zipmap": False}}, target_opset=17)
    yol.write_bytes(onx.SerializeToString())
    oturum = ort.InferenceSession(str(yol), providers=["CPUExecutionProvider"])
    p_onnx = oturum.run(["probabilities"], {"input": X.astype(np.float32)})[0]
    fark = float(np.abs(p_onnx - model.predict_proba(X)).max())
    if fark > ONNX_TOLERANS:
        yol.unlink()
        sys.exit(f"✗ ONNX çıktısı sklearn'den sapıyor (maks fark {fark:.2e})")
    return fark


def model_karti(c):
    m = c["metrics"]
    ozellik = "\n".join(f"- `{o['name']}`: {o['label']}" for o in c["features"])
    return f"""---
library_name: sklearn
tags:
- onnx
- tabular-classification
pipeline_tag: tabular-classification
---

# {c["title"]}

{c["description"]}

## Amaç

Oyuncunun bir sonraki kararda riskli seçeneği (B) seçme olasılığını, karar ekranı açılırken tahmin eder.
Olasılık {c["decision_threshold"]} ya da üstündeyse oyunda tutor kendiliğinden açılır ve süre baskısı kalkar.

## Veri

{m["oturum"]} oturum ({m["gercek_oturum"]} gerçek), {m["satir"]} satır, riskli seçim oranı {m["riskli_orani"]}.
Süre dolduğu için oyunun uyguladığı B seçimleri eğitime alınmadı. Kişisel veri yok; oturum kimlikleri rastgele.
{"**Veri sentetiktir:** `scripts/sentetik.py` kuralıyla üretildi. Metrikler modelin bu kuralı ne kadar geri öğrendiğini gösterir, gerçek oyuncu davranışını değil." if m["gercek_oturum"] == 0 else ""}

## Girdiler (sıra önemlidir)

{ozellik}

## Metrikler

Oturum bazlı {KAT} katlı çapraz doğrulama, kabul eşiği AUC ≥ {c["acceptance_threshold"]}:

| metrik | değer |
|---|---|
| AUC (ortalama) | {m["auc_ortalama"]} |
| AUC (std) | {m["auc_std"]} |
| Doğruluk (ortalama) | {m["accuracy_ortalama"]} |

## Sınırlar

- Yalnızca bu oyun için bir eğitim demosudur; insanları değerlendirmek için kullanılmaz.
- Metriğin belirsizliği örneklemle sınırlıdır (bkz. AUC std).
- Model açıkken oyuncu davranışı değişebilir; eğitim verisinde model yoktu.
- Tarayıcıda çalıştığı için model dosyası herkes tarafından indirilebilir.

## Sözleşme

- `model.onnx`: girdi `input` float32 `[n, {len(c["features"])}]` (sıra = `config.features`), çıktı `probabilities` float32 `[n, 2]` (sıra = `config.classes`).
- Eğitim: scikit-learn {c["sklearn_version"]}, Python {c["python_version"]}, tohum {c["seed"]}.
"""


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--veri", type=Path, default=BURASI / "data" / "oturumlar.csv")
    p.add_argument("--cikti", type=Path, default=BURASI / "model")
    p.add_argument("--en-az-gercek", type=int, default=EN_AZ_GERCEK_OTURUM)
    a = p.parse_args()

    esik = esikleri_oku(BURASI / "spec.md")
    X, y, gruplar, gercek = veriyi_oku(a.veri, a.en_az_gercek)
    metrikler = capraz_dogrula(X, y, gruplar)
    metrikler.update({
        "oturum": len(set(gruplar)),
        "gercek_oturum": gercek,
        "satir": len(y),
        "riskli_orani": round(float(y.mean()), 4),
    })

    config = {
        "title": "The Primer v2: riskli seçim",
        "description": "Küçük lojistik regresyon. Yalnızca bu eğitim oyunu içindir; kişileri değerlendirmek için kullanılmaz.",
        "target": HEDEF,
        "classes": ["0", "1"],
        "class_labels": {"0": "riskli seçim değil", "1": "riskli seçim"},
        "features": [{"name": ad, "label": etiket, "example": float(X[0, i])} for i, (ad, etiket) in enumerate(OZELLIKLER)],
        "metrics": metrikler,
        "acceptance_threshold": esik["kabul_auc"],
        "decision_threshold": esik["karar_esigi"],
        "seed": SEED,
        "sklearn_version": sklearn.__version__,
        "python_version": f"{sys.version_info.major}.{sys.version_info.minor}",
    }
    a.cikti.mkdir(parents=True, exist_ok=True)
    (a.cikti / "config.json").write_text(json.dumps(config, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Metrikler: {metrikler}")

    onnx_yol = a.cikti / "model.onnx"
    if metrikler["auc_ortalama"] < esik["kabul_auc"]:
        onnx_yol.unlink(missing_ok=True)  # eski sürüm yanlışlıkla yayınlanmasın
        sys.exit(f"✗ Eval kapısı geçilmedi: AUC {metrikler['auc_ortalama']} < {esik['kabul_auc']}. model.onnx üretilmedi.")

    model = yeni_model().fit(X, y)
    fark = onnx_aktar(model, X, onnx_yol)
    metrikler["onnx_sklearn_maks_fark"] = float(f"{fark:.2e}")
    (a.cikti / "config.json").write_text(json.dumps(config, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (a.cikti / "README.md").write_text(model_karti(config), encoding="utf-8")
    print(f"✓ Kapı geçildi: AUC {metrikler['auc_ortalama']} ≥ {esik['kabul_auc']}; ONNX farkı {fark:.1e} → {a.cikti}")


if __name__ == "__main__":
    main()
