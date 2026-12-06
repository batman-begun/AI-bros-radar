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
