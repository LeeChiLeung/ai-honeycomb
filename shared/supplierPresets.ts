export type SupplierPresetId =
  | "openai-chat"
  | "claude-chat"
  | "gemini-chat"
  | "openai-image"
  | "volc-video";

export type SupplierPresetCategory = "text" | "image" | "video";

export interface SupplierPresetMeta {
  id: SupplierPresetId;
  label: string;
  category: SupplierPresetCategory;
  defaultPath: string;
  description: string;
  exampleBaseUrl: string;
  exampleModel: string;
}

export interface SupplierPresetConfig {
  presets: SupplierPresetId[];
  baseUrl: string;
  apiKey: string;
  paths?: Partial<Record<SupplierPresetId, string>>;
}

export const SUPPLIER_PRESET_LIST: SupplierPresetMeta[] = [
  {
    id: "openai-chat",
    label: "OpenAI 兼容对话",
    category: "text",
    defaultPath: "/v1/chat/completions",
    description: "兼容 OpenAI / OneAPI / DeepSeek 等 /v1/chat/completions 文本对话上游（支持流式与非流式）。",
    exampleBaseUrl: "https://api.openai.com",
    exampleModel: "gpt-4o",
  },
  {
    id: "claude-chat",
    label: "Claude 原生对话",
    category: "text",
    defaultPath: "/v1/messages",
    description: "适配 Anthropic /v1/messages 协议，自动转换消息体与响应格式。",
    exampleBaseUrl: "https://api.anthropic.com",
    exampleModel: "claude-3-7-sonnet-20250219",
  },
  {
    id: "gemini-chat",
    label: "Gemini 原生对话",
    category: "text",
    defaultPath: "/v1beta/models",
    description: "适配 Google Gemini generateContent / streamGenerateContent 协议。",
    exampleBaseUrl: "https://generativelanguage.googleapis.com",
    exampleModel: "gemini-2.5-pro",
  },
  {
    id: "openai-image",
    label: "OpenAI 兼容生图",
    category: "image",
    defaultPath: "/v1/images/generations/",
    description: "适配 OpenAI / Seedream 等同步生图接口，自动处理 size 映射、metadata 透传与 data.0.url 提取。",
    exampleBaseUrl: "https://beenexapi.phone580.com",
    exampleModel: "doubao-seedream-5-0-pro-260628-hy",
  },
  {
    id: "volc-video",
    label: "火山兼容视频",
    category: "video",
    defaultPath: "/api/v3/contents/generations/tasks",
    description: "适配火山方舟 / Seedance 异步视频任务创建与任务状态轮询（content.video_url）。",
    exampleBaseUrl: "https://beenexapi.phone580.com",
    exampleModel: "doubao-seedance-2-5-flash-261115-gzcy",
  },
];

const PRESET_MAP = new Map<SupplierPresetId, SupplierPresetMeta>(
  SUPPLIER_PRESET_LIST.map((item) => [item.id, item]),
);

const PRESET_HEADER_PREFIX = "// @tf-supplier-preset ";

export function getSupplierPresetMeta(id: SupplierPresetId): SupplierPresetMeta | undefined {
  return PRESET_MAP.get(id);
}

export function normalizeSupplierBaseUrl(rawBaseUrl: string): string {
  const trimmed = rawBaseUrl.trim().replace(/\/+$/, "");
  if (!trimmed || /\s/.test(trimmed) || !/^https?:\/\//i.test(trimmed)) {
    throw new Error("请输入有效的 HTTP(S) 请求地址");
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("请输入有效的 HTTP(S) 请求地址");
  }
  if ((parsed.protocol !== "http:" && parsed.protocol !== "https:") || !parsed.hostname) {
    throw new Error("请求地址仅支持 HTTP 或 HTTPS 协议");
  }
  if (parsed.search || parsed.hash) {
    throw new Error("请求地址不能包含查询参数或片段");
  }
  return trimmed;
}

