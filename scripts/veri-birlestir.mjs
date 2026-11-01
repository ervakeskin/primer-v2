// İndirilen CSV'leri data/oturumlar.csv'ye ekler: node scripts/veri-birlestir.mjs indirilen1.csv indirilen2.csv
// Aynı oturum+sahne iki kez gelirse bir kez yazılır; tamamlanmamış oturum ve hatalı satır reddedilir.
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { COLUMNS, toCsv } = require('../src/veri.js');
const here = dirname(fileURLToPath(import.meta.url));
const SAHNE_SAYISI = 3;

const args = process.argv.slice(2);
const ciktiIdx = args.indexOf('--cikti');
const cikti = ciktiIdx >= 0 ? args.splice(ciktiIdx, 2)[1] : join(here, '..', 'data', 'oturumlar.csv');
if (args.length === 0) {
  console.error('Kullanım: node scripts/veri-birlestir.mjs <indirilen.csv> [...] [--cikti yol]');
  process.exit(1);
}

function readRows(file) {
  const lines = readFileSync(file, 'utf8').trim().split(/\r?\n/);
  const header = lines[0].split(',');
  return { header, rows: lines.slice(1).map((l) => Object.fromEntries(l.split(',').map((v, i) => [header[i], v]))) };
}

function invalid(r) {
  if (!/^[0-9a-f]{8}$/.test(r.oturum)) return 'oturum';
  if (!['gercek', 'sentetik'].includes(r.kaynak)) return 'kaynak';
  for (const c of ['sahne_no', 'seviye', 'hedef_eslesiyor', 'onceki_riskli_sayisi', 'onceki_tutor_sayisi', 'sure_doldu', 'riskli_secim']) {
    if (!/^\d+$/.test(r[c])) return c;
  }
  return Number.isFinite(Number(r.onceki_karar_suresi_sn)) ? null : 'onceki_karar_suresi_sn';
}

const byKey = new Map();
const addAll = (rows) => { for (const r of rows) byKey.set(`${r.oturum}/${r.sahne_no}`, r); };

if (existsSync(cikti)) {
  const mevcut = readRows(cikti);
  // Yalnızca başlık varken (henüz veri yokken) eski başlık sorun değil; dosyanın başlığı yeniden yazılır.
  if (mevcut.rows.length > 0 && mevcut.header.join() !== COLUMNS.join()) {
    console.error(`${cikti} başlığı beklenenden farklı: ${mevcut.header.join()}`);
    process.exit(1);
  }
  addAll(mevcut.rows);
}

for (const file of args) {
  const { header, rows } = readRows(file);
  if (header.join() !== COLUMNS.join()) {
    console.error(`${file} başlığı beklenenden farklı, atlandı: ${header.join()}`);
    process.exitCode = 1;
    continue;
  }
  const bad = rows.map((r) => [r, invalid(r)]).filter(([, why]) => why);
  for (const [r, why] of bad) console.error(`${file}: ${r.oturum}/${r.sahne_no} geçersiz (${why}), atlandı`);
  if (bad.length) process.exitCode = 1;
  addAll(rows.filter((r) => !invalid(r)));
}

const counts = new Map();
for (const r of byKey.values()) counts.set(r.oturum, (counts.get(r.oturum) || 0) + 1);
const eksik = [...counts].filter(([, n]) => n !== SAHNE_SAYISI).map(([o]) => o);
if (eksik.length) {
  console.error(`Tamamlanmamış oturum, yazılmadı: ${eksik.join(', ')}`);
  process.exitCode = 1;
}
const rows = [...byKey.values()].filter((r) => !eksik.includes(r.oturum));

writeFileSync(cikti, toCsv(rows));
const gercek = new Set(rows.filter((r) => r.kaynak === 'gercek').map((r) => r.oturum)).size;
const riskli = rows.filter((r) => r.riskli_secim === '1').length;
console.log(`${cikti}: ${rows.length} satır, ${new Set(rows.map((r) => r.oturum)).size} oturum (${gercek} gerçek), riskli seçim ${riskli}/${rows.length}.`);
if (gercek < 15) console.log(`Ödevin alt sınırına ${15 - gercek} gerçek oturum kaldı.`);
