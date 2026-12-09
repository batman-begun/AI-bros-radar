export function validate(data) {
  const slugs = new Set(data.map((e) => e.slug));
  if (slugs.size !== data.length) throw Error("Duplicate slug");
  for (const e of data) {
    if (
      !/^[a-z0-9-]+$/.test(e.slug) ||
      !e.title ||
      !e.claim ||
      !/^\d{4}-\d{2}-\d{2}$/.test(e.checked) ||
      !e.status ||
      !e.sources.length
    )
      throw Error("Invalid entry");
    for (const s of e.sources)
      if (!s.url.startsWith("https://")) throw Error("Invalid source");
    for (const r of e.relations)
      if (!slugs.has(r.slug) || !r.reason)
        throw Error("Missing relation target");
  }
}

export function validateAtlas(atlas, entries, demos) {
  const unique = (items, key, label) => {
    const ids = items.map((i) => i[key]);
    if (new Set(ids).size !== ids.length) throw Error(`Duplicate ${label}`);
    return new Set(ids);
  };
  const real = unique(entries, "slug", "finding");
  const demo = unique(demos, "id", "demo");
  unique(demos, "slug", "demo route");
  if ([...demo].some((id) => real.has(id)))
    throw Error("Demo shadows real finding");
  const ids = new Set([...real, ...demo]);
  const regions = unique(atlas.regions, "id", "region");
  const anchors = unique(atlas.anchors, "id", "anchor");
  const relations = unique(atlas.relationships, "id", "relationship");
  unique(atlas.journeys, "id", "journey");
  for (const d of demos)
    if (
      !d.id.startsWith("demo-") ||
      !d.status.includes("DEMO") ||
      !d.title ||
      !d.claim ||
      !d.why ||
      !d.experiment
    )
      throw Error("Unmarked demo");
  for (const a of atlas.anchors)
    if (
      !regions.has(a.region) ||
      !ids.has(a.findingId) ||
      a.offset.length !== 3 ||
      !a.offset.every(Number.isFinite)
    )
      throw Error("Invalid anchor");
  for (const r of atlas.regions)
    if (!atlas.anchors.some((a) => a.region === r.id))
      throw Error("Empty region");
  for (const r of atlas.relationships) {
    if (!ids.has(r.from) || !ids.has(r.to) || !r.reason || !r.type)
      throw Error("Invalid relationship");
    if ((demo.has(r.from) || demo.has(r.to)) && !r.demo)
      throw Error("Demo relationship presented as research");
    if (
      !r.demo &&
      !entries
        .find((e) => e.slug === r.from)
        ?.relations.some((link) => link.slug === r.to)
    )
      throw Error("Unsupported research relationship");
  }
  for (const j of atlas.journeys) {
    if (
      !j.title ||
      !j.scope ||
      !j.steps.length ||
      j.relationships.length !== j.steps.length - 1 ||
      j.steps.some((id) => !anchors.has(id))
    )
      throw Error("Invalid journey");
    for (let i = 0; i < j.relationships.length; i++) {
      const r = atlas.relationships.find((r) => r.id === j.relationships[i]);
      if (
        !relations.has(j.relationships[i]) ||
        r.from !== atlas.anchors.find((a) => a.id === j.steps[i]).findingId ||
        r.to !== atlas.anchors.find((a) => a.id === j.steps[i + 1]).findingId
      )
        throw Error("Journey relationship endpoints mismatch");
    }
  }
}
