import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rm,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const root = fileURLToPath(new URL("../../", import.meta.url));
const outputDir = path.join(root, "assets", "store", "screenshots");

async function findChromium() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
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
  const candidates = revisions
    .filter((entry) => entry.isDirectory() && /^chromium-\d+$/.test(entry.name))
    .sort((a, b) => Number(b.name.slice(9)) - Number(a.name.slice(9)))
    .map((entry) => path.join(browsersPath, entry.name, browserDirectory));

  for (const candidate of candidates) {
    try {
      await access(candidate);
      return candidate;
    } catch {}
  }
  throw new Error("Playwright-managed Chromium was not found.");
}

function connectCdp(webSocketUrl) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(webSocketUrl);
    const pending = new Map();
    let commandId = 0;

    const session = {
      send(method, params = {}) {
        const id = ++commandId;
        return new Promise((resolveCommand, rejectCommand) => {
          pending.set(id, { resolve: resolveCommand, reject: rejectCommand });
          socket.send(JSON.stringify({ id, method, params }));
        });
      },
      async evaluate(expression) {
        const result = await session.send("Runtime.evaluate", {
          expression,
          awaitPromise: true,
          returnByValue: true,
        });
        if (result.exceptionDetails) {
          throw new Error(
            result.exceptionDetails.exception?.description ||
              result.exceptionDetails.text
          );
        }
        return result.result?.value;
      },
      close() {
        if (socket.readyState === WebSocket.OPEN) socket.close();
      },
    };

    socket.addEventListener("open", () => resolve(session));
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data));
      const entry = pending.get(message.id);
      if (!entry) return;
      pending.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message));
      else entry.resolve(message.result || {});
    });
    socket.addEventListener("error", () =>
      reject(new Error("Chromium DevTools connection failed"))
    );
  });
}

async function waitFor(readiness, label, timeout = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const value = await readiness().catch(() => undefined);
    if (value) return value;
    await delay(100);
  }
  throw new Error(`Timed out waiting for ${label}`);
}

const browserPath = await findChromium();
const tempRoot = await mkdtemp(path.join(os.tmpdir(), "lingoflow-showcase-"));
let browser;
let browserExit;
let session;

try {
  browser = spawn(
    browserPath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      `--user-data-dir=${path.join(tempRoot, "profile")}`,
      "--remote-debugging-address=127.0.0.1",
      "--remote-debugging-port=0",
      "about:blank",
    ],
    { stdio: "ignore", windowsHide: true }
  );
  browser.once("exit", (code, signal) => {
    browserExit = { code, signal };
  });

  const endpoint = await waitFor(async () => {
    if (browserExit) throw new Error(JSON.stringify(browserExit));
    const profilePath = path.join(tempRoot, "profile", "DevToolsActivePort");
    const lines = (await readFile(profilePath, "utf8")).split(/\r?\n/);
    const port = Number(lines[0]);
    if (!port) return null;
    const base = `http://127.0.0.1:${port}`;
    const response = await fetch(`${base}/json/version`);
    if (!response.ok) return null;
    return { base, version: await response.json() };
  }, "Chromium DevTools endpoint");

  const targetsResponse = await fetch(`${endpoint.base}/json/list`);
  const targets = await targetsResponse.json();
  const pageTarget = targets.find((target) => target.type === "page");
  assert(pageTarget?.webSocketDebuggerUrl, "Chromium page target was not created");
  session = await connectCdp(pageTarget.webSocketDebuggerUrl);
  await session.send("Page.enable");
  await session.send("Runtime.enable");
  await session.send("Emulation.setDeviceMetricsOverride", {
    width: 1280,
    height: 800,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await session.send("Page.navigate", {
    url: "http://127.0.0.1:3000/#/showcase",
  });
  await waitFor(
    () =>
      session.evaluate(
        `[...document.querySelectorAll("h1")].some((item) => item.textContent.includes("界面验收"))`
      ),
    "the LingoFlow development Showcase page"
  );

  for (const [heading, filename] of [
    ["页内译文样式", "01-web-bilingual.png"],
    ["TranBox", "02-selection.png"],
    ["字幕浮层", "03-subtitles.png"],
  ]) {
    const visible = await session.evaluate(`(() => {
      const heading = [...document.querySelectorAll("h2")].find((item) => item.textContent.trim() === ${JSON.stringify(heading)});
      if (!heading) return false;
      heading.scrollIntoView({block: "start"});
      window.scrollBy(0, -84);
      return true;
    })()`);
    assert(visible, `Showcase section was not found: ${heading}`);
    await delay(300);
    const { data } = await session.send("Page.captureScreenshot", {
      format: "png",
      fromSurface: true,
      captureBeyondViewport: false,
    });
    await mkdir(outputDir, { recursive: true });
    const screenshotPath = path.join(outputDir, filename);
    const png = Buffer.from(data, "base64");
    assert.equal(png.readUInt32BE(16), 1280, `${filename} width`);
    assert.equal(png.readUInt32BE(20), 800, `${filename} height`);
    await writeFile(screenshotPath, png);
    console.log(`Captured ${path.relative(root, screenshotPath)}`);
  }

  console.log(`Showcase assets captured with ${endpoint.version.Browser}.`);
} finally {
  session?.close();
  if (browser && !browserExit) {
    browser.kill();
    await Promise.race([
      new Promise((resolve) => browser.once("exit", resolve)),
      delay(3000),
    ]);
  }
  await rm(tempRoot, { recursive: true, force: true });
}
