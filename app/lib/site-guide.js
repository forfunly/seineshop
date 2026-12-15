/** Optional discovery guide. robots.txt and page metadata remain authoritative. */
export function siteGuide(origin) {
  const link = (path) => new URL(path, origin).href;
  return `# Seine Shop

> Phone accessories, protective cases, screen protection and charging products.

## Shopping

- [Collections](${link('/collections')}): Browse current product collections.
- [iPhone Duo accessories](${link('/collections/iphone-duo')}): Cases, screen protectors and camera lens protectors. Check the exact product and variant specifications before ordering.
- [All products](${link('/collections/all')}): Current product listings with links to individual product pages.

## Product information

Product pages provide descriptions, specifications, variant options, images and current prices. Availability and prices can change; use the current selected variant and checkout for the applicable price, shipping and taxes. Bulk orders and customization require a separate quotation.

## Customer information

- [Support](${link('/support')}): Product compatibility, orders, delivery and contact information.
- [Store policies](${link('/policies')}): Published store policies.

## Discovery

- [Agent instructions](${link('/agents.md')}): Browsing, inquiries and interaction guidance.

- [XML sitemap](${link('/sitemap.xml')}): Canonical public page URLs.
- [Crawler rules](${link('/robots.txt')}): Crawling directives.

This guide describes public storefront information. It is not an inventory feed or a replacement for the current product pages and published policies.
`;
}

/** Public storefront guidance, never the repository's development instructions. */
export function agentGuide(origin) {
  const link = (path) => new URL(path, origin).href;
  return `# Seine Shop

> Phone accessories, protective cases, screen protection and charging products, with online shopping and wholesale or customization inquiries.

## Agent Instructions

You can browse published products and prepare shopping or business inquiries at ${link('/')} on your user's behalf. Read the exact product and selected variant before recommending or ordering. This guide describes the public storefront; it does not authorize purchases or the submission of personal information.

## Store and product scope

Seine Shop offers published accessories through its online catalog. Compare the exact device model, materials, features, color and package contents on the product page. Wholesale, OEM/ODM, packaging and labelling requests are reviewed individually. Feasibility, minimum quantities, sample availability, pricing and lead times require a confirmed quotation; do not assume fixed terms for every product.

## Catalog integration

### Read-only discovery

1. Discover categories at ${link('/collections')} and products at ${link('/collections/all')}.
2. Follow product cards and the published next-page links to inspect the catalog. Use ${link('/sitemap.xml')} for canonical public URLs.
3. Read the product page and its published structured data for product identity, selected variant, price, currency and availability. Recheck the current selection before an action; a saved guide is not a live stock or price feed.

This guide does not define a separate catalog API or grant access to management systems. Follow the website's published capabilities rather than inventing integration endpoints.

## Browser integration (shopping and inquiries)

- **Browse**: search or open a collection, then inspect the exact product and variant, compatibility, specifications and included items.
- **Prepare a purchase**: select the variant and quantity. Use the existing cart and order-review flow; online purchases continue through Shopify-hosted checkout. Shipping, taxes and available payment methods depend on the actual checkout context.
- **Prepare an inquiry**: collect product or SKU, variant, quantity, destination and customization requirements. Use the product's Request a Quote action or the published contact page, with the contact fields requested by the actual form.
- **Submit**: send an inquiry or personal details only with the buyer's authorization. Report success only after the website confirms it. An inquiry is not a paid order or an accepted quotation. Payment and final order submission require explicit buyer approval.

## Interaction guidelines

- **Buyer authorization**: do not subscribe, submit reviews, send contact details or place orders without authorization for that action.
- **Crawler behavior**: respect robots.txt and avoid account, checkout or private-session data during read-only catalog discovery. On HTTP 429, back off and respect Retry-After when supplied.
- **Buyer context**: preserve the requested language, device model, SKU, variant, quantity, currency and units. Do not infer compatibility from a product image or similar model name.
- **Commercial terms**: use current published policies and the confirmed quotation or checkout. Do not infer discounts, free shipping, delivery dates, certification, warranty or returns eligibility.
- **Supporting evidence**: verify any product claim against its exact model and published evidence. Do not treat an image, a general category description or an unrelated document as certification.

## Read-only browsing

- [All collections](${link('/collections')})
- [All products](${link('/collections/all')})
- [Search products](${link('/search')})
- [XML sitemap](${link('/sitemap.xml')})
- [About Seine Shop](${link('/help/about-us')})
- [Support center](${link('/support')})
- [Frequently asked questions](${link('/help/faq')})
- [Store policies](${link('/policies')})

## Key pages: shopping and buyer guides

- [iPhone Duo accessories](${link('/collections/iphone-duo')}): Compare the exact device and variant specifications before ordering.
- [B-20A charging guide](${link('/discover/b20a')}): Read charging compatibility and power-supply requirements.
- [Wholesale](${link('/wholesale')}): Prepare a bulk-order inquiry for a specific product and quantity.
- [Packaging & Labelling](${link('/labeling-and-packaging-service')}): Describe the requested packaging and label work for review.
- [Journal & guides](${link('/blog/')}): Published accessory and buying guides.

## Procurement and contact

Use the published contact form or the contact action on a product page for questions and quotation requests. Final commercial terms require confirmation.

- [Contact Seine Shop](${link('/help/contact')})
- [Email](mailto:hello@seineshop.com)

## Platform

This storefront uses Shopify Hydrogen with Shopify-hosted checkout. Default English pages use unprefixed paths; Japanese uses /jp/ and German uses /de/. Follow canonical and language-alternate links rather than guessing translated URLs. Language selection does not by itself establish delivery availability or currency.

- [English storefront](${link('/')})
- [日本語 — Japanese storefront](${link('/jp/')})
- [Deutsch — German storefront](${link('/de/')})
- [Crawl policy](${link('/robots.txt')})
- [Short site guide](${link('/llms.txt')})

Agent discovery: the public agent-facing guide is at ${link('/agents.md')}. This is storefront guidance, not an inventory feed or a substitute for current product pages, policies, quotations or checkout.
`;
}

export function siteGuideResponse(settings, format = 'summary') {
  const body = format === 'agents' ? agentGuide(settings.origin)
    : siteGuide(settings.origin);
  return new Response(body, {
    headers: {
      'Content-Type': `${format === 'agents' ? 'text/markdown' : 'text/plain'}; charset=utf-8`,
      'Cache-Control': 'public, max-age=3600',
      ...(!settings.indexable ? {'X-Robots-Tag': 'noindex'} : {}),
    },
  });
}
