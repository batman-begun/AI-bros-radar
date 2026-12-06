import type { mountScene } from "./scene";
import type { Shape } from "./matrix/motion";
const host = document.querySelector<HTMLElement>("#scene")!;
const slider = document.querySelector<HTMLInputElement>("#timeline")!;
const output = document.querySelector<HTMLOutputElement>("#time-label")!;
const status = document.querySelector<HTMLElement>(".status")!;
let scene: ReturnType<typeof mountScene> | undefined;
let playing = false,
  raf = 0;
const replay = document.querySelector<HTMLButtonElement>("#replay")!;
function stop() {
  playing = false;
  cancelAnimationFrame(raf);
  replay.textContent = "Chạy một lượt ↗";
}
function set(t: number) {
  stop();
  scene?.setTimeline(t);
}
host.addEventListener("timeline", (e) => {
  const t = (e as CustomEvent<number>).detail;
  slider.value = String(Math.round(t * 1000));
  output.value = `${Math.round(t * 100)}%`;
  sessionStorage.setItem("nepgap-t", String(t));
});
slider.addEventListener("input", () => set(Number(slider.value) / 1000));
replay.addEventListener("click", () => {
  if (!scene) return;
  if (playing) {
    stop();
    return;
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    set(scene.timeline < 0.5 ? 1 : 0);
    return;
  }
  playing = true;
  replay.textContent = "Dừng ở đây Ⅱ";
  const start = performance.now(),
    from = scene.timeline >= 0.99 ? 0 : scene.timeline;
  const tick = (now: number) => {
    if (!playing) return;
    const t = Math.min(1, from + (now - start) / 6500);
    scene!.setTimeline(t);
    if (t < 1) raf = requestAnimationFrame(tick);
    else stop();
  };
  raf = requestAnimationFrame(tick);
});
function reset() {
  stop();
  scene?.reset();
  document
    .querySelectorAll("[data-shape]")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String((b as HTMLElement).dataset.shape === "woman"),
      ),
    );
  document.querySelector("#portal-note")!.textContent =
    "WOMAN — Một hình người đang thở giữa các chữ số.";
}
document.querySelector(".reset")!.addEventListener("click", reset);
document.querySelectorAll<HTMLButtonElement>("[data-shape]").forEach((b) =>
  b.addEventListener("click", () => {
    scene?.view(b.dataset.shape as Shape);
    const note = document.querySelector<HTMLElement>("#portal-note")!;
    note.textContent = {
      woman: "WOMAN — Một hình người đang thở giữa các chữ số.",
      ocean: "OCEAN — Hai ghi chép, nguồn được kiểm tra ngày 05.12.2026.",
      brain:
        "BRAIN — Từ giả thuyết skill đến phương pháp chấm: một liên kết có lý do.",
    }[b.dataset.shape as Shape];
    document
      .querySelectorAll("[data-shape]")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }),
);
const points = new Map<number, { x: number; y: number }>();
let pinchDistance = 0;
let gesture: "orbit" | "scrub" = "orbit";
function distance() {
  const [a, b] = [...points.values()];
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
}
host.addEventListener("pointerdown", (e) => {
  if ((e.target as HTMLElement).closest("button") || !scene) return;
  stop();
  host.setPointerCapture(e.pointerId);
  points.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (points.size === 1) {
    const rect = host.getBoundingClientRect();
    const hit = scene.nearestTrail(e.clientX - rect.left, e.clientY - rect.top);
    gesture = hit.distance < 18 ? "scrub" : "orbit";
    if (gesture === "scrub") set(hit.t);
  }
  if (points.size === 2) {
    pinchDistance = distance();
    gesture = "orbit";
  }
});
host.addEventListener("pointermove", (e) => {
  const old = points.get(e.pointerId);
  if (!old || !scene) return;
  points.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (points.size >= 2) {
    const d = distance();
    if (d && pinchDistance) scene.zoom(pinchDistance / d);
    pinchDistance = d;
  } else if (gesture === "scrub") {
    const rect = host.getBoundingClientRect();
    set(scene.nearestTrail(e.clientX - rect.left, e.clientY - rect.top).t);
  } else {
    scene.orbit(e.clientX - old.x, e.clientY - old.y);
  }
});
function release(e: PointerEvent) {
  points.delete(e.pointerId);
  pinchDistance = 0;
  if (host.hasPointerCapture(e.pointerId))
    host.releasePointerCapture(e.pointerId);
}
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  host.addEventListener(type, (e) => release(e as PointerEvent));
// Keyboard alternatives are local to the instrument; article scrolling remains native.
host.tabIndex = 0;
host.addEventListener("keydown", (e) => {
  if ((e.target as HTMLElement).closest("button")) return;
  const actions: Record<string, () => void> = {
    ArrowLeft: () => scene?.orbit(-8, 0),
    ArrowRight: () => scene?.orbit(8, 0),
    ArrowUp: () => scene?.orbit(0, -8),
    ArrowDown: () => scene?.orbit(0, 8),
    "+": () => scene?.zoom(0.9),
    "-": () => scene?.zoom(1.1),
    Home: reset,
  };
  if (actions[e.key]) {
    e.preventDefault();
    actions[e.key]();
  }
});
host.addEventListener("scene-lost", () => {
  stop();
  status.textContent =
    "Cảnh 3D tạm dừng. Hai ghi chép và nguồn bên dưới vẫn đọc được.";
});
async function load() {
  try {
    const { mountScene } = await import("./scene");
    scene = mountScene(host);
    const stored = Number(sessionStorage.getItem("nepgap-t"));
    if (sessionStorage.getItem("nepgap-t") !== null) scene.setTimeline(stored);
    host.querySelector(".scene-fallback")?.remove();
    Object.assign(window, {
      nepGap: { scene, getPointers: () => points.size },
    });
  } catch (error) {
    status.textContent =
      "Thiết bị chưa mở được cảnh 3D. Mời bạn đọc hai ghi chép bên dưới.";
    console.warn("Scene unavailable", error);
  }
}
const observer = new IntersectionObserver(
  (entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      observer.disconnect();
      void load();
    }
  },
  { rootMargin: "180px" },
);
observer.observe(host);
