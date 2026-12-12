export const MAX_SUBTITLE_LOOKAHEAD_SECONDS = 180;

/** Keep subtitle work close to playback while accounting for speed and latency. */
export function getSubtitleLookaheadSeconds({
  preTrans = 90,
  playbackRate = 1,
  isPaused = false,
  requestLatencyMs = 0,
} = {}) {
  if (isPaused) return 0;

  const baseSeconds = Number.isFinite(Number(preTrans))
    ? Math.max(10, Number(preTrans))
    : 90;
  const rate = Number.isFinite(Number(playbackRate))
    ? Math.min(3, Math.max(0.5, Number(playbackRate)))
    : 1;
  const latencySeconds = Number.isFinite(Number(requestLatencyMs))
    ? Math.min(15, Math.max(0, Number(requestLatencyMs) / 1000))
    : 0;

  return Math.min(
    MAX_SUBTITLE_LOOKAHEAD_SECONDS,
    Math.max(10, baseSeconds * rate + latencySeconds * rate * 2)
  );
}
