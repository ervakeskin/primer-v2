"""Python kâhini: 5 referans girdi için beklenen olasılığı tests/parite.json'a yazar.

    python tests/parite.py --commit <hf-commit>     → parite.json üretir
    python tests/parite.py --kontrol                → model.onnx hâlâ aynı sayıları veriyor mu

Girdiler float32'dir; tarayıcıdaki tüketici de aynı türü kullanır. Cypress bu dosyayı okur (spec.md §14).
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort

BURASI = Path(__file__).resolve().parent
TOLERANS = 1e-4

# Elle seçildi: üç sahne, üç seviye, süre ve geçmiş için uç değerler. Sıra config.features'la eşlenir.
REFERANS = [
    {"sahne_no": 1, "seviye": 0, "hedef_eslesiyor": 1, "onceki_karar_suresi_sn": 0, "onceki_riskli_sayisi": 0, "onceki_tutor_sayisi": 0},
    {"sahne_no": 2, "seviye": 1, "hedef_eslesiyor": 0, "onceki_karar_suresi_sn": 12.5, "onceki_riskli_sayisi": 1, "onceki_tutor_sayisi": 0},
    {"sahne_no": 2, "seviye": 2, "hedef_eslesiyor": 1, "onceki_karar_suresi_sn": 59, "onceki_riskli_sayisi": 0, "onceki_tutor_sayisi": 3},
    {"sahne_no": 3, "seviye": 0, "hedef_eslesiyor": 0, "onceki_karar_suresi_sn": 41.5, "onceki_riskli_sayisi": 2, "onceki_tutor_sayisi": 1},
    {"sahne_no": 3, "seviye": 2, "hedef_eslesiyor": 1, "onceki_karar_suresi_sn": 3.2, "onceki_riskli_sayisi": 2, "onceki_tutor_sayisi": 0},
]


def olasiliklar(model_dir):
    config = json.loads((model_dir / "config.json").read_text(encoding="utf-8"))
    yol = model_dir / "model.onnx"
    if not yol.exists():
        sys.exit("✗ model.onnx yok. Önce: python train.py")
    oturum = ort.InferenceSession(str(yol), providers=["CPUExecutionProvider"])
    adlar = [o["name"] for o in config["features"]]
    x = np.array([[g[ad] for ad in adlar] for g in REFERANS], dtype=np.float32)
    return oturum.run(["probabilities"], {"input": x})[0][:, 1]


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--model", type=Path, default=BURASI.parent / "model")
    p.add_argument("--cikti", type=Path, default=BURASI / "parite.json")
    p.add_argument("--commit", help="Hugging Face model reposundaki sabit commit")
    p.add_argument("--kontrol", action="store_true")
    a = p.parse_args()

    ps = olasiliklar(a.model)
    if a.kontrol:
        kayit = json.loads(a.cikti.read_text(encoding="utf-8"))
        fark = max(abs(g["p"] - float(q)) for g, q in zip(kayit["girdiler"], ps))
        if fark >= TOLERANS:
            sys.exit(f"✗ Parite bozuk: maks fark {fark:.2e}")
        print(f"✓ Parite tamam: maks fark {fark:.1e}")
        return

    a.cikti.write_text(json.dumps({
        "model_commit": a.commit,
        "tolerans": TOLERANS,
        "girdiler": [{"girdi": g, "p": round(float(q), 6)} for g, q in zip(REFERANS, ps)],
    }, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"✓ {a.cikti}: {[round(float(q), 4) for q in ps]}")


if __name__ == "__main__":
    main()
