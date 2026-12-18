import type { SystemConfig } from "./systemConfig.types";

export const defaultSystemConfig: SystemConfig = {
  systemName: "云享API",
  browserTitle: "☁ 云享API",
  logoUrl: "",
  faviconUrl: "",
  serverUrl: "",
  taskPublicUrl: "",
  docsUrl: "",
  footer: "",
  about: "",
  homeContent: "",
  userAgreement: "",
  privacyPolicy: "",
};

export function normalizeSystemConfig(value: unknown): SystemConfig {
  const stored = value && typeof value === "object" ? value as Partial<SystemConfig> : {};
  const config = { ...defaultSystemConfig };
  // Explicitly project public fields, including for older stored configurations.
  for (const key of Object.keys(defaultSystemConfig) as (keyof SystemConfig)[]) {
    if (typeof stored[key] === "string") config[key] = stored[key];
  }
  return config;
}
