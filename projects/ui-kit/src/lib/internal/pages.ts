/**
 * The page numbers to show: first, last, the current one and its neighbours,
 * with `null` for a gap. The length stays the same on every page, so the
 * buttons don't move while someone clicks through.
 */
export function pageList(page: number, count: number, siblings: number): (number | null)[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const length = siblings * 2 + 5; // first, gap, neighbours, current, gap, last
  if (count <= length) return range(1, count);

  const block = length - 2;
  if (page <= block - siblings) return [...range(1, block), null, count];
  if (page > count - block + siblings) return [1, null, ...range(count - block + 1, count)];
  return [1, null, ...range(page - siblings, page + siblings), null, count];
}
