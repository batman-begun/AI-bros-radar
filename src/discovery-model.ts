export const normalizeSearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();

export function matchesQuery(text: string, query: string) {
  const haystack = normalizeSearch(text);
  return normalizeSearch(query)
    .trim()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}
