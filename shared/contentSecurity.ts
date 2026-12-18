import { defaultSystemConfig } from "./systemConfigDefaults";

const MAX_URL_LENGTH = 2048;

const DROPPED_SUBTREE_TAGS = new Set([
  "script",
  "style",
  "noscript",
  "noembed",
  "noframes",
  "iframe",
  "frame",
  "frameset",
  "object",
  "embed",
  "applet",
  "template",
  "svg",
  "math",
  "textarea",
  "title",
  "xmp",
  "base",
  "meta",
  "link",
  "form",
  "input",
  "button",
  "select",
  "option",
  "audio",
  "video",
  "source",
  "track",
  "canvas",
  "portal",
  "slot",
]);

const ALLOWED_TAGS = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "div",
  "span",
  "section",
  "article",
  "header",
  "footer",
  "main",
  "nav",
  "aside",
  "blockquote",
  "pre",
  "code",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "del",
  "ins",
  "mark",
  "small",
  "sub",
  "sup",
  "ul",
  "ol",
  "li",
  "dl",
  "dt",
  "dd",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "caption",
  "a",
  "img",
  "figure",
  "figcaption",
  "details",
  "summary",
]);

const GLOBAL_ATTRS = new Set(["class", "id", "title", "dir", "lang"]);

const TAG_SPECIFIC_ATTRS: Record<string, Set<string>> = {
  pre: new Set(["language", "data-line"]),
  code: new Set(["language", "data-line"]),
  table: new Set(["align"]),
  th: new Set(["colspan", "rowspan", "align", "valign"]),
  td: new Set(["colspan", "rowspan", "align", "valign"]),
  ol: new Set(["start", "type"]),
  details: new Set(["open"]),
};

const SAFE_STYLE_PROPERTIES = new Set([
  "color",
  "background-color",
  "text-align",
  "font-size",
  "font-weight",
  "font-style",
  "text-decoration",
  "line-height",
  "margin",
  "margin-top",
  "margin-right",
  "margin-bottom",
  "margin-left",
  "padding",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "border",
  "border-top",
  "border-right",
  "border-bottom",
  "border-left",
  "border-radius",
  "max-width",
  "min-width",
  "width",
  "height",
  "display",
  "gap",
  "justify-content",
  "align-items",
  "list-style-type",
  "white-space",
  "word-break",
]);

const UNSAFE_CSS_VALUE_RE = /(url\s*\(|expression\s*\(|javascript:|vbscript:|data:|@import|-moz-binding|behavior|\\|[{}])/i;
const RASTER_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,[A-Za-z0-9+/]+={0,2}$/i;

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]+/g, "").trim();
}

export function parseExternalHttpUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH || /\s/.test(trimmed) || !/^https?:\/\//i.test(trimmed)) {
    return "";
  }
  try {
    const url = new URL(trimmed);
    if ((url.protocol !== "http:" && url.protocol !== "https:") || !url.hostname || url.username || url.password) {
      return "";
    }
    return url.toString();
  } catch {
    return "";
  }
}

export function isExternalHttpUrl(value: string): boolean {
  return Boolean(parseExternalHttpUrl(value));
}

