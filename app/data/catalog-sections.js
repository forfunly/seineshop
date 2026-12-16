// Navigation and empty collection routes share the same Shopify handles.
export const catalogSections = [
  ['New Arrivals', 'new-arrivals'],
  ['Best Sellers', 'best-sellers'],
  ['Everyday Carry', 'everyday-carry'],
  ['Charging Essentials', 'charging-essentials'],
  ['Certified Products', 'certified-products'],
  ['Brand Distributor', 'brands'],
  ['Handpicked Brands', 'handpicked-brands'],
];

export function catalogSection(handle) {
  return catalogSections.find(([, key]) => key === handle);
}

// Each merchandising page declares its own navigation blocks and description.
export const catalogPresentation = {
  'new-arrivals': {kind: 'newest', description: 'Browse recently added products by category.', tabs: ['Leather Cases', 'Tempered Glass', 'TWS Earphones', 'Cell Phone Cables', 'Wireless Chargers', 'Car Chargers', 'Power Bank', 'Mounts & Stands', 'Consumer Electronics', 'Computer & Networking', 'Home & Garden']},
  'everyday-carry': {kind: 'selection', description: 'Phone straps, watch bands and holders for your everyday routine. Compare fit, materials and compatibility before ordering.'},
  'charging-essentials': {kind: 'selection', description: 'Explore chargers, cables and power banks for your next product selection. Check connectors, power requirements and device compatibility.'},
  'certified-products': {kind: 'certificates', description: 'Browse selected products and check the certification details available on each product page.'},
  brands: {kind: 'directory', description: 'Explore the brands included in the Seine Shop catalog directory.'},
  'handpicked-brands': {kind: 'brands', description: 'Browse products from selected brands.'},
};

// Keep the overflow disclosure between feature links and the branded entry.
export const catalogNavGroups = {
  featured: catalogSections.slice(0, 4),
  overflow: catalogSections.slice(4, 6),
  brands: catalogSections.slice(6),
};

export function usesCatalogResults(handle) {
  return Boolean(catalogSelections[handle]);
}

// Published catalog searches, shared by the homepage, full listings and sitemap.
export const catalogSelections = {
  'everyday-carry': {query: '(title:lanyard OR title:strap OR title:band OR title:holder OR title:stand) AND (title:phone OR title:watch OR title:airpods) -title:charger -title:charging -title:case -title:cases -title:cover -title:covers -title:tool -title:tools -title:remover -title:repair -title:fastener -title:keeper -title:loop -title:connector -title:connectors -title:ring -title:rings -title:links -title:pin -title:pins'},
  'charging-essentials': {query: '(title:charger OR title:charging OR (title:power AND title:bank) OR (title:usb AND title:cable)) -title:case -title:cases -title:cover -title:covers -title:protector -title:inflator -title:pump -title:starter -title:compressor -title:dustproof -title:radio -title:speaker'},
};

export const retiredCatalogSelections = {'eu-top-rankings': 'everyday-carry', 'trending-products': 'charging-essentials'};

export function selectionSearchQuery(handle, term = '') {
  const selection = catalogSelections[handle];
  if (!selection) return null;
  const words = term.replace(/[\\:"(){}\[\]*<>]/g, ' ').split(/\s+/).filter(Boolean).map((word) => JSON.stringify(word)).join(' AND ');
  return `(${selection.query})${words ? ` AND (${words})` : ''}`;
}


export function brandDirectory(products) {
  const brands = new Map();
  for (const product of products) {
    const label = product.vendor?.trim();
    if (!label) continue;
    if (!brands.has(label)) brands.set(label, {id: label, label, input: JSON.stringify({productVendor: label}), count: 0, categories: []});
    const entry = brands.get(label);
    entry.count++;
    if (product.productType && !entry.categories.includes(product.productType)) entry.categories.push(product.productType);
  }
  return [...brands.values()].sort((a, b) => a.label.localeCompare(b.label));
}
