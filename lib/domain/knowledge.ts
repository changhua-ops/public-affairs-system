export function filterKnowledgeItems<T extends { title: string; tags: string; summary: string }>(items: T[], query: string) {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return items
  return items.filter((item) => `${item.title} ${item.tags} ${item.summary}`.toLowerCase().includes(normalized))
}
