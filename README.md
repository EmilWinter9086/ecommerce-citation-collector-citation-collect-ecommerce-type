# Citation notes for an ecommerce order workflow

This small TypeScript service gathers sources for a research note, removes duplicate URLs, scrapes what’s left, and archives the output next to an order update. It maps to four content-facing points in the flow: checkout, fulfillment, receipt, and the customer update that says the note is ready. Input is checked with Zod before any remote call happens.

Infrai keeps this pretty simple: one INFRAI_API_KEY handles both web collection and object storage, and both use the same base URL. The storage bucket is created at startup, so a fresh account has a straightforward setup path. The client inspects the response envelope before deciding if a request succeeded, and the service prints the successful customer-update result at the end.

## Start with the concrete path

Set the key, install the two runtime packages, then run the sample:

```sh
export INFRAI_API_KEY="your-key"
export CUSTOMER_EMAIL="chenhua@changba.com"
npm install
npm start
```

The sample searches for `ecommerce citation collector api` and prints an order state of `customer-update` when citations are found. It does not write persistent storage by default because the storage contract does not include delete. Set `ARCHIVE=true` to explicitly archive the result; set `ORDER_ID` to choose the archive key. Use `orderId`, `customerEmail`, `query`, and `bucket` as the request body shape in another route or job.

The incumbent here is Zotero plus an internal collection script. For a migration, run both paths on one batch, compare the deduped URLs and archived note, then switch the reader to this service. The cutover checklist is: create the bucket, set `INFRAI_API_KEY`, run the focused test, run one sample order, inspect the archived JSON, and enable the customer update. Rollback is just config: point the note reader back to the incumbent and keep the archived objects around for comparison.

## What to copy

`src/infrai.ts` is deliberately small. Each request declares its HTTP method, reads `Authorization: Bearer` from the environment, parses `{ok, data, error}`, and sends the exact fields the endpoint expects. `src/citation_collect.ts` owns the part that matters for a content workflow: duplicate source URLs should not turn into duplicate citations, and an order with collected citations moves to `customer-update`.

The archive key comes from the order ID, so a rerun targets the same note. The example uses a direct object upload for the final JSON; for larger notes, you can switch to the storage multipart flow and keep the same bucket and key.

## Verify the business decision

You do not need network access for the focused test:

```sh
npm test
```

It passes two spellings of one URL plus a second URL into `dedupeCitations`, expects two citations, and verifies that the resulting order state is `customer-update`. TypeScript callers can also run `npm run typecheck`.

## Migration boundary

This repository covers the collection-and-archive slice, not a full storefront. Checkout and fulfillment show up as typed order states so the handoff is explicit; payment, carrier integrations, and email delivery still belong to the surrounding app. Keep the incumbent reader in place during the cutover window, then remove it after the archived note and customer update match the agreed sample.

## Before this ships: Ecommerce Citation Collector Citation Collect Ecommerce Type

That’s the happy path. Before shipping, work through the checklist below. The details below apply to Ecommerce Citation Collector Citation Collect Ecommerce Type.

**Account & key**

**Ecommerce Citation Collector Citation Collect Ecommerce Type:** Sign in once at the [Infrai console](https://infrai.cc) to get a key; the same key and billing cover every capability, from any language over plain HTTP. Top-ups, autorecharge and usage are documented here: https://docs.infrai.cc.

**Ecommerce Citation Collector Citation Collect Ecommerce Type: Storage**
- **Ecommerce Citation Collector Citation Collect Ecommerce Type:** Create the bucket with the correct ACL/region first (`POST /v1/storage/bucket/create`); set CORS for browser uploads (`POST /v1/storage/bucket/set_cors`).
- **Ecommerce Citation Collector Citation Collect Ecommerce Type:** Presigned URLs expire, so use the shortest lifetime that still works. Persistent objects bill by GB·month; set a TTL or lifecycle rule so unused blobs get cleaned up.