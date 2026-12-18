<template>
  <t-dialog
    top="48px"
    :visible="visible"
    :header="mode === 'create' ? '新增供应商' : '编辑供应商'"
    :confirm-btn="mode === 'create' ? '创建' : '保存'"
    :confirm-loading="submitting"
    cancel-btn="取消"
    width="900px"
    @confirm="handleConfirm"
    @close="handleClose"
    @update:visible="handleVisibleChange"
  >
    <div class="vendor-dialog-body">
      <div class="mode-switcher">
        <div class="mode-tabs" role="tablist" aria-label="供应商配置模式">
          <button
            type="button"
            role="tab"
            :aria-selected="editorMode === 'preset'"
            :class="['mode-tab', { active: editorMode === 'preset' }]"
            data-vendor-mode="preset"
            @click="switchEditorMode('preset')"
          >
            快捷模板模式
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="editorMode === 'code'"
            :class="['mode-tab', { active: editorMode === 'code' }]"
            data-vendor-mode="code"
            @click="switchEditorMode('code')"
          >
            代码模式（高级）
          </button>
        </div>
        <span class="mode-tip">
          {{ editorMode === "preset" ? "只需填写名称、请求地址、Key 与模型 ID，保存时自动生成适配脚本" : "直接编写 TypeScript 适配逻辑（sucrase + vm2 沙盒运行）" }}
        </span>
      </div>

      <t-form class="vendor-form" label-align="top">
        <div class="form-grid">
          <t-form-item label="供应商名称" required>
            <t-input v-model="formData.name" clearable placeholder="例如：Beenex / 官方通道" />
          </t-form-item>
          <t-form-item label="权重" required>
            <t-input-number v-model="formData.weight" style="width: 100%" theme="normal" :min="0" placeholder="请输入权重" />
          </t-form-item>
        </div>

        <template v-if="editorMode === 'preset'">
          <div class="section-card">
            <div class="section-title">
              <span>1. 选择协议模板</span>
              <span class="section-desc">支持纯对话、纯生图、纯视频或多能力组合（每类最多选一项）</span>
            </div>

            <div class="preset-grid">
              <div class="preset-group">
                <div class="preset-group-label">文本对话</div>
                <t-select
                  v-model="presetState.textPreset"
                  clearable
                  placeholder="不使用对话能力（仅生图 / 视频时选此项）"
                  style="width: 100%"
                  @clear="presetState.textPreset = ''"
                >
                  <t-option value="" label="不使用对话能力（纯生图 / 纯视频）" />
                  <t-option
                    v-for="item in textPresetOptions"
                    :key="item.id"
                    :value="item.id"
                    :label="item.label"
                  />
                </t-select>
              </div>

              <div class="preset-toggle-stack">
                <div class="preset-group">
                  <div class="preset-group-label">图像生成</div>
                  <t-checkbox v-model="presetState.enableImage">
                    OpenAI 兼容生图（Seedream / DALL-E 等）
                  </t-checkbox>
                </div>

                <div class="preset-group">
                  <div class="preset-group-label">视频生成</div>
                  <t-checkbox v-model="presetState.enableVideo">
                    火山兼容视频（Seedance 等）
                  </t-checkbox>
                </div>
              </div>
            </div>

            <div v-if="activePresetMetas.length" class="preset-hints">
              <div v-for="meta in activePresetMetas" :key="meta.id" class="preset-hint-item">
                <t-tag size="small" theme="primary" variant="light">{{ meta.label }}</t-tag>
                <span class="hint-path">{{ meta.defaultPath }}</span>
                <span class="hint-text">{{ meta.description }}</span>
              </div>
            </div>
          </div>

          <div class="section-card">
            <div class="section-title">
              <span>2. 上游请求地址与验证 Key</span>
            </div>

            <div class="form-stack">
              <t-form-item label="请求地址（Base URL）" required>
                <div class="field-control-stack">
                  <t-input
                    v-model="presetState.baseUrl"
                    clearable
                    :placeholder="baseUrlPlaceholder"
                  />
                  <p class="field-help">填写域名基础地址即可（如 https://beenexapi.phone580.com），系统会自动拼接对应接口路径并避免重复 /v1。</p>
                </div>
              </t-form-item>

              <t-form-item label="验证 Key（API Key）" required>
                <div class="field-control-stack">
                  <t-input
                    v-model="presetState.apiKey"
                    type="password"
                    clearable
                    placeholder="请输入上游 API Key（如 sk-...）"
                  />
                  <p class="field-help">该 Key 将写入供应商脚本并仅在后端向代理上游发起请求时使用。</p>
                </div>
              </t-form-item>
            </div>

            <div class="advanced-path-toggle">
              <t-button type="button" variant="text" size="small" @click="showCustomPaths = !showCustomPaths">
                {{ showCustomPaths ? "收起自定义接口路径" : "自定义接口路径（可选）" }}
              </t-button>
            </div>

            <div v-if="showCustomPaths && activePresetMetas.length" class="custom-paths-grid">
              <t-form-item v-for="meta in activePresetMetas" :key="meta.id" :label="`${meta.label} 路径`">
                <t-input
                  v-model="presetState.paths[meta.id]"
                  clearable
                  :placeholder="meta.defaultPath"
                />
              </t-form-item>
            </div>
          </div>

          <div class="section-card">
            <div class="section-title section-title-between">
              <div>
                <span>3. 快速绑定模型（可选）</span>
                <span class="section-desc">保存供应商时一并写入模型管理，无需切换页面重复录入</span>
              </div>
              <t-button type="button" size="small" variant="outline" @click="addQuickModel">
                + 添加模型
              </t-button>
            </div>

            <div v-if="quickModels.length === 0" class="empty-models">
              暂未添加快速绑定模型；可点击右上角「+ 添加模型」，或创建后前往「模型管理」配置。
            </div>

            <div v-else class="quick-models-list">
              <div v-for="(item, index) in quickModels" :key="item._key" class="quick-model-row">
                <div class="quick-model-grid">
                  <t-form-item label="模型 ID（上游模型名）" required>
                    <t-input
                      v-model="item.name"
                      clearable
                      :placeholder="modelPlaceholder"
                      @change="syncDefaultCodeName(item)"
                    />
                  </t-form-item>

                  <t-form-item label="对外代号（默认同模型 ID）">
                    <t-input v-model="item.codeName" clearable placeholder="留空则与模型 ID 一致" />
                  </t-form-item>

                  <t-form-item label="类型" required>
                    <t-select v-model="item.type" @change="onModelTypeChange(item)">
                      <t-option value="text" label="语言 (text)" />
                      <t-option value="image" label="图片 (image)" />
                      <t-option value="video" label="视频 (video)" />
                      <t-option value="audio" label="音频 (audio)" />
                    </t-select>
                  </t-form-item>

                  <t-form-item label="状态">
                    <t-select v-model="item.state">
                      <t-option :value="1" label="上架" />
                      <t-option :value="2" label="维护" />
                      <t-option :value="0" label="下架" />
                    </t-select>
                  </t-form-item>

                  <template v-if="item.readonlyBillingLabel">
                    <t-form-item label="计费方式" class="col-span-2">
                      <t-input :model-value="item.readonlyBillingLabel" disabled />
                    </t-form-item>
                  </template>
                  <template v-else>
                    <t-form-item label="计费方式">
                      <t-select v-model="item.billingType">
                        <t-option :value="0" label="按量计费" />
                        <t-option :value="1" label="按次计费" />
                        <t-option :value="2" label="按秒计费" />
                      </t-select>
                    </t-form-item>

                    <template v-if="item.billingType === 0">
                      <t-form-item label="输入单价（元/百万Token）">
                        <t-input-number v-model="item.inputPrice" theme="normal" :min="0" :decimal-places="6" style="width: 100%" />
                      </t-form-item>
                      <t-form-item label="输出单价（元/百万Token）">
                        <t-input-number v-model="item.outputPrice" theme="normal" :min="0" :decimal-places="6" style="width: 100%" />
                      </t-form-item>
                    </template>
                    <template v-else>
                      <t-form-item :label="item.billingType === 2 ? '每秒价格（元）' : '单次价格（元）'">
                        <t-input-number v-model="item.fixedPrice" theme="normal" :min="0" :decimal-places="6" style="width: 100%" />
                      </t-form-item>
                    </template>
                  </template>
                </div>

                <div class="quick-model-actions">
                  <t-button type="button" theme="danger" variant="text" size="small" @click="removeQuickModel(index)">
                    移除
                  </t-button>
                </div>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <t-form-item label="供应商适配代码（TypeScript）" required class="form-item-full">
            <CodeEditor
              v-model:value="formData.code"
              language="typescript"
              theme="vs-dark"
              :height="420"
              :options="editorOptions"
            />
          </t-form-item>
        </template>
      </t-form>
    </div>
  </t-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { DialogPlugin, MessagePlugin } from "tdesign-vue-next";
