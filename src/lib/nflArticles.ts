interface ListingEntry {
  id: string;
  data: { order: number; published?: string };
}

export function compareNFLArticles(a: ListingEntry, b: ListingEntry) {
  const first = a.data.published ?? '';
  const second = b.data.published ?? '';
  if (first !== second) return first > second ? -1 : 1;
  if (!first && a.data.order !== b.data.order) return a.data.order - b.data.order;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}
