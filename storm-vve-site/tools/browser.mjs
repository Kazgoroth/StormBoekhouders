// Kleine browserbesturing via het DevTools-protocol. Geen pakketten nodig (Node 22+ heeft WebSocket).
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PADEN = [
  process.env.BROWSER_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
];
export const browserPad = () => PADEN.find((p) => p && existsSync(p));
export const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

export async function startBrowser() {
  const map = mkdtempSync(join(tmpdir(), 'vve-browser-'));
  const proces = spawn(browserPad(), ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', '--allow-file-access-from-files',
    '--remote-debugging-port=0', `--user-data-dir=${map}`, 'about:blank'], { stdio: 'ignore' });
  let poort;
  for (let i = 0; i < 100 && !poort; i++) {
    await wacht(100);
    try { poort = readFileSync(join(map, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { /* nog niet klaar */ }
  }
  if (!poort) throw new Error('Browser start niet');
  return {
    pagina: () => nieuwePagina(poort),
    async stop() {
      const klaar = new Promise((r) => proces.once('exit', r));
      proces.kill(); await klaar;
      try { rmSync(map, { recursive: true, force: true, maxRetries: 5 }); } catch { /* tijdelijke map */ }
    },
  };
}

async function nieuwePagina(poort) {
  const doel = await (await fetch(`http://127.0.0.1:${poort}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(doel.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0;
  const open = new Map();
  const p = { verzoeken: [], fouten: [] };
  let geladen;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const { ok, nee } = open.get(m.id); open.delete(m.id);
      if (m.error) nee(new Error(m.error.message)); else ok(m.result);
    } else if (m.method === 'Page.loadEventFired') geladen?.();
    else if (m.method === 'Network.requestWillBeSent') p.verzoeken.push({ url: m.params.request.url, methode: m.params.request.method, data: m.params.request.postData });
    else if (m.method === 'Runtime.exceptionThrown') p.fouten.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') p.fouten.push(`${m.params.entry.text} ${m.params.entry.url ?? ''}`);
  };
  const cdp = (method, params = {}) => new Promise((ok, nee) => { open.set(++id, { ok, nee }); ws.send(JSON.stringify({ id, method, params })); });
  await Promise.all(['Page', 'Runtime', 'Network', 'Log'].map((d) => cdp(`${d}.enable`)));

  p.cdp = cdp;
  p.ga = async (url) => {
    const klaar = new Promise((r) => { geladen = r; });
    await cdp('Page.navigate', { url }); await klaar;
    await p.js('document.fonts.ready.then(() => true)'); await wacht(60);
  };
  p.js = async (expr) => {
    const r = await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  p.scherm = (width, height, mobiel = width < 768) => cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: mobiel });
  p.media = (features, media = '') => cdp('Emulation.setEmulatedMedia', { media, features });
  // Echte muisklik op het midden van een element, zodat een bedekt element de test laat falen.
  p.klik = async (sel) => {
    const plek = await p.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null;
      const b0 = e.getBoundingClientRect(); if (b0.top < 100 || b0.bottom > innerHeight - 90) e.scrollIntoView({ block: 'center', behavior: 'instant' });
      const b = e.getBoundingClientRect(); const x = b.x + b.width / 2, y = b.y + b.height / 2;
      const boven = document.elementFromPoint(x, y); const label = e.closest('label') ?? (e.id && document.querySelector('label[for="' + e.id + '"]'));
      return { x, y, vrij: !!boven && (e.contains(boven) || boven.contains(e) || !!label?.contains(boven)), boven: boven?.outerHTML.slice(0, 120) }; })()`);
    if (!plek) throw new Error(`Niet gevonden: ${sel}`);
    if (!plek.vrij) throw new Error(`Bedekt: ${sel} door ${plek.boven}`);
    for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x: plek.x, y: plek.y, button: 'left', clickCount: 1 });
    await wacht(40);
  };
  const TOETS = { Tab: 9, Enter: 13, Escape: 27, ' ': 32, ArrowDown: 40, ArrowUp: 38 };
  p.toets = async (key, modifiers = 0) => {
    const basis = { key, code: key === ' ' ? 'Space' : key, windowsVirtualKeyCode: TOETS[key], modifiers };
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', ...basis, ...(key === 'Enter' ? { text: '\r' } : key === ' ' ? { text: ' ' } : {}) });
    await cdp('Input.dispatchKeyEvent', { type: 'keyUp', ...basis }); await wacht(30);
  };
  p.typ = async (sel, tekst) => {
    await p.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.focus(); e.select?.(); })()`);
    if (tekst === '') await p.js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.value=''; e.dispatchEvent(new Event('input',{bubbles:true})); })()`);
    else await cdp('Input.insertText', { text: tekst });
  };
  p.foto = async (opties = {}) => Buffer.from((await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: !!opties.clip || !!opties.heel, ...(opties.clip ? { clip: { scale: 1, ...opties.clip } } : {}) })).data, 'base64');
  p.pdf = async () => Buffer.from((await cdp('Page.printToPDF', { preferCSSPageSize: true, printBackground: false })).data, 'base64');
  return p;
}
