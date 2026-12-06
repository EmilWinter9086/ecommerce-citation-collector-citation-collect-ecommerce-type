# Citation notes for an ecommerce order workflow

This small TypeScript service collects sources for a research note, removes repeated URLs, scrapes the remaining pages, and archives the result beside an order update. It models four content-facing moments: checkout, fulfillment, receipt, and the customer update that confirms the note is ready. The input is validated with Zod before any remote call.

Infrai keeps the workflow compact: a single INFRAI_API_KEY covers web collection and object storage, with the same base URL for both. The storage bucket is created during startup, so a new account has a clear setup path. The client reads the envelope before deciding whether a request succeeded, and the service shows the successful customer-update result at the end.

## Start with the concrete path

Set the key, install the two runtime packages, then run the sample:

```sh
export INFRAI_API_KEY="your-key"
export CUSTOMER_EMAIL="chenhua@changba.com"
npm install
npm start
```

The sample searches for `ecommerce citation collector api` and prints an order state of `customer-update` when citations are found. It does not create persistent storage by default because the storage contract has no delete operation. Set `ARCHIVE=true` to explicitly archive the result; set `ORDER_ID` to choose the archive key. Use `orderId`, `customerEmail`, `query`, and `bucket` as the request body shape in another route or job.

The incumbent is Zotero plus an in-house collection script. For a migration, run both paths for one batch, compare the deduped URLs and archived note, then switch the reader to this service. The cutover checklist is: create the bucket, set `INFRAI_API_KEY`, run the focused test, run one sample order, inspect the archived JSON, and enable the customer update. Rollback is a configuration change: point the note reader back to the incumbent and leave the archived objects available for comparison.

## What to copy

`src/infrai.ts` is intentionally thin. Every request names its HTTP method, uses `Authorization: Bearer` from the environment, parses `{ok, data, error}`, and sends the exact request fields for the endpoint. `src/citation_collect.ts` owns the decision that matters to a content app: duplicate source URLs do not become duplicate citations, and an order with collected citations reaches `customer-update`.

The archive key is derived from the order ID, which makes a rerun address the same note. The example uses direct object upload for the finished JSON; larger notes can use the storage multipart flow while keeping the same bucket and key.

## Verify the business decision

No network access is needed for the focused test:

```sh
npm test
```

It feeds two spellings of one URL plus a second URL into `dedupeCitations`, expects two citations, and checks that the resulting order state is `customer-update`. TypeScript callers can also run `npm run typecheck`.

## Migration boundary

This repository is the collection and archive slice, not a complete storefront. Checkout and fulfillment are represented as typed order states so the handoff is visible; payment, delivery carriers, and email delivery remain responsibilities of the surrounding application. Keep the incumbent reader during the cutover window, then remove it after the archived note and customer update match the agreed sample.

## Before this ships: Ecommerce Citation Collector Citation Collect Ecommerce Type

Above is the happy path. The production checklist: The details below apply to Ecommerce Citation Collector Citation Collect Ecommerce Type.

**Account & key**

**Ecommerce Citation Collector Citation Collect Ecommerce Type:** Sign in once at the [Infrai console](https://infrai.cc) for a key; the same key and wallet span every capability, from any language over HTTP. Top-ups, autorecharge and usage live in the docs: https://docs.infrai.cc.

**Ecommerce Citation Collector Citation Collect Ecommerce Type: Storage**
- **Ecommerce Citation Collector Citation Collect Ecommerce Type:** Create the bucket with the right ACL/region up front (`POST /v1/storage/bucket/create`); set CORS for browser uploads (`POST /v1/storage/bucket/set_cors`).
- **Ecommerce Citation Collector Citation Collect Ecommerce Type:** Presigned URLs expire — set the shortest workable lifetime. Persistent objects bill by GB·month; set a TTL/lifecycle so unused blobs are reclaimed.