import { CodeEditor } from "monaco-editor-vue3";
import request from "@/utils/axios";
import {
  SUPPLIER_PRESET_LIST,
  generateSupplierPresetCode,
  getSupplierPresetMeta,
  parseSupplierPresetCode,
  type SupplierPresetId,
} from "../../../../../../shared/supplierPresets";
import type {
  ApiResponse,
  QuickBillingType,
  QuickModelPayload,
  QuickModelSummary,
  QuickModelType,
  SupplierFormMode,
  SupplierFormPayload,
  TSupplier,
} from "../types";

async function fetchDefaultCode(): Promise<string> {
  try {
    const res = (await request.post("/supplier/getDefaultCode", {})) as ApiResponse<{ code: string }>;
    return res.data?.code ?? "";
  } catch {
    return "";
  }
}

const editorOptions = {
  fontSize: 14,
  automaticLayout: true,
  tabSize: 2,
  scrollBeyondLastLine: false,
  formatOnPaste: true,
  formatOnType: true,
};

type QuickModelDraft = {
  _key: number;
  id?: number;
  name: string;
  codeName: string;
  autoSyncCodeName: boolean;
  type: QuickModelType;
  state: 0 | 1 | 2;
  billingType: QuickBillingType;
  inputPrice: number;
  outputPrice: number;
  fixedPrice: number;
  readonlyBillingLabel: string;
};

