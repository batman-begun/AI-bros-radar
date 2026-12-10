export const escapeHTML = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const esc = escapeHTML;
export const runPath = (run) =>
  `/radar/${run.id.toLowerCase().replace(/[^a-z0-9-]/g, "-")}/`;
const date = (value) =>
  `<time datetime="${value}">${value.split("-").reverse().join(".")}</time>`;
const articlePath = (entry) => `/bai/${entry.slug}/`;

export function collectRuns(entries, reports = []) {
  const byId = new Map(),
    paths = new Map();
  function register(run) {
    const previous = byId.get(run.id);
    if (
      previous &&
      ["date", "title", "url"].some((key) => previous[key] !== run[key])
    )
      throw Error("Conflicting run metadata");
    const route = runPath(run);
    if (paths.has(route) && paths.get(route) !== run.id)
      throw Error("Run route collision");
    paths.set(route, run.id);
    if (!previous) byId.set(run.id, { ...run, findings: [] });
  }
  for (const report of reports) register(report);
  for (const entry of entries) {
    const seen = new Set();
    for (const run of entry.radarRuns ?? []) {
      if (seen.has(run.id)) throw Error("Duplicate finding occurrence");
      seen.add(run.id);
      if (reports.length && !byId.has(run.id))
        throw Error("Unknown archive run");
      register(run);
      byId.get(run.id).findings.push(entry);
    }
  }
  return [...byId.values()].sort(
    (a, b) =>
      (b.localTime ?? b.date).localeCompare(a.localTime ?? a.date) ||
      a.id.localeCompare(b.id),
  );
}

export function historyHTML(entry, heading = "h2") {
  return `<section class="update-history" id="history-${entry.slug}"><${heading}>Lịch sử ghi chép</${heading}><ol>${entry.updates.map((u) => `<li>${date(u.date)}<p>${esc(u.note)}</p></li>`).join("")}</ol><p>Ngày kiểm tra nguồn và ngày cập nhật ghi chép khác với ngày Radar. Chưa có kết quả thực nghiệm được tái lập.</p></section>`;
}

function findingCard(entry, atlas, searchable = false) {
  const runs = entry.radarRuns ?? [];
  const search = [
    entry.title,
    entry.claim,
    entry.status,
    ...entry.sources.map((s) => s.label),
    ...entry.sections.map((s) => `${s.heading} ${s.text}`),
  ].join(" ");
  const anchor = atlas.anchors.find((a) => a.findingId === entry.slug);
  return `<li class="finding-card"${searchable ? ` data-finding="${entry.slug}" data-search="${esc(search)}" data-runs="${esc(JSON.stringify(runs.map((r) => r.id)))}"` : ""}><p class="eyebrow">Kiểm tra nguồn ${date(entry.checked)}</p><h2><a href="${articlePath(entry)}">${esc(entry.title)}</a></h2><p>${esc(entry.claim)}</p><p class="evidence">${esc(entry.status)}</p><p class="run-membership">${runs.length ? runs.map((r) => `<a href="${runPath(r)}">Radar ${date(r.date)}</a>`).join(" · ") : "Chưa xác minh thuộc lượt Radar nào"}</p><div class="finding-links"><a href="${articlePath(entry)}#history-${entry.slug}">Lịch sử ghi chép</a>${anchor ? `<a href="/?point=${anchor.id}">Xem trong không gian ↗</a>` : ""}</div></li>`;
}

const runTime = (run) =>
  run.localTime ? `${run.localTime.slice(11)} ICT` : "";
const reportCard = (run) =>
  `<li class="report-card" data-report="${esc(run.id)}" data-search="${esc(`${run.title} ${run.text ?? ""}`)}" data-runs="${esc(JSON.stringify([run.id]))}"><p class="eyebrow">${date(run.date)} · ${runTime(run)}</p><h3><a href="${runPath(run)}">${esc(run.title)}</a></h3><p>Báo cáo đầy đủ · ${run.findings.length} ghi chép biên tập đã liên kết</p><a href="${runPath(run)}#report-source">Đọc báo cáo →</a></li>`;

