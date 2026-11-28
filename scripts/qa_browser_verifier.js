import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

async function runBrowserVerification() {
  console.log('=== STARTING BROWSER QA VERIFICATION ON LOCALHOST:3000 ===');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tempProfile = path.join(process.env.TEMP || 'C:\\Temp', 'chrome_qa_profile_' + Date.now());

  const chromeProc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    `--user-data-dir=${tempProfile}`,
    '--window-size=1280,720',
    '--no-first-run',
    '--no-default-browser-check',
    'http://localhost:3000'
  ], { detached: true, stdio: 'ignore' });

  // Wait for CDP port to open
  let wsUrl = null;
  for (let attempt = 0; attempt < 25; attempt++) {
    await new Promise(r => setTimeout(r, 400));
    try {
      const res = await fetch('http://127.0.0.1:9222/json/list');
      const tabs = await res.json();
      if (tabs && tabs.length > 0 && tabs[0].webSocketDebuggerUrl) {
        wsUrl = tabs[0].webSocketDebuggerUrl;
        break;
      }
    } catch {}
  }

  if (!wsUrl) {
    console.error('Failed to connect to Chrome CDP on port 9222');
    chromeProc.kill();
    process.exit(1);
  }

  console.log('Connected to Chrome CDP WebSocket:', wsUrl);

  const ws = new WebSocket(wsUrl);
  let msgId = 1;
  const pendingRequests = new Map();
  const consoleMessages = [];

  function sendCommand(method, params = {}) {
    const id = msgId++;
    return new Promise((resolve, reject) => {
      pendingRequests.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await new Promise((resolve) => {
    ws.onopen = resolve;
  });

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.id && pendingRequests.has(data.id)) {
      const { resolve } = pendingRequests.get(data.id);
      pendingRequests.delete(data.id);
      resolve(data.result);
    }
    if (data.method === 'Console.messageAdded') {
      consoleMessages.push(data.params.message.text);
    }
    if (data.method === 'Runtime.consoleAPICalled') {
      const text = data.params.args.map(a => a.value || a.description).join(' ');
      consoleMessages.push(text);
    }
  };

  await sendCommand('Console.enable');
  await sendCommand('Runtime.enable');
  await sendCommand('Page.enable');

  console.log('Navigating to http://localhost:3000...');
  await sendCommand('Page.navigate', { url: 'http://localhost:3000' });

  // Allow 3 seconds for assets, sprites, audio engine, and shaders to load and render frames
  console.log('Allowing 3.5 seconds for scene rendering, sprite decoding, and shader compilation...');
  await new Promise(r => setTimeout(r, 3500));

  // Evaluate runtime diagnostics in the browser page
  const evalResult = await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const canvas = document.getElementById('gameCanvas');
      const postCanvas = document.getElementById('webglPostCanvas');
      const fpsEl = document.getElementById('fpsCounter');
      const selectEl = document.getElementById('gfxQualitySelect');
      
      const gl = postCanvas ? postCanvas.getContext('webgl2') : null;
      
      return {
        hasGameCanvas: !!canvas,
        canvasWidth: canvas ? canvas.width : 0,
        canvasHeight: canvas ? canvas.height : 0,
        hasPostCanvas: !!postCanvas,
        hasWebGL2: !!(window.WebGL2RenderingContext),
        fpsText: fpsEl ? fpsEl.textContent : 'N/A',
        qualityValue: selectEl ? selectEl.value : 'N/A',
        stateStarted: typeof state !== 'undefined' ? state.started : null,
        stateFps: typeof state !== 'undefined' ? state.fps : null,
        spritesLoaded: typeof microPixels !== 'undefined' ? microPixels.sprites.size : 0,
        errors: window.__errors || []
      };
    })()`,
    returnByValue: true
  });

  console.log('Browser Diagnostics Result:');
  console.log(JSON.stringify(evalResult.result.value, null, 2));

  // Take full screenshot to disk
  console.log('Capturing full viewport screenshot via CDP...');
  const screenshotData = await sendCommand('Page.captureScreenshot', { format: 'png' });
  if (screenshotData && screenshotData.data) {
    const buffer = Buffer.from(screenshotData.data, 'base64');
    const screenshotPath = path.join(process.cwd(), 'qa_verification_screenshot.png');
    fs.writeFileSync(screenshotPath, buffer);
    console.log(`✓ Screenshot captured successfully: ${screenshotPath} (${buffer.length} bytes)`);
  }

  // Cleanup
  ws.close();
  try {
    process.kill(chromeProc.pid);
  } catch {}

  console.log('=== QA BROWSER VERIFICATION COMPLETE ===');
}

runBrowserVerification().catch(err => {
  console.error('Browser QA failed:', err);
  process.exit(1);
});
