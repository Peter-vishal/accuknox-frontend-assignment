import type { Widget } from "../types";

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}

/** Matches every search token against the widget title, text, chart labels, unit, and category name. */
export function widgetMatchesQuery(widget: Widget, query: string, categoryName: string): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = [
    categoryName,
    widget.title,
    widget.text ?? "",
    widget.unit ?? "",
    ...(widget.data ?? []).map((segment) => segment.label),
  ]
    .join(" ")
    .toLowerCase();

  return tokens.every((token) => haystack.includes(token));
}
