import { defineStore } from "pinia";
import { computed, shallowRef } from "vue";
import { defaultSystemConfig, normalizeSystemConfig } from "../../../../shared/systemConfigDefaults";
import { applyDocumentBranding, brandImageUrl, fallbackBrandImage, fetchPublicSystemConfig } from "../../../../shared/browserBranding";
import { getApiBaseUrl } from "../../../../shared/serviceAddresses";
import { formatFooterText } from "../../../../shared/contentSecurity";

export default defineStore("systemConfig", () => {
  const config = shallowRef({ ...defaultSystemConfig });
  const systemName = computed(() => config.value.systemName.trim() || defaultSystemConfig.systemName);
  const logoUrl = computed(() => brandImageUrl(config.value.logoUrl));
  const faviconUrl = computed(() => brandImageUrl(config.value.faviconUrl));
  const apiBaseUrl = computed(() => getApiBaseUrl(config.value.serverUrl, new URL(import.meta.env.VITE_BASE_URL || "/", window.location.origin).href));
  const docsUrl = computed(() => config.value.docsUrl.trim() || "https://s.apifox.cn/d4e4c521-ca1e-4bdd-bc75-d004a5c83249");
  const footerText = computed(() => formatFooterText(config.value.footer, systemName.value));
  const homeContent = computed(() => config.value.homeContent.trim());
  const aboutContent = computed(() => config.value.about.trim());
  const userAgreement = computed(() => config.value.userAgreement.trim());
  const privacyPolicy = computed(() => config.value.privacyPolicy.trim());
  const hasUserAgreement = computed(() => Boolean(userAgreement.value));
  const hasPrivacyPolicy = computed(() => Boolean(privacyPolicy.value));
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

  return {
    config,
    systemName,
    logoUrl,
    faviconUrl,
    apiBaseUrl,
    docsUrl,
    footerText,
    homeContent,
    aboutContent,
    userAgreement,
    privacyPolicy,
    hasUserAgreement,
    hasPrivacyPolicy,
    applyConfig,
    loadConfig,
    fallbackBrandImage,
  };
});
