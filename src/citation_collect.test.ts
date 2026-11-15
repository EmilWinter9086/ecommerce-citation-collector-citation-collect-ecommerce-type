import assert from "node:assert/strict";
import { dedupeCitations, orderUpdate, noteRequest } from "./citation_collect.ts";

const citations = dedupeCitations([
  { url: "https://shop.example/orders", title: "Orders" },
  { url: " HTTPS://SHOP.EXAMPLE/ORDERS ", title: "Duplicate" },
  { url: "https://shop.example/returns", title: "Returns" }
]);

assert.equal(citations.length, 2);
assert.equal(orderUpdate("order-7", citations).state, "customer-update");
assert.equal(noteRequest.parse({ query: "orders", orderId: "order-7", customerEmail: "a@b.com" }).bucket, "research-notes");
console.log("citation decision test passed");
