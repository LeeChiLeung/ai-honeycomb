<template>
  <div class="content-config-field">
    <div class="field-toolbar">
      <span class="mode-badge">{{ modeBadge }}</span>
      <t-button
        type="button"
        size="small"
        variant="outline"
        :data-preview-toggle="fieldKey"
        @click="previewVisible = !previewVisible"
      >
        {{ previewVisible ? "收起预览" : "预览效果" }}
      </t-button>
    </div>

    <t-textarea
      v-model="model"
      :maxlength="maxlength"
      :autosize="autosize"
      :placeholder="placeholder"
    />

    <p class="field-help">{{ help }}</p>

    <div v-if="previewVisible" class="preview-box" :data-preview-box="fieldKey">
      <div class="preview-header">
        <span>安全渲染预览</span>
        <span class="preview-mode-tag">{{ previewStatusLabel }}</span>
      </div>

      <div v-if="format === 'plain'" class="plain-preview">
        {{ plainPreviewText }}
      </div>

      <div v-else-if="resolution.mode === 'url'" class="external-preview">
        <div class="external-toolbar">
          <span class="external-url" :title="resolution.externalUrl">{{ resolution.externalUrl }}</span>
          <a class="external-open-link" :href="resolution.externalUrl" target="_blank" rel="noopener noreferrer">
            在新窗口打开
          </a>
        </div>
        <iframe
          :src="resolution.externalUrl"
          :title="label + ' 外部页面预览'"
          class="external-frame"
          sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
          referrerpolicy="no-referrer"
          loading="lazy"
        />
      </div>

      <div v-else-if="resolution.mode === 'content'" class="rich-preview">
        <MdPreview
          v-if="format === 'markdown'"
          :editorId="`admin-preview-${fieldKey}`"
          :modelValue="resolution.content"
          :sanitize="sanitizeRichHtml"
        />
        <div v-else class="safe-html-content" v-html="sanitizedHtml" />
      </div>

      <div v-else class="empty-preview">
        {{ emptyPreviewText }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { MdPreview } from "md-editor-v3";
import "md-editor-v3/lib/preview.css";
import { formatFooterText, resolveRichContentMode, sanitizeRichHtml } from "../../../../../../shared/contentSecurity";

const model = defineModel<string>({ required: true });

const props = withDefaults(
  defineProps<{
    fieldKey: string;
    label: string;
    format: "plain" | "markdown" | "html";
    allowExternalUrl?: boolean;
    maxlength?: number;
    autosize?: { minRows?: number; maxRows?: number };
    placeholder?: string;
    help?: string;
    emptyPreviewText?: string;
    systemName?: string;
  }>(),
  {
    allowExternalUrl: false,
    maxlength: 100000,
    autosize: () => ({ minRows: 3, maxRows: 8 }),
    placeholder: "",
    help: "",
    emptyPreviewText: "当前留空",
    systemName: "",
  },
);

const previewVisible = ref(false);

const resolution = computed(() =>
  resolveRichContentMode(model.value || "", { allowExternalUrl: props.allowExternalUrl }),
);

const sanitizedHtml = computed(() =>
  resolution.value.mode === "content" && props.format === "html"
    ? sanitizeRichHtml(resolution.value.content)
    : "",
);

const plainPreviewText = computed(() =>
  props.fieldKey === "footer"
    ? formatFooterText(model.value || "", props.systemName)
    : (model.value || "").trim() || props.emptyPreviewText,
);

const modeBadge = computed(() => {
  if (props.format === "plain") return "纯文本";
  if (props.format === "markdown" && props.allowExternalUrl) return "Markdown / HTML / HTTP(S) URL";
  if (props.format === "markdown") return "Markdown";
  if (props.allowExternalUrl) return "安全 HTML / HTTP(S) URL";
  return "安全 HTML";
});

const previewStatusLabel = computed(() => {
  if (props.format === "plain") return (model.value || "").trim() ? "自定义纯文本" : "默认版权文本";
  if (resolution.value.mode === "url") return "外部页面（sandbox iframe）";
  if (resolution.value.mode === "content") return props.format === "markdown" ? "Markdown（已过滤危险标签）" : "安全 HTML";
  return "空配置";
});
</script>

<style scoped lang="scss">
.content-config-field {
  width: 100%;
  min-width: 0;
}

.field-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.mode-badge {
  font-size: 12px;
  color: var(--td-text-color-secondary);
}

.field-help {
  margin: 6px 0 0;
  color: var(--td-text-color-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.preview-box {
  margin-top: 12px;
  border: 1px solid var(--td-component-stroke);
  border-radius: 10px;
  background: var(--td-bg-color-secondarycontainer);
  overflow: hidden;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--td-component-stroke);
  font-size: 12px;
  font-weight: 500;
  color: var(--td-text-color-primary);
}

.preview-mode-tag {
  color: var(--td-text-color-secondary);
  font-weight: 400;
}

.plain-preview {
  padding: 14px;
  font-size: 13px;
  line-height: 1.7;
  color: var(--td-text-color-primary);
  white-space: pre-line;
  word-break: break-word;
  background: var(--td-bg-color-container);
}

.external-preview {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--td-bg-color-container);
}

.external-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.external-url {
  font-size: 12px;
  color: var(--td-text-color-secondary);
  word-break: break-all;
}

.external-open-link {
  font-size: 12px;
  color: var(--td-brand-color);
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
}

.external-frame {
  width: 100%;
  height: 360px;
  border: 1px solid var(--td-component-stroke);
  border-radius: 8px;
  background: #ffffff;
}

.rich-preview {
  padding: 16px;
  background: var(--td-bg-color-container);
  max-height: 460px;
  overflow: auto;

  :deep(.md-editor-preview-wrapper) {
    padding: 0;
  }
}

.safe-html-content {
  line-height: 1.75;
  color: var(--td-text-color-primary);
  word-break: break-word;

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4) {
    font-weight: 600;
    margin: 14px 0 8px;
  }

  :deep(p) {
    margin: 8px 0;
  }

  :deep(ul),
  :deep(ol) {
    padding-left: 22px;
    margin: 8px 0;
  }

  :deep(a) {
    color: var(--td-brand-color);
  }

  :deep(img) {
    max-width: 100%;
    border-radius: 6px;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;

    th,
    td {
      border: 1px solid var(--td-component-stroke);
      padding: 6px 10px;
      text-align: left;
    }
  }

  :deep(pre) {
    background: var(--td-bg-color-secondarycontainer);
    padding: 10px 12px;
    border-radius: 6px;
    overflow-x: auto;
  }
}

.empty-preview {
  padding: 16px;
  font-size: 13px;
  color: var(--td-text-color-secondary);
  background: var(--td-bg-color-container);
}
</style>
