<template>
  <div class="system-config-page">
    <header class="page-header">
      <div>
        <h2>系统配置</h2>
        <p>统一管理管理端与用户端的站点信息、服务地址和展示内容。</p>
      </div>
      <div class="header-actions">
        <span v-if="dirty" class="unsaved-status">有未保存的修改</span>
        <t-button variant="outline" :disabled="!dirty || busy" @click="resetForm">重置</t-button>
        <t-button theme="primary" :disabled="!dirty || busy" :loading="saving" @click="saveConfig">保存更改</t-button>
      </div>
    </header>

    <t-loading :loading="loading" text="正在读取系统配置...">
      <div v-if="loadError" class="load-error">
        <t-alert theme="error" :message="loadError" />
        <t-button variant="outline" :loading="loading" @click="loadConfig">重新加载</t-button>
      </div>
      <template v-else-if="draft">
        <t-alert v-if="saveError" theme="error" class="save-error" :message="saveError" />
        <t-form :data="draft" label-align="top" :disabled="busy" class="config-form" @submit="saveConfig">
          <section class="config-panel">
            <div class="section-header">
              <h3>站点品牌</h3>
              <span>系统名称、Logo 和浏览器页签</span>
            </div>
            <div class="form-grid">
              <t-form-item label="系统名称" name="systemName" required>
                <div class="field">
                  <t-input v-model="draft.systemName" :maxlength="100" placeholder="云享API" clearable />
                  <p class="field-help">在管理后台、用户端和登录页显示的名称。</p>
                </div>
              </t-form-item>
              <t-form-item label="浏览器页签标题" name="browserTitle" required>
                <div class="field">
                  <t-input v-model="draft.browserTitle" :maxlength="150" placeholder="☁ 云享API" clearable />
                  <p class="field-help">管理端和用户端浏览器标签显示的标题。</p>
                </div>
              </t-form-item>
              <t-form-item label="系统 Logo" name="logoUrl">
                <ImageConfigField v-model="draft.logoUrl" label="系统 Logo" :disabled="busy" @uploading="logoUploading = $event" />
              </t-form-item>
              <t-form-item label="浏览器图标" name="faviconUrl">
                <ImageConfigField v-model="draft.faviconUrl" label="浏览器图标" :disabled="busy" compact @uploading="faviconUploading = $event" />
              </t-form-item>
            </div>
            <div class="tab-preview">
              <span class="preview-label">浏览器页签预览</span>
              <div class="preview-tab">
                <img v-if="tabIcon && !tabIconFailed" class="tab-icon" :src="tabIcon" alt="" @error="tabIconFailed = true" />
                <span v-else class="tab-icon fallback-icon" aria-hidden="true">☁</span>
                <span class="tab-title">{{ draft.browserTitle.trim() || '☁ 云享API' }}</span>
                <span class="tab-close" aria-hidden="true">×</span>
              </div>
            </div>
          </section>

          <section class="config-panel">
            <div class="section-header">
              <h3>服务信息</h3>
            </div>
            <div class="form-grid">
              <t-form-item label="服务器地址" name="serverUrl">
                <div class="field">
                  <t-input v-model="draft.serverUrl" :maxlength="2048" placeholder="https://yourdomain.com" clearable />
                  <p class="field-help">服务器公开基础 URL，可含代理路径前缀（如 /api），无需填写 /v1。用于 API 接入与支付回调。</p>
                </div>
              </t-form-item>
              <t-form-item label="异步任务对外地址" name="taskPublicUrl">
                <div class="field">
                  <t-input v-model="draft.taskPublicUrl" :maxlength="2048" placeholder="https://media.example.com/tasks" clearable />
                  <p class="field-help">生成异步任务查询链接的公开基础地址，可使用独立域名或路径前缀；留空时使用服务器地址。</p>
                </div>
              </t-form-item>
              <t-form-item label="文档链接" name="docsUrl">
                <div class="field">
                  <t-input v-model="draft.docsUrl" :maxlength="2048" placeholder="https://docs.example.com" clearable />
                  <p class="field-help">用户端 API 接入文档的链接。</p>
                </div>
              </t-form-item>
            </div>
          </section>

          <section class="config-panel">
            <div class="section-header">
              <h3>站点内容</h3>
            </div>
            <div class="content-grid">
              <t-form-item label="页脚" name="footer">
                <ContentConfigField
                  v-model="draft.footer"
                  field-key="footer"
                  label="页脚"
                  format="plain"
                  :maxlength="2000"
                  :autosize="{ minRows: 2, maxRows: 5 }"
                  placeholder="© 云享API 版权所有"
                  help="显示在页面底部的纯文本版权及页脚文字。"
                  empty-preview-text="留空时将显示默认版权（© 年份 系统名称）"
                  :system-name="draft.systemName"
                />
              </t-form-item>
              <t-form-item label="关于我们" name="about">
                <ContentConfigField
                  v-model="draft.about"
                  field-key="about"
                  label="关于我们"
                  format="html"
                  allow-external-url
                  :maxlength="100000"
                  :autosize="{ minRows: 3, maxRows: 8 }"
                  placeholder="介绍站点或填写外部页面 URL"
                  help="支持安全 HTML 或外部 HTTP(S) 页面 URL。"
                  empty-preview-text="留空时「关于我们」页面将显示默认空状态"
                />
              </t-form-item>
              <t-form-item label="首页内容" name="homeContent">
                <ContentConfigField
                  v-model="draft.homeContent"
                  field-key="homeContent"
                  label="首页内容"
                  format="markdown"
                  :maxlength="100000"
                  :autosize="{ minRows: 3, maxRows: 8 }"
                  placeholder="欢迎使用云享API服务"
                  help="首页展示内容，支持 Markdown；留空时展示默认首页。"
                  empty-preview-text="留空时前台首页将展示默认官方介绍页"
                />
              </t-form-item>
              <t-form-item label="用户协议" name="userAgreement">
                <ContentConfigField
                  v-model="draft.userAgreement"
                  field-key="userAgreement"
                  label="用户协议"
                  format="markdown"
                  allow-external-url
                  :maxlength="100000"
                  :autosize="{ minRows: 3, maxRows: 8 }"
                  placeholder="输入 Markdown、HTML 或用户协议 URL"
                  help="留空时关闭用户协议要求。"
                  empty-preview-text="留空时隐藏用户协议入口并关闭注册勾选要求"
                />
              </t-form-item>
              <t-form-item label="隐私政策" name="privacyPolicy">
                <ContentConfigField
                  v-model="draft.privacyPolicy"
                  field-key="privacyPolicy"
                  label="隐私政策"
                  format="markdown"
                  allow-external-url
                  :maxlength="100000"
                  :autosize="{ minRows: 3, maxRows: 8 }"
                  placeholder="输入 Markdown、HTML 或隐私政策 URL"
                  help="留空时隐藏隐私政策入口。"
                  empty-preview-text="留空时隐藏隐私政策入口"
                />
              </t-form-item>
            </div>
          </section>
        </t-form>
      </template>
      <div v-else class="loading-placeholder"></div>
    </t-loading>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { MessagePlugin } from "tdesign-vue-next";
