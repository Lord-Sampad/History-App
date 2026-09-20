export function deduplicate<T extends { title: string | null; year: number }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter(e => {
    const key = `${e.title}-${e.year}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
