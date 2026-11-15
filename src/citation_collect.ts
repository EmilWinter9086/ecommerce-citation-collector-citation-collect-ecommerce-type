import { z } from "zod";
import { InfraiClient } from "./infrai.ts";

export const noteRequest = z.object({
  query: z.string().min(3),
  orderId: z.string().min(1),
  customerEmail: z.string().email(),
  bucket: z.string().min(1).default("research-notes"),
  archive: z.boolean().default(true)
});

export type NoteRequest = z.infer<typeof noteRequest>;
export type OrderState = "checkout" | "fulfillment" | "receipt" | "customer-update";

export function dedupeCitations(items: Array<{ url: string; title?: string }>) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.url.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function orderUpdate(orderId: string, citations: Array<{ url: string; title?: string }>) {
  const state: OrderState = citations.length > 0 ? "customer-update" : "receipt";
  return { orderId, state, message: `Research note ${state} for order ${orderId}`, citationCount: citations.length };
}

export async function collectNote(input: unknown, client = new InfraiClient(process.env.INFRAI_API_KEY ?? "")) {
  const request = noteRequest.parse(input);
  if (request.archive) {
    await client.ensureBucket(request.bucket);
  }
  const searchData = await client.search(request.query) as { items?: Array<{ url: string; title?: string }> };
  const citations = dedupeCitations(searchData.items ?? []);
  const enriched = [];
  for (const citation of citations) {
    const page = await client.scrape(citation.url);
    enriched.push({ ...citation, page });
  }
  const result = { request, citations: enriched, order: orderUpdate(request.orderId, enriched) };
  if (request.archive) {
    await client.archive(request.bucket, `orders/${request.orderId}.json`, JSON.stringify(result));
  }
  return result;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const customerEmail = process.env.CUSTOMER_EMAIL;
  if (!customerEmail) throw new Error("CUSTOMER_EMAIL is required");
  const orderId = process.env.ORDER_ID ?? "demo-100";
  const result = await collectNote({
    query: "ecommerce citation collector api",
    orderId,
    customerEmail,
    archive: process.env.ARCHIVE === "true"
  });
  console.log(JSON.stringify(result.order, null, 2));
}
