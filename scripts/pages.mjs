import { validate, validateAtlas } from "./editorial.mjs";
import {
  collectRuns,
  runPath,
  historyHTML,
  discoveryHTML,
  runHTML,
} from "./discovery.mjs";
import fs from "node:fs";
import path from "node:path";
import { loadReports } from "./reports.mjs";
export const entries = JSON.parse(
  fs.readFileSync(new URL("../content/entries.json", import.meta.url), "utf8"),
);
validate(entries);
const demos = JSON.parse(fs.readFileSync("content/demo-findings.json", "utf8"));
const atlas = JSON.parse(fs.readFileSync("content/exploration.json", "utf8"));
validateAtlas(atlas, entries, demos);
const archive = loadReports();
const runs = collectRuns(entries, archive.reports);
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
  `<article id="${e.slug}" class="entry"><p class="entry-meta">Ghi chép ${entries.indexOf(e) + 1} / ${entries.length} <span>Kiểm tra nguồn ${e.checked.split("-").reverse().join(".")}</span></p><${standalone ? "h1" : "h2"}>${esc(e.title)}</${standalone ? "h1" : "h2"}><p class="claim">${esc(e.claim)}</p><p class="evidence">${esc(e.status)}</p>${e.sections.map((s) => `<section><${standalone ? "h2" : "h3"}>${esc(s.heading)}</${standalone ? "h2" : "h3"}><p>${esc(s.text)}</p></section>`).join("")}<section class="sources"><h2>Đi về nguồn</h2><ul>${e.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} <span aria-hidden="true">↗</span></a></li>`).join("")}</ul></section>${e.radarRuns?.length ? `<section class="sources radar-history"><h2>Lịch sử Radar</h2><ul>${e.radarRuns.map((r) => `<li><a href="${runPath(r)}">${esc(r.title)} · ${esc(r.date)}</a> · <a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Báo cáo gốc ↗</a></li>`).join("")}</ul><p>Liên kết Drive có thể yêu cầu đăng nhập. Các lần nhắc lại hoặc deduplicate không được tính là run finding mới.</p></section>` : ""}${historyHTML(e, standalone ? "h2" : "h3")}<aside class="relation"><p>Cùng một mạch nghiên cứu</p>${e.relations.map((r) => `<a href="/bai/${r.slug}/">${esc(bySlug(r.slug).title)} <span aria-hidden="true">↗</span></a><p>${esc(r.reason)}</p>`).join("")}</aside></article>`;
const finding = (id) =>
  entries.find((e) => e.slug === id) ?? demos.find((e) => e.id === id);
const url = (id) => {
  const e = finding(id);
  return `${e.id ? "/thu-nghiem" : "/bai"}/${e.slug}/`;
};
const discovery = `<div class="journey-picker"><p class="eyebrow">Đài quan sát nghiên cứu · Chọn một câu hỏi</p><nav aria-label="Hành trình gợi ý">${atlas.journeys.map((j) => `<a href="#route-${j.id}" data-journey="${j.id}">${esc(j.title)} <span aria-hidden="true">↗</span></a>`).join("")}</nav><p>Khám phá tự do hoặc <a href="/tra-cuu/">tra cứu ghi chép</a> · <a href="/tra-cuu/#dated-runs">Radar theo ngày</a></p></div>`;
const controls = `<div class="explore-controls" hidden><button id="previous-point" disabled>← Điểm trước</button><p id="location" role="status">Đài quan sát · Tự do khám phá</p><button id="observatory-home">⌂ Đài quan sát</button></div>`;
const labels = `<div class="anchor-labels" aria-label="Điểm trong cảnh">${[...atlas.regions.map((r) => ({ id: r.id, label: r.label })), ...atlas.anchors].map((a) => `<button type="button" data-focus="${a.id}" hidden>${esc(a.label)}</button>`).join("")}</div>`;
const reader = `<aside id="idea-sheet" aria-labelledby="idea-title" hidden><div class="sheet-top"><p id="idea-context"></p><button id="close-sheet" aria-label="Thu gọn bảng đọc">×</button></div><h2 id="idea-title" tabindex="-1"></h2><p id="idea-status" class="evidence"></p><p id="idea-claim"></p><details><summary>Vì sao · Phép thử · Nguồn</summary><h3>Vì sao xem ý tưởng này?</h3><p id="idea-why"></p><h3>Phép thử</h3><p id="idea-experiment"></p><h3>Nguồn & lịch sử</h3><ul id="idea-sources"></ul><p id="idea-history"></p></details><a id="idea-article">Đọc toàn bộ ghi chép ↗</a><div id="idea-next"></div></aside>`;
const textRoutes = `<section class="text-routes"><h2>Điểm đến & đường đọc</h2><p>Các vùng là địa điểm khám phá, không phải phân ngành cố định. Vệ tinh có nhãn là điểm đọc; bụi còn lại là cảnh trí.</p><nav id="waypoint-index" aria-label="Mọi điểm ý tưởng">${atlas.regions
  .map(
    (r) =>
      `<section><h3>${esc(r.label)}</h3>${atlas.anchors
        .filter((a) => a.region === r.id)
        .map(
          (a) =>
            `<a data-anchor="${a.id}" href="${url(a.findingId)}">${esc(finding(a.findingId).title)}${a.findingId.startsWith("demo-") ? " · DEMO" : ""}</a>`,
        )
        .join("")}</section>`,
  )
  .join("")}</nav>${atlas.journeys
  .map(
    (j) =>
      `<details id="route-${j.id}"><summary>${esc(j.title)}</summary><p>${esc(j.scope)}</p><ol>${j.steps
        .map((id, i) => {
          const a = atlas.anchors.find((a) => a.id === id);
          const r = atlas.relationships.find(
            (r) => r.id === j.relationships[i],
          );
          return `<li><a data-anchor="${id}" data-route="${j.id}" href="${url(a.findingId)}">${esc(finding(a.findingId).title)}</a>${r ? `<p>${esc(r.reason)}</p>` : ""}</li>`;
        })
        .join("")}</ol></details>`,
  )
  .join(
    "",
  )}<section id="runs"><h3>Radar theo ngày</h3><p>Đã nhập toàn văn ${runs.length} báo cáo gốc từ 31.10 đến 20.11.2026; hai ghi chép agent bên dưới có mỗi một finding lịch sử được xác nhận. Hai ghi chép media là nghiên cứu tài liệu mới, chưa xác minh thuộc Radar run. Mở <a href="/tra-cuu/#dated-runs">toàn bộ báo cáo Radar</a> hoặc <a href="/tra-cuu/">tìm trong ghi chép</a>. Bản báo cáo đọc được ngay trong trang, kể cả khi tắt JavaScript. Digest 04.12 vẫn là NOT_LOGGED. Nội dung DEMO được giữ riêng.</p></section></section>`;
const chamber = `<section class="instrument" aria-labelledby="instrument-title"><div class="scene-heading"><span>01 — Đài quan sát</span><span>Hành trình tương tác · Prototype</span></div>${discovery}<div class="sky-view">${controls}<div id="scene" role="group" aria-label="Vũ trụ nghiên cứu. Kéo để xoay quanh điểm đang xem; chụm hoặc dùng cộng trừ để zoom. Các điểm cũng có trong danh sách đọc."><p class="scene-fallback">Khám phá các ý tưởng qua danh sách và ghi chép bên dưới, kể cả khi cảnh 3D chưa mở được.</p><div class="scene-caption"><h1 id="instrument-title">Lần theo một ý tưởng.</h1><p>Chọn một hệ hành tinh. Theo dấu một câu hỏi.</p></div><span class="scene-hint">Kéo nền để xoay · Chụm để xem gần · Kéo vệt hạt để tua</span><button class="reset" type="button" aria-label="Đặt lại góc nhìn">↺</button>${labels}</div>${reader}</div><div class="scrubber"><div class="scrub-label"><label for="timeline">Hạt đi qua, góc nhìn mở ra.</label><output for="timeline" id="time-label">34%</output></div><input id="timeline" type="range" min="0" max="1000" value="340" aria-label="Tiến trình hạt và nếp gấp"><div class="scrub-ends"><span>← Lần ngược</span><button type="button" id="replay">Chạy một lượt ↗</button><span>Mở nếp gấp →</span></div></div><div class="portal" role="group" aria-label="Hình trong cửa kính"><span>Trong cửa kính</span><button data-shape="woman" aria-pressed="true">WOMAN</button><button data-shape="ocean" aria-pressed="false">OCEAN</button><button data-shape="brain" aria-pressed="false">BRAIN</button></div><p id="portal-note">WOMAN — Một hình người đang thở giữa các chữ số.</p><p class="status" role="status" aria-live="polite"></p></section>`;
function shell({ title, description, body, script = "" }) {
  return `<!doctype html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#cbd7d1"><title>${title ? esc(title) + " — " : ""}Nếp Gấp</title><link rel="stylesheet" href="/src/style.css"></head><body><a class="skip" href="#reading">Đến phần đọc</a><header><a class="wordmark" href="/" aria-label="Nếp Gấp — trang chủ"><span class="mark" aria-hidden="true">⌁</span> nếp gấp</a><nav class="site-links" aria-label="Đọc nghiên cứu"><a href="/tra-cuu/">Tra cứu</a><a class="read-link" href="/#reading">${entries.length} ghi chép <span>↘</span></a></nav></header><main>${body}</main><footer><a class="wordmark" href="/">nếp gấp</a><p>Nghiên cứu mở. Kết luận có điều kiện.</p><span>Bản thử nghiệm 01 · 2026</span></footer>${script}</body></html>`;
}
function page(e) {
  return shell({
    title: e?.title,
    description:
      e?.claim || "Một ý tưởng AI, nguồn bằng chứng và một phép thử nhỏ.",
    body: `${e ? "" : chamber}<div id="reading" class="reading">${e ? `<a class="back" href="/">← Trở về đài quan sát</a>${article(e, true)}` : `${textRoutes}<div class="reading-heading"><p>Không chỉ là một đường link.</p><h2>Một câu hỏi dẫn đến<br>một phép thử.</h2></div><nav class="entry-index" aria-label="Danh sách ghi chép">${entries.map((e, i) => `<a href="/bai/${e.slug}/"><span>0${i + 1}</span><div><h3>${esc(e.title)}</h3><p>${esc(e.status)}</p></div><span aria-hidden="true">↗</span></a>`).join("")}</nav>${entries.map((e) => article(e)).join("")}`}</div>`,
    script: e
      ? ""
      : '<noscript><p class="no-js">Cảnh tương tác cần JavaScript. Các hành trình, ghi chép và nội dung demo bên dưới vẫn đọc được.</p><style>.scrubber,.portal,#portal-note,.reset,.scene-hint,.anchor-labels{display:none}</style></noscript><script type="module" src="/src/main.ts"></script>',
  });
}
fs.mkdirSync("tra-cuu", { recursive: true });
fs.writeFileSync(
  "tra-cuu/index.html",
  shell({
    title: "Tra cứu nghiên cứu",
    description:
      "Tìm ghi chép AI, đọc bằng chứng và lần về các lượt Radar đã đối soát.",
    body: `<div id="reading" class="reading discovery">${discoveryHTML(entries, atlas, runs)}</div>`,
    script: '<script type="module" src="/src/discovery.ts"></script>',
  }),
);
for (const run of runs) {
  const dir = `.${runPath(run)}`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, "index.html"),
    shell({
      title: run.title,
      description:
        "Toàn văn báo cáo Radar, nguồn và các ghi chép biên tập liên quan.",
      body: `<div id="reading" class="reading discovery">${runHTML(run, atlas)}</div>`,
    }),
  );
}
for (const name of ["glyphField.ts", "motion.ts"])
  fs.copyFileSync(`src/matrix/${name}`, `public/source/${name}`);
