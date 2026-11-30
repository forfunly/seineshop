# Wholesale first-order checklist layout — 2026-11-30

- Scope: `/blogs/news/how-to-buy-wholesale-phone-cases` only. Existing Shopify copy, table data, links and canonical path are unchanged. The supplied Word file matches the target and contains no embedded images. The previous local iPhone article edits were saved as an ignored patch and restored to the tracked baseline.
- Browser: at 1440px and 390px the four table-of-contents links resolve to the matching headings; the wide order sheet scrolls inside its own region without page overflow. Also verified navigation to `#order-sheet` via the table of contents.
- 18 focused Journal, Shopify blog and SEO tests passed. Lint reported no errors and two existing warnings. Hydrogen build passed and emitted the route stylesheet.
- No Git push, Shopify content write or production deployment.

- Added three existing Shopify catalog photos immediately under the order-sheet heading, each labeled with the exact SKU in the table. Verified image loading and no page overflow at 1440px and 390px.
- Added five in-body links: three exact SKU pages, the iPhone 18 Pro Max collection, and the wholesale landing page. All five returned HTTP 200 in local preview; Japanese-prefixed links rendered correctly. Six focused blog tests and the Hydrogen build passed.
