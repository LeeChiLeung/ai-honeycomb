<template>
  <div class="about-page">
    <PublicNavbar />
    <main class="about-main">
      <section class="about-card" aria-label="关于我们">
        <div class="about-header">
          <div class="about-brand">
            <img :src="systemConfig.logoUrl" :alt="systemConfig.systemName + ' Logo'" @error="systemConfig.fallbackBrandImage" />
            <div>
              <h1>关于 {{ systemConfig.systemName }}</h1>
              <p>平台简介与服务说明</p>
            </div>
          </div>
          <div class="about-actions">
            <t-button variant="outline" shape="round" @click="router.push('/')">返回首页</t-button>
            <t-button theme="primary" shape="round" @click="router.push(isLoggedIn ? '/console/preview' : '/login')">
              {{ isLoggedIn ? "进入控制台" : "登录 / 注册" }}
            </t-button>
          </div>
        </div>

        <div v-if="systemConfig.aboutContent" class="about-body">
          <SafeContentPreview
            :value="systemConfig.config.about"
            format="html"
            allow-external-url
            editor-id="about-page-preview"
            :iframe-title="`关于 ${systemConfig.systemName}`"
          />
        </div>
        <div v-else class="about-empty">
          <t-empty description="暂未配置关于我们内容" />
          <p class="empty-hint">
            {{ systemConfig.systemName }} 提供统一、稳定的大模型 API 接入与计费管理服务。
          </p>
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import PublicNavbar from "@/components/PublicNavbar.vue";
import SafeContentPreview from "@/components/SafeContentPreview.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import useSystemConfigStore from "@/stores/systemConfig";
import useUserStore from "@/stores/user";

const router = useRouter();
const systemConfig = useSystemConfigStore();
const userStore = useUserStore();
const isLoggedIn = computed(() => Boolean(userStore.token));
</script>

<style scoped lang="scss">
.about-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f4f7fb;
}

.about-main {
  flex: 1;
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 32px 24px 56px;
}

.about-card {
  background: #ffffff;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  padding: 32px;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
}

.about-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--td-component-stroke);
}

.about-brand {
  display: flex;
  align-items: center;
  gap: 14px;

  img {
    width: 44px;
    height: 44px;
    object-fit: contain;
  }

  h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    color: var(--td-text-color-primary);
  }

  p {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--td-text-color-secondary);
  }
}

.about-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.about-empty {
  padding: 36px 0 16px;
  text-align: center;

  .empty-hint {
    margin: 14px 0 0;
    font-size: 14px;
    color: var(--td-text-color-secondary);
  }
}

@media (max-width: 768px) {
  .about-main {
    padding: 20px 14px 36px;
  }

  .about-card {
    padding: 20px;
  }
}
</style>
