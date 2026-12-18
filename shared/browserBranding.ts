import type { SystemConfig } from "./systemConfig.types";
import { defaultSystemConfig, normalizeSystemConfig } from "./systemConfigDefaults";

// The built-in cloud icon matches the static favicon in both HTML entry points.
export const defaultBrandIcon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%233b82f6' d='M6 18a5 5 0 0 1-.8-9.9 7 7 0 0 1 13.4 1.1A4.5 4.5 0 0 1 18.5 18Z'/%3E%3C/svg%3E";

export function brandImageUrl(value: string): string {
  const url = value.trim();
  return /^(https?:\/\/|data:image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,)/i.test(url) ? url : defaultBrandIcon;
}

export function fallbackBrandImage(event: Event): void {
  const image = event.currentTarget as HTMLImageElement;
  if (image.getAttribute("src") !== defaultBrandIcon) image.src = defaultBrandIcon;
}

export function applyDocumentBranding(config: SystemConfig): void {
  document.title = config.browserTitle.trim() || defaultSystemConfig.browserTitle;
  let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!icon) {
    icon = document.createElement("link");
    icon.rel = "icon";
    document.head.appendChild(icon);
  }
  const url = brandImageUrl(config.faviconUrl);
  // Remove any MIME hint left by the previously configured icon.
  icon.removeAttribute("type");
  if (icon.getAttribute("href") !== url) icon.href = url;
}

export async function fetchPublicSystemConfig(baseUrl: string): Promise<SystemConfig> {
  const response = await fetch(`${baseUrl.replace(/\/+$/, "")}/other/getSystemConfig`, { cache: "no-store" });
  if (!response.ok) throw new Error(`系统配置加载失败 (${response.status})`);
  const result = await response.json();
  if (result?.code !== 200 || !result.data || typeof result.data !== "object") throw new Error("系统配置响应格式错误");
  return normalizeSystemConfig(result.data);
}