export function discoveryHTML(entries, atlas, runs) {
  const intro = `<section class="discovery-intro"><a class="back" href="/">← Đài quan sát</a><p class="eyebrow">Thư viện nghiên cứu</p><h1>Tìm một ý tưởng.<br>Lần về bằng chứng.</h1><p>Tìm trong ghi chép biên tập và toàn văn ${runs.length} báo cáo Radar. Giữ riêng ngày báo cáo, ngày kiểm tra nguồn và kết quả đã tái lập.</p><a href="#dated-runs">Duyệt Radar theo ngày ↓</a></section>`;
  const form = `<form id="research-search" role="search" hidden><div><label for="finding-query">Từ khóa</label><input id="finding-query" name="q" type="search" placeholder="Ví dụ: skill, cách chấm, video" aria-describedby="search-help"></div><div><label for="finding-run">Lượt Radar</label><select id="finding-run" name="run"><option value="">Mọi tài liệu</option><option value="unknown">Chưa xác minh lượt Radar</option>${runs.map((r) => `<option value="${esc(r.id)}">${esc(r.title)}</option>`).join("")}</select></div><button type="submit">Tìm tài liệu</button><button type="button" id="search-reset">Xóa bộ lọc</button><p id="search-help">Có thể gõ tiếng Việt không dấu. Tìm trong ghi chép, tên nguồn và toàn văn báo cáo.</p></form><noscript><p>Danh sách đầy đủ bên dưới đọc được khi tắt JavaScript. Có thể dùng chức năng tìm trong trang của trình duyệt.</p></noscript>`;
  const findings = `<section aria-labelledby="findings-title"><div class="catalog-heading"><h2 id="findings-title">Ghi chép biên tập</h2><p id="search-count" role="status" aria-live="polite" aria-atomic="true">${entries.length} ghi chép · ${runs.length} báo cáo</p></div><p id="search-empty" hidden>Không tìm thấy tài liệu phù hợp. Thử từ khóa khác hoặc xóa bộ lọc.</p><p id="findings-empty" hidden>Chưa có ghi chép biên tập phù hợp. Bạn có thể đọc báo cáo bên dưới.</p><ul class="finding-list">${entries.map((e) => findingCard(e, atlas, true)).join("")}</ul></section>`;
  const reports = `<section id="dated-runs" class="dated-runs"><p class="eyebrow">Đi về báo cáo gốc</p><h2>Radar theo ngày</h2><p>Đã nhập đầy đủ ${runs.length} báo cáo nghiên cứu hiện có trong thư mục Drive, gồm hai lượt riêng ngày 31.10.2026. Mỗi báo cáo giữ nguyên nội dung và thời điểm gốc. Số ghi chép biên tập có thể ít hơn số phát hiện trong báo cáo; các nhận định lịch sử chưa được tự động xác nhận lại.</p><p>Digest 04.12 vẫn chưa tìm thấy trong thư mục này. Nội dung demo nằm riêng ở <a href="/#waypoint-index">đài quan sát</a>.</p><ol>${runs.map(reportCard).join("")}</ol></section>`;
  return intro + form + findings + reports;
}

export function reportTextHTML(text) {
  return text
    .split(/(https?:\/\/[^\s<>"']+)/g)
    .map((part, i) => {
      if (i % 2 === 0) return esc(part);
      const url = part.replace(/[.,;:)]+$/, ""),
        suffix = part.slice(url.length);
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>${esc(suffix)}`;
    })
    .join("");
}

export function runHTML(run, atlas) {
  const intro = `<section class="run-intro"><a class="back" href="/tra-cuu/#dated-runs">← Radar theo ngày</a><p class="eyebrow">Báo cáo nghiên cứu · ${runTime(run)}</p><h1>Radar · ${date(run.date)}</h1><p class="run-id">${esc(run.title)}</p><details><summary>Nguồn & thời điểm gốc</summary><p class="run-id">${esc(run.id)}</p>${run.timestampOriginal ? `<p>${esc(run.timestampOriginal)}</p><p>Đọc bản nguồn ${date(run.retrievedAt.slice(0, 10))}. Bản sao được giữ trong kho để đọc độc lập với Drive.</p>` : ""}</details><p>Bản báo cáo đầy đủ được lưu bên dưới. ${run.findings.length} ghi chép biên tập đã được liên kết riêng với lượt này.</p><p><a href="${esc(run.url)}" target="_blank" rel="noopener noreferrer">Mở báo cáo gốc trên Drive ↗</a> · <a href="#report-source">Đọc toàn văn ↓</a></p><p>Đây là nghiên cứu được ghi lại ở thời điểm báo cáo. Các claim, trạng thái và đề xuất trong bản gốc không đồng nghĩa với kết quả đã được Nếp Gấp tự tái lập.</p><a href="/tra-cuu/?run=${encodeURIComponent(run.id)}">Tìm trong lượt này →</a></section>`;
  const findings = run.findings.length
    ? `<section aria-label="Ghi chép biên tập của lượt này"><ul class="finding-list">${run.findings.map((e) => findingCard(e, atlas)).join("")}</ul></section>`
    : `<p class="uncurated">Lượt này đã có toàn văn. Chưa tách thêm ghi chép biên tập từ các phát hiện trong báo cáo.</p>`;
  const source = run.text
    ? `<article class="report-source" id="report-source" aria-labelledby="report-source-title"><h2 id="report-source-title">Bản báo cáo đầy đủ</h2><p class="evidence">Nguyên văn Radar · giữ các giới hạn bằng chứng trong bản gốc</p><div class="report-text">${reportTextHTML(run.text)}</div></article>`
    : "";
  return intro + findings + source;
}