import request from "@/utils/axios";
import ImageConfigField from "./components/ImageConfigField.vue";
import ContentConfigField from "./components/ContentConfigField.vue";
import type { SystemConfig } from "../../../../../shared/systemConfig.types";
import useSystemConfigStore from "@/stores/systemConfig";

type ApiResponse<T> = { code: number; data: T; message: string };

const draft = ref<SystemConfig>();
const saved = ref<SystemConfig>();
const loading = ref(false);
const saving = ref(false);
const logoUploading = ref(false);
const faviconUploading = ref(false);
const loadError = ref("");
const saveError = ref("");
const tabIconFailed = ref(false);
const systemConfig = useSystemConfigStore();

const busy = computed(() => loading.value || saving.value || logoUploading.value || faviconUploading.value);
const changes = computed(() => {
  const result: Partial<SystemConfig> = {};
  if (!draft.value || !saved.value) return result;
  for (const key of Object.keys(saved.value) as (keyof SystemConfig)[]) {
    if (draft.value[key] !== saved.value[key]) result[key] = draft.value[key];
  }
  return result;
});
const dirty = computed(() => Object.keys(changes.value).length > 0);
const tabIcon = computed(() => {
  const value = draft.value?.faviconUrl.trim() ?? "";
  return /^(https?:\/\/|data:image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,)/i.test(value) ? value : "";
});
watch(tabIcon, () => { tabIconFailed.value = false; });

