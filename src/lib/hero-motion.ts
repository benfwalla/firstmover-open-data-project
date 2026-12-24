// The original hero uses section-wide scroll progress, from start/start to end/start.
const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function heroMotion(scrollProgress: number) {
  const progress = clamp(scrollProgress);
  const copyProgress = clamp(progress / 0.25);
  const spread = (at15: number, at40: number) => progress <= 0.15
    ? at15 * clamp(progress / 0.15)
    : at15 + (at40 - at15) * clamp((progress - 0.15) / 0.25);
  return {
    copyY: 200 * copyProgress,
    copyScale: 1 - 0.3 * copyProgress,
    copyOpacity: 1 - clamp(progress / 0.2),
    notificationOpacity: progress <= 0.08
      ? 0.5 * clamp(progress / 0.08)
      : 0.5 + 0.5 * clamp((progress - 0.08) / 0.12),
    offsets: [spread(30, 70), spread(50, 110), spread(40, 90)],
  };
}
