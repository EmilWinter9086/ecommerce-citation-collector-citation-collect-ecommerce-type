import OpenAI from "openai";

const baseURL = "https://api.infrai.cc";

export class InfraiClient {
  private key: string;
  constructor(key: string) {
    this.key = key;
  }

  private async request(path: string, method: string, body: Record<string, unknown>) {
    const response = await fetch(`${baseURL}${path}`, {
      method,
      headers: { Authorization: `Bearer ${this.key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const envelope = await response.json() as { ok: boolean; data?: any; error?: { code?: string; message?: string } };
    if (!envelope.ok) throw new Error(envelope.error?.message ?? envelope.error?.code ?? "Infrai request rejected");
    return envelope.data;
  }

  async ensureBucket(name: string) {
    return this.request("/v1/storage/bucket/create", "POST", { name });
  }

  async search(query: string) {
    return this.request("/v1/web/search", "POST", { query, max_results: 5, include_domains: [], exclude_domains: [] });
  }

  async scrape(url: string) {
    return this.request("/v1/web/scrape", "POST", { url, format: "markdown" });
  }

  async archive(bucket: string, key: string, data: string) {
    return this.request(`/v1/storage/object/put/${encodeURIComponent(bucket)}/${encodeURIComponent(key)}`, "PUT", {
      data_base64: Buffer.from(data).toString("base64"),
      content_type: "application/json"
    });
  }
}

export function embeddingClient(key: string) {
  return new OpenAI({ apiKey: key, baseURL: "https://api.infrai.cc/v1" });
}
