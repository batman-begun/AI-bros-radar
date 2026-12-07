import type { mountScene } from "./scene";
import { explore } from "./exploration";
import type { Shape } from "./matrix/motion";
const host = document.querySelector<HTMLElement>("#scene")!;
const slider = document.querySelector<HTMLInputElement>("#timeline")!;
const output = document.querySelector<HTMLOutputElement>("#time-label")!;
const status = document.querySelector<HTMLElement>(".status")!;
let scene: ReturnType<typeof mountScene> | undefined;
let exploration: ReturnType<typeof explore> | undefined;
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
  try {
    sessionStorage.setItem("nepgap-t", String(t));
  } catch {
    /* Optional storage. */
  }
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
  exploration?.home();
  scene?.reset();
  exploration?.save();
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
      ocean:
        "OCEAN — Hình sóng trong cửa kính; các hành trình nằm ở bộ chọn câu hỏi.",
      brain:
        "BRAIN — Từ giả thuyết skill đến phương pháp chấm: một liên kết có lý do.",
    }[b.dataset.shape as Shape];
    document
      .querySelectorAll("[data-shape]")
      .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }),
);
const points = new Map<number, { x: number; y: number }>();
let tap:
  | { x: number; y: number; id: number; hit: string | undefined }
  | undefined;
let pinchDistance = 0;
let gesture: "orbit" | "scrub" = "orbit";
function distance() {
  const [a, b] = [...points.values()];
  return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
}
host.addEventListener("pointerdown", (e) => {
  const button = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
  if ((button && !button.hasAttribute("data-focus")) || !scene) return;
  stop();
  scene.interrupt();
  host.setPointerCapture(e.pointerId);
  points.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (points.size === 1) {
    const rect = host.getBoundingClientRect();
    const anchorHit =
      button?.dataset.focus ??
      scene.pick(e.clientX - rect.left, e.clientY - rect.top);
    tap = { x: e.clientX, y: e.clientY, id: e.pointerId, hit: anchorHit };
    const hit = scene.nearestTrail(e.clientX - rect.left, e.clientY - rect.top);
    gesture = !anchorHit && hit.distance < 18 ? "scrub" : "orbit";
    if (gesture === "scrub") set(hit.t);
  }
  if (points.size === 2) {
    tap = undefined;
    pinchDistance = distance();
    gesture = "orbit";
  }
});
host.addEventListener("pointermove", (e) => {
  const old = points.get(e.pointerId);
  if (!old || !scene) return;
  if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 7)
    tap = undefined;
  points.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (points.size >= 2) {
    const d = distance();
    if (d && pinchDistance) scene.zoom(pinchDistance / d);
    pinchDistance = d;
  } else if (gesture === "scrub") {
    const rect = host.getBoundingClientRect();
    set(scene.nearestTrail(e.clientX - rect.left, e.clientY - rect.top).t);
  } else if (!tap) {
    scene.orbit(e.clientX - old.x, e.clientY - old.y);
  }
});
function release(e: PointerEvent) {
  if (
    e.type === "pointerup" &&
    tap?.id === e.pointerId &&
    tap.hit &&
    gesture !== "scrub"
  )
    exploration?.select(tap.hit);
  tap = undefined;
  points.delete(e.pointerId);
  pinchDistance = 0;
  if (host.hasPointerCapture(e.pointerId))
    host.releasePointerCapture(e.pointerId);
  exploration?.save();
}
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  host.addEventListener(type, (e) => release(e as PointerEvent));
host.addEventListener(
  "wheel",
  (e) => {
    if (!scene) return;
    e.preventDefault();
    scene.zoom(Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * 0.002));
    exploration?.save();
  },
  { passive: false },
);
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
    exploration?.save();
  }
});
host.addEventListener("scene-lost", () => {
  stop();
  status.textContent =
    "Cảnh 3D tạm dừng. Danh sách, ghi chép, nội dung demo và nguồn bên dưới vẫn đọc được.";
});
host.addEventListener("scene-restored", () => {
  status.textContent = "";
});
async function load() {
  try {
    const { mountScene } = await import("./scene");
    scene = mountScene(host);
    try {
      const stored = sessionStorage.getItem("nepgap-t");
      if (stored !== null) scene.setTimeline(Number(stored));
    } catch {
      /* Optional storage. */
    }
    exploration = explore(scene, host);
    host.querySelector(".scene-fallback")?.remove();
    Object.assign(window, {
      nepGap: { scene, exploration, getPointers: () => points.size },
    });
  } catch (error) {
    status.textContent =
      "Thiết bị chưa mở được cảnh 3D. Mời bạn đọc các hành trình và ghi chép bên dưới.";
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