const props = withDefaults(
  defineProps<{
    item?: TSupplier | null;
    mode: SupplierFormMode;
    submitting?: boolean;
    visible: boolean;
  }>(),
  {
    item: null,
    submitting: false,
  },
);

const emit = defineEmits<{
  "update:visible": [value: boolean];
  submit: [payload: SupplierFormPayload];
}>();

const editorMode = ref<"preset" | "code">("preset");
const showCustomPaths = ref(false);
let nextModelKey = 1;

const formData = reactive({
  id: undefined as number | undefined,
  name: "",
  code: "",
  weight: 1,
});

const presetState = reactive({
  textPreset: "openai-chat" as SupplierPresetId | "",
  enableImage: false,
  enableVideo: false,
  baseUrl: "",
  apiKey: "",
  paths: {} as Partial<Record<SupplierPresetId, string>>,
});

const quickModels = ref<QuickModelDraft[]>([]);
const removedModelIds = ref<number[]>([]);

const textPresetOptions = SUPPLIER_PRESET_LIST.filter((item) => item.category === "text");

const selectedPresetIds = computed<SupplierPresetId[]>(() => {
  const list: SupplierPresetId[] = [];
  if (presetState.textPreset) list.push(presetState.textPreset);
  if (presetState.enableImage) list.push("openai-image");
  if (presetState.enableVideo) list.push("volc-video");
  return list;
});

const activePresetMetas = computed(() =>
  selectedPresetIds.value
    .map((id) => getSupplierPresetMeta(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item)),
);

const baseUrlPlaceholder = computed(
  () => activePresetMetas.value[0]?.exampleBaseUrl ?? "https://beenexapi.phone580.com",
);

