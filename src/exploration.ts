import { atlas, anchorFor, findingFor, journeyFor } from "./research";
import type { mountScene } from "./scene";
import { validView, type View } from "./navigation";
type Scene = ReturnType<typeof mountScene>;
type Point = {
  focus: string;
  journey: string | null;
  camera: View;
  sheet: boolean;
};
const get = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
export function explore(scene: Scene, host: HTMLElement) {
  let focus = "home",
    journey: string | null = null,
    previous: Point[] = [],
    available = true;
  const sheet = get("idea-sheet");
  const labels = [...host.querySelectorAll<HTMLButtonElement>("[data-focus]")];
  const previousButton = get<HTMLButtonElement>("previous-point");
  const capture = (): Point => ({
    focus,
    journey,
    camera: scene.snapshot(),
    sheet: !sheet.hidden,
  });
  function save() {
    const state = { point: capture(), previous };
    const url = new URL(location.href);
    if (focus === "home") url.searchParams.delete("point");
    else url.searchParams.set("point", focus);
    if (journey) url.searchParams.set("journey", journey);
    else url.searchParams.delete("journey");
    history.replaceState({ ...history.state, research: state }, "", url);
    try {
      sessionStorage.setItem("nepgap-exploration", JSON.stringify(state));
    } catch {
      /* Storage is optional. */
    }
  }
  function showReader() {
    const anchor = anchorFor(focus);
    sheet.hidden = !anchor;
    scene.reader(!!anchor);
    if (!anchor) return;
    const f = findingFor(anchor.findingId),
      j = journeyFor(journey);
    get("idea-context").textContent =
      `${atlas.regions.find((r) => r.id === anchor.region)!.label} · ${j ? j.title : "Khám phá tự do"}`;
    get("idea-title").textContent = f.title;
    get("idea-status").textContent = f.status;
    get("idea-claim").textContent = f.claim;
    get("idea-why").textContent = f.why;
    get("idea-experiment").textContent = f.experiment;
    get("idea-history").textContent = f.history;
    const sources = get("idea-sources");
    sources.replaceChildren();
    for (const source of f.sources) {
      const li = document.createElement("li"),
        a = document.createElement("a");
      a.href = source.url;
      a.textContent = source.label;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      li.append(a);
      sources.append(li);
    }
    if (f.demo) {
      const li = document.createElement("li");
      li.textContent = "Nội dung demo; chưa có nguồn nghiên cứu gốc.";
      sources.append(li);
    }
    get<HTMLAnchorElement>("idea-article").href = f.url;
    get("idea-article").textContent = f.demo
      ? "Đọc nội dung demo ↗"
      : "Đọc toàn bộ ghi chép ↗";
    const next = get("idea-next");
    next.replaceChildren();
    const i = j?.steps.indexOf(focus) ?? -1;
    const relation =
      i >= 0
        ? atlas.relationships.find((r) => r.id === j!.relationships[i])
        : undefined;
    if (relation && j) {
      const reason = document.createElement("p");
      reason.textContent = relation.reason;
      const button = document.createElement("button");
      button.id = "next-waypoint";
      const nextId = j.steps[i + 1];
      button.textContent = `Điểm ${i + 2}/${j.steps.length} → ${findingFor(anchorFor(nextId)!.findingId).title}`;
      button.onclick = () => select(nextId, journey);
      next.append(reason, button);
    } else {
      const note = document.createElement("p");
      note.textContent =
        i >= 0
          ? "Bạn đã đến điểm cuối của hành trình. Có thể quay lại điểm trước hoặc về đài quan sát."
          : "Chọn một hành trình hoặc về đài quan sát để khám phá vùng khác.";
      next.append(note);
    }
    // Only editorially explicit non-demo links are offered as free reading branches.
    for (const relation of atlas.relationships.filter(
      (r) => !r.demo && r.from === f.id && r.id !== j?.relationships[i],
    )) {
      const a = document.createElement("a"),
        p = document.createElement("p");
      const anchor = atlas.anchors.find((a) => a.findingId === relation.to)!;
      a.href = findingFor(relation.to).url;
      a.textContent = `Nhánh đọc: ${findingFor(relation.to).title}`;
      a.onclick = (e) => {
        if (plainClick(e) && available) {
          e.preventDefault();
          select(anchor.id, null);
        }
      };
      p.textContent = relation.reason;
      next.append(p, a);
    }
    sheet.querySelector("details")!.open = false;
    sheet.scrollTop = 0;
  }
  function update() {
    const anchor = anchorFor(focus),
      j = journeyFor(journey),
      step = j?.steps.indexOf(focus) ?? -1;
    const name =
      focus === "home"
        ? "Đài quan sát"
        : anchor
          ? findingFor(anchor.findingId).title
          : (atlas.regions.find((r) => r.id === focus)?.label ?? focus);
    get("location").textContent =
      `${name} · ${j ? `${j.title}${step >= 0 ? ` · ${step + 1}/${j.steps.length}` : " · nhánh tự do"}` : "Tự do khám phá"}`;
    previousButton.disabled = !previous.length;
    host.classList.toggle("exploring", focus !== "home");
    document
      .querySelectorAll<HTMLAnchorElement>("[data-journey]")
      .forEach((a) =>
        a.setAttribute("aria-current", String(a.dataset.journey === journey)),
      );
    scene.highlight(
      j ? j.steps.slice(Math.max(0, step), Math.max(0, step) + 2) : [],
    );
    showReader();
    layout();
  }
  function select(id: string, route: string | null = journey, remember = true) {
    if (!scene.destination(id)) return;
    if (remember) {
      previous.push(capture());
      if (previous.length > 30) previous.shift();
    }
    focus = id;
    journey = journeyFor(route)?.id ?? null;
    scene.focus(id);
    update();
    save();
    if (anchorFor(id)) get("idea-title").focus({ preventScroll: true });
  }
  function home() {
    select("home", journey);
  }
  function layout() {
    if (!available) {
      labels.forEach((b) => (b.hidden = true));
      return;
    }
    const activeRegion = anchorFor(focus)?.region ?? focus;
    const occupied: { x: number; y: number; w: number; h: number }[] = [];
    const rect = host.getBoundingClientRect();
    const sheetRect = sheet.hidden ? null : sheet.getBoundingClientRect();
    const ordered = [...labels].sort(
      (a, b) =>
        Number(b.dataset.focus === focus) - Number(a.dataset.focus === focus),
    );
    for (const button of ordered) {
      const id = button.dataset.focus!,
        anchor = anchorFor(id);
      const nearby = anchor?.region === activeRegion;
      const candidate = focus === "home" ? !anchor : !!anchor && nearby;
      const p = scene.project(id);
      button.hidden = !candidate || !p?.visible;
      if (button.hidden || !p) continue;
      button.setAttribute("aria-pressed", String(id === focus));
      const w = button.offsetWidth,
        h = button.offsetHeight;
      const x = Math.max(10, Math.min(rect.width - w - 10, p.x + 12));
      let y = p.y - h - 12;
      const min = focus === "home" ? 110 : 22;
      // Prioritize the active label. Other collisions are hidden; all anchors remain
      // named in the ordinary HTML list below the canvas.
      if (id === focus) y = Math.max(min, Math.min(rect.height - h - 55, y));
      const overlapsSheet =
        sheetRect &&
        x + w > sheetRect.left - rect.left &&
        x < sheetRect.right - rect.left &&
        y + h > sheetRect.top - rect.top;
      const overlaps = occupied.some(
        (o) =>
          x < o.x + o.w + 7 &&
          x + w + 7 > o.x &&
          y < o.y + o.h + 7 &&
          y + h + 7 > o.y,
      );
      if (y < min || y + h > rect.height - 55 || overlaps || overlapsSheet) {
        button.hidden = true;
        continue;
      }
      button.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
      occupied.push({ x, y, w, h });
    }
  }
  function plainClick(e: MouseEvent) {
    return (
      e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
    );
  }
  for (const button of labels)
    button.onclick = (e) => {
      if (e.detail === 0) select(button.dataset.focus!);
    };
  for (const a of document.querySelectorAll<HTMLAnchorElement>(
    "[data-anchor]",
  )) {
    a.addEventListener("click", (e) => {
      if (!plainClick(e) || !available) return;
      e.preventDefault();
      select(a.dataset.anchor!, a.dataset.route ?? null);
      host.parentElement!.scrollIntoView({
        block: "start",
        behavior: "instant",
      });
    });
  }
  for (const a of document.querySelectorAll<HTMLAnchorElement>(
    "[data-journey]",
  )) {
    a.addEventListener("click", (e) => {
      if (!plainClick(e) || !available) return;
      e.preventDefault();
      const j = journeyFor(a.dataset.journey!)!;
      select(j.steps[0], j.id);
      host.parentElement!.scrollIntoView({
        block: "start",
        behavior: "instant",
      });
    });
  }
  previousButton.onclick = () => {
    const p = previous.pop();
    if (!p) return;
    focus = p.focus;
    journey = p.journey;
    scene.restore(p.camera);
    update();
    sheet.hidden = !p.sheet || !anchorFor(focus);
    scene.reader(!sheet.hidden);
    save();
  };
  get("observatory-home").onclick = home;
  get("close-sheet").onclick = () => {
    sheet.hidden = true;
    scene.reader(false);
    host.focus({ preventScroll: true });
    save();
  };
  host.addEventListener("scene-frame", layout);
  host.addEventListener("scene-lost", () => {
    available = false;
    labels.forEach((b) => (b.hidden = true));
  });
  host.addEventListener("scene-restored", () => {
    available = true;
    layout();
  });
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save();
  });
  get("idea-article").addEventListener("click", save);
  document.querySelector<HTMLElement>(".explore-controls")!.hidden = false;
  // Native Back restores history state; a direct shared ?point URL starts at that
  // destination. Session data is only used when it matches this URL's selection.
  const requested = new URL(location.href).searchParams;
  let state = history.state?.research;
  if (!state)
    try {
      const cached = JSON.parse(
        sessionStorage.getItem("nepgap-exploration") ?? "null",
      );
      if (
        cached?.point.focus === (requested.get("point") ?? "home") &&
        cached?.point.journey === (requested.get("journey") ?? null)
      )
        state = cached;
    } catch {
      /* Malformed optional storage has no effect. */
    }
  if (
    state?.point &&
    state.point.focus === state.point.camera?.focus &&
    scene.restore(state.point.camera)
  ) {
    focus = state.point.camera.focus;
    journey = journeyFor(state.point.journey)?.id ?? null;
    previous = Array.isArray(state.previous)
      ? state.previous
          .filter(
            (p: Point) =>
              p?.camera?.focus === p?.focus &&
              validView(p?.camera, scene.destination),
          )
          .slice(-30)
      : [];
    update();
    sheet.hidden = !state.point.sheet || !anchorFor(focus);
    scene.reader(!sheet.hidden);
  } else if (
    requested.has("point") &&
    scene.destination(requested.get("point")!)
  )
    select(requested.get("point")!, requested.get("journey"), false);
  else update();
  save();
  return {
    select,
    home,
    save,
    get focus() {
      return focus;
    },
    get journey() {
      return journey;
    },
    get previousCount() {
      return previous.length;
    },
  };
}
