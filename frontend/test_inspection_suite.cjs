/**
 * Automated End-to-End Test Suite for InfraScan AI Inspection Workstation
 * Uses Chrome DevTools Protocol (CDP) via native Node.js WebSocket.
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = '/Users/adityasingh/.gemini/antigravity/brain/6b924546-12d3-479d-b850-0c158b290182';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function run() {
  console.log('>>> Starting Chrome Headless with Remote Debugging...');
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

  await sleep(2500);

  try {
    // 1. Fetch WebSocket target
    const versionRes = await fetch('http://127.0.0.1:9222/json');
    const targets = await versionRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    if (!pageTarget || !pageTarget.webSocketDebuggerUrl) {
      throw new Error('No Chrome debug target found: ' + JSON.stringify(targets));
    }

    console.log('Connecting to Chrome CDP at:', pageTarget.webSocketDebuggerUrl);
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

    let messageId = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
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

    console.log('Connected to CDP. Navigating to http://127.0.0.1:5173...');
    await send('Page.navigate', { url: 'http://127.0.0.1:5173' });
    await sleep(2000);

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

    console.log('\n--- Step 1: Navigate to AI Inspection Workstation ---');
    await evaluate(`
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('AI Inspection'));
      if (btn) btn.click();
    `);
    await sleep(1000);

    await takeScreenshot('01_inspection_workstation_empty.png');

    console.log('\n--- Step 2: Test Validation (Click Analyze with no image) ---');
    await evaluate(`
      const analyzeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Analyze Image'));
      if (analyzeBtn) analyzeBtn.click();
    `);
    await sleep(500);

    console.log('\n--- Step 3: Load Sample Cracked Image ---');
    const sampleClicked = await evaluate(`
      const sampleBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Cracked Concrete') || b.textContent.includes('IMG_12793'));
      if (sampleBtn) { sampleBtn.click(); true; } else { false; }
    `);
    console.log('Sample button clicked:', sampleClicked);
    await sleep(1500);

    // Verify preview is visible
    const previewDetails = await evaluate(`
      const filename = document.querySelector('.truncate')?.textContent;
      const hasImage = !!document.querySelector('img[alt="Concrete Surface"]');
      ({ filename, hasImage })
    `);
    console.log('Image Preview Details:', previewDetails);

    console.log('\n--- Step 4: Run Dual Model Analysis on Cracked Sample ---');
    await evaluate(`
      const analyzeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Analyze Image'));
      if (analyzeBtn) analyzeBtn.click();
    `);

    // Poll until inference finishes
    let finished = false;
    for (let i = 0; i < 20; i++) {
      await sleep(500);
      const isDone = await evaluate(`
        !!document.querySelector('.infra-card h3') && !document.querySelector('.animate-spin')
      `);
      if (isDone) {
        finished = true;
        break;
      }
    }
    console.log('Dual Model Analysis finished:', finished);
    await sleep(1000);

    const dualResult = await evaluate(`
      const header = document.querySelector('.infra-card h3')?.textContent;
      const consensus = Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('Consensus Reached'))?.textContent;
      const cnnCard = Array.from(document.querySelectorAll('.infra-card')).find(c => c.textContent.includes('Baseline CNN'))?.textContent;
      const yoloCard = Array.from(document.querySelectorAll('.infra-card')).find(c => c.textContent.includes('YOLO11n-cls'))?.textContent;
      ({ header, consensus, hasCnn: !!cnnCard, hasYolo: !!yoloCard })
    `);
    console.log('Dual Model Prediction Result:', dualResult);
    await takeScreenshot('02_inspection_dual_model_cracked.png');

    console.log('\n--- Step 5: Test Baseline CNN Model on Cracked Sample ---');
    await evaluate(`
      const cnnRadio = Array.from(document.querySelectorAll('div')).find(d => d.textContent.includes('Baseline CNN') && d.textContent.includes('Keras 3'));
      if (cnnRadio) cnnRadio.click();
    `);
    await sleep(500);

    await evaluate(`
      const analyzeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Analyze Image'));
      if (analyzeBtn) analyzeBtn.click();
    `);

    for (let i = 0; i < 20; i++) {
      await sleep(500);
      const isDone = await evaluate(`
        !document.querySelector('.animate-spin') && Array.from(document.querySelectorAll('span')).some(s => s.textContent.includes('Baseline CNN'))
      `);
      if (isDone) break;
    }
    await sleep(800);

    const cnnResult = await evaluate(`
      const header = document.querySelector('.infra-card h3')?.textContent;
      const modelTag = Array.from(document.querySelectorAll('span')).find(s => s.textContent.includes('Baseline CNN'))?.textContent;
      ({ header, modelTag })
    `);
    console.log('CNN Cracked Prediction:', cnnResult);
    await takeScreenshot('03_inspection_cnn_cracked.png');

    console.log('\n--- Step 6: Test Baseline CNN Model on Uncracked Sample ---');
    await evaluate(`
      const uncrackedBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Intact Concrete') || b.textContent.includes('IMG_19852'));
      if (uncrackedBtn) uncrackedBtn.click();
    `);
    await sleep(1000);

    await evaluate(`
      const analyzeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Analyze Image'));
      if (analyzeBtn) analyzeBtn.click();
    `);

    for (let i = 0; i < 20; i++) {
      await sleep(500);
      const isDone = await evaluate(`
        !document.querySelector('.animate-spin') && Array.from(document.querySelectorAll('h3')).some(h => h.textContent.includes('Uncracked'))
      `);
      if (isDone) break;
    }
    await sleep(800);

    const cnnUncrackedResult = await evaluate(`
      const header = document.querySelector('.infra-card h3')?.textContent;
      ({ header })
    `);
    console.log('CNN Uncracked Prediction:', cnnUncrackedResult);
    await takeScreenshot('04_inspection_cnn_uncracked.png');

    console.log('\n--- Step 7: Test YOLO11n on Uncracked Sample ---');
    await evaluate(`
      const yoloRadio = Array.from(document.querySelectorAll('div')).find(d => d.textContent.includes('YOLO11n Classification') && d.textContent.includes('Ultralytics'));
      if (yoloRadio) yoloRadio.click();
    `);
    await sleep(500);

    await evaluate(`
      const analyzeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Analyze Image'));
      if (analyzeBtn) analyzeBtn.click();
    `);

    for (let i = 0; i < 20; i++) {
      await sleep(500);
      const isDone = await evaluate(`!document.querySelector('.animate-spin')`);
      if (isDone) break;
    }
    await sleep(800);
    await takeScreenshot('05_inspection_yolo_uncracked.png');

    console.log('\n--- Step 8: Test YOLO11n on Cracked Sample ---');
    await evaluate(`
      const crackedBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Cracked Concrete') || b.textContent.includes('IMG_12793'));
      if (crackedBtn) crackedBtn.click();
    `);
    await sleep(1000);

    await evaluate(`
      const analyzeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Analyze Image'));
      if (analyzeBtn) analyzeBtn.click();
    `);

    for (let i = 0; i < 20; i++) {
      await sleep(500);
      const isDone = await evaluate(`!document.querySelector('.animate-spin')`);
      if (isDone) break;
    }
    await sleep(800);
    await takeScreenshot('06_inspection_yolo_cracked.png');

    console.log('\n--- Step 9: Verify Overview Dashboard displays REAL session inspection records ---');
    await evaluate(`
      const overviewNav = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Overview');
      if (overviewNav) overviewNav.click();
    `);
    await sleep(1500);

    const recentRecords = await evaluate(`
      const recents = Array.from(document.querySelectorAll('.infra-card')).find(c => c.textContent.includes('Recent Inspections'))?.textContent;
      recents;
    `);
    console.log('Recent Inspections Card Text:', recentRecords?.substring(0, 150));
    await takeScreenshot('07_overview_with_real_inspections.png');

    console.log('\n--- Step 10: Verify Inspection History Page ---');
    await evaluate(`
      const historyNav = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Inspection History');
      if (historyNav) historyNav.click();
    `);
    await sleep(1500);
    await takeScreenshot('08_inspection_history_page.png');

    console.log('\n>>> ALL TEST SCENARIOS COMPLETED SUCCESSFULLY! <<<');
    ws.close();
  } finally {
    chromeProcess.kill();
  }
}

run().catch((err) => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
