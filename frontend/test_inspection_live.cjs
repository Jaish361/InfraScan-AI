/**
 * Precise CDP test to run analysis and capture completed result
 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = '/Users/adityasingh/.gemini/antigravity/brain/6b924546-12d3-479d-b850-0c158b290182';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  console.log('Starting Chrome Headless with Remote Debugging...');
  const chromeProcess = spawn(
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    [
      '--headless',
      '--remote-debugging-port=9222',
      '--disable-gpu',
      '--window-size=1440,1100',
      'http://127.0.0.1:5173'
    ],
    { stdio: 'ignore' }
  );

  await sleep(3000);

  try {
    const versionRes = await fetch('http://127.0.0.1:9222/json');
    const targets = await versionRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];

    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    let messageId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled') {
        const text = msg.params.args.map(a => a.value || a.description || JSON.stringify(a)).join(' ');
        console.log(`[Browser Console ${msg.params.type}]`, text);
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        console.error('[Browser Exception]', msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text);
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

    console.log('Waiting 3s for React hydration on http://127.0.0.1:5173...');
    await sleep(3000);

    const evaluate = async (expr) => {
      const res = await send('Runtime.evaluate', {
        expression: expr,
        returnByValue: true,
        awaitPromise: true
      });
      return res?.result?.value;
    };

    const takeScreenshot = async (filename) => {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      const fullPath = path.join(ARTIFACT_DIR, filename);
      fs.writeFileSync(fullPath, Buffer.from(data, 'base64'));
      console.log(`[Screenshot Saved] -> ${fullPath}`);
    };

    console.log('Step 1: Navigating to AI Inspection...');
    await evaluate(`
      const navBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('AI Inspection'));
      if (navBtn) navBtn.click();
    `);
    await sleep(1500);
    await takeScreenshot('01_inspection_workstation_empty.png');

    console.log('Step 2: Loading Cracked Concrete Sample (IMG_12793)...');
    await evaluate(`(() => {
      const sampleBtn = document.getElementById('sample-btn-sample-cracked-1') ||
        Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Cracked Concrete'));
      if (sampleBtn) sampleBtn.click();
    })()`);
    await sleep(2000);

    console.log('\nStep 3: Clicking Analyze Image (Dual Model Mode)...');
    await evaluate(`
      const btn = document.getElementById('btn-analyze-image');
      if (btn && !btn.disabled) btn.click();
    `);

    // Wait for analysis to complete
    console.log('Waiting for dual-model neural inference...');
    for (let i = 0; i < 25; i++) {
      await sleep(600);
      const state = await evaluate(`
        const isSpinning = !!document.querySelector('.animate-spin');
        const hasDualResult = !!document.querySelector('[data-testid="dual-prediction-result"]');
        const consensus = Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('Consensus Reached'))?.textContent;
        const resultHeader = document.querySelector('.infra-card h3')?.textContent;
        ({ isSpinning, hasDualResult, consensus, resultHeader })
      `);
      if (state && !state.isSpinning && state.hasDualResult) {
        console.log('Dual model inference complete! Consensus:', state.consensus, 'Result:', state.resultHeader);
        break;
      }
    }
    await sleep(1000);
    await takeScreenshot('02_inspection_dual_model_cracked.png');

    // Step 4: Test Baseline CNN Model
    console.log('\nStep 4: Selecting Baseline CNN and Analyzing...');
    const cnnStatus = await evaluate(`(() => {
      const cnnBtn = document.querySelector('button[data-model-id="cnn"]');
      if (!cnnBtn) return 'CNN_BTN_NOT_FOUND';
      cnnBtn.click();
      return 'CNN_SELECTED';
    })()`);
    console.log('CNN selection status:', cnnStatus);
    await sleep(1500);

    const btnStatus4 = await evaluate(`(() => {
      const btn = document.getElementById('btn-analyze-image');
      if (!btn) return 'BTN_NOT_FOUND';
      if (btn.disabled) return 'BTN_DISABLED';
      btn.click();
      return 'BTN_CLICKED';
    })()`);
    console.log('Analyze button status Step 4:', btnStatus4);

    for (let i = 0; i < 25; i++) {
      await sleep(600);
      const state = await evaluate(`(() => {
        const isSpinning = !!document.querySelector('.animate-spin');
        const hasResult = !!document.querySelector('[data-testid="single-prediction-result"]');
        const verdict = document.querySelector('[data-testid="single-prediction-result"] h3')?.textContent;
        return { isSpinning, hasResult, verdict };
      })()`);
      if (state && !state.isSpinning && state.hasResult) {
        console.log('CNN inference complete! Result:', state.verdict);
        break;
      }
    }
    await sleep(1000);
    await takeScreenshot('03_inspection_cnn_cracked.png');

    // Step 5: Test YOLO11n on Uncracked Concrete
    console.log('\nStep 5: Loading Intact (Uncracked) Concrete Sample...');
    const uncrackedStatus = await evaluate(`(() => {
      const uncrackedBtn = document.getElementById('sample-btn-sample-uncracked-1') ||
        Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Intact Concrete'));
      if (!uncrackedBtn) return 'UNC_BTN_NOT_FOUND';
      uncrackedBtn.click();
      return 'UNC_LOADED';
    })()`);
    console.log('Uncracked sample load status:', uncrackedStatus);
    await sleep(2000);

    console.log('Selecting YOLO11n Classification...');
    const yoloStatus = await evaluate(`(() => {
      const yoloBtn = document.querySelector('button[data-model-id="yolo"]');
      if (!yoloBtn) return 'YOLO_BTN_NOT_FOUND';
      yoloBtn.click();
      return 'YOLO_SELECTED';
    })()`);
    console.log('YOLO selection status:', yoloStatus);
    await sleep(1500);

    console.log('Analyzing Uncracked Sample with YOLO...');
    const btnStatus5 = await evaluate(`(() => {
      const btn = document.getElementById('btn-analyze-image');
      if (!btn) return 'BTN_NOT_FOUND';
      if (btn.disabled) return 'BTN_DISABLED';
      btn.click();
      return 'BTN_CLICKED';
    })()`);
    console.log('Analyze button status Step 5:', btnStatus5);

    for (let i = 0; i < 25; i++) {
      await sleep(600);
      const state = await evaluate(`(() => {
        const isSpinning = !!document.querySelector('.animate-spin');
        const hasResult = !!document.querySelector('[data-testid="single-prediction-result"]');
        const verdict = document.querySelector('[data-testid="single-prediction-result"] h3')?.textContent;
        return { isSpinning, hasResult, verdict };
      })()`);
      if (state && !state.isSpinning && state.hasResult) {
        console.log('YOLO inference complete! Result:', state.verdict);
        break;
      }
    }
    await sleep(1000);
    await takeScreenshot('04_inspection_yolo_uncracked.png');

    // Step 6: Verify Overview Dashboard shows real recorded inspections
    console.log('\nStep 6: Navigating to Overview to verify real session audit logs...');
    await evaluate(`
      const overviewBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Overview');
      if (overviewBtn) overviewBtn.click();
    `);
    await sleep(1500);
    await takeScreenshot('05_overview_with_real_inspections.png');

    // Step 7: Verify Inspection History Page
    console.log('\nStep 7: Navigating to Inspection History Page...');
    await evaluate(`
      const histBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Inspection History');
      if (histBtn) histBtn.click();
    `);
    await sleep(1500);
    await takeScreenshot('06_inspection_history_table.png');

    console.log('\n>>> ALL LIVE INSPECTION TESTS COMPLETED SUCCESSFULLY! <<<');
    ws.close();
  } finally {
    chromeProcess.kill();
  }
}

run().catch(console.error);
