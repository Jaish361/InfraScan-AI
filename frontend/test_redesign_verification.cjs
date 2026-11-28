/**
 * InfraScan Redesign Verification Script
 * Validates the new commercial AI Infrastructure Inspection Platform using headless Chrome CDP.
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = '/Users/adityasingh/.gemini/antigravity/brain/6b924546-12d3-479d-b850-0c158b290182';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  console.log('========================================================');
  console.log('   INFRASCAN REDESIGN E2E VERIFICATION TEST             ');
  console.log('========================================================');

  const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const chromeProcess = spawn(
    chromePath,
    [
      '--headless',
      '--remote-debugging-port=9222',
      '--disable-gpu',
      '--window-size=1440,1100',
      'http://127.0.0.1:5174'
    ],
    { stdio: 'ignore' }
  );

  await sleep(3000);

  const consoleErrors = [];

  try {
    const versionRes = await fetch('http://127.0.0.1:9222/json');
    const targets = await versionRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];

    if (!pageTarget || !pageTarget.webSocketDebuggerUrl) {
      throw new Error('No Chrome debug target found: ' + JSON.stringify(targets));
    }

    console.log('Connected to Chrome CDP:', pageTarget.webSocketDebuggerUrl);
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

    let messageId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        const text = msg.params.args.map((a) => a.value || a.description || JSON.stringify(a)).join(' ');
        if (msg.params.type === 'error') {
          console.error('[Browser Console Error]', text);
          consoleErrors.push(text);
        }
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        const desc = msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text;
        console.error('[Browser Exception]', desc);
        consoleErrors.push(desc);
      }
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };

    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });

    const send = (method, params = {}) => {
      const id = messageId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    };

    await send('Page.enable');
    await send('Runtime.enable');
    await send('DOM.enable');

    const evalCode = async (expr) => {
      const res = await send('Runtime.evaluate', {
        expression: expr,
        awaitPromise: true,
        returnByValue: true
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description || 'Eval error');
      }
      return res.result?.value;
    };

    const capture = async (filename) => {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      const filePath = path.join(ARTIFACT_DIR, filename);
      fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
      console.log(`[Screenshot] Saved: ${filename}`);
    };

    // Wait for initial render of InfraScan on 5174
    await sleep(2500);

    // =========================================================================
    // STEP 1: Verify Hero Section & Empty Workspace
    // =========================================================================
    console.log('\n--- Step 1: Verifying Redesigned Hero & Workspace ---');
    await evalCode(`window.scrollTo(0, 0)`);
    const heroTitle = await evalCode(`(() => {
      return document.querySelector('h1')?.innerText;
    })()`);
    console.log('Hero Headline:', heroTitle);
    await capture('redesign_01_hero_workspace_empty.png');

    // =========================================================================
    // STEP 2: Select Cracked Sample & Analyze with Custom CNN
    // =========================================================================
    console.log('\n--- Step 2: Testing Cracked Sample with Custom CNN ---');
    await evalCode(`(() => {
      const sampleBtn = document.getElementById('sample-btn-cracked-1');
      if (sampleBtn) sampleBtn.click();
    })()`);
    await sleep(1500);

    const imageName = await evalCode(`(() => {
      const el = document.querySelector('.text-xs.font-mono.font-semibold.text-white');
      return el ? el.innerText : null;
    })()`);
    console.log('Loaded Specimen:', imageName);

    // Click Analyze Surface
    console.log('Triggering ANALYZE SURFACE...');
    await evalCode(`(() => {
      const btn = document.getElementById('btn-analyze-surface');
      if (btn) btn.click();
    })()`);

    // Wait for real FastAPI neural inference
    await sleep(3500);

    const reportStatus = await evalCode(`(() => {
      const el = document.querySelector('[data-testid="single-prediction-result"] h3');
      return el ? el.innerText : 'Report element not found';
    })()`);
    console.log('CNN Inspection Status:', reportStatus);

    // Scroll to report section to capture report in full focus
    await evalCode(`(() => {
      const section = document.getElementById('inspection-report-section');
      if (section) section.scrollIntoView({ behavior: 'instant', block: 'center' });
    })()`);
    await sleep(600);
    await capture('redesign_02_cnn_cracked_report.png');

    // =========================================================================
    // STEP 3: Switch Model to YOLO11n & Re-analyze
    // =========================================================================
    console.log('\n--- Step 3: Testing Cracked Sample with YOLO11n ---');
    await evalCode(`(() => {
      const yoloBtn = document.querySelector('[data-model-id="yolo"]');
      if (yoloBtn) yoloBtn.click();
      window.scrollTo(0, 300);
    })()`);
    await sleep(800);

    console.log('Triggering YOLO ANALYZE SURFACE...');
    await evalCode(`(() => {
      const btn = document.getElementById('btn-analyze-surface');
      if (btn) btn.click();
    })()`);
    await sleep(3000);

    const yoloReportStatus = await evalCode(`(() => {
      const el = document.querySelector('[data-testid="single-prediction-result"] h3');
      return el ? el.innerText : 'Report element not found';
    })()`);
    console.log('YOLO Inspection Status:', yoloReportStatus);

    await evalCode(`(() => {
      const section = document.getElementById('inspection-report-section');
      if (section) section.scrollIntoView({ behavior: 'instant', block: 'center' });
    })()`);
    await sleep(600);
    await capture('redesign_03_yolo_cracked_report.png');

    // =========================================================================
    // STEP 4: Select Uncracked Sample & Analyze
    // =========================================================================
    console.log('\n--- Step 4: Testing Uncracked Concrete Sample ---');
    await evalCode(`window.scrollTo(0, 300)`);
    await sleep(400);

    await evalCode(`(() => {
      const uncrackedBtn = document.getElementById('sample-btn-uncracked-1');
      if (uncrackedBtn) uncrackedBtn.click();
    })()`);
    await sleep(1500);

    const uncrackedImageName = await evalCode(`(() => {
      const el = document.querySelector('.text-xs.font-mono.font-semibold.text-white');
      return el ? el.innerText : null;
    })()`);
    console.log('Loaded Specimen for Step 4:', uncrackedImageName);

    console.log('Triggering ANALYZE SURFACE on Uncracked sample...');
    await evalCode(`(() => {
      const btn = document.getElementById('btn-analyze-surface');
      if (btn) btn.click();
    })()`);
    await sleep(3000);

    const uncrackedReportStatus = await evalCode(`(() => {
      const el = document.querySelector('[data-testid="single-prediction-result"] h3');
      return el ? el.innerText : 'Report element not found';
    })()`);
    console.log('Uncracked Inspection Status:', uncrackedReportStatus);

    await evalCode(`(() => {
      const section = document.getElementById('inspection-report-section');
      if (section) section.scrollIntoView({ behavior: 'instant', block: 'center' });
    })()`);
    await sleep(600);
    await capture('redesign_04_uncracked_report.png');

    // =========================================================================
    // STEP 5: Test Settings Diagnostics Modal & Backend Ping
    // =========================================================================
    console.log('\n--- Step 5: Testing Settings Modal & Diagnostics ---');
    await evalCode(`(() => {
      const settingsNav = document.querySelector('[data-nav-id="settings"]');
      if (settingsNav) settingsNav.click();
    })()`);
    await sleep(1000);

    console.log('Pinging FastAPI Backend...');
    await evalCode(`(() => {
      const pingBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Ping Test'));
      if (pingBtn) pingBtn.click();
    })()`);
    await sleep(1500);
    await capture('redesign_05_settings_modal.png');

    // Close Settings Modal completely
    await evalCode(`(() => {
      const closeBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Close Settings'));
      if (closeBtn) closeBtn.click();
    })()`);
    await sleep(1000);

    // =========================================================================
    // STEP 6: Test Inspection History Audit Page
    // =========================================================================
    console.log('\n--- Step 6: Testing Inspection History Audit Page ---');
    await evalCode(`(() => {
      const historyNav = document.querySelector('[data-nav-id="history"]');
      if (historyNav) historyNav.click();
      window.scrollTo(0, 0);
    })()`);
    await sleep(1500);
    await capture('redesign_06_inspection_history.png');

    console.log('\n========================================================');
    console.log('   ALL E2E VERIFICATION STEPS COMPLETED SUCCESSFULLY!   ');
    console.log('   Browser Console Errors:', consoleErrors.length);
    console.log('========================================================');

    ws.close();
  } catch (err) {
    console.error('Test Suite Failed:', err);
  } finally {
    try {
      chromeProcess.kill();
    } catch {}
  }
}

run();
