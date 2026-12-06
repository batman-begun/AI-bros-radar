import { validate } from "./editorial.mjs";
import fs from "node:fs";
import path from "node:path";
export const entries = JSON.parse(
  fs.readFileSync(new URL("../content/entries.json", import.meta.url), "utf8"),
);
validate(entries);
const esc = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const bySlug = (s) => entries.find((e) => e.slug === s);
const article = (e, standalone = false) =>
  `<article id="${e.slug}" class="entry"><p class="entry-meta">Ghi chép ${entries.indexOf(e) + 1} / 02 <span>Kiểm tra nguồn ${e.checked.split("-").reverse().join(".")}</span></p><${standalone ? "h1" : "h2"}>${esc(e.title)}</${standalone ? "h1" : "h2"}><p class="claim">${esc(e.claim)}</p><p class="evidence">${esc(e.status)}</p>${e.sections.map((s) => `<section><${standalone ? "h2" : "h3"}>${esc(s.heading)}</${standalone ? "h2" : "h3"}><p>${esc(s.text)}</p></section>`).join("")}<section class="sources"><h2>Đi về nguồn</h2><ul>${e.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} <span aria-hidden="true">↗</span></a></li>`).join("")}</ul></section><aside class="relation"><p>Cùng một mạch nghiên cứu</p>${e.relations.map((r) => `<a href="/bai/${r.slug}/">${esc(bySlug(r.slug).title)} <span aria-hidden="true">↗</span></a><p>${esc(r.reason)}</p>`).join("")}</aside></article>`;
const chamber = `<section class="instrument" aria-labelledby="instrument-title"><div class="scene-heading"><span>01 — Buồng dò</span><span>Thí nghiệm về bằng chứng</span></div><div id="scene" role="group" aria-label="Buồng dò đất nặn tương tác. Kéo nền để xoay; hai ngón để phóng to."><p class="scene-fallback">Một hạt đi qua ba tấm dò. Lần theo bằng chứng trong hai ghi chép bên dưới.</p><div class="scene-caption"><h1 id="instrument-title">Lần theo một ý tưởng.</h1><p>Chạm vào thí nghiệm. Đọc lại bằng chứng.</p></div><span class="scene-hint">Kéo nền để xoay · Chụm để xem gần · Kéo vệt hạt để tua</span><button class="reset" type="button" aria-label="Đặt lại góc nhìn">↺</button></div><div class="scrubber"><div class="scrub-label"><label for="timeline">Hạt đi qua, góc nhìn mở ra.</label><output for="timeline" id="time-label">34%</output></div><input id="timeline" type="range" min="0" max="1000" value="340" aria-label="Tiến trình hạt và nếp gấp"><div class="scrub-ends"><span>← Lần ngược</span><button type="button" id="replay">Chạy một lượt ↗</button><span>Mở nếp gấp →</span></div></div><div class="portal" role="group" aria-label="Hình trong cửa kính"><span>Trong cửa kính</span><button data-shape="woman" aria-pressed="true">WOMAN</button><button data-shape="ocean" aria-pressed="false">OCEAN</button><button data-shape="brain" aria-pressed="false">BRAIN</button></div><p id="portal-note">WOMAN — Một hình người đang thở giữa các chữ số.</p><p class="status" role="status" aria-live="polite"></p></section>`;
function page(e) {
  return `<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(e?.claim || "Một ý tưởng AI, nguồn bằng chứng và một phép thử nhỏ.")} "><meta name="theme-color" content="#cbd7d1"><title>${e ? esc(e.title) + " — " : ""}Nếp Gấp</title><link rel="stylesheet" href="/src/style.css"></head><body><a class="skip" href="#reading">Đến phần đọc</a><header><a class="wordmark" href="/" aria-label="Nếp Gấp — trang chủ"><span class="mark" aria-hidden="true">⌁</span> nếp gấp</a><a class="read-link" href="/#reading">Hai ghi chép <span>↘</span></a></header><main>${e ? "" : chamber}<div id="reading" class="reading">${e ? `<a class="back" href="/">← Trở về buồng dò</a>${article(e, true)}` : `<div class="reading-heading"><p>Không chỉ là một đường link.</p><h2>Một câu hỏi dẫn đến<br>một phép thử.</h2></div><nav class="entry-index" aria-label="Hai ghi chép">${entries.map((e, i) => `<a href="/bai/${e.slug}/"><span>0${i + 1}</span><div><h3>${esc(e.title)}</h3><p>${esc(e.status)}</p></div><span aria-hidden="true">↗</span></a>`).join("")}</nav>${entries.map((e) => article(e)).join("")}`}</div></main><footer><a class="wordmark" href="/">nếp gấp</a><p>Nghiên cứu mở. Kết luận có điều kiện.</p><span>Bản thử nghiệm 01 · 2026</span></footer>${e ? "" : '<noscript><p class="no-js">Cảnh tương tác cần JavaScript. Hai ghi chép bên dưới vẫn đọc được.</p><style>.scrubber,.portal,#portal-note,.reset,.scene-hint{display:none}</style></noscript><script type="module" src="/src/main.ts"></script>'}</body></html>`;
}
for (const name of ["glyphField.ts", "motion.ts"])
  fs.copyFileSync(`src/matrix/${name}`, `public/source/${name}`);
fs.writeFileSync("index.html", page());
for (const e of entries) {
  const dir = path.join("bai", e.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(e));
}