const modelPlaceholder = computed(
  () => activePresetMetas.value[0]?.exampleModel ?? "例如：doubao-seedream-5-0-pro-260628-hy",
);

function inferDefaultModelType(): QuickModelType {
  if (presetState.textPreset) return "text";
  if (presetState.enableImage) return "image";
  if (presetState.enableVideo) return "video";
  return "text";
}

function createQuickModelDraft(type?: QuickModelType): QuickModelDraft {
  const resolvedType = type ?? inferDefaultModelType();
  return {
    _key: nextModelKey++,
    name: "",
    codeName: "",
    autoSyncCodeName: true,
    type: resolvedType,
    state: 1,
    billingType: resolvedType === "text" ? 0 : 1,
    inputPrice: 0,
    outputPrice: 0,
    fixedPrice: 0,
    readonlyBillingLabel: "",
  };
}

function fromSummaryModel(m: QuickModelSummary): QuickModelDraft {
  const isComplexBilling = m.billingType !== 0 && m.billingType !== 1 && m.billingType !== 2;
  return {
    _key: nextModelKey++,
    id: m.id,
    name: m.name,
    codeName: m.codeName,
    autoSyncCodeName: false,
    type: m.type,
    state: (m.state === 0 || m.state === 2 ? m.state : 1) as 0 | 1 | 2,
    billingType: (isComplexBilling ? 1 : m.billingType) as QuickBillingType,
    inputPrice: Number(m.inputPrice ?? 0),
    outputPrice: Number(m.outputPrice ?? 0),
    fixedPrice: Number(m.fixedPrice ?? 0),
    readonlyBillingLabel: isComplexBilling
      ? m.billingType === 3
        ? "阶梯计费（请在模型管理调整）"
        : "规则匹配计费（请在模型管理调整）"
      : "",
  };
}

function addQuickModel() {
  quickModels.value.push(createQuickModelDraft());
}

function removeQuickModel(index: number) {
  const [removed] = quickModels.value.splice(index, 1);
  if (removed?.id) {
    removedModelIds.value.push(removed.id);
  }
}

function syncDefaultCodeName(item: QuickModelDraft) {
  if (item.autoSyncCodeName || !item.codeName.trim()) {
    item.codeName = item.name.trim();
    item.autoSyncCodeName = true;
  }
}

function onModelTypeChange(item: QuickModelDraft) {
  if (item.readonlyBillingLabel) return;
  item.billingType = item.type === "text" ? 0 : 1;
}

function applyPresetConfigToState(parsed: NonNullable<ReturnType<typeof parseSupplierPresetCode>>) {
  presetState.textPreset = parsed.presets.find((id) => getSupplierPresetMeta(id)?.category === "text") ?? "";
  presetState.enableImage = parsed.presets.includes("openai-image");
  presetState.enableVideo = parsed.presets.includes("volc-video");
  presetState.baseUrl = parsed.baseUrl;
  presetState.apiKey = parsed.apiKey;
  presetState.paths = { ...parsed.paths };
  showCustomPaths.value = Object.keys(parsed.paths).length > 0;
}

function resetPresetState() {
  presetState.textPreset = "openai-chat";
  presetState.enableImage = false;
  presetState.enableVideo = false;
  presetState.baseUrl = "";
  presetState.apiKey = "";
  presetState.paths = {};
  showCustomPaths.value = false;
}

watch(
  () => [props.visible, props.item, props.mode] as const,
  async ([visible, item, mode]) => {
    if (!visible) return;
    removedModelIds.value = [];

    if (mode === "create") {
      formData.id = undefined;
      formData.name = "";
      formData.weight = 1;
      formData.code = "";
      resetPresetState();
      quickModels.value = [createQuickModelDraft("text")];
      editorMode.value = "preset";
      return;
    }

    formData.id = item?.id;
    formData.name = item?.name ?? "";
    formData.weight = Number(item?.weight ?? 0);
    formData.code = item?.code ?? "";
    quickModels.value = Array.isArray(item?.models) ? item.models.map(fromSummaryModel) : [];

    const parsed = parseSupplierPresetCode(formData.code);
    if (parsed) {
      applyPresetConfigToState(parsed);
      editorMode.value = "preset";
    } else {
      resetPresetState();
      editorMode.value = "code";
    }
  },
  { immediate: true },
);

