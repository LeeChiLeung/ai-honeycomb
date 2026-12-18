import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";
import { defaultSystemConfig, normalizeSystemConfig } from "../../../../shared/systemConfigDefaults";
import { applyDocumentBranding, brandImageUrl, fallbackBrandImage, fetchPublicSystemConfig } from "../../../../shared/browserBranding";
import { formatFooterText } from "../../../../shared/contentSecurity";

export default defineStore("systemConfig", () => {
  const config = shallowRef({ ...defaultSystemConfig });
  const systemName = computed(() => config.value.systemName.trim() || defaultSystemConfig.systemName);
  const logoUrl = computed(() => brandImageUrl(config.value.logoUrl));
  const faviconUrl = computed(() => brandImageUrl(config.value.faviconUrl));
  const footerText = computed(() => formatFooterText(config.value.footer, systemName.value));
  let version = 0;

  function applyConfig(value: unknown) {
    version++;
    config.value = normalizeSystemConfig(value);
    applyDocumentBranding(config.value);
  }

  async function loadConfig() {
    const requestVersion = version;
    try {
      const result = await fetchPublicSystemConfig(import.meta.env.VITE_BASE_URL || "");
      // A slower initial request must not replace a newer configuration saved in the admin UI.
      if (version === requestVersion) applyConfig(result);
    } catch {
      if (version === requestVersion) applyDocumentBranding(config.value);
    }
  }

  return { config, systemName, logoUrl, faviconUrl, footerText, applyConfig, loadConfig, fallbackBrandImage };
});
