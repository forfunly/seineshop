# SeineShop — Shopify Headless Storefront

Production storefront: https://www.seineshop.com

**搜索收录交接**（2026-12-18）见[项目状态](docs/project-state.md#搜索收录交接)和[待办与验收](docs/qa/2026-11-12-inventory-seo.md#非商品页面收录复核)。只跟进保留的非商品页面。全站 [IndexNow](docs/rules/seo.md#indexnow) 已手动停用，勿恢复、补发或重试。

A React Router / Shopify Hydrogen storefront hosted on Oxygen. This repository contains the complete application source, public assets, dependency lockfile, generated Storefront types, release checks and tests. Product, inventory, pricing, market and checkout data are managed in Shopify, not embedded database exports.

## 品牌理念

**Seine，就是一种生活方式。**

Seine Shop 围绕日常生活中的 3C 消费电子及周边，将实用科技融入生活，传达“用 Seine Shop，让生活更美好”的品牌主张。

Slogan 用于适合的品牌展示与叙事场景；产品介绍以真实用途和具体信息为基础。完整定位与文案使用规则见 [AGENTS.md · 品牌定位与 Slogan](AGENTS.md#品牌定位与-slogan)。

## 全球选品与商品运营

全站共用一个 Shopify 商品库。例如，日本市场发现的表带需求可以推动全站补款；同款只建一次，其他可售市场复用商品和库存，按当地语言组织搜索词和推荐内容。

[项目原则](AGENTS.md#全球统一商品库) · [采集去重与市场验收](docs/rules/catalog.md#全球选品与本地化) · [本站覆盖、竞品与日本需求](docs/qa/2026-11-12-inventory-seo.md#选品调研与优先级)

[调研数据索引](docs/qa/2026-11-12-inventory-seo.md#调研数据索引)提供历次 Excel 原件、逐表 CSV 的定位方式及核验方法。

## Run locally

Requirements: Node.js 24, npm, access to the SeineShop Shopify storefront.

```sh
npm ci
cp .env.example .env
# Populate .env with your store's configuration and a random SESSION_SECRET.
npm run dev
```

Open http://localhost:3000. Keep indexing disabled locally. Real environment files and deployment credentials are intentionally excluded from Git.

## Shared project rules

物流任务先读 [内部物流报价入口](docs/logistics/README.md) 与当前报价全文。原 Excel 原样保留，全文由 `python3 scripts/extract-logistics-quote.py <source.xlsx> <new-output.md>` 生成（Python 需已有 `openpyxl`；输出拒绝覆盖）。输入只读，输出含单元格坐标／公式缓存／SHA-256，不读取凭据；不导入公开构建。报价更新、币种及后台运费核查规则以该入口为准。

Clone this repository into a local directory of your choice. Paths in the project rules are relative to the repository root and do not depend on an operating system, username or external memory file.

Start with [AGENTS.md](AGENTS.md), then read the task-specific files it lists in [docs/rules/](docs/rules/). Read the latest summary in [docs/project-state.md](docs/project-state.md) when taking over work or handling platform connections; historical records are not current authorization. Linked documents must be explicitly read as directed; a link does not automatically load their contents. Keep credentials in authorized, Git-ignored local configuration.

## Merchandising and service navigation

Release-candidate boundary (2026-12-16): homepage store-review submissions are disabled by `STORE_REVIEW_SUBMISSIONS_ENABLED` in `app/lib/homepage-content.js` until real persistence and moderation are verified. The homepage renders no review form; both `/api/store-reviews` GET and POST return private/no-store/noindex 503 without calling the plugin. The implementation below is retained for later verification; existing product reviews are unchanged. Saved supplier tiers are not activated as automatic discounts in this release.

Local alignment candidate (2026-12-15): existing templates remain in use. The iPhone Duo family now shares the phone-category filters, sorting, page sizes, parent/child navigation and translated guidance; wishlist and image-search results use the shared card positioning styles. Actual scope, failed checks and backend blockers are maintained in the [navigation QA](docs/qa/2026-11-25-header-navigation.md#page-alignment-20261215) and [product QA](docs/qa/2026-11-12-product-details-collection.md#page-alignment-20261215). These changes have not been pushed or deployed.

- Homepage `/`, `/jp/`, `/de/` uses dedicated desktop/mobile merchandising layouts: six-slide hero, service cards, product tabs/rows, image categories, vendor cards, certification and store-review areas. Product prices/images come from Storefront. New Arrivals and Best Sellers are retained; Everyday Carry and Charging Essentials each select up to 18 real available products across three use cases, avoiding overlap with the first two rows and each other. Their full collection routes support scoped search, native filters, price sorting and cursor pagination. The mobile charging preview shows three products alongside three certification products. Source failures remain distinct from empty content. No third-party merchant reviews, unverified badges, native-app links or provider logos are substituted. Footer email preferences link to the existing authenticated subscription workflow.
- Read-only homepage data audit: `node scripts/audit-homepage-data.mjs`. The baseline needs no credentials; add `node --env-file=<existing-config> scripts/audit-homepage-data.mjs` to include the certification metafield probe using the existing Storefront token. It reads the fixed Storefront endpoint, writes a unique `.cache/homepage-data-<timestamp>.json` and prints section counts/status. It never writes Shopify data. Regression: `node --test tests/homepage.test.mjs`; current scope and unresolved content are recorded in the existing navigation QA and plan.
- Homepage certification selection uses `HOME_CERTIFIED_PRODUCT_IDS` in `app/data/homepage.js`, from a 2026-12-15 read-only audit of the actual `custom.technical_specifications.attributes.Certificate` field. Twelve selected products are re-read and revalidated at request time; missing/unpublished items and absent or negative labels are omitted. Labels describe catalog information, not an independent document audit. Product cards link to their real specification pages.
- Bottom-of-home Blog reuses existing published articles, reviewed categories and canonical links, with an editorial layout: up to four articles per category, one large feature on the left and up to three compact stories on the right (exactly two articles use equal desktop cards to avoid an empty sidebar). The heading, category pills and all-articles link share a row; mobile stacks the feature and compact list. Missing covers use an original editorial illustration. The full `/blog/` archive retains a uniform 16:9 cover/title/excerpt grid (three desktop, two tablet and one mobile column), existing categories/search and twelve articles per page. YouTube config is `HOME_VIDEOS` in the same data file: add approved `{url, title, poster?, product?: {handle, title, image?}}` objects in playback order. The two approved Seine Shop Shorts supplied on 2026-12-16 are configured with official portrait covers; future uploads require an explicit configuration update. Video covers additionally allow the matching video ID at i.ytimg.com/vi/<id>/frame0.jpg. Product images use local paths or Shopify CDN HTTPS; the product handle must belong to an existing store product and links through the current language to `/products/<handle>`. Portrait 9:16 cards are 300px wide on desktop, 260px on tablet and 210–240px on mobile, with swipe scrolling. A verified product renders a small image/title/internal-link strip; unbound clips show only a short localized caption. The section uses See it in action, without numbering, outbound channel links or repeated full titles. Mouse hover immediately starts a muted looping preview; leaving pauses and restores the cover without destroying the player. Clicking plays with sound; touch devices use click only. Approaching within 800px prepares up to two privacy-enhanced players; hover-capable devices without reduced-motion preference silently buffer a first frame and immediately pause, while touch devices remain cued until tapped. Covers remain until actual playback. Sound changes reuse the same iframe; hidden-page/offscreen playback pauses. On desktop, the first two clips are prepared after page load in idle time (excluding data saving, 2G and reduced motion); the SDK and iframe load concurrently, with homepage-only preconnect hints. Touch devices remain on demand near the rail. Official YouTube ended events advance in order, without a visible playlist switch and with no wrap after the last clip. Blocked autoplay and load errors/retry are handled. Empty configuration shows four coming-soon cards without requesting YouTube. Regression: `node --test tests/youtube-player.test.mjs`.
- Footer navigation is grouped into shopping, about/services, support and resources, beside brand/email preferences. Mint background separates it from the white review section; mobile uses two link columns and retains all existing destinations. Review invitation copy thanks visitors and explains how honest feedback helps; the unselected five-star control supports keyboard navigation. YouTube covers remain clean until a click; official branding during playback cannot be removed.
- The homepage displays the complete **store** review form immediately, without an expand/collapse step, and submits through `/api/store-reviews`, using Customerssay server-side credentials and the documented `user_name` / `user_email` fields. The compact layout keeps rating, name, optional email and three-row text visible; the optional API title is sent as an empty string. It retains same-origin/CSRF checks, size/field limits, honeypot and the existing rate guard. It displays no review list or invented score. On 2026-12-17 a single Internal QA submission through the homepage was read back in Customerssay Store Reviews as Unpublished; the existing manual publishing setting was unchanged. An unknown submission result disables retry; approval follows the app settings. This resource is private/no-store/noindex and excluded from sitemap. Regression: `node --test tests/homepage-content.test.mjs tests/business-tools.test.mjs`.
- Local worktrees can share the main checkout's existing `node_modules`; Vite allows the resolved dependency directory as well as the project root. Keep development bound to localhost. If a linked storefront's remote environment is unavailable, `CI=1 npm run dev -- --env-file <existing-local-env-path>` lets the CLI report that failure and use the existing local configuration without an interactive login. This does not establish remote authentication or change credentials.

- The complete catalog at `/collections/all` and its Japanese/German routes exposes 80 product cards per server-rendered page, retains native cursor pagination and lazy images, and has a localized footer entry. The canonical catalog homepage enters the existing pages sitemap only with public products; empty catalogs stay noindex. Regression: `node --test tests/catalog-crawl.test.mjs tests/sitemaps.test.mjs`. This local crawl-discovery improvement does not establish Google indexation; evidence stays in `docs/qa/2026-11-12-recent-sitemap.md`.

- Shared side panels close when navigation completes, including cart drawer → Order info. Cart mutations keep their success drawer open; returning from hosted checkout leaves the review controls usable. Regression: `node --test tests/cart-navigation.test.mjs tests/order-review.test.mjs tests/checkout.test.mjs` plus mobile drawer-to-review navigation.

- Contact requests use `/help/contact` in each language. The empty `/pages/contact` alias redirects permanently, retaining query parameters, and is excluded from page sitemaps.
- Footer and support navigation expose `/help/about-us`, `/help/intellectual-property`, `/help/sourcing` and `/help/feedback` in English, Japanese and German. Information pages have structured sections; sourcing is an individually confirmed inquiry, not a blanket supply promise. Feedback reuses the existing protected contact form with Feedback selected; it is not a rating system. Only the two substantive information pages enter sitemaps with the verified content date `2026-12-03`; sourcing/feedback stay noindex. Existing FAQ, Why Choose Us, wishlist, image search and download pages also have direct footer entries. Regression: `node --test tests/footer-direct-links.test.mjs tests/sitemaps.test.mjs`.

- Packaging & Labelling uses `/labeling-and-packaging-service` and its Japanese/German counterparts: confirmed branded packaging samples/production and customer-label printing/application, organized into disclosure sections, labelling guidance, two four-step workflows, an inquiry dialog and FAQs. Footer and wholesale links expose the page. The existing protected contact form is reused; artwork attachments go by email, not a fake upload. Regression: `node --test tests/packaging-service.test.mjs tests/contact.test.mjs tests/sitemaps.test.mjs`.
- Sitemap `lastmod` uses valid W3C dates from real resource modifications or explicitly verified static content edits. Shopify article dates are matched from the native ARTICLE sitemap only when both article-path and native-resource handles are unambiguous; publication dates are not a fallback. Unknown dates remain omitted, with no request/build timestamp substitution.

- Product sitemaps use the complete public `products` connection and `Product.updatedAt`, not native PRODUCT sitemap page counts or feed-generation timestamps. The reader walks both ends with opaque cursors and verifies the overlap; a complete store-scoped manifest is cached for 300 seconds, and XML has the same freshness limit. Each nonempty shard contains at most 250 products. Errors, duplicate identities and stalled/changed pagination fail instead of emitting a partial successful map; sold-out public products stay eligible. Existing root filenames and English/Japanese/German URL prefixes remain supported. Regression: `node --test tests/sitemaps.test.mjs tests/sitemap-audit.test.mjs`.

- Run `python3 scripts/audit-sitemaps.py` to reconcile the deployed index and every shard against a fully paginated, tokenless public Storefront `2026-04` product read. No credentials or `.env` are needed. A new timestamped JSON report goes under existing private `.cache/tooling/`; `--output <new-file>` selects another new report path. It reports per-language omissions, obsolete URLs, duplicate URLs, empty shards and modification-date differences. Exit 0 requires complete evidence and no differences; exit 1 preserves the report and distinguishes incomplete reads (`complete: false`) from verified discrepancies. The scope is public Storefront visibility, not Admin inventory or Google indexing. Reports are never overwritten or automatically deleted.

- `/help/faq` uses eight topics and stable `question` query deep links. Tax/customs, privacy and individual return questions summarize the published store policies rather than competitor promises. Desktop policy links open a safe new tab; mobile questions open a full-screen answer with a localized list return. FAQ query states remain noindex and are excluded from the sitemap; the base FAQ URL is unchanged. Regressions: `node --test tests/faq-navigation.test.mjs tests/footer-direct-links.test.mjs tests/site-seo-render.test.mjs tests/sitemaps.test.mjs`.

- Mobile search opens the localized `/search/input` utility route, reusing the existing predictive search and results. Real submitted terms are kept on this device per language (10 terms, 120 characters each); storage failure does not prevent searching. Results return to the input entry, while its page return uses a validated same-tab source or the same-language home for direct visits. Input pages are noindex and excluded from sitemaps. Regressions: `node --test tests/mobile-search.test.mjs tests/mobile-search-state.test.mjs`. The mobile-only input shell uses a compact back/search row, keyword-only suggestions and one explicit clear control; ordinary pages retain their original layout DOM. Layout regression: `node --test tests/mobile-search-layout.test.mjs`.

- Shared collection Quick View keeps the card's selected option, and uses a single option state for the preview image, price, quantity rules, cart line and localized product-detail links. Returning to the same list history entry restores its card choices using a bounded window-scoped ID cache, then loads current product data; new entries/windows stay separate. Changing an option resets quantity to that option's real minimum; it does not create pricing tiers or preparation-time promises. Regression: `node --test tests/collection-preview.test.mjs`.

- `/help/payment-methods` (also `/jp/help/payment-methods` and `/de/help/payment-methods`) explains Shopify-hosted checkout, region-dependent payment options, incomplete/unclear payments and the existing contact/refund-policy paths. The help registry supplies support/menu links and the indexable sitemap source; the footer also links directly. It does not assert specific payment providers or refund timelines. Regression: `node --test tests/footer-direct-links.test.mjs tests/header-destinations.test.mjs tests/sitemaps.test.mjs`.

- New Arrivals is deferred by the merchant as of 2026-11-30; future releases will use a dedicated `new-arrival` tag and collection.
- `/wholesale` links to the general wholesale inquiry form and to product browsing for SKU-specific quotes. The footer refund link opens the existing store policy, with a temporary help fallback only when the Storefront API explicitly reports no refund policy.

配送与帮助导航复用 `/support`：配送政策、包裹追踪、退款正文及现有帮助页面提供直接链接；页脚联系入口指向站内表单，品牌栏保留邮箱。对应渲染回归见 `tests/footer-direct-links.test.mjs`，sitemap 资格见 `tests/sitemaps.test.mjs`。 Support/FAQ 的政策链接通过 `usePolicyReturnFocus` 在返回原历史项时恢复焦点及问答展开态；普通进入不抢焦点。回归见 `tests/policy-return-focus.test.mjs`。 搜索无结果时提供同语言分类浏览与站内联系入口，空态内仅在存在筛选条件时提供清除筛选。

- Product gallery and More images expose `Download Images` links to the current product in the same-language `/downloads?handle=...` page. Navigation does not save a list entry or start a file download. Regression: `node --test tests/product-image-download.test.mjs`.
- Search quick terms and search-page guidance use the existing Japanese/German translations; visible terms match the actual query parameters. `tests/global-search-dialog.test.mjs` covers the real search component's modal wiring, native Escape default and translated destinations; it does not replace browser focus/keyboard checks. `tests/image-tools.test.mjs` covers actual route loaders with mocked Storefront data and the installed schema, not image-recognition quality or completed downloads.

- Image lookup loaders distinguish resolved GraphQL errors from legitimate empty or unavailable catalog data; incomplete responses are not presented as successful image lists. Image-search pagination keeps prior matches on a failed later batch and retries the failed cursor only on request. `tests/image-search-state.test.mjs` controls transport/decoding while exercising actual route state and handlers; real recognition quality and completed file downloads remain separate browser checks.

- The complete cart accepts direct whole-quantity edits and the existing step controls, using the actual variant quantity rule and the store's 9999-unit cap. Enter/blur do not submit the same edit twice; pending or uncertain updates require checking the cart rather than automatically retrying. The cart action validates current cart membership/rules and accepts only line IDs and quantities. Desktop complete-cart titles open a safe new tab; mobile titles and drawer lines keep same-tab navigation. Regression: `node --test tests/cart-quantity.test.mjs`.

## Checks

```sh
npm run lint
node --test tests/*.test.mjs
npm run codegen
npm run build
node scripts/check-collection-filters.mjs
node scripts/audit-source-exposure.mjs --built
```

The source-exposure audit is a release gate for application sources and compiled assets. Never import operational scripts or private sourcing records into browser bundles. The full scaffold lint configuration can also be run with `npm run lint`.

The unused starter `ProductImage` and `MockShopNotice` components and the notice's exclusive CSS were removed on 2026-11-17. Application routing uses `react-router` directly; `react-router-dom`, `eslint-plugin-jest`, and the direct `graphql-tag` declaration are no longer needed. GraphQL tooling still installs `graphql-tag` transitively. Dormant consent code and development catalog previews remain available.

The bulk-purchase regression test also renders the real Hydrogen optimistic cart against the variant response, covering both a first/empty cart and an existing cart. The variant endpoint must include `selectedOptions { name value }` so pending new lines retain their labels and variant links before Shopify responds.

## Deploy to Shopify Oxygen

Configure the matching store/environment using Shopify CLI and merchant-owned credentials. The production environment is mapped to the `main` branch. Pushing this repository alone does not configure automatic Oxygen deployment.

```sh
node_modules/.bin/shopify.cmd hydrogen deploy --env production --no-json-output
```

Catalog preview data (`app/data/catalog-preview.json`, `app/data/navigation-preview.json`) is loaded only by `npm run dev` with `PUBLIC_CATALOG_PREVIEW=true` on localhost; production builds do not contain it.

Translations live in `app/locales/messages.json`. Server rendering and tests read the full table. The Vite plugin in `vite.config.js` serves the browser one dictionary per language (`virtual:seine-locale/ja`, `virtual:seine-locale/de`); English pages load none, and `app/entry.client.jsx` loads the current language before hydration.

The production environment requires the variables listed in `.env.example`; set `PUBLIC_SITE_URL=https://www.seineshop.com`, `PUBLIC_INDEXABLE=true`, `PUBLIC_JOURNAL_INDEXABLE=true`, and `PUBLIC_CATALOG_PREVIEW=false` only for the intended production environment. Verify the public domain after publishing; propagation can lag deployment completion.

## Project map

- `app/components/`: shared storefront, cart, product, search, blog and localization UI.
- `app/routes/`: page routes, cart actions, checkout, localization, sitemap and robots endpoints.
- `app/lib/`: Shopify context, market/cart logic, SEO, catalog filters and data helpers.
- `apps/dropshipping/seine-shop-dropshipping-dev/`: independent, test-only Shopify application and server-side draft importer; not part of the storefront bundle.
- `app/styles/`: shared layout, green visual theme, mobile, cart, search and editorial styles.
- `app/locales/`: English-keyed Japanese/German translations; localized URLs use `/jp/` and `/de/`.
- `app/data/`: editorial/navigation content and sanitized development-preview catalog data.
- `public/images/`: product fallback artwork and payment icons.
- `tests/`: checkout, markets, locale, SEO, sitemap and wholesale behavior checks.
- `scripts/`: release audits and collection filter verification.

The product photo and business inquiry dialogs share `app/lib/use-modal-dialog.js`. It opens native modal dialogs, focuses the close button only when opened, wraps Tab/Shift+Tab within the dialog, and restores focus to the trigger on close. Business inquiries use native backdrop dismissal where supported, with a fallback for older browsers.

## Shopify configuration

- Customer accounts use Shopify's email-code login and Customer Account API. `/account/profile` shows the authenticated email and current marketing state, saves names with a verified readback, and offers explicit subscribe/unsubscribe actions. Login and profile updates do not opt a customer into marketing. Pending confirmation is shown separately; uncertain writes require a refresh before retrying. Profile and address submissions enforce the storefront origin, and account responses are private/no-store/noindex.
- Signed-in saved-cart checkout refreshes Shopify buyer identity from the server session and uses the resulting checkout URL; failed attachment prevents a silent guest checkout. Buy now uses Hydrogen's built-in session identity. Orders remain native Shopify checkout records, while B2B inquiries create separate draft orders. Real customer/profile/marketing and paid-order acceptance evidence is tracked in [customer account QA](docs/qa/2026-11-17-customer-account.md); code checks do not establish a completed payment.

- Prices and currency conversions come from Shopify Markets. Base currency is USD; country selection updates cart buyer identity before refreshing prices.
- Search uses Storefront predictive search and product filters configured in Search & Discovery. Selecting a category in the header limits text search to members of that Shopify collection.
- Header merchandise sections use the fixed collection handles in [`app/data/catalog-sections.js`](app/data/catalog-sections.js). If a section has no products, the URL still opens with an empty state and is excluded from the sitemap. To populate a section, publish a collection with the matching handle to the storefront sales channel and add eligible products. Everyday Carry and Charging Essentials use explicit public-catalog use-case queries; certification and brand collection membership remains curated in Shopify. The homepage certification preview separately rechecks actual public specification labels.
- The header points to independent help pages listed in [`app/data/header-destinations.js`](app/data/header-destinations.js). Public catalog lookup is read-only, `GET /api/catalog?handle=...`. Contact has a server-side sending candidate; actual delivery remains gated on verified sending-domain/private-key setup and real inbox validation (see Contact form sending below). Public coupons are not populated yet.
- Image search compares Storefront thumbnails in batches of 60, with a control to continue through subsequent pages; the uploaded image is neither sent to the server nor persisted. Wishlist saves on the current device and reads current Shopify product information when opened. Neither page is indexed. Uploading a new image resets candidates and comparison counts. Scoped predictive suggestions continue beyond the initial collection page instead of silently truncating the catalog.
- Desktop navigation shows Certified Products and Brand Distributor directly from 1400px; narrower desktop layouts retain the overflow menu. Everyday Carry and Charging Essentials provide scoped search, relevance/price sorting and page-size controls. Retired EU/trending collection and discovery URLs redirect directly to the matching localized selection; only nonempty canonical selection pages enter the sitemap.
- New Arrivals offers publication-date browsing using real Shopify `publishedAt` values, including the latest 30 UTC dates, exact-date filtering and pagination. Brand Distributor builds its category/letter index from actual collection members; empty directories do not invent brands or counts.
- `/downloads` stores a device-local image list independently of favorites; Quick View can save products, and the download page reads actual paginated Shopify images. Download failures are shown explicitly. This utility is private/no-store/noindex and excluded from sitemaps.
- `/account/credits` reads paginated native Shopify store-credit accounts in their actual currencies. It is not a loyalty-points system; unavailable permissions or responses do not appear as a zero balance. The Customer Account integration requires only `customer_read_store_credit_accounts` for balances, not transaction-history access. Real-account acceptance on the temporary HTTPS candidate verified the authenticated empty state; non-zero balances and redemption remain untested.
- Local acceptance and remaining business dependencies: [header navigation QA](docs/qa/2026-11-25-header-navigation.md).
- Public product specifications use `custom.technical_specifications` JSON. Private sourcing/procurement records must remain inaccessible to the Storefront API.
- Product details, Quick View and Bulk Buy share actual Shopify quantity rules, complete same-currency quantity-price breaks and exact decimal totals. The merchant approved using the saved private SKU tiers for automatic volume discounts on 2026-12-15; that backend mapping and checkout execution are still pending account verification. Do not expose the sourcing record or present unconfigured tiers as active discounts. Wholesale/OEM/ODM inquiries remain a separate Sectionly workflow with an email fallback for `hello@seineshop.com`.
- The product option area and shared collection cards include **Bulk Buy** for selecting several variants in one cart action. Cards show it only for multiple distinct variants with at least one purchasable option; desktop loads on intent, touchscreens load only visible cards. `app/lib/product-variants.server.js` reads public, localized variant data in pages of 50 without Sectionly credentials; `app/lib/bulk-buy.js` validates actual option minimum/increment/maximum quantities and at most 250 distinct lines and strips client pricing before Shopify. The modal is portaled to the document body to avoid nested collection filter forms; its focus listeners attach after hydration. Stock warnings or an uncertain response direct the buyer to review the cart before retrying. Run `node --test tests/bulk-buy.test.mjs tests/checkout.test.mjs` for purchase validation checks.
- **Estimate shipping** below the wholesale purchase buttons estimates the current SKU/quantity using Shopify's configured fixed delivery rates. `app/lib/shipping-quote.server.js` creates a separate estimate cart, validates the returned quantity, and returns only delivery names/descriptions/costs. It never changes the shopper's saved cart or creates an order. `/api/shipping-quote` and localized equivalents use private/no-store/noindex responses and CSRF protection; addresses stay in POST bodies and component memory. The form lists supported Shopify markets and region selectors from `app/lib/shipping-regions.js`. No new credentials are required. Run `node --test tests/shipping-quote.test.mjs` for privacy, validation, stock and error handling. Estimates cover this item only; carrier-calculated rates and delivery-date guarantees are outside the current integration.
- Checkout is Shopify-hosted. Payment availability and shipping/taxes are determined at checkout.
- Checkout failures and prolonged requests have a shared diagnostic ID. Read [Checkout diagnostics](#checkout-diagnostics) before investigating checkout/navigation failures; this is operational diagnosis, separate from ecommerce analytics.
- GA4 retains the existing shared-head initialization and measurement ID `G-BKLZMJ9EP7` for the current release candidate, as requested by the merchant.

## Checkout diagnostics

Local candidate, 2026-12-09. `CheckoutForm` creates a fresh random ID for each explicit submission and posts it in `_diagnosticId`. Server-rendered/no-JS submissions generate an ID on the server. Failed action responses expose `diagnosticId` and `X-Checkout-Diagnostic`; the form, failed review loader and active-checkout route error page display the ID in English, Japanese or German.

The server writes JSON lines with `kind: checkout_diagnostic` to Oxygen runtime logs. Browser reports go to the same-origin `/api/checkout-diagnostics` resource endpoint, which validates origin, JSON, a 1 KiB limit, a finite event vocabulary and a bounded per-worker quota (120/minute, 8/attempt). This quota is best-effort and is not a distributed abuse-prevention service. Browser events are auxiliary observations, not trusted transaction outcomes. No new credentials, database, analytics vendor or dependency is required.

When investigating, collect the diagnostic ID, approximate time/timezone and affected language/device. Open the relevant Hydrogen deployment's runtime logs and locate that ID and `checkout_diagnostic`; use the deployment identity and platform request ID when available. For a private local log export, `rg --fixed-strings '<diagnostic-id>' <log-file>` finds the matching lines. Keep exports in ignored `.cache/`, never `public/` or Git. Log access and retention depend on Oxygen; this implementation does not provision permanent storage, log drains or automatic alerts. Verify production ingestion after deployment rather than assuming a queued beacon was received. Official platform reference: [Oxygen runtime logs and log drains](https://shopify.dev/docs/storefronts/headless/legacy/hydrogen/logging).

| Record | Interpretation |
| --- | --- |
| `source: browser`, `submit` | This tab started a submission; not proof that the action arrived. |
| `source: server`, `received` / `stage` | The action arrived or entered a named stage: validation, cart creation/read, review quantities/note/packaging/readback, buyer identity or analytics attributes. |
| `failed` / `response_failed` | A stage failed or an action returned an error. Known error class, HTTP status, transport code and allowlisted Shopify codes are included when available. Raw exception text/stack is deliberately omitted. |
| `nonblocking_failure` | Optional analytics attributes failed; checkout remains available. |
| `redirect_prepared`, `review_redirect` / `hosted_redirect` | The server prepared a redirect to Order info / hosted checkout. This does not establish that the browser arrived, paid or placed an order. |
| `waiting` | The page was still waiting after 20 seconds. The button remains locked; no automatic mutation retry occurs. |
| `runtime_error` / `unhandled_rejection` / `route_error` / `render_error` | An error was observed during the active submission window; investigate alongside server stages rather than assuming every JavaScript error caused abandonment. |
| `returned` | The browser restored the page from its back/forward cache. The suspended checkout form is reset. |

Only an anonymous per-attempt ID, fixed event/flow/stage, locale, timestamps, elapsed time and allowlisted error categories are recorded. Notes, email, addresses, customer/cart IDs, payment data, complete URLs, checkout tokens and raw payloads are not part of diagnostic messages. Browser correlation uses tab memory/sessionStorage for at most five minutes; failures of storage, beacon, fetch or the log sink cannot block checkout. Global listeners are scoped to that active attempt, not all browsing. Clarity exclusions and analytics consent behavior remain independent. Shopify/Shop pages run on another origin; their detailed failures still require platform evidence. Offline reports can be lost and missing records alone do not prove customer intent.

Run `node --test tests/checkout-diagnostics.test.mjs tests/checkout.test.mjs tests/order-review.test.mjs tests/cart-navigation.test.mjs tests/analytics-consent.test.mjs`. Browser acceptance and deployment status are maintained in the existing [navigation/checkout QA](docs/qa/2026-11-25-header-navigation.md). `/api/checkout-diagnostics` returns private/no-store/noindex responses and stays out of all sitemaps.

## GA4 ecommerce — local candidate (2026-11-17)

The six-event plan is approved. Existing shared-head GA4 initialization remains on `G-BKLZMJ9EP7`; GA4 generates `session_start` automatically. `CommerceAnalytics`/`ProductCommerceView` send `view_item` and successful `add_to_cart` events under Shopify's current analytics permission. Server snapshots provide actual added quantities and Shopify prices, covering regular/sticky/sample and bulk additions. Incomplete carts over 250 lines or failed analytics reads do not invent events or block purchasing. Additions over 200 items are split into GA4-sized events.

`CheckoutForm` collects anonymous GA client/session IDs with a 250ms limit. Buy now and saved-cart checkout pass only validated identifiers in Shopify cart attributes, preserving other attributes and the shopper's saved-cart cookie. Declined tracking clears old analytics attributes on a successful update. No contacts, addresses, checkout tokens or payment details enter event payloads. External-checkout back navigation resets suspended fetchers; checkout stays disabled while cart updates are pending.

`scripts/ga4-checkout-pixel.js` is the exact custom-pixel source for Shopify **Settings → Customer events**, with literal subscriptions required by Shopify's event discovery. It maps `checkout_started` → `begin_checkout`, `payment_info_submitted` → `add_payment_info`, and `checkout_completed` → `purchase`. These events are owned by checkout, not storefront clicks. The existing **Seine Shop GA4 Checkout** draft (custom pixel `174522627`) is saved and **not connected**; its required permission is Analytics only. After separately approved activation, verify using Shopify Pixel Helper and the correct GA4 stream. Do not also enable a second Google integration that sends the same events to this measurement ID.

The pixel reuses fresh anonymous session context, skips forced session reuse after 30 minutes, and deduplicates purchases by Shopify order ID (up to 100 locally remembered events/90 days plus GA4 transaction dedup). Revenue uses discounted merchandise value; shipping and tax are separate. Shopify checkout completion does not prove settlement or fulfillment. Checkout events follow GA4's 200-item limit: orders above that size retain one transaction/full value and report the first 200 line items. Do not split one purchase into fake transactions. Browser tracking remains subject to consent, blockers, interrupted navigation and the thank-you page loading; this is not webhook-backed revenue reconciliation.

Run `node --test tests/ga4-commerce.test.mjs tests/ga4-checkout-pixel.test.mjs tests/checkout.test.mjs` for regressions. `node scripts/preview-ga4-pixel.mjs` starts an internal browser harness only at `http://127.0.0.1:3010/`: synthetic Shopify callbacks execute the original pixel; a local tag receiver replaces Google transport. It creates no orders, sends no Google hits, writes no files, and retains only in-memory event receipts. Stop it after QA; do not expose it publicly. See [the approved analytics plan](docs/plans/2026-11-03-analytics-consent-fix.md#ga4-六事件补齐2026-11-17已确认方案) and [current verification](docs/qa/2026-11-03-analytics-consent.md#ga4-六事件本地候选验收2026-11-17).

No production pixel activation, source push, production deployment, real payment or production GA4 revenue acceptance is included in this local candidate.

## GA4 lead events (2026-12-17)

`generate_lead` is sent by the browser only after the server confirms a submission: `/api/contact` returns `accepted`, or `/api/business-inquiry` returns an `inquiryId`. Parameters are limited to `form_type`, `form_id` and `page_path`; no contact details, message text, query string or inquiry ID is sent. Feedback and existing-order messages are not leads. Hosts other than `www.seineshop.com` / `seineshop.com` add `traffic_type=internal` and `debug_mode=true`. The same submission reference is counted once. `app/lib/ga4-lead.js` defines the vocabulary. Run `node --test tests/ga4-lead.test.mjs` and `node scripts/ga4-lead-mp-debug.mjs` (validation endpoint only, no ingestion). The purchase-path audit and morning-report metrics are in [GA4 orders and leads QA](docs/qa/2026-12-17-ga4-orders-leads.md).

## Analytics consent

### Clarity and server delivery candidate (2026-11-17)

The merchant's Clarity project is **Seine Shop**, public installation ID `zey8gxj9j0`. `PUBLIC_CLARITY_ENABLED=true` enables the consent-controlled loader after approved configuration. It is off by default. Public storefront routes only, advertising storage denied, targeted masking from the initial HTML (every visible input, textarea and select, plus inquiry, review, contact, shipping-estimate, tracking, cart-summary, account and dropshipping areas carry `data-clarity-mask="true"`; body copy stays readable, YICH-747), global privacy control respected, explicit stop on refusal/private navigation. Unknown or sensitive query parameters prevent collection. The script is integrated directly into Hydrogen; installing it in the Shopify theme or an empty GTM container would not cover this headless storefront. Clarity dashboard/API tokens are not required for installation.

GA4 server delivery is also off by default. These are configuration names, not populated credentials; do not modify real environment files or create platform definitions without the merchant's specific approval:

- `GA4_SERVER_ENABLED=true` and server-only `GA4_API_SECRET` enable successful `add_to_cart` delivery through Measurement Protocol. Actual Shopify quantities/prices are reused. Valid anonymous client/session identity is required; otherwise the current browser sender remains responsible. A server-owned event is never also sent by the browser, including when delivery is uncertain.
- `GA4_SERVER_PURCHASE_ENABLED=true`, `GA4_WEBHOOK_SECRET`, and a dedicated own-organization app's `GA4_ADMIN_CLIENT_ID` / `GA4_ADMIN_CLIENT_SECRET` enable purchase processing. Client-credentials access tokens are cached in memory and refreshed before expiration. A separately managed `GA4_ADMIN_ACCESS_TOKEN` is supported when its renewal is managed externally. Keep these credentials on the server; do not reuse the test-store dropshipping app. Required access is `read_orders`, `write_orders` (order ledger) and `read_products` (variant references), subject to actual platform approval.
- Prepare the ORDER JSON definition `seine_analytics.ga4_purchase`, storefront access `NONE`, before enabling. Runtime refuses to create an implicit definition. Ledger records contain only anonymous analytics context, consent receipt, delivery status and time. CAS claims prevent concurrent sends. States `sending` / `uncertain` require reconciliation; no blind retries after an unknown Google response. GA4 `transaction_id` is the stable Shopify order ID. HTTP 2xx is acceptance, not verified ingestion.
- Register the `orders/paid` HTTPS notification at `https://www.seineshop.com/api/ga4-orders-paid` with the exact signing secret for that subscription. Raw-body HMAC, shop and topic must all match. The notification supplies only the order identifier; current prices/paid status are read through authenticated Admin 2026-04 queries validated with Shopify AI Toolkit. The storefront codegen targets the separate Storefront API schema; Admin operations remain plain strings validated against their own schema.
- Update the existing unconnected checkout pixel using `scripts/ga4-checkout-pixel.js`. Checkout attributes contain a time-limited server-signed anonymous proof when server purchase configuration is ready. At checkout completion the allowed pixel submits only order ID, proof and consent to `/api/ga4-checkout`. Server checks the proof against that actual order, then sends only once it is paid. Either the consent receipt or paid notification can arrive first. No final allowed receipt means no purchase send, even if a webhook arrives. Browsers that block the receipt can therefore still cause undercounting; this is not a consent bypass or a guarantee against blockers.

Amounts use presentment currency, allocated discounts and separate tax/shipping, including tax-inclusive orders. Test/cancelled/unpaid orders, deleted variants, incomplete line pages and unreconciled totals do not generate invented revenue. GA4 retains a transaction's full value and the first 200 item rows. Analytics failures never retry purchasing or block checkout. A failed cart-attribute update can lose attribution; an old proof can expire and suppress a purchase rather than inventing a new identity. Neither private API endpoint belongs in sitemap. No production activation or real GA4 ingestion is claimed by this candidate.

Run `node --test tests/ga4-server.test.mjs tests/clarity-consent.test.mjs tests/ga4-checkout-pixel.test.mjs tests/ga4-commerce.test.mjs` plus the normal release checks. See [the updated plan](docs/plans/2026-11-03-analytics-consent-fix.md) and [analytics QA](docs/qa/2026-11-03-analytics-consent.md) for configuration and integration gaps.

GA4 is consent-gated (YICH-740, pia 2026-12-17). The root enables Shopify's privacy banner (`withPrivacyBanner: true`) and renders `ConsentAnalytics`; the footer renders `CookiePreferences` so visitors can reopen and withdraw their choice. `app/lib/google-analytics-consent.js` sets Consent Mode v2 defaults to denied and requests the Google tag only after Shopify reports that analytics is allowed. Granting sends `config` (and its `page_view`); a later re-grant sends `page_view`; withdrawal sets the GA opt-out flag and a denied consent update. The document head no longer hard-codes the GA tag or measurement ID.

Which visitors see the banner is decided by the Shopify admin Customer Privacy region settings, not by code. Regions that do not require consent are treated as allowed by Shopify, so GA collects normally there. `node --test tests/analytics-consent.test.mjs` covers the helper; browser checks are recorded in the YICH-740 PR.

See [RELEASE-NOTES.md](RELEASE-NOTES.md) for the complete iteration summary and validation record.

## Browser catalog import tools

These local tools prepare and audit authorized Shopify catalog imports; they do not send API mutations. Browser capture uses the active browser tool session and rendered DOM only. No TVCMALL API key is needed.

- `scripts/tvcmall-browser-capture.mjs`: capture a listing product and its visible SKU options with `captureGroup(tab, root, listingItem, index)`. Save successful group records to `groups.json`; raw records go to `products/<SKU>.json`. A group is complete only when every displayed option has a verified SKU record.
- `scripts/prepare-tvcmall-import.py`: prepare ProductSet JSONL from complete groups. Requires `groups.json`, `products/`, `shopify-existing-1.json`; also reads the baseline `shopify-all-skus.jsonl`, completed `imported-products.json`, and reviewed `handle-qualifiers.json` when present. Existing SKUs/handles are excluded. Outputs `<name>.jsonl` and `<name>-review.json`; inspect rejections before authorized writes.
- `scripts/audit-tvcmall-import.py`: compare a fresh Shopify `final-catalog-audit.jsonl` readback with captures. Checks complete SKU membership, uniqueness, ordinary prices, private source URLs/tier prices, ready variant images and three configured publication channels. When `snapshot-audit.jsonl` exists, also reconstructs private snapshot parts and compares every raw SKU record. Outputs `final-audit-summary.json`, exits nonzero on differences. The audit query shape is documented in the task QA record.

```sh
python3 scripts/prepare-tvcmall-import.py --root .cache/catalog/iphone-duo-2026-11-11 --output next-batch
python3 scripts/audit-tvcmall-import.py --root .cache/catalog/iphone-duo-2026-11-11
node --test tests/tvcmall-import.test.mjs
```

This batch uses the user's explicit ×1 ordinary USD price instruction. Wholesale intervals, MOQ, source URLs and complete raw parameter records remain private. Large snapshots are split below 120,000 UTF-8 bytes into `custom.source_snapshot_part_01` onward, with a manifest in `custom.source_snapshot`; define every part as Product/json with Storefront NONE before writing. Never truncate source records to fit a field. Reconcile successful API results before preparing another batch, retain existing handles, and verify images/prices before publication. Generated data and credentials remain ignored under `.cache/` and existing local CLI configuration.

## Storefront SEO checks

PageLayout owns the main landmark. Keep drawers after the footer and use their drawer-content class for layout. Product search copy comes from the localized Storefront response. Preserve valid editorial SEO fields, use full product names to recover truncated imports and never infer a missing translation from the route prefix. The localized homepages share one Organization and WebSite identity.

Run `node --test tests/seo.test.mjs tests/site-seo-render.test.mjs tests/sitemaps.test.mjs` for head and sitemap changes. Check the mobile menu and its keyboard focus, compare server HTML with a clean browser session, and verify the production origin separately. See the [sample and scoring criteria](docs/qa/2026-11-12-inventory-seo.md#seo-infra-20261215).

## Public crawler discovery

`/agents.md` provides public agent browsing and inquiry instructions alongside the short `/llms.txt` discovery guide. Both guides share `app/lib/site-guide.js`, stay at root URLs, and retain preview noindex. Markdown uses `text/markdown; charset=utf-8`; text guides use `text/plain; charset=utf-8`. These discovery resources are excluded from page sitemaps and never serve repository instructions. See the [SEO QA record](docs/qa/2026-11-12-inventory-seo.md).

On case-insensitive macOS, Vite's development static middleware can resolve `/agents.md` to repository `AGENTS.md` before the app route. Validate this resource using the built Oxygen runtime, and never expose the development server. The production resource loader was verified separately; deployment still requires live HTTP-header and multilingual-display checks.

`/llms.txt` is an optional plain-text guide to public shopping, support and sitemap URLs. It is not a Google requirement, an inventory feed, or a guarantee of AI inclusion. Its loader uses the same production-origin gate as SEO resources and returns UTF-8 with noindex on previews. Do not publish repository AGENTS.md, source snapshots, procurement data or credentials in this resource.

Collection JSON-LD describes the products rendered on the current page, with localized links and a self-canonical pagination URL. Product breadcrumbs match the visible navigation. Validate these with `node --test tests/seo.test.mjs tests/site-guide.test.mjs`, then build and inspect the actual HTML, sitemap and crawler responses before deployment.

Error responses and missing root SEO settings render a title and `noindex` without canonical, language alternates, sharing URLs or content schema. `node --test tests/site-seo-render.test.mjs` renders the actual head through React Router to cover root/child loader errors and healthy localized pages; its ignored bundle is retained in `.cache/`.

### 完整 SKU 参数与详情图库

发布前运行 `node scripts/audit-source-exposure.mjs --built`，检查前台源码、公开资源及构建产物中的来源品牌；检查忽略大小写，并覆盖空格、连字符、点、下划线和全角变体。公开品牌替换统一使用 Seineshop，真实货源链接仅保存在后台私有记录中。

`ProductGallery` 保留全部 Shopify 图片、按 SKU 文件名切换橱窗图，并单独展示详情说明图。商品路由连续读取图片分页；规格优先读取 `PRODUCTVARIANT custom.technical_specifications`（JSON、PUBLIC_READ），回退到商品字段。`PRODUCT custom.source_scene_images`（JSON、Storefront NONE）只保存原始来源与图片核查记录，不进入前台。来源商家的经销授权书仅保存在内部记录中。

- `captureDetailImages(tab, item)` 位于 `scripts/tvcmall-browser-capture.mjs`，由已授权的浏览器工具调用，等待真实图片 `src` 替换占位图后读取；不使用仍可能指向占位图的 `currentSrc`。
- `python3 scripts/prepare-variant-specifications.py --inventory <inventory.jsonl> --captures <products-directory> --output <metafields.jsonl>`：从逐 SKU 采集证据准备公开参数，不发起写入。
- `python3 scripts/prepare-detail-images.py --catalog <admin-catalog.jsonl> --groups <groups.json> --scenes <scene-images.jsonl> --output <existing-output-directory>`：准备新增媒体及私有来源元字段的 JSONL，校验来源、去重及媒体数量上限，不发起写入。输出目录沿用被忽略的 `.cache/catalog/`。

集合分类浏览从真实集合连续读取商品后筛选并分页，避免未配置商品类型筛选或搜索索引延迟造成漏项；关键词搜索使用限定集合标签的 Shopify 搜索。分页与图片分组选用 `node --test tests/product-gallery.test.mjs` 验证。

### Shipment tracking

`/page/order-tracking` (also `/jp/page/order-tracking` and `/de/page/order-tracking`) embeds the official 17TRACK single-number widget after customer submission. `app/lib/tracking.js` validates a single identifier, shares a lazy script load with a 15-second timeout/retry, and generates the external fallback URL. No API key is needed. Tracking numbers remain in component memory and the provider iframe, not storefront URL parameters or custom analytics events. The provider owns tracking data, availability, branding and any widget advertising; this is not a custom tracking API integration. The CSP permits only the official script and iframe origins in addition to existing Shopify origins, including when arriving by client navigation.

Official integration: https://www.17track.net/en/widget. Hydrogen CSP guidance: https://shopify.dev/docs/storefronts/headless/legacy/hydrogen/content-security-policy.

## Shopify market availability

Country and currency choices come from Shopify `localization.availableCountries`, read without shared caching once per request. The request context, selector and shipping estimate reuse that result; submissions validate the country before changing buyer identity, saving a preference or creating an estimate cart. An old country preference falls back to Shopify's available default after that market closes. Language paths remain English, Japanese and German. Opening a market still requires a verified fulfillment plan; available countries do not prove carrier coverage.

Regression checks: `node --test tests/markets.test.mjs tests/shipping-quote.test.mjs`. No frontend country allowlist or exchange-rate table needs editing when Shopify market availability changes.

## Test-store dropshipping draft import

The CLI-scaffolded application in [apps/dropshipping/seine-shop-dropshipping-dev](apps/dropshipping/seine-shop-dropshipping-dev/README.md) reads explicitly selected public Storefront product fields and imports one DRAFT into the fixed development shop. Product/variant identifiers and mappings are app-owned, with Storefront access disabled. Repeated imports reuse verified IDs instead of overwriting merchant edits. No channel publication, inventory quantities or orders are written.

The root ignored environment requires the separately authorized `DROPSHIP_APP_CLIENT_ID`, `DROPSHIP_APP_CLIENT_SECRET`, `DROPSHIP_TOKEN_ENCRYPTION_KEY`, plus the existing `PUBLIC_STORE_DOMAIN` and server-only `PRIVATE_STOREFRONT_API_TOKEN`. The official server SDK requires the private Storefront token. The development client-credentials grant caches its temporary token in memory; the website workspace encrypts stored connection sessions with purpose-separated AES-GCM keys.

From the repository root, after installing the independent application's locked local dependencies and enabling its development preview/definitions:

```sh
node --env-file=.env apps/dropshipping/seine-shop-dropshipping-dev/src/run-import.mjs b-20a-3-in-1-foldable-wireless-charging-station
# Write one development-store draft only when explicitly authorized:
node --env-file=.env apps/dropshipping/seine-shop-dropshipping-dev/src/run-import.mjs b-20a-3-in-1-foldable-wireless-charging-station --apply
# Read back prices, options, images, zero stock, draft status and private mappings:
node --env-file=.env apps/dropshipping/seine-shop-dropshipping-dev/src/run-import.mjs b-20a-3-in-1-foldable-wireless-charging-station --verify
node --test tests/dropship-import.test.mjs
```

Default output is a read-only plan. Write/verify output contains only IDs, counts, status and stable error codes. `--verify` exits unsuccessfully for changed or incomplete data and never repairs it automatically. Website workspaces, independent-shop OAuth and order/fulfillment synchronization remain unfinished.

## Dropshipping workspace and development service

`/dropshipping` (also `/jp/dropshipping` and `/de/dropshipping`) is private/no-store/noindex and excluded from sitemaps. Enter from a product's Dropshipping mode or the customer account menu. The current product link is carried into the import form. A Seine Shop customer login is required: the server obtains the customer ID from the Customer Account API and ignores browser-supplied tenant IDs or credentials. Login returns are restricted to the workspace and retain the chosen language.

After separately authorizing the configuration, set `DROPSHIP_SERVICE_URL=http://127.0.0.1:3460` locally and start the independent Node service from the repository root:

```sh
node --env-file=.env apps/dropshipping/seine-shop-dropshipping-dev/src/service-server.mjs
node --test tests/dropship*.test.mjs
```

The service binds only to 127.0.0.1, checks its Host header, and accepts signed internal requests with tenant/body/method/path/time/nonce binding. Two app-owned SHOP JSON definitions (`connection_vault`, `order_ledger`) must be present with Storefront NONE. They hold encrypted connections and recoverable task states, updated with Shopify compareDigest CAS. This bounded test registry allows 20 connections and 50 tasks/100 KB per field; capacity or conflicting state stops writes. Nothing is automatically deleted. Explicit retries recheck the unique source ID and reuse existing drafts.

The development connection is limited to the designated test shop. Official OAuth begin/callback and expiring-offline-token refresh code are present, but external customer authorization requires separately approved app distribution, registered HTTPS callbacks, hosting and configuration. It is disabled while these are absent. Local Customer Account authentication requires the official Hydrogen development flow; a temporary public test link requires explicit approval under the project rules. Shopify admin/CLI login does not authenticate a storefront customer.

After explicit approval for a temporary preview, `npm run dev -- --customer-account-push --port 3007` starts the official HTTPS development flow and registers temporary Customer Account callbacks. Stop it when verification ends and verify callback cleanup. `app/lib/development-request.server.js` restores HTTPS metadata only for official preview hosts in development, before session and same-origin validation. Only Vite development builds allow that `https://*.tryhydrogen.dev` preview to use the loopback HTTP bridge; production keeps rejecting both development exceptions. The workspace displays its development-only, unpublished-draft restriction before sign-in as well.

`order-plan.mjs` validates server-read paid order snapshots, stable variant mappings, outstanding quantities and separate supplier payment before warehouse eligibility. Its query and functions are prepared and tested, but not wired to the live service. No order/fulfillment scopes or operations are enabled. Order synchronization, actual procurement, fulfillment/tracking writeback, private inquiry attachments and automatic tier pricing remain unfinished. This code has not been released to production.

## Product reviews and business inquiries

Product pages use Customerssay for published reviews and Sectionly B2B for online quotation requests. The compact rating link sits below the title; the complete review section follows the detail images, with an explicit write-review button and a keyboard-accessible star picker. The primary quote button sits beside the unit price, above quantity tiers. Quote buttons share a dialog that carries the selected variant and quantity, supports additional variants, and reads the app's current MOQ and custom fields. Service type and detailed requirements precede two-column desktop contact fields (single-column on mobile). Name, email, phone/WhatsApp, company and requirements are required. Phone/WhatsApp is checked on both the client and server and stored in the inquiry custom fields; sample link and destination remain optional and are retained in the inquiry note. The app's published Headless API and form script do not document or implement attachment upload; the form provides email instructions for attachments, rather than an upload control that cannot save files.

The server-only implementation is `app/lib/business-tools.server.js`, exposed through `/api/product-reviews` and `/api/business-inquiry` (including localized routes). Configure `CUSTOMERSSAY_SECRET_KEY` and `SECTIONLY_B2B_PRIVATE_KEY` only in an authorized, ignored local environment or separately approved hosting secrets. Never put either key in a public variable. Missing or expired configuration disables online submission and offers the existing email contact. Choose the explicitly authorized expiry for sustained development and provision production credentials separately. Current authorization and expiry are recorded in the internal project state.

Reviews are rendered on the server, with real aggregate ratings merged into the existing Product schema. Empty reviews, unavailable service and missing configuration remain distinct. Photo uploads allow up to six JPG/PNG/WebP/GIF files of 2 MB each; videos and trusted customer identity verification are outside this integration. Public review payloads exclude customer IDs, email addresses and reactions. Signed, expiring image references use a same-origin proxy restricted to app/public-storage hosts; new media hosts must be verified before adding them to the allowlist.

Inquiries validate product/variant ownership and configured fields on the server. An ambiguous retry retains its original payload and idempotency key while the form stays open; reloading or leaving the page does not preserve the draft. Inquiry acceptance is not order confirmation. This implementation preserves retail purchasing; it does not activate B2B price hiding, account pricing or checkout restrictions. Minimal internal QA submissions and unpaid draft readbacks follow the repository's autonomous-testing rules: document their scope, keep test reviews unpublished and avoid real-customer notifications, payment or fulfillment. Credential, permission, production and other restricted changes still require approval.

Run `node --test tests/business-tools.test.mjs` for API contract, validation, CSRF, media ownership and retry checks. Local preview and remaining live checks are documented in [the integration QA](docs/qa/2026-11-13-reviews-b2b-integration.md).

### Product purchase modes — local work in progress

The product summary has Wholesale, Dropshipping and Customization selectors. Wholesale keeps the existing purchase flow; customization shows its steps, the shared inquiry and a one-item sample cart action. Dropshipping currently provides only an inquiry draft and does **not** implement store connection, listing or order synchronization. This is an incomplete local draft, not the requested full system. See the [full flow scope and approval gate](docs/plans/2026-11-13-reviews-b2b-integration.md#三模式完整流程方案). No new credentials, schema, dependencies or production settings were created for this draft.

## Contact form sending

The navigation candidate replaces email-draft preparation on `/help/contact` (also `/jp/help/contact` and `/de/help/contact`) with a same-origin POST to `/api/contact`. The backend uses Resend over HTTPS, a fixed sender `Seine Shop <contact@notify.seineshop.com>` and the existing inbox `hello@seineshop.com`. Visitor email is Reply-To only; no automatic visitor email, inbox-reading access, chat plugin or product requirement is introduced.

After explicit configuration approval, create a **Sending access** key restricted to the verified `notify.seineshop.com` domain and store it only as `CONTACT_RESEND_API_KEY` in ignored local configuration / Oxygen private environment settings. Do not use a full-access key. Actual DNS records must be reviewed before applying; retain the existing Feishu MX records at the root domain. Click/open tracking and inbound email are not required. No SMTP or Node-only dependency is needed by Oxygen.

Without the key the endpoint returns private/no-store 503 and the page explains that sending is unavailable; it never simulates success. The UI preserves inputs on failure, stops double-click sends and retains the same idempotency key when retrying unchanged content. Resend idempotency expires after 24 hours; this is not a permanent message database or a delivery guarantee. Same-origin/session checks, size/field limits, honeypot and bounded per-worker rate protection apply; the latter is not distributed anti-abuse protection.

Run `node --test tests/contact.test.mjs` plus the normal frontend checks. Real acceptance requires an Internal QA submission through the browser, provider acceptance and actual fixed-inbox receipt. Mock tests alone do not establish delivery. Current configuration and live verification are recorded in [navigation QA](docs/qa/2026-11-25-header-navigation.md).

Primary integration references: [Resend email API](https://resend.com/docs/api-reference/emails/send-email), [idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys), [API key permissions](https://resend.com/docs/dashboard/api-keys/introduction).

### Search cards and category landings

Search product results reuse the shared collection cards and on-demand preview data, including option-aware Quick View, quantity controls, and cart actions. Product-detail URLs retain search tracking and merge the currently selected options; articles/pages, filters, sort and pagination remain independent. Navigation category landings reuse the existing published category/series registry, without aggregating or assigning Shopify products. An unfiltered empty collection links to browsing rather than offering a no-op clear action. Regression: `node --test tests/search-product-cards.test.mjs tests/collection-category-navigation.test.mjs tests/collection-preview.test.mjs`.

### Read-only parent collection membership audit

`node scripts/audit-parent-collection-members.mjs` reads the fixed public Seine Shop Storefront `2026-04` endpoint without credentials or `.env`. It fully paginates the live series registered in `collection-navigation`, deduplicates by Product ID, reports overlaps and comparisons with publicly readable Apple/iPhone parent collections, and records whether optional public classification evidence is readable. It never calls Admin APIs or changes products, collection members, publication channels or prices. The API-default publication/market context is recorded and must not be assumed equivalent to Hydrogen's context.

Reports are private, Git-ignored `.cache/parent-collection-members/audit-<UTC timestamp>.json` files, not storefront resources. A nonzero exit or `complete: false` means the observed scope is incomplete; partial counts are not a full inventory. Even complete output means only the registered-series union, **not all Apple/iPhone products**, and is not approval to create/publish collections. Review membership and obtain separate write authorization first. No historical reports are overwritten or automatically deleted. Regression: `node --test tests/parent-collection-members.test.mjs`.

### Cart link and drawer navigation regressions

`node --test tests/cart-navigation.test.mjs tests/collection-preview.test.mjs` verifies real mini-cart line option URLs, localized full-cart drawer links and shipping/tax notes, and Quick View detail exits that open a new tab while preserving selected options and search tracking. Ordinary product-card and cart-line links retain their existing opening behavior.

### Product detail wishlist

Product details share the existing handle-based, device-local wishlist with collection/search cards, the header count and `/wishlist`. The native toggle keeps a stable accessible name, exposes pressed state and a separate localized status, and does not add a backend or cross-device account sync. Variant changes preserve product membership. Regression: `node --test tests/product-wishlist.test.mjs tests/cart-navigation.test.mjs`.

## Blog category navigation (local candidate, 2026-12-02)

- 博客分类树归属 `app/data/blog-navigation.js`；文章只按已审核的真实文章身份归类，不写 Shopify 后台标签或虚构文章。Latest 与6个主分类、22个子分类共用响应式博客导航：主分类下拉、自动收入“…”的剩余分类与侧向子菜单；搜索只筛选真实已发表文章。首页 `/blog/`，主／子分类 `/blog/:category/`、`/blog/:category/:subcategory/`，文章 `/blog/:category/:article`，主题 `/blog/tag/:tag`；旧地址直接301。仅本地候选，生产待发布。
- `app/lib/blog-paths.js` 统一规范路径与审核后的文章身份映射；`app/lib/blog-categories.js` 统一真实文章分页读取、分类／搜索过滤。空分类及搜索 noindex、不进入 sitemap，读取失败返回503。现有保护壳指南归 Product Trend → Top Picks & Recommendations；首单清单归 Business Thrive → How To Series；未审核的其他 Shopify 文章保留原地址。
- `react-router.config.js` 开启 `v8_trailingSlashAwareDataRequests`，保留分类页末尾 `/`，避免客户端数据请求的301循环及SSR canonical丢失斜杠。验证包含真实点击、三语旧址跳转、初始HTML及地图：`node --test tests/blog-categories.test.mjs tests/journal-routes.test.mjs tests/shopify-blog.test.mjs tests/sitemaps.test.mjs`。
- 已通过且未受本次修改影响的购物链路不重复人工测试；本轮仅验证博客分类、正文返回、多语言、SEO 与相关自动测试。

- 集合父子导航由 `app/lib/collection-hierarchy.js` 从现有分类树、已发布系列 family 和机型子类推导；`CollectionBreadcrumbs` 与集合 JSON-LD 复用该父链。它只描述导航归属，不代表父集合商品成员已补齐。Pro Max/Duo 的子类入口只取当前 Shopify 返回的真实 facet，不凭名称造集合。

## 下单前核对

商品 Buy now 与购物车结账先进入私有 `/order-review`（英／日／德）：SKU／数量／公开重量、订单备注、包装去标识请求及批量 SKU 追加，保存并读回后进入 Shopify 托管结账。Buy now 使用独立 session 购物车映射，保留原购物车；最多保留最近三个直接购买核对上下文。批量输入每行 `SKU, quantity`，最多20行，仅接受唯一精确公开 SKU，不读取内部来源字段或浏览器报价。包装请求需确认；运费、税费与支付方式以实际 Shopify checkout 为准。测试：`node --test tests/order-review.test.mjs tests/checkout.test.mjs tests/sitemaps.test.mjs`。本地实现不代表已发布。


Shared collection cards use five columns above 1440px, four above 1240px, three on smaller desktops and two on phones. Quantity, add-to-cart and Bulk Buy share one row. Column-aware responsive images reduce overfetching. Hover and Quick View share in-flight reads; loaded cards open without another read, while later visits read current data. Reads time out after 15 seconds. Regression: `node --test tests/collection-preview.test.mjs`. Visual and image-byte evidence is recorded in the 2026-12-11 section of `docs/qa/2026-11-25-header-navigation.md`.

## Bulk Buy drawer

The shared card and product-page entry opens a 660px right-side purchase panel and a centered 500px image preview, sliding together over 300ms. Hovering or selecting a variant updates its preview (up to six images with arrows and a counter), item number and price tiers. The panel includes per-option quantities, Modify All, item-number copying, existing cart counts and actual published lead time when available. Card option thumbnails wrap onto as many rows as needed. Only complete same-currency Shopify quantity-price breaks are displayed; products without breaks retain their real base price. The approved next step is to connect the saved private SKU tiers to automatic cart/checkout pricing. This is not enabled yet; it requires current backend capability verification, a compatible pricing mechanism and boundary-quantity acceptance. Displaying those records as active discounts before that would be incorrect. Quantity minimums, increments, limits, pagination and uncertain cart responses retain the existing safeguards. Regression: `node --test tests/bulk-buy.test.mjs tests/collection-preview.test.mjs`.

### 替代商品检查

按[采集规范](docs/rules/catalog.md#替代款只读筛选)，用 Node.js 运行 `node scripts/check-replacement.mjs`，从标准输入读取一个受限 JSON 对象，不使用中转文件。结构和虚构示例见 [测试](tests/check-replacement.test.mjs)。每个对象对应一个旧商品和一个候选 SPU，original 为旧规格，variants 为候选规格，sources 为去重供应链接。证据标记只能来自实际复核，未知留空。程序不访问商店，不验证证书真伪或自动翻译，不输出原始输入。退出码 0 表示通过规则待人工审核，1 表示存在缺口，2 表示输入无效。运行 `node --test tests/check-replacement.test.mjs` 回归。

### 商品变体单层网址

按[商品 URL 规范](docs/rules/catalog.md#商品-url-与-handle)操作。将已核对本站 SKU 的 Admin 查询 JSON 通过管道交给 `node scripts/variant-routes.mjs` 只读检查。输入为 `{nodes:[{id,handle,variants:{nodes:[{id,sku,selectedOptions:[{name,value}]}],pageInfo:{hasNextPage:false}}}]}`，使用英文原选项，分页必须先完整汇总。加 `--write` 仅合并本地服务端地址表。生成后检查差异并运行 `node --test tests/variant-routes.test.mjs tests/sitemaps.test.mjs`。地址表不发布商品。已有商品未登记前仍走原有选项链接。

C 款每个颜色与共壳机型组使用一个固定地址，组合机型按固定顺序排列，例如 `iphone-18-pro-17-pro`。不同分类入口使用相同地址。C 款尚未上线，只登记最终组合地址，移除试拟别名且不设置 301。配置命令为 `printf '{}' | node scripts/variant-routes.mjs --shared-model-product=9925120426243 --write`，只修改本地地址表并检查冲突，不改商品发布状态。仅处理已核对的 Model 和 Color 二维组合。用 `node scripts/preview-variant-routes.mjs` 从标准输入读取同一格式（另含商品 title、变体 image.url），仅在 127.0.0.1:3988 内存预览两款草稿，关闭进程即释放，不保存输入，不接交易。

## Chatora 在线客服

Seineshop 使用独立的 Chatora 工作区。公开聊天组件从 Hydrogen 全局布局加载，只对生产官网域名启用；本地和 Oxygen 预览不会向正式客服工作区发送访客流量。此接入不替换现有询盘表单，也不主动把客户账号、电话或购物车资料传给聊天组件。发布后验收见 [Chatora 联调记录](docs/qa/chatora-storefront.md)。

### 1688 listing acceptance

Internal-only validation lives in `scripts/check-sourcing-listing.mjs`. It reuses the existing single ×2.5 calculation, applies the approved fixed rate of CNY 7 per USD, and rounds USD up to cents using integer arithmetic. It never writes to Shopify. Run `node scripts/check-sourcing-listing.mjs < /path/to/private-listing.json` before writing and add `--published` after online verification. Private input contains sourcing evidence and must stay in ignored, restricted storage. Public privacy validation also covers SEO fields, translations, image alt text and public SKU specifications. See `docs/rules/catalog.md` for required manual image, compatibility and privacy checks. Run `node --test tests/check-sourcing-listing.test.mjs` for regression coverage.

`scripts/write-sourcing-listing.mjs --input=PRIVATE_MANIFEST` validates a prepared listing without accessing Shopify by default. With explicit approval for the candidate, `--write` uses the official Shopify CLI to upload reviewed images, create a draft and read back SKU options, prices, stock, images and private records. `--publish` additionally activates it on the manifest's verified existing publication. It does not replace existing products. Restricted journals and API results use `.cache/tooling/listing-{handle}-*`, remain Git-ignored and are retained for recovery. Large products are created in one draft with the first 100 variants, then completed in batches of up to 200. Each retry reads every variant page and appends only missing permanent SKUs. Complete option, price, stock, primary-image, color-gallery and private-field readback is required before publication. Original image extensions are preserved. The full final readback is retained in the restricted journal directory. `scripts/sourcing-variant-batches.mjs` provides the batch and filename helpers, covered by `node --test tests/sourcing-variant-batches.test.mjs`. Set `SHOPIFY_CLI_BIN` for a non-default local CLI path. Never place credentials in a manifest. Custom route deployment and online verification remain separate steps.

`scripts/extend-sourcing-listing.mjs --input=PRIVATE_MANIFEST` validates complete source-SKU coverage without writing. With the approved product scope, add `--write` to append verified missing variants to an existing product through the official Shopify CLI. It preserves existing IDs, options, prices, stock and media, backs up product fields and translations, splits large private evidence into existing restricted metafields, and reads back every SKU. Input includes `productId`, `sourceSkuCoverage` with all source SKU IDs and explicit exclusion reasons, complete prepared variants, `fullSource` and `sharedTerms`. Recovery evidence is retained at `.cache/tooling/extension-{handle}-*`. Existing source snapshots are preserved and compare digests prevent silent replacement. This operation does not deploy route code.

For newly approved complete source products, pass `singleVariantUrl: true` and `variantTitles: true` on each product in the route generator input. Each complete native model group and color uses one permanent variant URL. Model groups remain a single selectable option and inventory SKU. Existing published URL strings are retained. The product form explicitly displays a compatible Model even when there is only one value.