export function sanitizeLinkUrl(value: string): string {
  const cleaned = stripControlChars(value);
  if (!cleaned || cleaned.length > MAX_URL_LENGTH) return "";
  if (cleaned.startsWith("#")) return cleaned;
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) return cleaned;
  try {
    const url = new URL(cleaned);
    if (url.protocol === "http:" || url.protocol === "https:") {
      if (!url.hostname || url.username || url.password) return "";
      return url.toString();
    }
    if (url.protocol === "mailto:" || url.protocol === "tel:") {
      return url.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function sanitizeImageSrc(value: string): string {
  const cleaned = stripControlChars(value);
  if (!cleaned) return "";
  if (cleaned.startsWith("/") && !cleaned.startsWith("//")) return cleaned;
  if (RASTER_IMAGE_DATA_URL_RE.test(cleaned)) return cleaned;
  return parseExternalHttpUrl(cleaned);
}

function sanitizeStyleAttribute(styleValue: string): string {
  const safeDeclarations: string[] = [];
  for (const declaration of styleValue.split(";")) {
    const colonIndex = declaration.indexOf(":");
    if (colonIndex <= 0) continue;
    const property = declaration.slice(0, colonIndex).trim().toLowerCase();
    const value = declaration.slice(colonIndex + 1).trim();
    if (!SAFE_STYLE_PROPERTIES.has(property) || !value || UNSAFE_CSS_VALUE_RE.test(value)) continue;
    safeDeclarations.push(`${property}: ${value}`);
  }
  return safeDeclarations.join("; ");
}

function copySanitizedChildren(sourceParent: Node, targetParent: Node, targetDoc: Document): void {
  for (const child of Array.from(sourceParent.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      targetParent.appendChild(targetDoc.createTextNode(child.textContent ?? ""));
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) {
      continue;
    }

    const sourceEl = child as Element;
    const tag = sourceEl.tagName.toLowerCase();
    if (DROPPED_SUBTREE_TAGS.has(tag)) {
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      copySanitizedChildren(sourceEl, targetParent, targetDoc);
      continue;
    }

    if (tag === "img") {
      const safeSrc = sanitizeImageSrc(sourceEl.getAttribute("src") ?? "");
      if (!safeSrc) continue;
      const targetImg = targetDoc.createElement("img");
      targetImg.setAttribute("src", safeSrc);
      for (const attrName of ["alt", "title", "width", "height"]) {
        const attrVal = sourceEl.getAttribute(attrName);
        if (attrVal !== null) targetImg.setAttribute(attrName, attrVal);
      }
      const loading = sourceEl.getAttribute("loading")?.toLowerCase();
      if (loading === "lazy" || loading === "eager") {
        targetImg.setAttribute("loading", loading);
      }
      const safeStyle = sanitizeStyleAttribute(sourceEl.getAttribute("style") ?? "");
      if (safeStyle) targetImg.setAttribute("style", safeStyle);
      const classAttr = sourceEl.getAttribute("class");
      if (classAttr) targetImg.setAttribute("class", classAttr);
      targetParent.appendChild(targetImg);
      continue;
    }

    const targetEl = targetDoc.createElement(tag);
    const allowedTagAttrs = TAG_SPECIFIC_ATTRS[tag];
    for (const attr of Array.from(sourceEl.attributes)) {
      const attrName = attr.name.toLowerCase();
      if (attrName.startsWith("on")) continue;

      if (attrName === "style") {
        const safeStyle = sanitizeStyleAttribute(attr.value);
        if (safeStyle) targetEl.setAttribute("style", safeStyle);
        continue;
      }

      if (tag === "a" && (attrName === "href" || attrName === "target" || attrName === "rel")) {
        continue;
      }

      if (GLOBAL_ATTRS.has(attrName) || allowedTagAttrs?.has(attrName)) {
        targetEl.setAttribute(attrName, attr.value);
      }
    }

    if (tag === "a") {
      const safeHref = sanitizeLinkUrl(sourceEl.getAttribute("href") ?? "");
      if (safeHref) {
        targetEl.setAttribute("href", safeHref);
        if (/^https?:\/\//i.test(safeHref) || sourceEl.getAttribute("target")?.toLowerCase() === "_blank") {
          targetEl.setAttribute("target", "_blank");
          targetEl.setAttribute("rel", "noopener noreferrer");
        }
      }
    }

    copySanitizedChildren(sourceEl, targetEl, targetDoc);
    targetParent.appendChild(targetEl);
  }
}

function sanitizeHtmlOnce(rawHtml: string): string {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(rawHtml, "text/html");
  const inertDoc = document.implementation.createHTMLDocument("");
  copySanitizedChildren(parsed.body, inertDoc.body, inertDoc);
  return inertDoc.body.innerHTML;
}

export function sanitizeRichHtml(rawHtml: string): string {
  if (!rawHtml) return "";
  if (typeof DOMParser === "undefined" || typeof document === "undefined") {
    return escapeHtmlText(rawHtml);
  }
  let current = sanitizeHtmlOnce(rawHtml);
  // Re-sanitize until fixed point to prevent parser-differential mXSS.
  for (let i = 0; i < 2; i++) {
    const next = sanitizeHtmlOnce(current);
    if (next === current) break;
    current = next;
  }
  return current;
}

export type RichContentResolution =
  | { mode: "empty"; externalUrl: ""; content: "" }
  | { mode: "url"; externalUrl: string; content: "" }
  | { mode: "content"; externalUrl: ""; content: string };

export function resolveRichContentMode(
  value: string,
  options: { allowExternalUrl: boolean },
): RichContentResolution {
  const trimmed = value.trim();
  if (!trimmed) {
    return { mode: "empty", externalUrl: "", content: "" };
  }
  if (options.allowExternalUrl) {
    const externalUrl = parseExternalHttpUrl(trimmed);
    if (externalUrl) {
      return { mode: "url", externalUrl, content: "" };
    }
  }
  return { mode: "content", externalUrl: "", content: trimmed };
}

export function formatFooterText(footer: string, systemName: string): string {
  const trimmed = footer.trim();
  if (trimmed) return trimmed;
  const name = systemName.trim() || defaultSystemConfig.systemName;
  return `© ${new Date().getFullYear()} ${name}`;
}
