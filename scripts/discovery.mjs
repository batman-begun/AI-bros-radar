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

export function collectRuns(entries) {
  const byId = new Map(),
    paths = new Map();
  for (const entry of entries) {
    const seen = new Set();
    for (const run of entry.radarRuns ?? []) {
      if (seen.has(run.id)) throw Error("Duplicate finding occurrence");
      seen.add(run.id);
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
      byId.get(run.id).findings.push(entry);
    }
  }
  return [...byId.values()].sort(
    (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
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

export function discoveryHTML(entries, atlas, runs) {
  return `<section class="discovery-intro"><a class="back" href="/">← Đài quan sát</a><p class="eyebrow">Thư viện nghiên cứu</p><h1>Tìm một ý tưởng.<br>Lần về bằng chứng.</h1><p>Đọc theo câu hỏi, tìm trong ghi chép hoặc mở một lượt Radar đã đối soát.</p><a href="#dated-runs">Duyệt Radar theo ngày ↓</a></section><form id="research-search" role="search" hidden><div><label for="finding-query">Từ khóa</label><input id="finding-query" name="q" type="search" placeholder="Ví dụ: skill, cách chấm, video" aria-describedby="search-help"></div><div><label for="finding-run">Lượt Radar</label><select id="finding-run" name="run"><option value="">Mọi ghi chép</option><option value="unknown">Chưa xác minh lượt Radar</option>${runs.map((r) => `<option value="${esc(r.id)}">${esc(r.title)}</option>`).join("")}</select></div><button type="submit">Tìm ghi chép</button><button type="button" id="search-reset">Xóa bộ lọc</button><p id="search-help">Có thể gõ tiếng Việt không dấu. Tìm trong tiêu đề, nội dung và tên nguồn.</p></form><noscript><p>Danh sách đầy đủ bên dưới đọc được khi tắt JavaScript. Có thể dùng chức năng tìm trong trang của trình duyệt.</p></noscript><section aria-labelledby="findings-title"><div class="catalog-heading"><h2 id="findings-title">Ghi chép nghiên cứu</h2><p id="search-count" role="status" aria-live="polite" aria-atomic="true">${entries.length} / ${entries.length} ghi chép</p></div><p id="search-empty" hidden>Không tìm thấy ghi chép phù hợp. Thử từ khóa khác hoặc xóa bộ lọc.</p><ul class="finding-list">${entries.map((e) => findingCard(e, atlas, true)).join("")}</ul></section><section id="dated-runs" class="dated-runs"><p class="eyebrow">Đi về báo cáo gốc</p><h2>Radar theo ngày</h2><p>Hiện có ${runs.length} lượt được liên kết đến từng ghi chép. Đây là phần lịch sử đã đối soát, chưa phải toàn bộ kho Radar. Nghiên cứu chưa xác minh lượt Radar vẫn có trong danh sách; nội dung demo nằm riêng ở <a href="/#waypoint-index">đài quan sát</a>.</p><ol>${runs.map((r) => `<li><a href="${runPath(r)}">${date(r.date)} · ${esc(r.title)}</a><p>${r.findings.length} ghi chép đã đối soát</p></li>`).join("")}</ol></section>`;
}

export function runHTML(run, atlas) {
  return `<section class="run-intro"><a class="back" href="/tra-cuu/#dated-runs">← Radar theo ngày</a><p class="eyebrow">Lượt nghiên cứu đã đối soát</p><h1>Radar · ${date(run.date)}</h1><p class="run-id">${esc(run.title)}</p><details><summary>Mã báo cáo</summary><p class="run-id">${esc(run.id)}</p></details><p>${run.findings.length} ghi chép đã đối soát với báo cáo này. Trang này chỉ liệt kê phần đã liên kết, không đại diện toàn bộ nội dung của báo cáo.</p><p><a href="${esc(run.url)}" target="_blank" rel="noopener noreferrer">Mở báo cáo gốc ↗</a> · Drive có thể yêu cầu đăng nhập.</p><p>Các lần nhắc lại hoặc deduplicate không được tính thành lượt finding mới. Ngày kiểm tra nguồn của bài được giữ riêng với ngày báo cáo.</p><a href="/tra-cuu/?run=${encodeURIComponent(run.id)}">Lọc ghi chép trong lượt này →</a></section><ul class="finding-list">${run.findings.map((e) => findingCard(e, atlas)).join("")}</ul>`;
}
