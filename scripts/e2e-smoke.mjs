#!/usr/bin/env node
/**
 * ArthCalculator Headless Chrome CDP E2E Smoke Test Suite
 * Zero external npm dependencies (uses Node built-in http, fetch, WebSocket + Chrome DevTools Protocol).
 */

import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { spawn, execSync } from "node:child_process";
import os from "node:os";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".xml": "application/xml; charset=utf-8"
};

function findChrome() {
  const candidates = [
    process.env.CHROME_BIN,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser"
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  for (const cmd of ["google-chrome", "chromium", "chromium-browser"]) {
    try {
      const p = execSync(`command -v ${cmd}`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
      if (p) return p;
    } catch (_) {}
  }
  return null;
}

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url, "http://127.0.0.1");
    let relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, "");
    let full = path.join(ROOT, relPath);
    if (!full.startsWith(ROOT)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
      full = path.join(full, "index.html");
    }
    if (!fs.existsSync(full)) {
      res.writeHead(404);
      return res.end("Not found");
    }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(full).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.pending = new Map();
    this.listeners = [];
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else {
        for (const fn of this.listeners) fn(msg);
      }
    });
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  onEvent(fn) {
    this.listeners.push(fn);
  }
  close() {
    this.ws.close();
  }
}

async function run() {
  const chromeBin = findChrome();
  if (!chromeBin) {
    console.error("Chrome/Chromium not found; set CHROME_BIN.");
    process.exit(1);
  }

  const { server, baseUrl } = await startStaticServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "arth-e2e-"));
  const port = 9333 + Math.floor(Math.random() * 500);

  const chromeStderr = [];
  const chromeProc = spawn(chromeBin, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-allow-origins=*",
    "--remote-debugging-address=127.0.0.1",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${userDataDir}`,
    "about:blank"
  ], { stdio: ["ignore", "ignore", "pipe"] });
  chromeProc.stderr.on("data", (d) => chromeStderr.push(d.toString()));

  let earlyExit = null;
  chromeProc.on("exit", (code, sig) => {
    earlyExit = `code=${code} sig=${sig}`;
  });

  let cdp = null;
  try {
    let wsUrl = null;
    for (let i = 0; i < 100; i++) {
      if (earlyExit) break;
      try {
        const resp = await fetch(`http://127.0.0.1:${port}/json/list`);
        const pages = await resp.json();
        let page = pages.find((p) => p.type === "page");
        if (!page) {
          const newResp = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" });
          if (newResp.ok) page = await newResp.json();
        }
        if (page && page.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 150));
    }
    if (!wsUrl) {
      throw new Error(`Failed to connect to Chrome DevTools (bin=${chromeBin}, earlyExit=${earlyExit}, stderr=${chromeStderr.join("").slice(-500)})`);
    }

    cdp = new CdpClient(wsUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });

    const pageErrors = [];
    const consoleErrors = [];
    const failedLocal = [];

    cdp.onEvent((msg) => {
      if (msg.method === "Runtime.exceptionThrown") {
        pageErrors.push(msg.params.exceptionDetails?.text || "Runtime exception");
      }
      if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
        consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(" "));
      }
      if (msg.method === "Network.responseReceived") {
        const u = msg.params.response.url;
        const st = msg.params.response.status;
        if (u.startsWith(baseUrl) && st >= 400) {
          failedLocal.push(`${st} ${u}`);
        }
      }
    });

    async function evalJs(expression) {
      const res = await cdp.send("Runtime.evaluate", {
        expression,
        awaitPromise: true,
        returnByValue: true
      });
      if (res.exceptionDetails) {
        throw new Error(`Eval error: ${res.exceptionDetails.text}`);
      }
      return res.result?.value;
    }

    async function waitFor(predicateExpr, timeoutMs = 6000) {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        const ok = await evalJs(`Boolean(${predicateExpr})`);
        if (ok) return true;
        await new Promise((r) => setTimeout(r, 150));
      }
      return false;
    }

    async function goto(urlPath) {
      let domReady = false;
      const handler = (m) => {
        if (m.method === "Page.domContentEventFired" || m.method === "Page.loadEventFired") {
          domReady = true;
        }
      };
      cdp.onEvent(handler);
      try {
        await cdp.send("Page.navigate", { url: baseUrl + urlPath });
        for (let i = 0; i < 100 && !domReady; i++) {
          await new Promise((r) => setTimeout(r, 100));
        }
      } finally {
        cdp.listeners = cdp.listeners.filter((x) => x !== handler);
      }
      await new Promise((r) => setTimeout(r, 500));
    }

    // 1. Homepage + Dark Mode + Quick Calculator + Mobile Overflow
    await goto("/");
    const homeCheck = await evalJs(`(() => {
      const themeBtn = document.getElementById('themeToggleBtn') || document.querySelector('[data-theme-toggle="1"]');
      if (themeBtn) themeBtn.click();
      const darkOn = document.documentElement.classList.contains('dark');
      const stored = localStorage.getItem('arth_theme');
      if (themeBtn) themeBtn.click(); // restore light
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      return {
        darkOn,
        stored,
        overflow,
        sipTotal: document.getElementById('qcSipTotal')?.textContent?.trim(),
        hasStudies: Boolean(document.getElementById('studies-2026-heading'))
      };
    })()`);
    if (!homeCheck.darkOn || homeCheck.stored !== "dark" || homeCheck.overflow || !homeCheck.hasStudies) {
      throw new Error(`Homepage check failed: ${JSON.stringify(homeCheck)}`);
    }
    console.log("PASS / :", homeCheck);

    // 2. SIP Flagship Calculator + Live Recalc + Embed/Share/CSV + Charts
    await goto("/sip/");
    const sipCheck = await evalJs(`(() => {
      const before = document.getElementById('maturityValue')?.textContent;
      const inp = document.getElementById('monthlyInput');
      if (inp) {
        inp.value = '25000';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return new Promise((resolve) => setTimeout(() => {
        const after = document.getElementById('maturityValue')?.textContent;
        resolve({
          changed: before !== after,
          before,
          after,
          hasShare: Boolean(document.getElementById('arthProShareBtn')),
          hasCsv: Boolean(document.getElementById('arthProCsvBtn')),
          hasEmbed: Boolean(document.getElementById('arthEmbedTriggerBtn')),
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1
        });
      }, 150));
    })()`);
    if (!sipCheck.changed || !sipCheck.hasShare || !sipCheck.hasCsv || !sipCheck.hasEmbed || sipCheck.overflow) {
      throw new Error(`/sip/ check failed: ${JSON.stringify(sipCheck)}`);
    }
    console.log("PASS /sip/ :", sipCheck);

    // 3. ?embed=1 Mode
    await goto("/sip/?embed=1");
    const embedCheck = await evalJs(`(() => {
      const isEmbed = document.documentElement.classList.contains('arth-embed-mode');
      const navHidden = getComputedStyle(document.getElementById('navbar')).display === 'none';
      const barVisible = Boolean(document.getElementById('arthEmbedBar'));
      return { isEmbed, navHidden, barVisible };
    })()`);
    if (!embedCheck.isEmbed || !embedCheck.navHidden || !embedCheck.barVisible) {
      throw new Error(`/sip/?embed=1 check failed: ${JSON.stringify(embedCheck)}`);
    }
    console.log("PASS /sip/?embed=1 :", embedCheck);

    // 4. Car Loan (newly wired ArthPro + Embed + CSV + Share)
    await goto("/car-loan/");
    await waitFor("document.getElementById('arthProCharts') && document.getElementById('arthEmbedTriggerBtn')", 6000);
    const carCheck = await evalJs(`(() => ({
      hasProCharts: Boolean(document.getElementById('arthProCharts')),
      hasShare: Boolean(document.getElementById('arthProShareBtn')),
      hasEmbed: Boolean(document.getElementById('arthEmbedTriggerBtn')),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    }))()`);
    if (!carCheck.hasProCharts || !carCheck.hasShare || !carCheck.hasEmbed || carCheck.overflow) {
      throw new Error(`/car-loan/ check failed: ${JSON.stringify(carCheck)}`);
    }
    console.log("PASS /car-loan/ :", carCheck);

    // 5. Auto Quick-Presets Calculator (/44ad-presumptive-tax-calculator/)
    await goto("/44ad-presumptive-tax-calculator/");
    const presetCheck = await evalJs(`(() => ({
      hasAutoPresets: Boolean(document.getElementById('arthAutoPresets')),
      presetCount: document.querySelectorAll('#arthAutoPresets button').length,
      hasEmbed: Boolean(document.getElementById('arthEmbedTriggerBtn')),
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    }))()`);
    if (!presetCheck.hasAutoPresets || presetCheck.presetCount < 2 || !presetCheck.hasEmbed || presetCheck.overflow) {
      throw new Error(`/44ad-presumptive-tax-calculator/ check failed: ${JSON.stringify(presetCheck)}`);
    }
    console.log("PASS /44ad-presumptive-tax-calculator/ :", presetCheck);

    // 6. Newly upgraded Blog Interactive Mini-Calculator
    await goto("/blog/4-percent-withdrawal-rule-indian-retirees/");
    const blogCheck = await evalJs(`(() => {
      const before = document.getElementById('bmc_o1')?.textContent;
      const a = document.getElementById('bmc_a');
      if (a) {
        a.value = '100000';
        a.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const after = document.getElementById('bmc_o1')?.textContent;
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      return { before, after, changed: before !== after, overflow };
    })()`);
    if (!blogCheck.changed || blogCheck.overflow) {
      throw new Error(`Blog mini-calc check failed: ${JSON.stringify(blogCheck)}`);
    }
    console.log("PASS /blog/4-percent-withdrawal-rule-indian-retirees/ :", blogCheck);

    if (pageErrors.length > 0 || consoleErrors.length > 0 || failedLocal.length > 0) {
      throw new Error(`Runtime errors detected: pageErrors=${JSON.stringify(pageErrors)}, consoleErrors=${JSON.stringify(consoleErrors)}, failedLocal=${JSON.stringify(failedLocal)}`);
    }

    console.log("E2E SMOKE TESTS PASSED: 0 page errors, 0 console errors, 0 failed local assets, 0 mobile overflows.");
  } finally {
    if (cdp) cdp.close();
    chromeProc.kill("SIGKILL");
    server.close();
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch (_) {}
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
