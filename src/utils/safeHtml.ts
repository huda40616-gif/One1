/**
 * Safe HTML-to-text parser without raw innerHTML injection.
 * Uses browser DOMParser when available to decode entities and extract block paragraphs cleanly.
 */

export function decodeHtmlEntities(input: string): string {
  if (!input) return "";
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&rsquo;|&lsquo;/gi, "'")
    .replace(/&rdquo;|&ldquo;/gi, '"')
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&hellip;/gi, "…");
}

export function stripHtml(rawHtml: string | null | undefined): string {
  if (!rawHtml) return "";
  const withBreaks = rawHtml
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ");

  if (typeof DOMParser !== "undefined") {
    try {
      const doc = new DOMParser().parseFromString(withBreaks, "text/html");
      const text = doc.body.textContent ?? "";
      return text
        .replace(/\u00a0/g, " ")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    } catch {
      // Fallback below
    }
  }

  return decodeHtmlEntities(withBreaks.replace(/<[^>]+>/g, ""))
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function htmlToParagraphs(rawHtml: string | null | undefined): string[] {
  const clean = stripHtml(rawHtml);
  if (!clean) return [];
  return clean
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}
