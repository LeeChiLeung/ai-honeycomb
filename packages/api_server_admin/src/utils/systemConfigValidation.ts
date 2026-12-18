import { z } from "zod";

const maxImageBytes = 1024 * 1024;
const maxImageDataUrlLength = 4 * Math.ceil(maxImageBytes / 3) + 64;
const maxUrlLength = 2048;

function isPublicUrl(value: string): boolean {
  if (value.length > maxUrlLength || !/^https?:\/\//i.test(value) || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

function isImageDataUrl(value: string): boolean {
  if (value.length > maxImageDataUrlLength) return false;
  const match = /^data:image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match || match[2].length % 4 !== 0) return false;

  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > maxImageBytes || buffer.toString("base64") !== match[2]) return false;

  const format = match[1];
  if (format === "png") {
    return buffer.length >= 45
      && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      && buffer.toString("ascii", 12, 16) === "IHDR"
      && buffer.toString("ascii", buffer.length - 8, buffer.length - 4) === "IEND";
  }
  if (format === "jpeg") {
    return buffer.length >= 4
      && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
      && buffer[buffer.length - 2] === 0xff && buffer[buffer.length - 1] === 0xd9;
  }
  if (format === "webp") {
    return buffer.length >= 20
      && buffer.toString("ascii", 0, 4) === "RIFF"
      && buffer.toString("ascii", 8, 12) === "WEBP"
      && buffer.readUInt32LE(4) + 8 === buffer.length;
  }
  if (format === "gif") {
    return buffer.length >= 14 && ["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6)) && buffer[buffer.length - 1] === 0x3b;
  }
  // ICO files contain an image directory; ensure every image is inside the buffer.
  if (buffer.length < 22 || buffer.readUInt16LE(0) !== 0 || buffer.readUInt16LE(2) !== 1) return false;
  const count = buffer.readUInt16LE(4);
  const directoryEnd = 6 + 16 * count;
  if (count === 0 || directoryEnd > buffer.length) return false;
  for (let offset = 6; offset < directoryEnd; offset += 16) {
    const size = buffer.readUInt32LE(offset + 8);
    const start = buffer.readUInt32LE(offset + 12);
    if (size === 0 || start < directoryEnd || start + size > buffer.length) return false;
  }
  return true;
}

const optionalUrl = z.string().trim().max(maxUrlLength).refine((value) => value === "" || isPublicUrl(value), "请输入有效的 HTTP 或 HTTPS 地址");
const optionalBaseUrl = optionalUrl.refine((value) => value === "" || (isPublicUrl(value) && !new URL(value).search && !new URL(value).hash), "基础地址不能包含查询参数或片段");
const imageUrl = z.string().trim().max(maxImageDataUrlLength).refine(
  (value) => value === "" || isPublicUrl(value) || isImageDataUrl(value),
  "请输入有效的图片 URL 或不超过 1 MiB 的 PNG、JPEG、WebP、GIF、ICO 图片",
);
const content = z.string().max(100000);

export const systemConfigSchema = z.strictObject({
  systemName: z.string().trim().min(1).max(100),
  browserTitle: z.string().trim().min(1).max(150),
  logoUrl: imageUrl,
  faviconUrl: imageUrl,
  serverUrl: optionalBaseUrl,
  taskPublicUrl: optionalBaseUrl,
  docsUrl: optionalUrl,
  footer: z.string().max(2000),
  about: content,
  homeContent: content,
  userAgreement: content,
  privacyPolicy: content,
}).partial().refine((value) => Object.keys(value).length > 0, "至少提供一个配置字段");
