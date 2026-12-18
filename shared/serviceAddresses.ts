import type { SystemConfig } from "./systemConfig.types";

// Join a configured public base address with a gateway path, preserving reverse-proxy prefixes.
export function joinPublicUrl(base: string, path: string): string {
  if (!base.trim()) return "";
  try {
    const url = new URL(base.trim());
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return "";
    url.search = "";
    url.hash = "";
    url.pathname = `${url.pathname.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
    return url.toString();
  } catch {
    return "";
  }
}

export function getTaskStatusUrl(config: Pick<SystemConfig, "serverUrl" | "taskPublicUrl">, taskId: string): string {
  const path = `/v1/tasks/${encodeURIComponent(taskId)}`;
  return joinPublicUrl(config.taskPublicUrl, path) || joinPublicUrl(config.serverUrl, path);
}

export function getPaymentNotifyUrl(serverUrl: string, fallback: string): string {
  return joinPublicUrl(serverUrl, "/other/payNotify") || fallback;
}

export function getApiBaseUrl(serverUrl: string, fallback: string): string {
  return joinPublicUrl(serverUrl, "/v1") || joinPublicUrl(fallback, "/v1");
}
