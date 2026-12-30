# Purevia Product & Technical Backlog

This backlog records owner decisions and future work without expanding Stage 1.3.

| Item | Current location | Priority | Dependencies | Proposed stage | Acceptance criterion |
|---|---|---:|---|---|---|
| FEFO batch selection by expiry | `apps/api/src/db/client.ts`, inventory routes | High | Batch expiry/status model | 1.4 | Sale allocation selects earliest valid expiry and rejects expired batches. |
| Independent batch price and sale price | Inventory schema/routes | High | Product/batch pricing contract | 1.4 | API returns explicit integer unit and never applies an implicit IRR/toman factor. |
| Sellable inventory and transactional reservation | Inventory routes | Critical | Orders and transaction boundaries | 1.4 | Concurrent reservations cannot produce negative sellable inventory. |
| Customer phone OTP via Faraz SMS | No customer identity flow yet | High | Owner credentials, consent, rate limiting | 1.5 | OTP is rate-limited, hashed/expired, and no email/Gmail login exists. |
| Staff authentication and role separation | `apps/api/src/auth.ts` is local token-only | Critical | Security design decision | 1.4 | Product manager and warehouse roles are independently enforced server-side. |
| Customer portal, cart and order | Not implemented | High | Identity, inventory, shipping | 1.5 | Customer can create and inspect an order without exposing staff data. |
| Zibal payment integration | Not implemented | High | Merchant approval and checkout contract | 1.5 | Callback is verified and idempotent; payment state is auditable. |
| Cash on delivery | Not implemented | Medium | Postal shipping/order lifecycle | 1.5 | COD order state and fulfillment constraints are explicit. |
| Postal shipping | Not implemented | High | Address/order model | 1.5 | Shipment status and tracking reference are persisted and visible to permitted roles. |
| Skin/hair assessment | Not implemented | Medium | Owner-approved questionnaire/content | 1.5 | Assessment stores consent and versioned answers without medical claims. |
| Nutrition and blood-test upload | Not implemented | Low | Phase 2 scope, privacy/legal review | 2.0 | Files are private, access-controlled, retained and deleted by policy. |
| Final storefront visual direction | Current shell is a flexible foundation | Medium | Owner visual approval | 1.4 | Approved layouts replace the gallery-driven provisional shell with regression evidence. |
| CMS/SEO expansion | Basic metadata, sitemap, robots exist | Medium | Content model | 1.4 | Product/category SEO fields are rendered and tested from real data. |

No item above is silently started by Stage 1.3 closure.
