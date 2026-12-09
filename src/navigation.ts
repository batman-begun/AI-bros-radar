/** Camera navigation is independent of the observatory's physical timeline. */
export type View = {
  focus: string;
  target: [number, number, number];
  azimuth: number;
  elevation: number;
  distance: number;
};
export type Destination = {
  target: [number, number, number];
  distance: number;
  min: number;
  max: number;
};
export function validView(
  value: unknown,
  destination: (id: string) => Destination | undefined,
): value is View {
  const v = value as View;
  const d = v && typeof v.focus === "string" ? destination(v.focus) : undefined;
  return (
    !!d &&
    Array.isArray(v.target) &&
    v.target.length === 3 &&
    v.target.every((n, i) => Number.isFinite(n) && Math.abs(n) < 100) &&
    Number.isFinite(v.azimuth) &&
    Math.abs(v.azimuth) < 1e6 &&
    Number.isFinite(v.elevation) &&
    v.elevation >= -1.1 &&
    v.elevation <= 1.25 &&
    Number.isFinite(v.distance) &&
    v.distance >= 0.5 &&
    v.distance <= 50
  );
}
export class FocusCamera {
  current: View;
  private travel?: { from: View; to: View; start: number };
  constructor(private destination: (id: string) => Destination | undefined) {
    this.current = this.view("home");
  }
  private view(focus: string): View {
    const d = this.destination(focus)!;
    return {
      focus,
      target: [...d.target],
      distance: d.distance,
      azimuth: 0.5,
      elevation: 0.3,
    };
  }
  go(focus: string, now: number, reduced: boolean) {
    if (!this.destination(focus)) return;
    const to = this.view(focus);
    to.azimuth =
      this.current.azimuth +
      Math.atan2(
        Math.sin(0.5 - this.current.azimuth),
        Math.cos(0.5 - this.current.azimuth),
      );
    if (reduced) {
      this.current = to;
      this.travel = undefined;
    } else {
      this.travel = { from: structuredClone(this.current), to, start: now };
      this.current.focus = focus;
    }
  }
  tick(now: number) {
    const t = this.travel;
    if (!t) return;
    const p = Math.max(0, Math.min(1, (now - t.start) / 1100));
    const s = p * p * (3 - 2 * p);
    this.current = {
      focus: t.to.focus,
      target: t.from.target.map(
        (v, i) => v + (t.to.target[i] - v) * s,
      ) as View["target"],
      azimuth: t.from.azimuth + (t.to.azimuth - t.from.azimuth) * s,
      elevation: t.from.elevation + (t.to.elevation - t.from.elevation) * s,
      distance: t.from.distance + (t.to.distance - t.from.distance) * s,
    };
    if (p === 1) this.travel = undefined;
  }
  interrupt(_now: number) {
    // Direct manipulation starts from the last rendered pose, not a newer
    // unrendered interpolation sampled between animation frames.
    this.travel = undefined;
  }
  orbit(dx: number, dy: number, now: number) {
    this.interrupt(now);
    this.current.azimuth += dx * 0.006;
    this.current.elevation = Math.max(
      -1.1,
      Math.min(1.25, this.current.elevation + dy * 0.004),
    );
  }
  zoom(factor: number, now: number) {
    if (!Number.isFinite(factor) || factor <= 0) return;
    this.interrupt(now);
    const d = this.destination(this.current.focus)!;
    this.current.distance = Math.max(
      Math.min(d.min, this.current.distance),
      Math.min(
        Math.max(d.max, this.current.distance),
        this.current.distance * factor,
      ),
    );
  }
  snapshot(): View {
    return structuredClone(this.current);
  }
  restore(value: unknown) {
    if (!validView(value, this.destination)) return false;
    this.current = structuredClone(value);
    this.travel = undefined;
    return true;
  }
  get moving() {
    return !!this.travel;
  }
}
