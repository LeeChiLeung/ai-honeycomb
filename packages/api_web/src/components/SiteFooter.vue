<template>
  <footer v-if="variant === 'compact'" class="compact-footer" role="contentinfo">
    <span class="footer-text">{{ systemConfig.footerText }}</span>
    <div v-if="showLinks" class="compact-links">
      <router-link to="/">首页</router-link>
      <router-link to="/about">关于我们</router-link>
      <a :href="systemConfig.docsUrl" target="_blank" rel="noopener noreferrer">接入文档</a>
      <router-link v-if="systemConfig.hasUserAgreement" to="/agreement">用户协议</router-link>
      <router-link v-if="systemConfig.hasPrivacyPolicy" to="/privacy">隐私政策</router-link>
    </div>
  </footer>
  <footer v-else class="public-footer" role="contentinfo">
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <div class="brand-row">
            <img :src="systemConfig.logoUrl" :alt="systemConfig.systemName + ' Logo'" @error="systemConfig.fallbackBrandImage" />
            <span>{{ systemConfig.systemName }}</span>
          </div>
          <p class="brand-desc">面向开发者与企业的稳定 AI 模型 API 中转与计费平台。</p>
        </div>

        <div class="footer-columns">
          <div class="footer-col">
            <div class="col-title">平台导航</div>
            <router-link to="/">首页</router-link>
            <router-link to="/about">关于我们</router-link>
            <a :href="systemConfig.docsUrl" target="_blank" rel="noopener noreferrer">接入文档</a>
          </div>
          <div class="footer-col">
            <div class="col-title">控制台入口</div>
            <router-link v-if="isLoggedIn" to="/console/preview">进入控制台</router-link>
            <template v-else>
              <router-link to="/login">账号登录</router-link>
              <router-link :to="{ path: '/login', query: { tab: 'register' } }">注册账号</router-link>
            </template>
          </div>
          <div v-if="systemConfig.hasUserAgreement || systemConfig.hasPrivacyPolicy" class="footer-col">
            <div class="col-title">协议与政策</div>
            <router-link v-if="systemConfig.hasUserAgreement" to="/agreement">用户协议</router-link>
            <router-link v-if="systemConfig.hasPrivacyPolicy" to="/privacy">隐私政策</router-link>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <span class="footer-text">{{ systemConfig.footerText }}</span>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from "vue";
import useSystemConfigStore from "@/stores/systemConfig";
import useUserStore from "@/stores/user";

withDefaults(
  defineProps<{
    variant?: "public" | "compact";
    showLinks?: boolean;
  }>(),
  {
    variant: "public",
    showLinks: true,
  },
);

const systemConfig = useSystemConfigStore();
const userStore = useUserStore();
const isLoggedIn = computed(() => Boolean(userStore.token));
</script>

<style scoped lang="scss">
.compact-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding: 10px 20px;
  font-size: 12px;
  color: var(--td-text-color-placeholder);
  border-top: 1px solid rgba(15, 23, 42, 0.06);

  .footer-text {
    white-space: pre-line;
    word-break: break-word;
  }

  .compact-links {
    display: flex;
    align-items: center;
    gap: 14px;

    a {
      color: var(--td-text-color-secondary);
      text-decoration: none;

      &:hover {
        color: var(--td-text-color-primary);
      }
    }
  }
}

.public-footer {
  background: #0b1120;
  color: #e2e8f0;
  padding: 40px 24px 24px;
}

.footer-inner {
  max-width: 1280px;
  margin: 0 auto;
}

.footer-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 32px;
  flex-wrap: wrap;
  padding-bottom: 28px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-brand {
  max-width: 340px;

  .brand-row {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 16px;
    font-weight: 600;
    color: #ffffff;

    img {
      width: 30px;
      height: 30px;
      object-fit: contain;
    }
  }

  .brand-desc {
    margin: 12px 0 0;
    font-size: 13px;
    line-height: 1.6;
    color: rgba(226, 232, 240, 0.72);
  }
}

.footer-columns {
  display: flex;
  gap: 56px;
  flex-wrap: wrap;
}

.footer-col {
  display: flex;
  flex-direction: column;
  gap: 10px;

  .col-title {
    font-size: 13px;
    font-weight: 600;
    color: #ffffff;
    margin-bottom: 2px;
  }

  a {
    font-size: 13px;
    color: rgba(226, 232, 240, 0.72);
    text-decoration: none;

    &:hover {
      color: #ffffff;
    }
  }
}

.footer-bottom {
  padding-top: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;

  .footer-text {
    font-size: 12px;
    color: rgba(226, 232, 240, 0.7);
    white-space: pre-line;
    word-break: break-word;
    line-height: 1.6;
  }
}
</style>