fs.writeFileSync("index.html", page());
for (const e of entries) {
  const dir = path.join("bai", e.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(e));
}

for (const d of demos) {
  const dir = path.join("thu-nghiem", d.slug);
  fs.mkdirSync(dir, { recursive: true });
  const demoArticle = `<article class="entry demo-article"><p class="evidence">${esc(d.status)}</p><h1>${esc(d.title)}</h1><p class="claim">${esc(d.claim)}</p><h2>Vì sao có điểm này?</h2><p>${esc(d.why)}</p><h2>Bài tập minh họa</h2><p>${esc(d.experiment)}</p><h2>Nguồn & lịch sử</h2><p>Mẫu thiết kế điều hướng ngày 07.12.2026. Không có nguồn nghiên cứu gốc, Radar run hoặc kết quả được tái lập. Các liên kết trong hành trình demo chỉ minh họa luồng đọc.</p></article>`;
  const shell = page(entries[0]);
  const start = shell.indexOf("<article "),
    end = shell.indexOf("</article>", start) + 10;
  fs.writeFileSync(
    path.join(dir, "index.html"),
    shell
      .slice(0, start)
      .replaceAll(esc(entries[0].title), esc(d.title))
      .replace(esc(entries[0].claim), esc(d.claim)) +
      demoArticle +
      shell.slice(end),
  );
}