watch(selectedPresetIds, () => {
  if (props.mode !== "create" || quickModels.value.length !== 1) return;
  const first = quickModels.value[0];
  if (!first || first.id || first.name.trim() || first.codeName.trim()) return;
  const nextType = inferDefaultModelType();
  if (first.type !== nextType) {
    first.type = nextType;
    onModelTypeChange(first);
  }
});

function buildCodeFromPresetState(): string {
  return generateSupplierPresetCode({
    presets: selectedPresetIds.value,
    baseUrl: presetState.baseUrl,
    apiKey: presetState.apiKey,
    paths: presetState.paths,
  });
}

async function switchEditorMode(target: "preset" | "code") {
  if (editorMode.value === target) return;

  if (target === "code") {
    if (selectedPresetIds.value.length > 0 && presetState.baseUrl.trim() && presetState.apiKey.trim()) {
      try {
        formData.code = buildCodeFromPresetState();
      } catch (err: any) {
        MessagePlugin.warning(err?.message ?? "请检查快捷配置格式");
        return;
      }
    } else if (!formData.code.trim()) {
      formData.code = await fetchDefaultCode();
    }
    editorMode.value = "code";
    return;
  }

  // Switching from code -> preset
  const currentCode = formData.code.trim();
  if (!currentCode) {
    editorMode.value = "preset";
    return;
  }

  const parsed = parseSupplierPresetCode(currentCode);
  if (parsed) {
    applyPresetConfigToState(parsed);
    editorMode.value = "preset";
    return;
  }

  const dialog = DialogPlugin.confirm({
    header: "切换回快捷模板模式",
    body: "当前代码区包含自定义修改，切回快捷模板模式后保存将按快捷表单重新生成脚本并覆盖自定义代码，是否继续？",
    confirmBtn: { content: "确认切换", theme: "warning" },
    cancelBtn: "留在代码模式",
    onConfirm: () => {
      editorMode.value = "preset";
      dialog.hide();
    },
    onClose: () => {
      dialog.hide();
    },
  });
}

function handleVisibleChange(value: boolean) {
  emit("update:visible", value);
}

function handleClose() {
  emit("update:visible", false);
}

function buildQuickModelsPayload(): QuickModelPayload[] | null {
  const result: QuickModelPayload[] = [];
  for (const item of quickModels.value) {
    const name = item.name.trim();
    const codeName = item.codeName.trim() || name;

    // On create, ignore a completely untouched blank model row.
    if (!item.id && !name && !item.codeName.trim()) {
      continue;
    }
    if (!name) {
      MessagePlugin.warning("请填写快速绑定模型的模型 ID，或移除空行");
      return null;
    }

    const payload: QuickModelPayload = {
      ...(item.id ? { id: item.id } : {}),
      name,
      codeName,
      type: item.type,
      state: item.state,
    };

    if (!item.readonlyBillingLabel) {
      payload.billingType = item.billingType;
      if (item.billingType === 0) {
        payload.inputPrice = Number(item.inputPrice ?? 0);
        payload.outputPrice = Number(item.outputPrice ?? 0);
      } else {
        payload.fixedPrice = Number(item.fixedPrice ?? 0);
      }
    }

    result.push(payload);
  }
  return result;
}

