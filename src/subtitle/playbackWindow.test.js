import {
  getSubtitleLookaheadSeconds,
  MAX_SUBTITLE_LOOKAHEAD_SECONDS,
} from "./playbackWindow";

describe("getSubtitleLookaheadSeconds", () => {
  test.each([
    [1, 90],
    [1.5, 135],
    [2, 180],
    [3, 180],
  ])("scales a 90 second window at %sx and caps it", (rate, expected) => {
    expect(
      getSubtitleLookaheadSeconds({ preTrans: 90, playbackRate: rate })
    ).toBe(expected);
  });

  test("does not schedule future subtitles while paused", () => {
    expect(
      getSubtitleLookaheadSeconds({
        preTrans: 90,
        playbackRate: 3,
        isPaused: true,
      })
    ).toBe(0);
  });

  test("adds bounded latency headroom without exceeding the maximum", () => {
    expect(
      getSubtitleLookaheadSeconds({
        preTrans: 20,
        playbackRate: 1.5,
        requestLatencyMs: 3000,
      })
    ).toBe(39);
    expect(
      getSubtitleLookaheadSeconds({
        preTrans: 36000,
        playbackRate: 3,
        requestLatencyMs: 30000,
      })
    ).toBe(MAX_SUBTITLE_LOOKAHEAD_SECONDS);
  });
});
