<template>
  <div class="legal-page">
    <PublicNavbar />
    <main class="legal-main">
      <section class="legal-card" :aria-label="pageMeta.title">
        <div class="legal-header">
          <div>
            <h1>{{ pageMeta.title }}</h1>
            <p>{{ systemConfig.systemName }} · {{ pageMeta.subtitle }}</p>
          </div>
          <div class="legal-actions">
            <t-button variant="outline" shape="round" @click="router.push('/')">返回首页</t-button>
            <t-button theme="primary" shape="round" @click="router.push(isLoggedIn ? '/console/preview' : '/login')">
              {{ isLoggedIn ? "进入控制台" : "登录 / 注册" }}
            </t-button>
          </div>
        </div>

        <div v-if="rawContent" class="legal-body">
          <SafeContentPreview
            :value="rawContent"
            format="markdown"
            allow-external-url
            :editor-id="`legal-${docType}-preview`"
            :iframe-title="`${systemConfig.systemName} ${pageMeta.title}`"
          />
        </div>
        <div v-else class="legal-empty">
          <t-empty :description="`暂未配置${pageMeta.title}`" />
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import PublicNavbar from "@/components/PublicNavbar.vue";
import SafeContentPreview from "@/components/SafeContentPreview.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import useSystemConfigStore from "@/stores/systemConfig";
import useUserStore from "@/stores/user";

const route = useRoute();
const router = useRouter();
const systemConfig = useSystemConfigStore();
const userStore = useUserStore();

const isLoggedIn = computed(() => Boolean(userStore.token));
const docType = computed<"agreement" | "privacy">(() =>
  route.meta.legalType === "privacy" ? "privacy" : "agreement",
);

const pageMeta = computed(() =>
  docType.value === "privacy"
    ? { title: "隐私政策", subtitle: "个人信息保护与数据处理说明" }
    : { title: "用户协议", subtitle: "平台服务条款与使用规范" },
);

const rawContent = computed(() =>
  docType.value === "privacy" ? systemConfig.config.privacyPolicy : systemConfig.config.userAgreement,
);
</script>

<style scoped lang="scss">
.legal-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f4f7fb;
}

.legal-main {
  flex: 1;
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 32px 24px 56px;
}

.legal-card {
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  padding: 32px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
}

.legal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--td-component-stroke);

  h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    color: var(--td-text-color-primary);
  }

  p {
    margin: 6px 0 0;
    font-size: 13px;
    color: var(--td-text-color-secondary);
  }
}

.legal-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.legal-empty {
  padding: 40px 0 20px;
  text-align: center;
}

@media (max-width: 768px) {
  .legal-main {
    padding: 20px 14px 36px;
  }

  .legal-card {
    padding: 20px;
  }
}
</style>