function handleConfirm() {
  const name = formData.name.trim();
  if (!name) {
    MessagePlugin.warning("请输入供应商名称");
    return;
  }

  if (props.mode === "edit" && !formData.id) {
    MessagePlugin.warning("缺少供应商 ID，无法编辑");
    return;
  }

  let finalCode = "";
  let modelsPayload: QuickModelPayload[] | undefined;

  if (editorMode.value === "preset") {
    try {
      finalCode = buildCodeFromPresetState();
    } catch (err: any) {
      MessagePlugin.warning(err?.message ?? "请完善快捷模板配置");
      return;
    }
    const builtModels = buildQuickModelsPayload();
    if (builtModels === null) return;
    modelsPayload = builtModels;
  } else {
    finalCode = formData.code.trim();
    if (!finalCode) {
      MessagePlugin.warning("请输入供应商相关代码");
      return;
    }
  }

  emit("submit", {
    id: formData.id,
    name,
    code: finalCode,
    weight: Number(formData.weight ?? 0),
    ...(modelsPayload !== undefined ? { models: modelsPayload } : {}),
    ...(editorMode.value === "preset" && removedModelIds.value.length > 0
      ? { removeModelIds: [...removedModelIds.value] }
      : {}),
  });
}
</script>

<style lang="scss" scoped>
.vendor-dialog-body {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 4px;
}

.mode-switcher {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--td-component-stroke);
}

.mode-tabs {
  display: inline-flex;
  padding: 3px;
  border-radius: 8px;
  background: var(--td-bg-color-secondarycontainer);
  border: 1px solid var(--td-component-stroke);
  gap: 4px;
}

.mode-tab {
  border: none;
  background: transparent;
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  color: var(--td-text-color-secondary);
  cursor: pointer;
  transition: all 0.2s;

  &.active {
    background: var(--td-bg-color-container);
    color: var(--td-brand-color);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }
}

.mode-tip {
  font-size: 12px;
  color: var(--td-text-color-secondary);
}

.vendor-form {
  display: flex;
  flex-direction: column;
  gap: 16px;

  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px 16px;
  }

  .form-item-full {
    grid-column: 1 / -1;
  }
}

.section-card {
  border: 1px solid var(--td-component-stroke);
  border-radius: 10px;
  padding: 16px;
  background: var(--td-bg-color-secondarycontainer);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 14px;
  font-weight: 600;
  color: var(--td-text-color-primary);

  .section-desc {
    font-size: 12px;
    font-weight: 400;
    color: var(--td-text-color-secondary);
  }
}

.section-title-between {
  justify-content: space-between;
}

.preset-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 16px 24px;
  align-items: start;
}

.preset-toggle-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.field-control-stack {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.preset-group {
  display: flex;
  flex-direction: column;
  gap: 6px;

  .preset-group-label {
    font-size: 12px;
    color: var(--td-text-color-secondary);
  }
}

.preset-hints {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--td-bg-color-container);
  border: 1px solid var(--td-component-stroke);
}

.preset-hint-item {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;

  .hint-path {
    font-family: monospace;
    color: var(--td-text-color-primary);
    background: var(--td-bg-color-secondarycontainer);
    padding: 1px 6px;
    border-radius: 4px;
  }

  .hint-text {
    color: var(--td-text-color-secondary);
  }
}

.field-help {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--td-text-color-secondary);
}

.advanced-path-toggle {
  display: flex;
  justify-content: flex-start;
}

.custom-paths-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 16px;
}

.empty-models {
  padding: 14px;
  text-align: center;
  font-size: 12px;
  color: var(--td-text-color-secondary);
  background: var(--td-bg-color-container);
  border-radius: 8px;
  border: 1px dashed var(--td-component-border);
}

.quick-models-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.quick-model-row {
  background: var(--td-bg-color-container);
  border: 1px solid var(--td-component-stroke);
  border-radius: 8px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.quick-model-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px 12px;

  .col-span-2 {
    grid-column: span 2;
  }
}

.quick-model-actions {
  display: flex;
  justify-content: flex-end;
}

:deep(.t-form__item) {
  margin-bottom: 0;
}

@media (max-width: 768px) {
  .vendor-form .form-grid,
  .preset-grid,
  .custom-paths-grid,
  .quick-model-grid {
    grid-template-columns: 1fr;
  }

  .quick-model-grid .col-span-2 {
    grid-column: span 1;
  }
}
</style>
