<template>
  <div class="image-field">
    <div class="image-controls">
      <div class="image-preview" :class="{ 'small-preview': compact }">
        <img v-if="previewSrc && !previewFailed" :src="previewSrc" :alt="label + '预览'" @error="previewFailed = true" />
        <span v-else class="preview-fallback" aria-hidden="true">{{ previewFailed ? '!' : '☁' }}</span>
      </div>
      <div class="image-inputs">
        <t-input
          v-model="urlValue"
          :disabled="disabled || uploading"
          :placeholder="isUploaded ? '已上传图片，输入 URL 可替换' : 'https://example.com/logo.png'"
          :maxlength="2048"
          clearable
        />
        <div class="image-actions">
          <input ref="fileInput" class="file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon,.ico" :disabled="disabled || uploading" @change="readImage" />
          <t-button variant="outline" size="small" :disabled="disabled || uploading" :loading="uploading" @click="fileInput?.click()">上传图片</t-button>
          <t-button v-if="model" variant="text" theme="default" size="small" :disabled="disabled || uploading" @click="model = ''">移除</t-button>
          <span v-if="isUploaded" class="image-status">已上传图片</span>
          <span v-else-if="!model" class="image-status">使用默认图标</span>
        </div>
      </div>
    </div>
    <p class="field-help">支持图片 URL 或 PNG、JPEG、WebP、GIF、ICO 文件，单张最大 1 MiB。</p>
    <p v-if="previewFailed" class="image-error">无法加载图片预览，请检查图片地址或文件。</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { MessagePlugin } from "tdesign-vue-next";

const props = withDefaults(defineProps<{ label: string; disabled?: boolean; compact?: boolean }>(), {
  disabled: false,
  compact: false,
});
const model = defineModel<string>({ required: true });
const emit = defineEmits<{ uploading: [value: boolean] }>();
const fileInput = ref<HTMLInputElement>();
const uploading = ref(false);
const previewFailed = ref(false);
let reader: FileReader | undefined;

const isUploaded = computed(() => model.value.startsWith("data:image/"));
const urlValue = computed({
  get: () => (isUploaded.value ? "" : model.value),
  set: (value: string) => { model.value = value; },
});
const previewSrc = computed(() => {
  const value = model.value.trim();
  return /^(https?:\/\/|data:image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,)/i.test(value) ? value : "";
});
watch(previewSrc, () => { previewFailed.value = false; });

function setUploading(value: boolean) {
  uploading.value = value;
  emit("uploading", value);
}

const mimeByExtension: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  ico: "image/x-icon",
};
const allowedMimeTypes = new Set([...Object.values(mimeByExtension), "image/vnd.microsoft.icon"]);

function readImage(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file || uploading.value || props.disabled) return;

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mimeType = allowedMimeTypes.has(file.type) ? file.type : mimeByExtension[extension];
  if (!mimeType || file.size === 0 || file.size > 1024 * 1024) {
    MessagePlugin.warning("请选择支持的图片格式，文件大小需在 1 MiB 以内");
    return;
  }

  setUploading(true);
  reader = new FileReader();
  reader.onload = () => {
    const result = reader?.result;
    if (typeof result === "string") {
      model.value = `data:${mimeType};base64,${result.split(",", 2)[1]}`;
    } else {
      MessagePlugin.error("图片读取失败，请重试");
    }
    setUploading(false);
  };
  reader.onerror = () => {
    MessagePlugin.error("图片读取失败，请重试");
    setUploading(false);
  };
  reader.onabort = () => setUploading(false);
  reader.readAsDataURL(file);
}

onBeforeUnmount(() => {
  if (reader?.readyState === FileReader.LOADING) reader.abort();
});
</script>

<style scoped lang="scss">
.image-field { width: 100%; }
.image-controls { display: flex; align-items: center; gap: 12px; }
.image-preview {
  width: 76px;
  height: 76px;
  flex: 0 0 76px;
  display: grid;
  place-items: center;
  border: 1px solid var(--td-component-stroke);
  border-radius: 8px;
  background: var(--td-bg-color-secondarycontainer);
  overflow: hidden;
  img { display: block; width: 100%; height: 100%; padding: 8px; object-fit: contain; }
  &.small-preview img { width: 40px; height: 40px; padding: 4px; }
}
.preview-fallback { font-size: 30px; line-height: 1; color: #3b82f6; }
.image-inputs { flex: 1; min-width: 0; }
.image-actions { display: flex; align-items: center; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
.file-input { display: none; }
.image-status, .field-help { font-size: 12px; line-height: 1.6; color: var(--td-text-color-secondary); }
.field-help { margin: 8px 0 0; }
.image-error { margin: 5px 0 0; font-size: 12px; color: var(--td-error-color); }
</style>
