import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const root = fileURLToPath(new URL("../../", import.meta.url));
const extensionDir = path.join(root, "build", "chrome");

function chromeCandidates() {
  if (process.env.CHROME_PATH) return [process.env.CHROME_PATH];
  if (process.platform === "win32") {
    return [
      path.join(
        process.env.ProgramFiles || "C:\\Program Files",
        "Google",
        "Chrome",
        "Application",
        "chrome.exe"
      ),
      path.join(
        process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)",
        "Google",
        "Chrome",
        "Application",
        "chrome.exe"
      ),
    ];
  }
  if (process.platform === "darwin") {
    return ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];
  }
  return [
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
}

async function playwrightChromiumCandidates() {
  const browsersPath =
    process.env.PLAYWRIGHT_BROWSERS_PATH ||
    (process.platform === "win32"
      ? path.join(
          process.env.LOCALAPPDATA ||
            path.join(os.homedir(), "AppData", "Local"),
          "ms-playwright"
        )
      : path.join(os.homedir(), ".cache", "ms-playwright"));
  const revisions = await readdir(browsersPath, { withFileTypes: true }).catch(
    () => []
  );
  const browserDirectory =
    process.platform === "win32"
      ? "chrome-win64/chrome.exe"
      : process.platform === "darwin"
        ? "chrome-mac/Chromium.app/Contents/MacOS/Chromium"
        : "chrome-linux/chrome";

  return revisions
    .filter((entry) => entry.isDirectory() && /^chromium-\d+$/.test(entry.name))
    .sort((a, b) => Number(b.name.slice(9)) - Number(a.name.slice(9)))
    .map((entry) => path.join(browsersPath, entry.name, browserDirectory));
}

async function findChrome() {
  const candidates = process.env.CHROME_PATH
    ? chromeCandidates()
    : [...(await playwrightChromiumCandidates()), ...chromeCandidates()];
  for (const candidate of candidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {}
  }
  throw new Error(
    "Chrome was not found. Set CHROME_PATH to the Chrome executable."
  );
}

async function waitFor(readiness, label, timeout = 20000) {
  const start = Date.now();
  let lastError;
  while (Date.now() - start < timeout) {
    try {
      const value = await readiness();
      if (value) return value;
    } catch (error) {
      lastError = error;
    }
    await delay(100);
  }
  throw new Error(
    `Timed out waiting for ${label}${lastError ? `: ${lastError.message}` : ""}`
  );
}

function connectCdp(webSocketUrl) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(webSocketUrl);
    const pending = new Map();
    let commandId = 0;
    let opened = false;

    const session = {
      socket,
      send(method, params = {}) {
        const id = ++commandId;
        return new Promise((resolveCommand, rejectCommand) => {
          pending.set(id, { resolve: resolveCommand, reject: rejectCommand });
          socket.send(JSON.stringify({ id, method, params }));
        });
      },
      async evaluate(expression) {
        const response = await session.send("Runtime.evaluate", {
          expression,
          awaitPromise: true,
          returnByValue: true,
          userGesture: true,
        });
        if (response.exceptionDetails) {
          throw new Error(
            response.exceptionDetails.exception?.description ||
              response.exceptionDetails.text
          );
        }
        return response.result?.value;
      },
      close() {
        if (socket.readyState === WebSocket.OPEN) socket.close();
      },
    };

    socket.addEventListener("open", () => {
      opened = true;
      resolve(session);
    });
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data));
      if (message.id === undefined) return;
      const entry = pending.get(message.id);
      if (!entry) return;
      pending.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message));
      else entry.resolve(message.result || {});
    });
    socket.addEventListener("error", () => {
      const error = new Error("Chrome DevTools WebSocket failed");
      if (!opened) reject(error);
      for (const entry of pending.values()) entry.reject(error);
      pending.clear();
    });
    socket.addEventListener("close", () => {
      const error = new Error("Chrome DevTools connection closed");
      for (const entry of pending.values()) entry.reject(error);
      pending.clear();
    });
  });
}

