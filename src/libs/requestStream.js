/**
 * @file requestStream.js
 * @description 流式网络请求适配层。负责 native fetch stream、WebExtension Port 代理，
 * 以及 SSE 数据帧的增量解包与取消传播。
 */

import browser from "webextension-polyfill";
import { isExt } from "./client";
import { isBg } from "./browser";
import { PORT_STREAM_FETCH } from "../config";
import { createSSEParser, createAsyncQueue } from "./stream";
import { httpRequestError, restoreRequestError } from "./requestError";
import {
  createTimeoutSignal,
  mergeAbortSignals,
  normalizeHttpTimeout,
  resolveHttpTimeout,
} from "./request";

/**
 * 浏览器原生 fetch 的 SSE 流式请求。
 *
 * @param {string} input 请求 URL。
 * @param {Object} [init={}] Fetch 初始化参数。
 * @param {Object|number} [opts] 请求选项；兼容旧调用传入 timeout number。
 * @param {number} [opts.httpTimeout] 超时时间。
 * @param {AbortSignal} [opts.signal] 外部取消信号。
 * @returns {AsyncGenerator<string>} 逐条产出 SSE data 字段。
 */
export async function* fetchStreamNative(input, init = {}, opts = {}) {
  const options = typeof opts === "number" ? { httpTimeout: opts } : opts || {};
  const timeout = normalizeHttpTimeout(options.httpTimeout);
  const signal = mergeAbortSignals([
    init.signal,
    options.signal,
    createTimeoutSignal(timeout),
  ]);
  const response = await fetch(input, { ...init, signal });

  if (!response.ok) {
    throw httpRequestError(response);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const parseSSE = createSSEParser();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      for (const data of parseSSE(decoder.decode(value, { stream: true }))) {
        yield data;
      }
    }
  } finally {
    // 当调用方提前结束 async generator 时，主动释放 reader 锁并推动底层连接关闭。
    await reader.cancel?.();
  }
}

/**
 * WebExtension content script 通过 Port 代理发起 SSE 请求。
 *
 * @param {string} input 请求 URL。
 * @param {Object} init Fetch 初始化参数。
 * @param {Object} opts 请求选项。
 * @returns {AsyncGenerator<string>} 逐条产出 background 推送的 SSE data 字段。
 */
async function* fetchStreamViaPort(input, init, opts) {
  const asyncQueue = createAsyncQueue();
  const { signal, ...serializableOpts } = opts || {};

  let port;
  try {
    port = browser.runtime.connect({ name: PORT_STREAM_FETCH });
  } catch (e) {
    throw new Error("Failed to connect to background: " + e.message);
  }
  const disconnectPort = () => {
    try {
      port.disconnect();
    } catch {
      // Port 可能已被对端关闭，重复断开不应覆盖真正的流式请求错误。
    }
  };

  let settled = false;
  const finish = (error) => {
    if (settled) return;
    settled = true;
    if (error) asyncQueue.error(error);
    else asyncQueue.finish();
  };

  const handleMessage = (message) => {
    if (settled) return;
    switch (message.type) {
      case "delta":
        asyncQueue.push(message.data);
        break;
      case "done":
        finish();
        break;
      case "error":
        finish(
          message.details
            ? restoreRequestError(message.details)
            : new Error(message.error)
        );
        break;
      default:
        break;
    }
  };

  const handleDisconnect = () => {
    if (settled) return;
    const lastError = browser.runtime.lastError;
    finish(
      new Error(
        lastError?.message || "Background stream port disconnected unexpectedly"
      )
    );
  };

  port.onMessage.addListener(handleMessage);
  port.onDisconnect.addListener(handleDisconnect);

  const abortBySignal = () => {
    finish(new DOMException("The operation was aborted.", "AbortError"));
    disconnectPort();
  };

  const alreadyAborted = signal?.aborted;
  if (alreadyAborted) {
    abortBySignal();
  } else {
    signal?.addEventListener?.("abort", abortBySignal, { once: true });
  }

  if (!alreadyAborted) {
    try {
      port.postMessage({
        action: "start",
        // AbortSignal 不能可靠穿过 Port 结构化克隆，background 端会为本次连接重新创建控制器。
        args: { input, init, opts: serializableOpts },
      });
    } catch (error) {
      finish(error);
    }
  }

  try {
    yield* asyncQueue.iterate();
  } finally {
    signal?.removeEventListener?.("abort", abortBySignal);
    port.onMessage.removeListener?.(handleMessage);
    port.onDisconnect.removeListener?.(handleDisconnect);
    // 前台停止消费流时断开 Port，background 会据此 abort 底层 fetch，避免请求继续空跑。
    disconnectPort();
  }
}

/**
 * 根据当前运行环境选择合适的 SSE 流式请求通道。
 *
 * @param {string} input 请求 URL。
 * @param {Object} init Fetch 初始化参数。
 * @param {Object} opts 请求选项。
 * @returns {AsyncGenerator<string>} 逐条产出 SSE data 字段。
 */
export async function* requestStream(input, init, opts = {}) {
  const httpTimeout = await resolveHttpTimeout(opts);
  opts = {
    ...opts,
    httpTimeout,
  };

  if (isExt && !isBg()) {
    yield* fetchStreamViaPort(input, init, opts);
    return;
  }

  yield* fetchStreamNative(input, init, opts);
}
