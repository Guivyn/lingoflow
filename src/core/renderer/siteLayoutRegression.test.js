/**
 * @file siteLayoutRegression.test.js
 * @description 高频易错站点（GitHub、arXiv、Substack、X/Twitter、Hacker News）的 DOM 扫描与规则匹配回归测试。
 */

import { DomScanner } from "../scanner/DomScanner";
import { DomKit } from "../dom/DomKit";
import { GLOBAL_RULE } from "../../config/rules";
import { matchRule } from "../../libs/rules";

async function scanSiteHtml(html, url) {
  document.body.innerHTML = html;
  const rawMatched = await matchRule(url);
  const matched = { ...GLOBAL_RULE, ...rawMatched };
  const collected = [];
  const scanner = new DomScanner({
    rule: matched,
    setting: { transInterval: 0, minLength: 2, maxLength: 100000 },
    translationTagName: "lingoflow",
    getIgnoreSelector: () => matched.ignoreSelector || ".notranslate",
    onNode: (node) => {
      if (matched.ignoreSelector && node.closest?.(matched.ignoreSelector)) {
        return;
      }
      collected.push(node);
    },
    getState: () => ({ enabled: true, transAllnow: true, rootMargin: 0 }),
    isElementOrFragment: DomKit.isElementOrFragment,
    isBlockNode: DomKit.isBlockNode,
    hasBlockNode: DomKit.hasBlockNode,
    shouldBreak: (node) =>
      Boolean(matched.ignoreSelector && node.closest?.(matched.ignoreSelector)),
  });

  scanner.init();
  return { matched, collected };
}

describe("High-frequency site layout regression", () => {
  let originalIntersectionObserver;

  beforeEach(() => {
    document.documentElement.innerHTML = "<head></head><body></body>";
    originalIntersectionObserver = global.IntersectionObserver;
    global.IntersectionObserver = class {
      constructor(callback) {
        this.callback = callback;
      }

      observe(target) {
        this.callback([{ target, isIntersecting: true }]);
      }

      unobserve() {}

      disconnect() {}
    };
  });

  afterEach(() => {
    global.IntersectionObserver = originalIntersectionObserver;
    document.body.innerHTML = "";
  });

  test("GitHub: scans prose while ignoring <pre> code blocks", async () => {
    const { collected } = await scanSiteHtml(
      `
      <article class="markdown-body">
        <h1>LingoFlow Architecture</h1>
        <p>Run <code>pnpm build</code> to generate the extension bundle.</p>
        <pre><code>const x = 1; // must not be translated</code></pre>
      </article>
      `,
      "https://github.com/Guivyn/lingoflow"
    );

    const texts = collected.map((n) => n.textContent.trim());
    expect(texts.some((t) => t.includes("LingoFlow Architecture"))).toBe(true);
    expect(texts.some((t) => t.includes("generate the extension bundle"))).toBe(
      true
    );
    expect(texts.some((t) => t.includes("must not be translated"))).toBe(false);
  });

  test("arXiv: scans abstract while ignoring display MathJax blocks", async () => {
    const { collected } = await scanSiteHtml(
      `
      <main>
        <blockquote class="abstract">
          We propose a novel attention mechanism for long sequences.
        </blockquote>
        <div class="MathJax_Display">E = mc^2</div>
      </main>
      `,
      "https://arxiv.org/abs/2401.00001"
    );

    const texts = collected.map((n) => n.textContent.trim());
    expect(texts.some((t) => t.includes("novel attention mechanism"))).toBe(
      true
    );
    expect(texts.some((t) => t === "E = mc^2")).toBe(false);
  });

  test("Substack: scans article paragraphs, blockquotes, and figcaptions", async () => {
    const { collected } = await scanSiteHtml(
      `
      <article class="body markup">
        <p>Open-source tools thrive when users own their data and configuration.</p>
        <blockquote>Local-first software keeps latency low and privacy high.</blockquote>
        <figcaption>Figure 1: Architecture overview</figcaption>
      </article>
      `,
      "https://example.substack.com/p/local-first-reading"
    );

    const texts = collected.map((n) => n.textContent.trim());
    expect(texts.some((t) => t.includes("Open-source tools thrive"))).toBe(
      true
    );
    expect(texts.some((t) => t.includes("Local-first software"))).toBe(true);
    expect(texts.some((t) => t.includes("Architecture overview"))).toBe(true);
  });

  test("X / Twitter: scans tweetText and ignores composer textarea", async () => {
    const { collected } = await scanSiteHtml(
      `
      <main>
        <div data-testid="tweetText"><span>Shipping LingoFlow v2.1.0 to Chrome and Edge today!</span></div>
        <div data-testid="tweetTextarea_0">Draft reply that should never be translated</div>
      </main>
      `,
      "https://x.com/lingoflow/status/123456"
    );

    const texts = collected.map((n) => n.textContent.trim());
    expect(
      texts.some((t) => t.includes("Shipping LingoFlow v2.1.0"))
    ).toBe(true);
    expect(texts.some((t) => t.includes("Draft reply"))).toBe(false);
  });

  test("Hacker News: scans titleline and commtext while ignoring reply button", async () => {
    const { collected } = await scanSiteHtml(
      `
      <table>
        <tr><td class="title"><span class="titleline"><a href="https://example.com">Show HN: LingoFlow open-source bilingual reader</a></span></td></tr>
        <tr><td><div class="commtext">Works smoothly with custom AI providers and local caching.</div><div class="reply"><a href="#">reply</a></div></td></tr>
      </table>
      `,
      "https://news.ycombinator.com/item?id=12345"
    );

    const texts = collected.map((n) => n.textContent.trim());
    expect(texts.some((t) => t.includes("Show HN: LingoFlow"))).toBe(true);
    expect(
      texts.some((t) => t.includes("custom AI providers and local caching"))
    ).toBe(true);
    expect(texts.some((t) => t === "reply")).toBe(false);
  });
});
