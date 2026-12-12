var mockConnect = jest.fn();
var mockLastError;

jest.mock("webextension-polyfill", () => ({
  runtime: {
    connect: (...args) => mockConnect(...args),
    get lastError() {
      return mockLastError;
    },
  },
}));
jest.mock("./client", () => ({ isExt: true }));
jest.mock("./browser", () => ({ isBg: () => false }));
jest.mock("@streamparser/json", () => ({ JSONParser: jest.fn() }));
jest.mock("./request", () => ({
  createTimeoutSignal: jest.fn(),
  mergeAbortSignals: jest.fn((signals) => signals.find(Boolean)),
  normalizeHttpTimeout: jest.fn((timeout) => timeout),
  resolveHttpTimeout: jest.fn(async () => 30),
}));

import { requestStream } from "./requestStream";

const createEvent = () => {
  let listener;
  return {
    addListener: jest.fn((callback) => {
      listener = callback;
    }),
    removeListener: jest.fn((callback) => {
      if (listener === callback) listener = null;
    }),
    dispatch: (value) => listener?.(value),
  };
};

describe("requestStream Port lifecycle", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLastError = undefined;
  });

  test("rejects and removes listeners when the Port disconnects without lastError", async () => {
    const port = {
      onMessage: createEvent(),
      onDisconnect: createEvent(),
      postMessage: jest.fn(),
      disconnect: jest.fn(),
    };
    mockConnect.mockReturnValue(port);

    const stream = requestStream("https://example.test/stream", {}, {});
    const pending = stream.next();
    await new Promise((resolve) => setTimeout(resolve, 0));
    port.onDisconnect.dispatch();

    await expect(pending).rejects.toThrow(
      "Background stream port disconnected unexpectedly"
    );
    expect(port.onMessage.removeListener).toHaveBeenCalledTimes(1);
    expect(port.onDisconnect.removeListener).toHaveBeenCalledTimes(1);
    expect(port.disconnect).toHaveBeenCalledTimes(1);
  });
});
