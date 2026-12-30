const ALLOWED_TAGS = new Set([
  "a",
  "b",
  "blockquote",
  "br",
  "caption",
  "div",
  "em",
  "h2",
  "h3",
  "h4",
  "hr",
  "i",
  "img",
  "li",
  "ol",
  "p",
  "s",
  "strong",
  "table",
  "tbody",
  "td",
  "th",
  "thead",
  "tr",
  "u",
  "ul",
]);
const VOID_TAGS = new Set(["br", "hr", "img"]);
const BLOCKED_CONTENT_TAGS = "script|style|iframe|object|embed|svg|math|template";
const HTML_TOKEN = /<!--[\s\S]*?-->|<\/?[a-z][a-z0-9:-]*(?:\s+[^<>]*?)?\s*\/?>/gi;

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function safeUrl(value: string): boolean {
  const url = value.trim();
  return (
    url.startsWith("/") && !url.startsWith("//") ||
    url.startsWith("#") ||
    url.startsWith("?") ||
    /^https?:\/\//i.test(url) ||
    /^mailto:/i.test(url) ||
    /^tel:/i.test(url)
  );
}

function allowedAttributes(tag: string, rawAttributes: string): string {
  const attributes: string[] = [];
  const attributePattern =
    /([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of rawAttributes.matchAll(attributePattern)) {
    const name = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? "";
    if ((tag === "a" && name === "href") || (tag === "img" && name === "src")) {
      if (safeUrl(value)) attributes.push(`${name}="${escapeAttribute(value)}"`);
    } else if (tag === "a" && name === "title") {
      attributes.push(`title="${escapeAttribute(value)}"`);
    } else if (tag === "img" && (name === "alt" || name === "title")) {
      attributes.push(`${name}="${escapeAttribute(value)}"`);
    }
  }
  if (tag === "a" && attributes.some((attribute) => attribute.startsWith('href="'))) {
    attributes.push('rel="noopener noreferrer"');
  }
  return attributes.length ? ` ${attributes.join(" ")}` : "";
}

export function sanitizeEditorialHtml(input: string): string {
  const withoutBlockedContent = input
    .replace(
      new RegExp(`<(${BLOCKED_CONTENT_TAGS})\\b[^>]*>[\\s\\S]*?<\\/\\1\\s*>`, "gi"),
      ""
    )
    .replace(new RegExp(`<(${BLOCKED_CONTENT_TAGS})\\b[^>]*\\/?\\s*>`, "gi"), "")
    .replace(/<!--[\s\S]*?-->/g, "");

  let output = "";
  let lastIndex = 0;
  for (const match of withoutBlockedContent.matchAll(HTML_TOKEN)) {
    const index = match.index ?? 0;
    output += withoutBlockedContent.slice(lastIndex, index);
    lastIndex = index + match[0].length;

    const tagMatch = /^<\s*(\/?)\s*([a-z][a-z0-9:-]*)/i.exec(match[0]);
    if (!tagMatch) continue;
    const closing = tagMatch[1] === "/";
    const tag = tagMatch[2].toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) continue;
    if (closing) {
      if (!VOID_TAGS.has(tag)) output += `</${tag}>`;
      continue;
    }

    const attributes = match[0].slice(tagMatch[0].length).replace(/\/?>\s*$/, "");
    output += `<${tag}${allowedAttributes(tag, attributes)}>`;
  }
  output += withoutBlockedContent.slice(lastIndex);
  return output;
}