export function normalizePresetPath(rawPath: string | undefined, fallbackPath: string): string {
  const trimmed = (rawPath ?? "").trim();
  if (!trimmed) return fallbackPath;
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export function normalizeSupplierPresetConfig(input: SupplierPresetConfig): Required<SupplierPresetConfig> {
  const baseUrl = normalizeSupplierBaseUrl(input.baseUrl);
  const apiKey = input.apiKey.trim();
  if (!apiKey) {
    throw new Error("请输入验证 API Key");
  }

  const deduped: SupplierPresetId[] = [];
  let textCount = 0;
  let imageCount = 0;
  let videoCount = 0;

  for (const id of input.presets) {
    const meta = PRESET_MAP.get(id);
    if (!meta) {
      throw new Error(`不支持的预设模板: ${String(id)}`);
    }
    if (deduped.includes(id)) continue;
    if (meta.category === "text") textCount++;
    if (meta.category === "image") imageCount++;
    if (meta.category === "video") videoCount++;
    deduped.push(id);
  }

  if (deduped.length === 0) {
    throw new Error("请至少选择一个预设协议模板");
  }
  if (textCount > 1 || imageCount > 1 || videoCount > 1) {
    throw new Error("同一供应商每类能力（对话 / 生图 / 视频）最多选择一个预设模板");
  }

  const paths: Partial<Record<SupplierPresetId, string>> = {};
  for (const id of deduped) {
    const meta = PRESET_MAP.get(id)!;
    const customPath = input.paths?.[id];
    const normalized = normalizePresetPath(customPath, meta.defaultPath);
    if (normalized !== meta.defaultPath) {
      paths[id] = normalized;
    }
  }

  return {
    presets: deduped,
    baseUrl,
    apiKey,
    paths,
  };
}

function buildPresetUrlSnippet(pathExpr: string): string {
  // Avoid duplicating version prefixes like /v1 or /api/v3 when users paste them into baseUrl.
  return `joinPresetUrl(baseUrl, ${pathExpr})`;
}

function buildGenerateTextSnippet(presetId: SupplierPresetId | undefined, path: string): string {
  if (!presetId) {
    return `const generateText = () => null;`;
  }

  if (presetId === "openai-chat") {
    return `const generateText = (openaiOptions) => ({
  url: ${buildPresetUrlSnippet(JSON.stringify(path))},
  method: "POST",
  type: "openai",
  header: {
    Authorization: \`Bearer \${apiKey}\`,
    "Content-Type": "application/json",
  },
  body: openaiOptions,
});`;
  }

  if (presetId === "claude-chat") {
    return `const generateText = (openaiOptions) => {
  const systemParts = [];
  const messages = [];

  for (const msg of openaiOptions.messages || []) {
    if (msg.role === "system") {
      if (typeof msg.content === "string" && msg.content) {
        systemParts.push(msg.content);
      } else if (Array.isArray(msg.content)) {
        for (const part of msg.content) {
          if (part && part.type === "text" && part.text) systemParts.push(part.text);
        }
      }
      continue;
    }

    if (msg.role === "tool") {
      messages.push({
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: msg.tool_call_id || "",
            content: typeof msg.content === "string" ? msg.content : JSON.stringify(msg.content || ""),
          },
        ],
      });
      continue;
    }

    if (msg.role === "assistant" && Array.isArray(msg.tool_calls) && msg.tool_calls.length) {
      const blocks = [];
      if (typeof msg.content === "string" && msg.content) {
        blocks.push({ type: "text", text: msg.content });
      }
      for (const tc of msg.tool_calls) {
        let parsedInput = {};
        try {
          parsedInput = tc.function && tc.function.arguments ? JSON.parse(tc.function.arguments) : {};
        } catch {}
        blocks.push({
          type: "tool_use",
          id: tc.id,
          name: tc.function ? tc.function.name : "",
          input: parsedInput,
        });
      }
      messages.push({ role: "assistant", content: blocks });
      continue;
    }

    let content = msg.content;
    if (Array.isArray(msg.content)) {
      content = msg.content.map((part) => {
        if (part && part.type === "image_url" && part.image_url && part.image_url.url) {
          const url = String(part.image_url.url);
          const m = url.match(/^data:([^;]+);base64,(.+)$/s);
          if (m) {
            return { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } };
          }
          return { type: "image", source: { type: "url", url } };
        }
        return part;
      });
    }

    messages.push({
      role: msg.role === "assistant" ? "assistant" : "user",
      content: content ?? "",
    });
  }

  const body = {
    model: openaiOptions.model,
    messages,
    max_tokens: openaiOptions.max_tokens || openaiOptions.max_completion_tokens || 4096,
  };
  if (systemParts.length) body.system = systemParts.join("\\n\\n");
  if (openaiOptions.stream !== undefined) body.stream = Boolean(openaiOptions.stream);
  if (openaiOptions.temperature !== undefined) body.temperature = openaiOptions.temperature;
  if (openaiOptions.top_p !== undefined) body.top_p = openaiOptions.top_p;
  if (openaiOptions.stop !== undefined) {
    body.stop_sequences = Array.isArray(openaiOptions.stop) ? openaiOptions.stop : [openaiOptions.stop];
  }
  if (Array.isArray(openaiOptions.tools) && openaiOptions.tools.length) {
    body.tools = openaiOptions.tools
      .filter((t) => t && t.function)
      .map((t) => ({
        name: t.function.name,
        description: t.function.description || "",
        input_schema: t.function.parameters || { type: "object", properties: {} },
      }));
  }

  return {
    url: ${buildPresetUrlSnippet(JSON.stringify(path))},
    method: "POST",
    type: "claude",
    header: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "Content-Type": "application/json",
    },
    body,
  };
};`;
  }

  return `const generateText = (openaiOptions) => {
  const systemParts = [];
  const contents = [];

  for (const msg of openaiOptions.messages || []) {
    if (msg.role === "system") {
      if (typeof msg.content === "string" && msg.content) {
        systemParts.push(msg.content);
      }
      continue;
    }

    const parts = [];
    if (typeof msg.content === "string") {
      parts.push({ text: msg.content });
    } else if (Array.isArray(msg.content)) {
      for (const item of msg.content) {
        if (!item) continue;
        if (item.type === "text" && item.text) {
          parts.push({ text: item.text });
        } else if (item.type === "image_url" && item.image_url && item.image_url.url) {
          const url = String(item.image_url.url);
          const m = url.match(/^data:([^;]+);base64,(.+)$/s);
          if (m) {
            parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
          } else {
            parts.push({ fileData: { mimeType: "image/jpeg", fileUri: url } });
          }
        }
      }
    }
    if (parts.length) {
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts,
      });
    }
  }

  const generationConfig = {};
  if (openaiOptions.temperature !== undefined) generationConfig.temperature = openaiOptions.temperature;
  if (openaiOptions.top_p !== undefined) generationConfig.topP = openaiOptions.top_p;
  if (openaiOptions.max_tokens !== undefined || openaiOptions.max_completion_tokens !== undefined) {
    generationConfig.maxOutputTokens = openaiOptions.max_tokens || openaiOptions.max_completion_tokens;
  }
  if (openaiOptions.stop !== undefined) {
    generationConfig.stopSequences = Array.isArray(openaiOptions.stop) ? openaiOptions.stop : [openaiOptions.stop];
  }

  const body = { contents };
  if (systemParts.length) {
    body.systemInstruction = { parts: [{ text: systemParts.join("\\n\\n") }] };
  }
  if (Object.keys(generationConfig).length) {
    body.generationConfig = generationConfig;
  }

  const action = openaiOptions.stream ? "streamGenerateContent?alt=sse" : "generateContent";
  const modelPath = ${JSON.stringify(path.replace(/\/+$/, ""))} + "/" + encodeURIComponent(openaiOptions.model) + ":" + action;

  return {
    url: ${buildPresetUrlSnippet("modelPath")},
    method: "POST",
    type: "gemini",
    header: {
      "x-goog-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body,
  };
};`;
}

function buildGenerateImageSnippet(presetId: SupplierPresetId | undefined, path: string): string {
  if (!presetId) {
    return `const generateImage = () => null;`;
  }

  return `const sizeBackMap = {
  "1K": "512x512",
  "2K": "1024x1024",
  "4K": "2048x2048",
};

const generateImage = (data) => {
  const meta = data.metadata || {};
  const mappedSize = data.size ? (sizeBackMap[data.size] || data.size) : undefined;
  const body = {
    model: data.model,
    prompt: data.prompt,
  };
  if (mappedSize) body.size = mappedSize;
  if (Array.isArray(data.images) && data.images.length) body.image = data.images;
  for (const key of ["n", "quality", "style", "background", "moderation", "response_format", "user"]) {
    if (meta[key] !== undefined) body[key] = meta[key];
  }

  return {
    url: ${buildPresetUrlSnippet(JSON.stringify(path))},
    method: "POST",
    header: {
      Authorization: \`Bearer \${apiKey}\`,
      "Content-Type": "application/json",
    },
    body,
    config: {
      resultPath: "data.0.url",
      errorResult: {
        errorPath: "error.message",
      },
    },
  };
};`;
}

function buildGenerateVideoSnippet(presetId: SupplierPresetId | undefined, path: string): string {
  if (!presetId) {
    return `const generateVideo = () => null;`;
  }

  const normalizedPollBase = path.replace(/\/+$/, "");
  return `const generateVideo = (data) => {
  const meta = data.metadata || {};
  const content = [];
  if (data.prompt) {
    content.push({ type: "text", text: data.prompt });
  }
  if (Array.isArray(meta.references) && meta.references.length) {
    content.push(...meta.references);
  } else if (Array.isArray(data.images) && data.images.length) {
    data.images.filter(Boolean).forEach((url, idx) => {
      content.push({
        type: "image_url",
        image_url: { url },
        role: idx === 0 ? "first_frame" : "last_frame",
      });
    });
  }

  const body = {
    model: data.model,
    content,
  };
  if (data.resolution) body.resolution = data.resolution;
  if (data.duration !== undefined) body.duration = data.duration;
  for (const key of [
    "ratio",
    "generate_audio",
    "watermark",
    "output_format",
    "return_last_frame",
    "omni_reference_task_type",
    "priority",
    "service_tier",
    "execution_expires_after",
    "safety_identifier",
  ]) {
    if (meta[key] !== undefined) body[key] = meta[key];
  }

  return {
    url: ${buildPresetUrlSnippet(JSON.stringify(path))},
    method: "POST",
    header: {
      Authorization: \`Bearer \${apiKey}\`,
      "Content-Type": "application/json",
    },
    body,
    config: {
      resultPath: "id",
      errorResult: {
        errorPath: "error.message",
      },
    },
    getQueryTaskData: (taskId) => ({
      url: ${buildPresetUrlSnippet(JSON.stringify(normalizedPollBase))} + "/" + encodeURIComponent(String(taskId)),
      method: "GET",
      header: {
        Authorization: \`Bearer \${apiKey}\`,
      },
      config: {
        resultPath: "content.video_url",
        errorResult: {
          errorPath: "error.message",
        },
      },
    }),
  };
};`;
}

export function generateSupplierPresetCode(input: SupplierPresetConfig): string {
  const normalized = normalizeSupplierPresetConfig(input);
  const metadataPayload = {
    v: 1,
    presets: normalized.presets,
    baseUrl: normalized.baseUrl,
    apiKey: normalized.apiKey,
    ...(Object.keys(normalized.paths).length ? { paths: normalized.paths } : {}),
  };

  const textPreset = normalized.presets.find((id) => PRESET_MAP.get(id)?.category === "text");
  const imagePreset = normalized.presets.find((id) => PRESET_MAP.get(id)?.category === "image");
  const videoPreset = normalized.presets.find((id) => PRESET_MAP.get(id)?.category === "video");

  const textPath = textPreset ? (normalized.paths[textPreset] ?? PRESET_MAP.get(textPreset)!.defaultPath) : "";
  const imagePath = imagePreset ? (normalized.paths[imagePreset] ?? PRESET_MAP.get(imagePreset)!.defaultPath) : "";
  const videoPath = videoPreset ? (normalized.paths[videoPreset] ?? PRESET_MAP.get(videoPreset)!.defaultPath) : "";

  return `${PRESET_HEADER_PREFIX}${JSON.stringify(metadataPayload)}
// 由供应商快捷模板自动生成；如需自定义逻辑请切换到代码模式编辑。

const apiKey = ${JSON.stringify(normalized.apiKey)};
const baseUrl = ${JSON.stringify(normalized.baseUrl)};

function joinPresetUrl(base, path) {
  const cleanBase = String(base || "").replace(/\\/+$/, "");
  const cleanPath = String(path || "").startsWith("/") ? String(path || "") : "/" + String(path || "");
  for (const prefix of ["/api/v3", "/v1beta", "/v1"]) {
    if (cleanBase.endsWith(prefix) && (cleanPath === prefix || cleanPath.startsWith(prefix + "/"))) {
      return cleanBase + cleanPath.slice(prefix.length);
    }
  }
  return cleanBase + cleanPath;
}

${buildGenerateTextSnippet(textPreset, textPath)}

${buildGenerateImageSnippet(imagePreset, imagePath)}

${buildGenerateVideoSnippet(videoPreset, videoPath)}

exports.generateText = generateText;
exports.generateImage = generateImage;
exports.generateVideo = generateVideo;
`;
}

export function parseSupplierPresetCode(code: string): Required<SupplierPresetConfig> | null {
  const trimmed = code.trim();
  if (!trimmed.startsWith(PRESET_HEADER_PREFIX)) return null;

  const firstNewline = trimmed.indexOf("\n");
  if (firstNewline === -1) return null;

  const headerLine = trimmed.slice(PRESET_HEADER_PREFIX.length, firstNewline).trim();
  try {
    const raw = JSON.parse(headerLine);
    if (!raw || raw.v !== 1 || !Array.isArray(raw.presets)) return null;
    const normalized = normalizeSupplierPresetConfig({
      presets: raw.presets,
      baseUrl: String(raw.baseUrl ?? ""),
      apiKey: String(raw.apiKey ?? ""),
      paths: raw.paths && typeof raw.paths === "object" ? raw.paths : undefined,
    });
    // Only treat as preset mode when the script body matches the generated template verbatim.
    if (generateSupplierPresetCode(normalized).trim() !== trimmed) {
      return null;
    }
    return normalized;
  } catch {
    return null;
  }
}

export function summarizeSupplierCodeMode(code: string): {
  mode: "preset" | "custom";
  presets: SupplierPresetId[];
} {
  const parsed = parseSupplierPresetCode(code);
  if (parsed) {
    return { mode: "preset", presets: parsed.presets };
  }
  return { mode: "custom", presets: [] };
}
