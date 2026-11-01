// Sunucuyu aç, Cypress'i koş, sunucuyu kapat: npm test
// start-server-and-test Windows 11'de çöküyor (süreçleri kapatmak için kaldırılmış wmic.exe'yi çağırıyor).
import { spawn } from 'node:child_process';

const url = 'http://localhost:5173';
const server = spawn(process.execPath, ['scripts/serve.mjs', '5173'], { stdio: 'inherit' });

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${url} açılmadı`);
}

try {
  await waitForServer();
} catch (err) {
  console.error(err.message);
  server.kill();
  process.exit(1);
}

const tests = spawn('npm', ['run', 'cy:run'], { stdio: 'inherit', shell: true });
tests.on('exit', (code) => {
  server.kill();
  process.exit(code ?? 1);
});
