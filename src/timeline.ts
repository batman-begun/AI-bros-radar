/** All physical responses are functions of this one normalized input. No accumulated deltas. */
export function normalized(value: number) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0.34;
}
export function physicalState(value: number) {
  const t = normalized(value),
    u = normalized((t - 0.42) / 0.58),
    fold = u * u * (3 - 2 * u);
  return {
    t,
    fold,
    plates: [0, 1, 2].map((i) => -fold * (0.62 + i * 0.13)),
    stool: fold * 0.14,
    imp: -fold * 0.08,
    dent: 0.009 * (1 + fold * 4),
  };
}
