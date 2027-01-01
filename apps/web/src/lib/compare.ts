export const compareStorageKey = "purevia.compare.slugs";
export const compareLimit = 3;

export function sanitizeCompareSlugs(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim())
    .filter((item, index, all) => all.indexOf(item) === index)
    .slice(0, compareLimit);
}

export function readCompareSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return sanitizeCompareSlugs(JSON.parse(window.localStorage.getItem(compareStorageKey) ?? "[]"));
  } catch {
    return [];
  }
}

export function writeCompareSlugs(slugs: string[]): string[] {
  const safe = sanitizeCompareSlugs(slugs);
  if (typeof window !== "undefined") {
    try { window.localStorage.setItem(compareStorageKey, JSON.stringify(safe)); } catch { /* storage is optional */ }
  }
  return safe;
}

export function addCompareSlug(slug: string, current = readCompareSlugs()): string[] {
  return writeCompareSlugs([...current.filter((item) => item !== slug), slug]);
}

export function removeCompareSlug(slug: string, current = readCompareSlugs()): string[] {
  return writeCompareSlugs(current.filter((item) => item !== slug));
}

export function compareUrl(slugs: string[]): string {
  const safe = sanitizeCompareSlugs(slugs);
  return safe.length ? `/compare?ids=${safe.map((slug) => encodeURIComponent(slug)).join(",")}` : "/compare";
}
