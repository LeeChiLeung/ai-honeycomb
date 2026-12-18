<template>
  <header class="public-header" role="banner">
    <nav class="public-navbar" aria-label="主导航">
      <router-link to="/" class="brand-link" :aria-label="systemConfig.systemName + ' 首页'">
        <img :src="systemConfig.logoUrl" :alt="systemConfig.systemName + ' Logo'" @error="systemConfig.fallbackBrandImage" />
        <span class="brand-name">{{ systemConfig.systemName }}</span>
      </router-link>

      <div class="nav-links" role="menubar">
        <router-link to="/" class="nav-item" :class="{ active: route.path === '/' }" role="menuitem">
          首页
        </router-link>
        <template v-if="showLandingAnchors">
          <button type="button" class="nav-item nav-btn" role="menuitem" @click="emit('navigate-section', 'models')">
            模型列表
          </button>
          <button type="button" class="nav-item nav-btn" role="menuitem" @click="emit('navigate-section', 'pricing')">
            价格
          </button>
          <button type="button" class="nav-item nav-btn" role="menuitem" @click="emit('navigate-section', 'faq')">
            常见问题
          </button>
        </template>
        <a :href="systemConfig.docsUrl" target="_blank" rel="noopener noreferrer" class="nav-item" role="menuitem">
          接入文档
        </a>
        <router-link to="/about" class="nav-item" :class="{ active: route.path === '/about' }" role="menuitem">
          关于我们
        </router-link>
      </div>

      <div class="nav-actions">
        <t-button v-if="isLoggedIn" theme="primary" shape="round" @click="router.push('/console/preview')">
          进入控制台
        </t-button>
        <template v-else>
          <t-button theme="default" variant="outline" shape="round" @click="router.push('/login')">登录</t-button>
          <t-button theme="primary" shape="round" @click="router.push({ path: '/login', query: { tab: 'register' } })">
            免费注册
          </t-button>
        </template>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import useSystemConfigStore from "@/stores/systemConfig";
import useUserStore from "@/stores/user";

withDefaults(
  defineProps<{
    showLandingAnchors?: boolean;
  }>(),
  {
    showLandingAnchors: false,
  },
);

const emit = defineEmits<{
  "navigate-section": [sectionId: string];
}>();

const route = useRoute();
const router = useRouter();
const systemConfig = useSystemConfigStore();
const userStore = useUserStore();
const isLoggedIn = computed(() => Boolean(userStore.token));
</script>

<style scoped lang="scss">
.public-header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
}

.public-navbar {
  max-width: 1280px;
  margin: 0 auto;
  min-height: 64px;
  padding: 10px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--td-text-color-primary);
  font-weight: 600;
  font-size: 16px;
  min-width: 0;

  img {
    width: 34px;
    height: 34px;
    object-fit: contain;
    flex-shrink: 0;
  }

  .brand-name {
    max-width: 240px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.nav-item {
  font-size: 14px;
  color: var(--td-text-color-secondary);
  text-decoration: none;
  transition: color 0.2s;

  &:hover,
  &.active {
    color: var(--td-text-color-primary);
    font-weight: 600;
  }
}

.nav-btn {
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  font-family: inherit;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

@media (max-width: 768px) {
  .public-navbar {
    padding: 10px 16px;
  }

  .nav-links {
    order: 3;
    width: 100%;
    gap: 16px;
    padding-top: 6px;
    border-top: 1px solid rgba(15, 23, 42, 0.06);
  }
}
</style>
