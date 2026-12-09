import entries from "../content/entries.json";
import demos from "../content/demo-findings.json";
import exploration from "../content/exploration.json";
export const atlas = exploration;
export type Anchor = (typeof atlas.anchors)[number];
export type Journey = (typeof atlas.journeys)[number];
export const findings = [
  ...entries.map((e) => ({
    id: e.slug,
    title: e.title,
    claim: e.claim,
    status: e.status,
    why: e.sections[0].text,
    experiment: e.sections[1].text,
    sources: e.sources,
    url: `/bai/${e.slug}/`,
    demo: false,
    history: `Kiểm tra nguồn ${e.checked}. Chưa nhập Radar gốc hoặc cập nhật tiếp theo.`,
  })),
  ...demos.map((e) => ({
    ...e,
    sources: [] as { label: string; url: string }[],
    url: `/thu-nghiem/${e.slug}/`,
    demo: true,
    history:
      "Mẫu nội dung cho prototype 07.12.2026. Không thuộc Radar run nào.",
  })),
];
export const findingFor = (id: string) => findings.find((f) => f.id === id)!;
export const anchorFor = (id: string) => atlas.anchors.find((a) => a.id === id);
export const journeyFor = (id: string | null) =>
  atlas.journeys.find((j) => j.id === id);