const records = [];
const server = createServer((request, response) => {
  const requestUrl = new URL(request.url || "/", "http://localhost");
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Headers", "*");
  response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }

  if (requestUrl.pathname === "/echo") {
    const record = {
      from: requestUrl.searchParams.get("from"),
      origin: request.headers.origin || "",
      host: request.headers.host || "",
    };
    records.push(record);
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify(record));
    return;
  }

  if (requestUrl.pathname === "/page") {
    response.setHeader("Content-Type", "text/html; charset=utf-8");
    response.end(
      "<!doctype html><html><body><main>Local extension smoke page</main></body></html>"
    );
    return;
  }

  response.writeHead(404).end("Not found");
});

let tempRoot;
let chrome;
let chromeExit;
let backgroundSession;
let browserSession;
let extensionSession;
const screenshotDir = process.env.LINGOFLOW_CAPTURE_DIR;

async function captureScreenshot(filename) {
  if (!screenshotDir) return;
  await extensionSession.send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });
  const { data } = await extensionSession.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false,
  });
  await mkdir(screenshotDir, { recursive: true });
  await writeFile(path.join(screenshotDir, filename), Buffer.from(data, "base64"));
  await extensionSession.send("Emulation.clearDeviceMetricsOverride");
}

try {
  await access(path.join(extensionDir, "manifest.json"));
  const chromePath = await findChrome();
  tempRoot = await mkdtemp(path.join(os.tmpdir(), "lingoflow-chrome-smoke-"));
  const profileDir = path.join(tempRoot, "profile");
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, resolve);
  });
  const serverPort = server.address().port;

  const args = [
    "--disable-gpu",
    "--disable-background-networking",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-position=-32000,-32000",
    "--window-size=1280,800",
    `--user-data-dir=${profileDir}`,
    `--disable-extensions-except=${extensionDir}`,
    `--load-extension=${extensionDir}`,
    "--remote-debugging-address=127.0.0.1",
    "--remote-debugging-port=0",
    "about:blank",
  ];
  if (process.platform !== "win32") args.unshift("--no-sandbox");
  chrome = spawn(chromePath, args, {
    stdio: ["ignore", "ignore", "pipe"],
    windowsHide: true,
  });
  let chromeStderr = "";
  chrome.stderr.setEncoding("utf8");
  chrome.stderr.on("data", (chunk) => {
    chromeStderr = (chromeStderr + chunk).slice(-4000);
  });
  chrome.once("exit", (code, signal) => {
    chromeExit = { code, signal };
  });

  const activePortPath = path.join(profileDir, "DevToolsActivePort");
  const debugPort = await waitFor(
    async () => {
      if (chromeExit) {
        throw new Error(
          `Chrome exited ${JSON.stringify(chromeExit)}. ${chromeStderr}`
        );
      }
      try {
        const lines = (await readFile(activePortPath, "utf8")).split(/\r?\n/);
        const port = Number(lines[0]);
        if (!port) return undefined;
        const base = `http://127.0.0.1:${port}`;
        const versionResponse = await fetch(`${base}/json/version`);
        if (!versionResponse.ok) return undefined;
        return { port, base, version: await versionResponse.json() };
      } catch {
        return undefined;
      }
    },
    "Chrome DevTools endpoint",
    30000
  );

  browserSession = await connectCdp(debugPort.version.webSocketDebuggerUrl);
  let serviceWorker;
  let extensionInfo;
  const inspectedWorkers = new Map();
  try {
    const match = await waitFor(
      async () => {
        const targetsResponse = await fetch(`${debugPort.base}/json/list`);
        const targets = await targetsResponse.json();
        const workers = targets.filter(
          (target) =>
            target.type === "service_worker" &&
            target.url.endsWith("/background.js")
        );

        for (const candidateWorker of workers) {
          const candidateSession = await connectCdp(
            candidateWorker.webSocketDebuggerUrl
          );
          try {
            await candidateSession.send("Runtime.enable");
            const candidateInfo = await candidateSession.evaluate(`(() => {
            const manifest = chrome.runtime.getManifest();
            return {
              id: chrome.runtime.id,
              name: manifest.name,
              version: manifest.version,
              optionsPage: manifest.options_ui?.page || "",
              homepageUrl: manifest.homepage_url || "",
            };
          })()`);
            inspectedWorkers.set(candidateWorker.url, candidateInfo);
            if (
              candidateInfo.optionsPage === "options.html" &&
              candidateInfo.homepageUrl ===
                "https://github.com/Guivyn/lingoflow"
            ) {
              return { candidateWorker, candidateSession, candidateInfo };
            }
            candidateSession.close();
          } catch {
            candidateSession.close();
          }
        }
        return undefined;
      },
      "LingoFlow service worker",
      20000
    );
    serviceWorker = match.candidateWorker;
    backgroundSession = match.candidateSession;
    extensionInfo = match.candidateInfo;
  } catch (error) {
    throw new Error(
      `${error.message}. Inspected: ${JSON.stringify([...inspectedWorkers.values()])}. Chrome stderr: ${chromeStderr}`
    );
  }
  const extensionId = extensionInfo.id;
  assert.equal(
    extensionInfo.version,
    JSON.parse(await readFile(path.join(extensionDir, "manifest.json"), "utf8"))
      .version
  );
  const initialOnboardingState = await waitFor(
    () =>
      backgroundSession.evaluate(`(async () => {
        const values = await chrome.storage.local.get(null);
        const entry = Object.entries(values).find(([key]) =>
          key.toLowerCase().endsWith("_onboarding")
        );
        if (!entry) return null;
        try {
          const state = typeof entry[1] === "string" ? JSON.parse(entry[1]) : entry[1];
          return state?.status === "pending" ? state : null;
        } catch {
          return null;
        }
      })()`),
    "fresh-install onboarding state"
  );
  assert.equal(initialOnboardingState.status, "pending");
  const optionsTarget = await waitFor(async () => {
    const targetsResponse = await fetch(`${debugPort.base}/json/list`);
    const targets = await targetsResponse.json();
    return targets.find(
      (target) =>
        target.type === "page" &&
        target.url.startsWith(`chrome-extension://${extensionId}/options.html`)
    );
  }, "Options page automatically opened after first install");
  extensionSession = await connectCdp(optionsTarget.webSocketDebuggerUrl);
  await extensionSession.send("Page.enable");
  await extensionSession.send("Runtime.enable");
  try {
    await waitFor(
      () =>
        extensionSession.evaluate(
          "document.readyState === 'complete' && !!document.querySelector('#root')?.children.length"
        ),
      "Options page render"
    );
  } catch (error) {
    const state = await extensionSession.evaluate(
      "JSON.stringify({url: location.href, ready: document.readyState, title: document.title, body: document.body?.innerText, root: document.querySelector('#root')?.innerHTML?.slice(0, 1200)})"
    );
    throw new Error(`${error.message}; page state=${state}`);
  }

  await waitFor(
    () => extensionSession.evaluate("location.hash === '#/onboarding'"),
    "first-install onboarding route"
  );
  await captureScreenshot("04-onboarding.png");
  const clickButton = async (labels, description) => {
    const click = () => extensionSession.evaluate(`(() => {
      const labels = ${JSON.stringify(labels)};
      const button = [...document.querySelectorAll("button")].find((item) =>
        labels.includes(item.textContent.trim())
      );
      if (!button) return false;
      button.click();
      return true;
    })()`);
    await waitFor(click, `${description} button`, 10000);
  };
  await clickButton(
    [
      "Skip onboarding",
      "跳过引导",
      "略過設定流程",
      "オンボーディングをスキップ",
      "온보딩 건너뛰기",
      "Başlangıç ayarlarını atla",
    ],
    "skip onboarding"
  );
  await waitFor(
    () => extensionSession.evaluate("location.hash === '#/'"),
    "normal Options route after skipping onboarding"
  );
  await waitFor(
    () =>
      extensionSession.evaluate(
        "!!document.querySelector('a[href=\"#/onboarding\"]') && !!document.querySelector('a[href=\"#/providers\"]')"
      ),
    "Options navigation links"
  );

  await extensionSession.evaluate(
    "document.querySelector('a[href=\"#/onboarding\"]').click()"
  );
  await waitFor(
    () => extensionSession.evaluate("location.hash === '#/onboarding'"),
    "reopened onboarding route"
  );
  await waitFor(
    () =>
      extensionSession.evaluate(
        "document.querySelectorAll('[role=combobox]').length >= 2"
      ),
    "onboarding language controls"
  );
  const targetLanguageRectJson = await extensionSession.evaluate(`(() => {
    const selects = [...document.querySelectorAll('[role="combobox"]')];
    const target = selects[1];
    if (!target) return null;
    const rect = target.getBoundingClientRect();
    return JSON.stringify({
      x: rect.x + rect.width / 2,
      y: rect.y + rect.height / 2,
    });
  })()`);
  const targetLanguageRect = targetLanguageRectJson
    ? JSON.parse(targetLanguageRectJson)
    : null;
  assert(
    targetLanguageRect,
    `Target language control was not found: ${await extensionSession.evaluate(
      `JSON.stringify({url: location.href, controls: [...document.querySelectorAll('[role="combobox"]')].map((item) => ({tag: item.tagName, text: item.textContent.trim(), display: getComputedStyle(item).display, rect: item.getBoundingClientRect().toJSON()})), body: document.body?.innerText?.slice(0, 800)})`
    )}`
  );
  await extensionSession.send("Input.dispatchMouseEvent", {
    type: "mousePressed",
    x: targetLanguageRect.x,
    y: targetLanguageRect.y,
    button: "left",
    clickCount: 1,
  });
  await extensionSession.send("Input.dispatchMouseEvent", {
    type: "mouseReleased",
    x: targetLanguageRect.x,
    y: targetLanguageRect.y,
    button: "left",
    clickCount: 1,
  });
  try {
    await waitFor(
      () =>
        extensionSession.evaluate(
          "!!document.querySelector('[role=option][data-value=\"en\"]') || !!document.querySelector('li[data-value=\"en\"]')"
        ),
      "target language menu"
    );
  } catch (error) {
    const controls = await extensionSession.evaluate(`JSON.stringify({
      selects: [...document.querySelectorAll('[role="combobox"]')].map((item) => ({text: item.textContent.trim(), label: item.getAttribute('aria-label'), expanded: item.getAttribute('aria-expanded')})),
      options: [...document.querySelectorAll('[role="option"], li.MuiMenuItem-root')].map((item) => ({text: item.textContent.trim(), value: item.getAttribute('data-value'), role: item.getAttribute('role')})),
      body: document.body?.innerText?.slice(0, 1200),
    })`);
    throw new Error(`${error.message}; controls=${controls}`);
  }
  const targetLanguageSelected = await extensionSession.evaluate(`(() => {
    const option = document.querySelector('[role="option"][data-value="en"], li[data-value="en"]');
    if (!option) return false;
    option.click();
    return true;
  })()`);
  assert(targetLanguageSelected, "Could not select English as the target language");
  await clickButton(
    ["Continue", "继续", "繼續", "続行", "계속", "Devam et"],
    "continue to provider step"
  );
  await waitFor(
    () =>
      extensionSession.evaluate(
        `!![...document.querySelectorAll("button")].find((item) => ${JSON.stringify(
          [
            "Skip for now",
            "暂时跳过",
            "暫時略過",
            "今はスキップ",
            "지금 건너뛰기",
            "Şimdilik atla",
          ]
        )}.includes(item.textContent.trim()))`
      ),
    "optional provider step"
  );
  const languageSettings = await extensionSession.evaluate(`(async () => {
    const values = await chrome.storage.local.get(null);
    const settingEntry = Object.entries(values).find(([key]) => key.toLowerCase().includes("_setting_v"));
    const rulesEntry = Object.entries(values).find(([key]) => key.toLowerCase().includes("_rules_v"));
    const setting = settingEntry ? JSON.parse(settingEntry[1]) : {};
    const rules = rulesEntry ? JSON.parse(rulesEntry[1]) : [];
    const globalRule = rules.find((rule) => rule.pattern === "*") || {};
    return {
      reading: setting.tranboxSetting?.toLang,
      subtitles: setting.subtitleSetting?.toLang,
      website: globalRule.toLang,
    };
  })()`);
  assert.deepEqual(languageSettings, {
    reading: "en",
    subtitles: "en",
    website: "en",
  });
  await clickButton(
    [
      "Skip for now",
      "暂时跳过",
      "暫時略過",
      "今はスキップ",
      "지금 건너뛰기",
      "Şimdilik atla",
    ],
    "skip optional provider setup"
  );
  await waitFor(
    () =>
      extensionSession.evaluate(
        `document.body.innerText.includes("Small habits make it easier to return to a book each day.") && document.body.innerText.includes("微小的習慣能讓我們更容易每天重新翻開一本書。") || document.body.innerText.includes("微小的习惯能让我们更容易每天重新翻开一本书。")`
      ),
    "static bilingual onboarding preview"
  );
  await clickButton(
    [
      "Start reading",
      "开始使用",
      "開始閱讀",
      "読書を始める",
      "읽기 시작",
      "Okumaya başla",
    ],
    "finish onboarding"
  );
  await waitFor(
    () => extensionSession.evaluate("location.hash === '#/'"),
    "normal Options route after onboarding completion"
  );
  const onboardingKey = await extensionSession.evaluate(`(async () =>
    Object.keys(await chrome.storage.local.get(null)).find((key) => key.toLowerCase().endsWith("_onboarding")) || null
  )()`);
  assert(onboardingKey, "Onboarding status key was not saved");
  const onboardingState = await extensionSession.evaluate(`(async () => {
    const value = (await chrome.storage.local.get(${JSON.stringify(onboardingKey)}))[${JSON.stringify(onboardingKey)}];
    return typeof value === "string" ? JSON.parse(value) : value;
  })()`);
  assert.equal(onboardingState?.status, "complete");

  await extensionSession.send("Page.reload", { ignoreCache: true });
  await waitFor(
    () =>
      extensionSession.evaluate(
        "location.hash === '#/' && !!document.querySelector('main')?.innerText.trim()"
      ),
    "completed onboarding does not reopen after restart"
  );

  await extensionSession.evaluate(
    `chrome.storage.local.remove(${JSON.stringify(onboardingKey)}).then(() => { location.hash = '#/rules'; return true; })`
  );
  await extensionSession.send("Page.reload", { ignoreCache: true });
  await waitFor(
    () => extensionSession.evaluate("location.hash === '#/rules'"),
    "existing-install Options route without onboarding state"
  );
  await waitFor(
    () =>
      extensionSession.evaluate(
        "!!document.querySelector('main')?.innerText.trim()"
      ),
    "rules page render after restart"
  );
  const initialRoute = await extensionSession.evaluate("location.hash");
  const initialMainText = await extensionSession.evaluate(
    "document.querySelector('main')?.innerText || ''"
  );
  assert.equal(initialRoute, "#/rules", "Options did not open the rules route");
  assert(initialMainText.trim(), "Rules route did not render its main content");
  console.log(
    "Onboarding smoke passed: first-install route, skip, optional service, static preview, completion, and existing-install route."
  );
  await extensionSession.evaluate(
    `window.__initialMainText = ${JSON.stringify(initialMainText)}`
  );

  await extensionSession.evaluate(
    "document.querySelector('a[href=\"#/providers\"]').click()"
  );
  await waitFor(
    () =>
      extensionSession.evaluate(
        "location.hash === '#/providers' && !!document.querySelector('main')?.innerText.trim() && document.querySelector('main')?.innerText !== window.__initialMainText"
      ),
    "React Router navigation to providers"
  );
  const providersMainText = await extensionSession.evaluate(
    "document.querySelector('main')?.innerText || ''"
  );
  assert.notEqual(
    providersMainText,
    initialMainText,
    "React Router navigation did not change the route view"
  );
  await captureScreenshot("05-provider.png");

  await extensionSession.evaluate(
    `chrome.runtime.sendMessage({action: "update_csp", args: {orilist: "http://localhost"}})`
  );
  const originRules = await waitFor(
    () =>
      extensionSession
        .evaluate(
          "chrome.declarativeNetRequest.getDynamicRules().then((rules) => rules.filter((rule) => rule.id >= 10000))"
        )
        .then((rules) => (rules.length ? rules : undefined)),
    "DNR Origin rule registration"
  );
  assert.equal(originRules.length, 1, "Expected one Origin rewrite rule");
  assert.deepEqual(
    originRules[0].condition.initiatorDomains,
    [extensionId],
    "Origin rule is not scoped to the extension initiator"
  );
  assert.deepEqual(originRules[0].condition.resourceTypes, ["xmlhttprequest"]);

  const extensionFetchUrl = `http://localhost:${serverPort}/echo?from=extension`;
  await extensionSession.evaluate(
    `fetch(${JSON.stringify(extensionFetchUrl)}).then((response) => response.text())`
  );
  const extensionRequest = await waitFor(
    () => records.find((record) => record.from === "extension"),
    "extension initiated request"
  );
  assert.equal(
    extensionRequest.origin,
    "http://localhost",
    "DNR did not rewrite the extension request Origin"
  );

  const pageUrl = `http://127.0.0.1:${serverPort}/page`;
  await extensionSession.send("Page.navigate", { url: pageUrl });
  await waitFor(
    () =>
      extensionSession.evaluate(
        "document.readyState === 'complete' && document.querySelector('main')?.textContent.includes('Local extension smoke page')"
      ),
    "ordinary web page load"
  );
  const contentScriptResponse = await waitFor(
    () =>
      backgroundSession.evaluate(`(async () => {
        const [tab] = await chrome.tabs.query({active: true, lastFocusedWindow: true});
        if (!tab?.id) return null;
        try {
          return await chrome.tabs.sendMessage(tab.id, {action: "trans_getrule", args: {}});
        } catch {
          return null;
        }
      })()`),
    "content script rule response"
  );
  assert.equal(
    contentScriptResponse?.rule?.pattern,
    "*",
    "Content script did not return the active global rule"
  );
  const pageFetchUrl = `http://localhost:${serverPort}/echo?from=web`;
  await extensionSession.evaluate(
    `fetch(${JSON.stringify(pageFetchUrl)}).then((response) => response.text())`
  );
  const pageRequest = await waitFor(
    () => records.find((record) => record.from === "web"),
    "ordinary web initiated request"
  );
  assert.equal(
    pageRequest.origin,
    `http://127.0.0.1:${serverPort}`,
    "DNR changed the Origin header of an ordinary web request"
  );

  console.log(
    `Chrome smoke passed: ${debugPort.version.Browser}, extension ${extensionId}`
  );
  console.log(
    "Content script messaging, Options HashRouter navigation, and extension-only DNR Origin rewriting passed."
  );
} finally {
  extensionSession?.close();
  backgroundSession?.close();
  if (browserSession) {
    try {
      await browserSession.send("Browser.close");
    } catch {}
    browserSession.close();
  }
  if (chrome && !chromeExit) {
    chrome.kill();
    await Promise.race([
      new Promise((resolve) => chrome.once("exit", resolve)),
      delay(3000),
    ]);
  }
  if (server.listening) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (tempRoot) await rm(tempRoot, { recursive: true, force: true });
}
