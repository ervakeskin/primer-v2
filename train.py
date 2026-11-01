"""YER TUTUCU: eğitim henüz yazılmadı. Hedef seçilmeden ve spec.md'deki eşikler yazılmadan doldurulmaz.

Beklenen davranış (tek komut: python train.py):
  1. data/oturumlar.csv okunur; kaynak sütunu gercek | sentetik dışındaysa durur.
  2. Sabit tohumla eğitilir (küçük model: lojistik regresyon ya da küçük karar ağacı).
  3. Metrikler model/config.json'a yazılır.
  4. Kabul eşiği altındaysa hata koduyla durur. Eşik spec.md'den gelir, kodun içinde gizli sayı olmaz.
  5. model/model.onnx üretilir; ONNX ile sklearn farkı 1e-4'ü geçerse durur.

Taban: huggingface-hello-web/hf_cli.py (cmd_train, onnx_aktar). Eşdeğerlik kontrolü korunacak.
"""
import sys

sys.exit("YER TUTUCU: train.py henüz yazılmadı. Önce spec.md, sonra veri.")
