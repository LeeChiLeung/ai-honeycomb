<template>
  <t-layout class="home">
    <t-header>
      <t-head-menu>
        <template #logo>
          <div class="logoBox c">
            <img slot="logo" width="40" class="logo" :src="systemConfig.logoUrl" :alt="systemConfig.systemName + ' Logo'" @error="systemConfig.fallbackBrandImage" />
            <span class="title" :title="systemConfig.systemName">{{ systemConfig.systemName }}</span>
          </div>
        </template>
        <template #operations>
          <t-button variant="text" @click="logout">退出登录</t-button>
        </template>
      </t-head-menu>
    </t-header>
    <t-layout>
      <t-aside :width="collapsed ? '64px' : '232px'" style="transition: width 0.2s">
        <t-menu :value="activeMenu" :collapsed="collapsed" @change="onMenuChange" class="menu">
          <t-menu-item v-for="menu in btnList" :key="menu.path" :value="menu.path">
            <template #icon><component :is="menu.icon" class="icon" /></template>
            {{ menu.name }}
          </t-menu-item>
          <template #operations>
            <t-button variant="text" shape="square" @click="collapsed = !collapsed">
              <template #icon>
                <i-left v-if="!collapsed"></i-left>
                <i-right v-else></i-right>
              </template>
            </t-button>
          </template>
        </t-menu>
      </t-aside>
      <t-layout class="content-layout">
        <t-content>
          <div class="view">
            <router-view />
          </div>
        </t-content>
        <t-footer class="admin-footer">
          <span>{{ systemConfig.footerText }}</span>
        </t-footer>
      </t-layout>
    </t-layout>
  </t-layout>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import useUserStore from "@/stores/user";
import useSystemConfigStore from "@/stores/systemConfig";
const collapsed = ref(false);

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const systemConfig = useSystemConfigStore();

const activeMenu = computed(() => route.path);

const onMenuChange = (path) => {
  router.push(path);
};

const logout = () => {
  userStore.clearToken();
  router.replace("/login");
};

const btnList = computed(() => {
  const homeRoute = router.getRoutes().find((r) => r.path === "/home");
  return (homeRoute?.children ?? []).map((r) => ({
    name: r.meta?.name ?? r.path,
    icon: r.meta?.icon ?? "i-plus",
    path: r.path,
  }));
});
</script>

<style lang="scss" scoped>
.home {
  height: 100vh;
  .logoBox {
    gap: 8px;
    .logo {
      width: 40px;
      height: 40px;
      object-fit: contain;
    }
    .title {
      font-size: 24px;
      font-weight: 600;
      max-width: 360px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
  .menu {
    .icon {
      font-size: 20px;
    }
    :deep(.t-menu__content) {
      margin-left: 8px;
    }
  }

  .content-layout {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  :deep(.t-layout__content) {
    flex: 1;
    min-height: 0;
    overflow: hidden;
    position: relative;
  }

  .admin-footer {
    flex-shrink: 0;
    padding: 10px 16px;
    font-size: 12px;
    color: var(--td-text-color-placeholder);
    text-align: center;
    border-top: 1px solid var(--td-component-stroke);
    background: var(--td-bg-color-container);
    white-space: pre-line;
    word-break: break-word;
  }

  .view {
    position: absolute;
    inset: 0;
    padding: 16px;
    overflow: auto;
    box-sizing: border-box;
  }
}
</style>
