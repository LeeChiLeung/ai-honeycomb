import OSS from "ali-oss";
import type { OSSProvider } from "../types";

export class AliyunProvider implements OSSProvider {
  private ossClient: any;

  // OSS 只在文件操作时初始化，使未配置云存储的实例也能启动。
  private get client() {
    if (this.ossClient) return this.ossClient;

    const region = process.env.OSS_REGION;
    const accessKeyId = process.env.OSS_ACCESSKEYID;
    const accessKeySecret = process.env.OSS_ACCESSKEYSECRET;
    const bucket = process.env.OSS_BUCKET;

    if (!region || !accessKeyId || !accessKeySecret || !bucket) {
      throw new Error("阿里云 OSS 配置缺失，请检查 OSS_REGION、OSS_ACCESSKEYID、OSS_ACCESSKEYSECRET、OSS_BUCKET");
    }

    this.ossClient = new OSS({ region, accessKeyId, accessKeySecret, bucket });
    return this.ossClient;
  }

  private get baseUrl(): string {
    const baseUrl = process.env.OSS_BASE_URL;
    if (!baseUrl) throw new Error("阿里云 OSS 配置缺失，请检查 OSS_BASE_URL");
    return baseUrl.replace(/\/$/, "");
  }

  async getFileUrl(p: string): Promise<string> {
    const key = p
      .replace(/^[/\\]+/, "")
      .split("\\")
      .join("/");
    return `${this.baseUrl}/${key}`;
  }

  /**
   * 生成带签名的临时访问 URL（适用于私有 Bucket）
   * @param p      OSS 文件路径
   * @param expiresInSeconds  链接有效期（秒），默认 3600
   */
  async getSignedUrl(p: string, expiresInSeconds = 604800): Promise<string> {
    const key = p
      .replace(/^[/\\]+/, "")
      .split("\\")
      .join("/");
    const url = this.client.signatureUrl(key, { expires: expiresInSeconds });
    return url as string;
  }

  async getFile(p: string): Promise<Buffer> {
    const key = p
      .replace(/^[/\\]+/, "")
      .split("\\")
      .join("/");
    const result = await this.client.get(key);
    return result.content as Buffer;
  }

  async deleteFile(p: string): Promise<void> {
    let key: string;
    if (/^https?:\/\//i.test(p)) {
      // 传入的是完整 URL（含签名 URL），提取 pathname 作为 key
      key = new URL(p).pathname.replace(/^\//, "");
    } else {
      key = p
        .replace(/^[/\\]+/, "")
        .split("\\")
        .join("/");
    }
    await this.client.delete(key);
  }

  async deleteDirectory(p: string): Promise<void> {
    const prefix = p
      .replace(/^[/\\]+/, "")
      .split("\\")
      .join("/")
      .replace(/\/?$/, "/");
    let continuationToken: string | undefined;
    do {
      const result = await this.client.listV2({
        prefix,
        "max-keys": 1000,
        "continuation-token": continuationToken,
      });
      const objects = ((result.objects ?? []) as Array<{ name: string }>).map((o) => o.name);
      if (objects.length > 0) {
        await this.client.deleteMulti(objects, { quiet: true });
      }
      continuationToken = result.isTruncated ? result.nextContinuationToken : undefined;
    } while (continuationToken);
  }

  async writeFile(p: string, data: Buffer | string): Promise<void> {
    const key = p
      .replace(/^[/\\]+/, "")
      .split("\\")
      .join("/");
    const buf = typeof data === "string" ? Buffer.from(data.replace(/^data:[^;]+;base64,/, ""), "base64") : data;
    await this.client.put(key, buf);
  }

  async fileExists(p: string): Promise<boolean> {
    const key = p
      .replace(/^[/\\]+/, "")
      .split("\\")
      .join("/");
    try {
      await this.client.head(key);
      return true;
    } catch {
      return false;
    }
  }
}
