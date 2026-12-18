<template>
  <div class="safe-content-preview">
    <div v-if="resolution.mode === 'url'" class="external-preview">
      <div class="external-toolbar">
        <div class="external-meta">
          <span class="external-badge">外部页面</span>
          <span class="external-url" :title="resolution.externalUrl">{{ resolution.externalUrl }}</span>
          <span class="external-hint">若目标站点禁止嵌入，请点击右侧在新窗口打开</span>
        </div>
        <a class="external-open-btn" :href="resolution.externalUrl" target="_blank" rel="noopener noreferrer">
          在新窗口打开
        </a>
      </div>
      <iframe
        :src="resolution.externalUrl"
        :title="iframeTitle || '外部页面内容'"
        class="external-frame"
        sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
        referrerpolicy="no-referrer"
        loading="lazy"
      />
    </div>
    <div v-else-if="resolution.mode === 'content'" class="content-body">
      <MdPreview
        v-if="format === 'markdown'"
        :editorId="editorId"
        :modelValue="resolution.content"
        :sanitize="sanitizeRichHtml"
      />
      <div v-else class="safe-html-content" v-html="sanitizedHtml" />
    </div>
    <div v-else-if="emptyText" class="empty-content">
      {{ emptyText }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { MdPreview } from "md-editor-v3";
import "md-editor-v3/lib/preview.css";
import { resolveRichContentMode, sanitizeRichHtml } from "../../../../shared/contentSecurity";

const props = withDefaults(
  defineProps<{
    value: string;
    format?: "markdown" | "html";
    allowExternalUrl?: boolean;
    editorId?: string;
    iframeTitle?: string;
    emptyText?: string;
  }>(),
  {
    format: "markdown",
    allowExternalUrl: false,
    editorId: "safe-content-preview",
    iframeTitle: "外部页面内容",
    emptyText: "",
  },
);

const resolution = computed(() =>
  resolveRichContentMode(props.value || "", { allowExternalUrl: props.allowExternalUrl }),
);

const sanitizedHtml = computed(() =>
  resolution.value.mode === "content" && props.format === "html"
    ? sanitizeRichHtml(resolution.value.content)
    : "",
);
</script>

<style scoped lang="scss">
.safe-content-preview {
  width: 100%;
  min-width: 0;
}

.external-preview {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.external-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid var(--td-component-stroke);
  background: var(--td-bg-color-secondarycontainer);
}

.external-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-width: 0;
  flex: 1;
}

.external-badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  color: var(--td-brand-color);
  background: var(--td-bg-color-container);
  border: 1px solid var(--td-component-stroke);
}

.external-url {
  font-size: 13px;
  color: var(--td-text-color-primary);
  word-break: break-all;
}

.external-hint {
  font-size: 12px;
  color: var(--td-text-color-secondary);
}

.external-open-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 14px;
  border-radius: 999px;
  background: #111827;
  color: #ffffff;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.88;
  }
}

.external-frame {
  width: 100%;
  min-height: 520px;
  border: 1px solid var(--td-component-stroke);
  border-radius: 12px;
  background: #ffffff;
}

.content-body {
  width: 100%;
  min-width: 0;

  :deep(.md-editor-preview-wrapper) {
    padding: 0;
  }
}

.safe-html-content {
  line-height: 1.8;
  color: var(--td-text-color-primary);
  word-break: break-word;

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4) {
    font-weight: 600;
    margin: 18px 0 10px;
    color: var(--td-text-color-primary);
  }

  :deep(h1) { font-size: 26px; }
  :deep(h2) { font-size: 22px; }
  :deep(h3) { font-size: 18px; }

  :deep(p) {
    margin: 10px 0;
  }

  :deep(ul),
  :deep(ol) {
    padding-left: 24px;
    margin: 10px 0;
  }

  :deep(li) {
    margin: 4px 0;
  }

  :deep(a) {
    color: #2563eb;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  :deep(img) {
    max-width: 100%;
    border-radius: 8px;
  }

  :deep(blockquote) {
    border-left: 4px solid #e0e4eb;
    padding-left: 16px;
    color: var(--td-text-color-secondary);
    margin: 12px 0;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;

    th,
    td {
      border: 1px solid #e0e4eb;
      padding: 8px 12px;
      text-align: left;
    }

    th {
      background: #f5f6f9;
      font-weight: 600;
    }
  }

  :deep(pre) {
    background: #f5f6f9;
    padding: 12px 16px;
    border-radius: 8px;
    overflow-x: auto;
    font-size: 13px;
  }

  :deep(code) {
    background: #f0f2f5;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 13px;
  }
}

.empty-content {
  color: var(--td-text-color-secondary);
  font-size: 14px;
  line-height: 1.7;
}
</style>