function applyConfig(config: SystemConfig) {
  saved.value = { ...config };
  draft.value = { ...config };
  systemConfig.applyConfig(config);
}

function errorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const data = error as { message?: string; errors?: string[] };
    if (Array.isArray(data.errors) && data.errors.length) return data.errors.join("；");
    if (data.message) return data.message;
  }
  return fallback;
}

async function loadConfig() {
  if (loading.value) return;
  loading.value = true;
  loadError.value = "";
  saveError.value = "";
  try {
    const response = await request.get("/systemConfig/getSystemConfig") as ApiResponse<SystemConfig>;
    applyConfig(response.data);
  } catch (error) {
    loadError.value = errorMessage(error, "系统配置加载失败，请重试");
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  if (busy.value || !saved.value) return;
  draft.value = { ...saved.value };
  saveError.value = "";
  MessagePlugin.success("已恢复上次保存的配置");
}

async function saveConfig() {
  if (!draft.value || !dirty.value || busy.value) return;
  saveError.value = "";
  if (!draft.value.systemName.trim() || !draft.value.browserTitle.trim()) {
    saveError.value = "系统名称和浏览器页签标题不能为空";
    MessagePlugin.warning(saveError.value);
    return;
  }

  saving.value = true;
  try {
    const response = await request.post("/systemConfig/saveSystemConfig", changes.value) as ApiResponse<SystemConfig>;
    applyConfig(response.data);
    MessagePlugin.success(response.message || "保存成功");
  } catch (error) {
    saveError.value = errorMessage(error, "保存失败，请重试");
    MessagePlugin.error("系统配置保存失败");
  } finally {
    saving.value = false;
  }
}

onMounted(loadConfig);
</script>

<style scoped lang="scss">
.system-config-page { display: flex; flex-direction: column; gap: 16px; }
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 4px 2px;
  h2 { margin: 0 0 6px; font-size: 24px; font-weight: 600; color: var(--td-text-color-primary); }
  p { margin: 0; font-size: 13px; color: var(--td-text-color-secondary); line-height: 1.6; }
}
.header-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.unsaved-status { color: var(--td-warning-color); font-size: 12px; white-space: nowrap; }
.config-form { display: flex; flex-direction: column; gap: 16px; }
.config-panel {
  border: 1px solid var(--td-component-stroke);
  border-radius: 12px;
  padding: 20px;
  background: var(--td-bg-color-container);
}
.section-header {
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--td-component-stroke);
  display: flex;
  gap: 12px;
  align-items: baseline;
  h3 { margin: 0; font-size: 17px; font-weight: 600; }
  span { color: var(--td-text-color-secondary); font-size: 12px; }
}
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 24px; row-gap: 16px; }
.content-grid { display: grid; gap: 16px; }
:deep(.t-form__item) { margin-bottom: 0; min-width: 0; }
.field { width: 100%; min-width: 0; }
.field-help { margin: 6px 0 0; color: var(--td-text-color-secondary); font-size: 12px; line-height: 1.6; }
.tab-preview { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--td-component-stroke); }
.preview-label { font-size: 13px; color: var(--td-text-color-secondary); }
.preview-tab { display: flex; align-items: center; gap: 8px; min-width: 180px; max-width: 320px; height: 36px; padding: 0 12px; border: 1px solid var(--td-component-stroke); border-radius: 8px; background: var(--td-bg-color-secondarycontainer); }
.tab-icon { width: 18px; height: 18px; object-fit: contain; flex: 0 0 18px; }
.fallback-icon { color: #3b82f6; font-size: 18px; line-height: 18px; text-align: center; }
.tab-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; }
.tab-close { color: var(--td-text-color-placeholder); font-size: 18px; }
.save-error { margin-bottom: 16px; }
.load-error { display: flex; align-items: center; gap: 12px; padding: 16px; background: var(--td-bg-color-container); border-radius: 12px; }
.loading-placeholder { min-height: 200px; }
@media (max-width: 900px) {
  .form-grid { grid-template-columns: 1fr; }
  .page-header { flex-direction: column; }
  .header-actions { justify-content: flex-start; }
}
</style>
