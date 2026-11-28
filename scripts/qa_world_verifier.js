import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

async function runWorldVerification() {
  console.log('=== STARTING OPEN-WORLD IN-GAME QA VERIFICATION ===');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tempProfile = path.join(process.env.TEMP || 'C:\\Temp', 'chrome_world_' + Date.now());

  const chromeProc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9224',
    `--user-data-dir=${tempProfile}`,
    '--window-size=1280,720',
    '--no-first-run',
    '--no-default-browser-check',
    'http://localhost:3000'
  ], { detached: true, stdio: 'ignore' });

  let wsUrl = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    await new Promise(r => setTimeout(r, 400));
    try {
      const res = await fetch('http://127.0.0.1:9224/json/list');
      const tabs = await res.json();
      if (tabs && tabs.length > 0 && tabs[0].webSocketDebuggerUrl) {
        wsUrl = tabs[0].webSocketDebuggerUrl;
        break;
      }
    } catch {}
  }

  if (!wsUrl) {
    console.error('Failed to connect to CDP on 9224');
    chromeProc.kill();
    process.exit(1);
  }

  const ws = new WebSocket(wsUrl);
  let msgId = 1;
  const pendingRequests = new Map();

  function sendCommand(method, params = {}) {
    const id = msgId++;
    return new Promise((resolve, reject) => {
      pendingRequests.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await new Promise(res => { ws.onopen = res; });

  ws.onmessage = (e) => {
    const data = JSON.parse(e.data);
    if (data.id && pendingRequests.has(data.id)) {
      const { resolve } = pendingRequests.get(data.id);
      pendingRequests.delete(data.id);
      resolve(data.result);
    }
  };

  await sendCommand('Runtime.enable');
  await sendCommand('Page.enable');

  await sendCommand('Page.navigate', { url: 'http://localhost:3000' });
  await new Promise(r => setTimeout(r, 2000));

  // Click "New Solo Journey"
  console.log('Starting Solo Journey...');
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const btn = document.getElementById('btnStartSolo') || Array.from(document.querySelectorAll('button, div')).find(el => el.textContent && el.textContent.includes('New Solo Journey'));
      if (btn) btn.click();
    })()`
  });

  await new Promise(r => setTimeout(r, 1500));

  // Skip tutorial
  console.log('Skipping tutorial modal to view open world...');
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const skipBtn = document.getElementById('btnTutSkip');
      if (skipBtn) skipBtn.click();
      const modal = document.getElementById('tutorialModal');
      if (modal) modal.classList.add('hidden');
    })()`
  });

  // Allow 2 seconds for world rendering, camera centering, particles and lighting
  await new Promise(r => setTimeout(r, 2000));

  // Capture screenshot of in-game world
  const screenshotData = await sendCommand('Page.captureScreenshot', { format: 'png' });
  if (screenshotData && screenshotData.data) {
    const buffer = Buffer.from(screenshotData.data, 'base64');
    const screenshotPath = path.join(process.cwd(), 'qa_in_game_world.png');
    fs.writeFileSync(screenshotPath, buffer);
    console.log(`✓ World screenshot captured: ${screenshotPath} (${buffer.length} bytes)`);
  }

  ws.close();
  try { process.kill(chromeProc.pid); } catch {}
  console.log('=== OPEN-WORLD QA VERIFICATION COMPLETE ===');
}

runWorldVerification().catch(err => {
  console.error('Failed:', err);
  process.exit(1);
});
