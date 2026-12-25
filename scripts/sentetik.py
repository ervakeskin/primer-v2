"""Sentetik oturum üreteci: python scripts/sentetik.py → data/oturumlar.csv

Kural (bkz. data/SOZLUK.md): riskli seçimin log-odds'u aşağıdaki toplamdır; sonuç Bernoulli çekilişiyle gürültülenir.
Bu bir varsayımdır, ölçüm değildir. Model bu kuralı geri öğrenir; gerçek oyuncuları anlatmaz.
"""
import csv
import math
import random
from pathlib import Path

TOHUM = 13
OTURUM = 400
SUTUNLAR = ["oturum", "sahne_no", "seviye", "hedef_eslesiyor", "onceki_karar_suresi_sn",
            "onceki_riskli_sayisi", "onceki_tutor_sayisi", "sure_doldu", "riskli_secim", "kaynak"]
CIKTI = Path(__file__).resolve().parent.parent / "data" / "oturumlar.csv"

# sahne: 1 mimari, 2 test, 3 KVKK. Konu sırası hikâyeyle aynı.
KONU_SAHNESI = {"mimari": 1, "test": 2, "kvkk": 3}
SAHNE_ETKISI = {1: 0.3, 2: 0.0, 3: -0.6}  # canlıda yama cazip; KVKK ihlali en belirgin hata
SEVIYE_ETKISI = {0: -0.3, 1: 0.0, 2: 0.4}  # ipucu kartı riski azaltır; süre baskısı artırır
ORTALAMA_SURE = {0: 35.0, 1: 25.0, 2: 18.0}
SURE_DOLMA = 0.08  # yalnızca seviye 2


def riskli_olasiligi(sahne, seviye, hedef, onceki_sure, onceki_riskli, onceki_tutor):
    log_odds = (-1.2 + SAHNE_ETKISI[sahne] + SEVIYE_ETKISI[seviye]
                + 0.7 * onceki_riskli
                + (0.5 if 0 < onceki_sure < 10 else 0.0)  # önceki kararı aceleyle verdi
                - 0.4 * min(onceki_tutor, 3)  # tutorla düşünmek
                - 0.5 * hedef)  # konuyu öğrenmek istiyor
    return 1 / (1 + math.exp(-log_odds))


def uret(r):
    satirlar = []
    for _ in range(OTURUM):
        oturum = f"{r.getrandbits(32):08x}"
        seviye = r.randint(0, 2)
        hedef_sahne = r.choice(list(KONU_SAHNESI.values()))
        sure, riskli, tutor = 0.0, 0, 0
        for sahne in (1, 2, 3):
            hedef = int(sahne == hedef_sahne)
            sure_doldu = int(seviye == 2 and r.random() < SURE_DOLMA)
            secim = 1 if sure_doldu else int(r.random() < riskli_olasiligi(sahne, seviye, hedef, sure, riskli, tutor))
            satirlar.append([oturum, sahne, seviye, hedef, sure, riskli, tutor, sure_doldu, secim, "sentetik"])
            ust = 60.0 if seviye == 2 else 120.0
            sure = 60.0 if sure_doldu else round(min(ust, max(3.0, r.lognormvariate(math.log(ORTALAMA_SURE[seviye]), 0.5))), 1)
            riskli += secim
            tutor += r.choice([0, 0, 1, 2] if seviye == 0 else [0, 0, 0, 1])
    return satirlar


def main():
    satirlar = uret(random.Random(TOHUM))
    with open(CIKTI, "w", newline="\n", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(SUTUNLAR)
        w.writerows(satirlar)
    print(f"{CIKTI}: {len(satirlar)} satır, {OTURUM} oturum, tohum {TOHUM}")


if __name__ == "__main__":
    main()
