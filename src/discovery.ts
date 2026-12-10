import { matchesQuery } from "./discovery-model";

const form = document.querySelector<HTMLFormElement>("#research-search")!;
const query = form.querySelector<HTMLInputElement>("[name=q]")!;
const run = form.querySelector<HTMLSelectElement>("[name=run]")!;
const cards = [...document.querySelectorAll<HTMLElement>("[data-finding]")];
const count = document.getElementById("search-count")!;
const empty = document.getElementById("search-empty")!;

function apply() {
  let visible = 0;
  for (const card of cards) {
    const runs = JSON.parse(card.dataset.runs!) as string[];
    const inRun =
      !run.value ||
      (run.value === "unknown" ? !runs.length : runs.includes(run.value));
    card.hidden = !inRun || !matchesQuery(card.dataset.search!, query.value);
    if (!card.hidden) visible++;
  }
  count.textContent = `${visible} / ${cards.length} ghi chép`;
  empty.hidden = visible > 0;
}

function restore() {
  const params = new URL(location.href).searchParams;
  query.value = params.get("q") ?? "";
  const requested = params.get("run") ?? "";
  run.value = [...run.options].some((o) => o.value === requested)
    ? requested
    : "";
  apply();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const url = new URL(location.href);
  for (const [key, value] of [
    ["q", query.value.trim()],
    ["run", run.value],
  ]) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (url.href !== location.href) history.pushState(null, "", url);
  apply();
});
document.getElementById("search-reset")!.addEventListener("click", () => {
  query.value = "";
  run.value = "";
  form.requestSubmit();
  query.focus();
});
window.addEventListener("popstate", restore);
restore();
form.hidden = false;
