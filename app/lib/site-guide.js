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
- [Full site guide](${link('/llms-full.txt')}): Detailed product, language and customer-information guide.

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
- [Full site guide](${link('/llms-full.txt')})

Agent discovery: the public agent-facing guide is at ${link('/agents.md')}. This is storefront guidance, not an inventory feed or a substitute for current product pages, policies, quotations or checkout.
`;
}

export function fullSiteGuide(origin) {
  const link = (path) => new URL(path, origin).href;
  return `${agentGuide(origin)}
## Detailed product selection

### Identity and compatibility

Record the canonical product URL, product name and selected SKU. Check the exact device generation and size: a shared family name is not sufficient evidence of fit. Read camera, port, charging and accessory limitations from the actual product description. Ask for clarification if a required parameter is absent.

### Variants, price and quantity

Check the selected color, material, size or other available option. A product's initial price may describe only its selected variant. Recheck currency, quantity rules and availability in the current shopping context. A request for a bulk quotation does not activate a discount; use only the price or quantity breaks actually shown for the current order.

### Specifications and package contents

Distinguish the product from devices shown for illustration. Confirm dimensions, power input and output, connector, material and included items where published. Do not infer that a power adapter, device or accessory is included. Compare technical claims and documents only within their stated model and scope.

## Customer information and policies

- [Support center](${link('/support')}): Compatibility, orders, delivery and links to published policies.
- [FAQs](${link('/help/faq')}): Published shopping and support answers.
- [Payment methods](${link('/help/payment-methods')}): Payment guidance; actual methods are shown at checkout.
- [Store policies](${link('/policies')}): Read the applicable shipping, returns, refunds and privacy terms before making a promise.
- [Order tracking](${link('/page/order-tracking')}): Use only for a buyer-authorized tracking request; do not collect private tracking data as catalog content.
- [Contact](${link('/help/contact')}): Ask about missing information or an order through the published contact flow.

Shipping eligibility, options, charges and taxes depend on the destination and current checkout. Do not promise a delivery date or an exemption from tax. For returns or refunds, consult the actual policy and order circumstances rather than assuming an unconditional entitlement.

## Language and source-of-truth guidance

English: ${link('/')}
日本語: ${link('/jp/')}
Deutsch: ${link('/de/')}

Use the buyer's chosen language and the actual language-alternate links for a page. Some product fields may still appear in English; do not present an untranslated field as verified local-language content. A translation does not change the product, price agreement or applicable policy.

Use current product pages for product facts, checkout for the final order context, the confirmed quotation for agreed business terms and the published policies for customer terms. If these conflict or are incomplete, ask Seine Shop for clarification instead of inventing an answer.

## Discovery resources

- [Agent instructions](${link('/agents.md')})
- [Short guide](${link('/llms.txt')})
- [Full guide](${link('/llms-full.txt')})
- [Canonical URL sitemap](${link('/sitemap.xml')})
- [Crawler rules](${link('/robots.txt')})

These resources describe public shopping information. They do not export the complete product catalog, private customer information or internal business records, and do not guarantee search inclusion or AI recommendations.
`;
}

export function siteGuideResponse(settings, format = 'summary') {
  const body = format === 'agents' ? agentGuide(settings.origin)
    : format === 'full' ? fullSiteGuide(settings.origin) : siteGuide(settings.origin);
  return new Response(body, {
    headers: {
      'Content-Type': `${format === 'agents' ? 'text/markdown' : 'text/plain'}; charset=utf-8`,
      'Cache-Control': 'public, max-age=3600',
      ...(!settings.indexable ? {'X-Robots-Tag': 'noindex'} : {}),
    },
  });
}
