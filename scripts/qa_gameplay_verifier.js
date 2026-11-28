import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

async function runGameplayVerification() {
  console.log('=== STARTING GAMEPLAY IN-WORLD QA VERIFICATION ===');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tempProfile = path.join(process.env.TEMP || 'C:\\Temp', 'chrome_gameplay_' + Date.now());

  const chromeProc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9223',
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
      const res = await fetch('http://127.0.0.1:9223/json/list');
      const tabs = await res.json();
      if (tabs && tabs.length > 0 && tabs[0].webSocketDebuggerUrl) {
        wsUrl = tabs[0].webSocketDebuggerUrl;
        break;
      }
    } catch {}
  }

  if (!wsUrl) {
    console.error('Failed to connect to CDP on 9223');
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

  // Click "New Solo Journey" button
  console.log('Clicking "New Solo Journey" button...');
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const btn = document.getElementById('btnStartSolo') || Array.from(document.querySelectorAll('button, div')).find(el => el.textContent && el.textContent.includes('New Solo Journey'));
      if (btn) {
        btn.click();
        return 'clicked btnStartSolo';
      }
      return 'button not found';
    })()`
  });

  // Wait 3.5 seconds for open-world chunk streaming, parallax backgrounds, and entity spawns
  console.log('Allowing 3.5s for chunk streaming, character rigs, and atmospheric lighting...');
  await new Promise(r => setTimeout(r, 3500));

  const diag = await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const fpsEl = document.getElementById('fpsCounter');
      const sel = document.getElementById('gfxQualitySelect');
      return {
        fps: fpsEl ? fpsEl.textContent : 'N/A',
        gfxQuality: sel ? sel.value : 'N/A',
        stateStarted: typeof state !== 'undefined' ? state.started : null,
        activeRealm: typeof state !== 'undefined' && state.realm ? state.realm.id : null,
        playerPos: typeof state !== 'undefined' && state.players && state.localId && state.players[state.localId] ? { x: Math.round(state.players[state.localId].x), y: Math.round(state.players[state.localId].y) } : null,
        enemiesCount: typeof state !== 'undefined' && state.enemies ? state.enemies.length : 0,
        errors: window.__errors || []
      };
    })()`,
    returnByValue: true
  });

  console.log('In-Game Diagnostics:');
  console.log(JSON.stringify(diag.result.value, null, 2));

  // Capture screenshot of in-game world
  const screenshotData = await sendCommand('Page.captureScreenshot', { format: 'png' });
  if (screenshotData && screenshotData.data) {
    const buffer = Buffer.from(screenshotData.data, 'base64');
    const screenshotPath = path.join(process.cwd(), 'qa_gameplay_screenshot.png');
    fs.writeFileSync(screenshotPath, buffer);
    console.log(`✓ Gameplay screenshot captured: ${screenshotPath} (${buffer.length} bytes)`);
  }

  ws.close();
  try { process.kill(chromeProc.pid); } catch {}
  console.log('=== GAMEPLAY QA VERIFICATION COMPLETE ===');
}

runGameplayVerification().catch(err => {
  console.error('Failed:', err);
  process.exit(1);
});
