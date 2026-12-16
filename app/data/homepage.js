// Public homepage merchandising: real catalog destinations and service inquiries only.
export const HOME_SERVICES = [
  {title: 'Wholesale', description: 'Browse products and ask for a quote for your order.', href: '/wholesale', icon: 'cart'},
  {title: 'Tailored Service', description: 'Discuss the product and order support you need.', href: '/help/contact', icon: 'support'},
  {title: 'Sourcing', description: 'Send your requirements for an individual sourcing review.', href: '/help/sourcing', icon: 'sourcing'},
  {title: 'Customization', description: 'Discuss your branding and product requirements.', href: '/help/contact?topic=wholesale#contact-form', icon: 'custom'},
  {title: 'Packaging & Labelling', description: 'Branded packaging and customer-specified labels.', href: '/labeling-and-packaging-service', icon: 'package'},
];
export const HOME_FEATURES = [
  ['Seine Shop', 'Mobile accessories for your business.', '/help/about-us'],
  ['Product selection', 'Compare specifications and compatibility.', '/collections/all'],
  ['Wholesale', 'Request a quote for your chosen products.', '/wholesale'],
  ['Packaging & Labelling', 'Discuss samples, production and labels.', '/labeling-and-packaging-service'],
  ['Order tracking', 'Check your parcel with a tracking number.', '/page/order-tracking'],
  ['Customer support', 'Contact us about products and orders.', '/help/contact'],
];
export const HOME_SECTIONS = [
  {key: 'newest', title: 'New Arrivals', href: '/discover/new-arrivals', empty: 'There are no new arrivals to show yet.'},
  {key: 'best', title: 'Best Sellers', href: '/collections/best-sellers', empty: 'There are no best sellers to show yet.'},
  {key: 'everyday', title: 'Everyday Carry', href: '/collections/everyday-carry', empty: 'There are no everyday accessories to show yet.'},
  {key: 'charging', title: 'Charging Essentials', href: '/collections/charging-essentials', empty: 'There are no charging accessories to show yet.'},
];
// Search terms describe actual products, rather than inventing collection handles.
export const HOME_CATEGORIES = [
  ['iphone', 'iPhone Accessories', 'iPhone'],
  ['printer', 'Printer & Supplies', 'printer'],
  ['remote', 'Remote Controls', 'remote control'],
  ['stylus', 'Stylus', 'stylus'],
  ['endoscope', 'Digital Endoscopes', 'endoscope'],
  ['christmas', 'Christmas Supplies', 'Christmas'],
  ['lights', 'Indoor Lights', 'indoor light'],
  ['cycling', 'Cycling Accessories', 'cycling'],
  ['outdoors', 'Sports & Outdoors Accessories', 'outdoor'],
  ['laptop', 'Laptop Bags', 'laptop bag'],
  ['console', 'Video Game Consoles', 'game console'],
  ['watch', 'Smart Watches', 'smart watch'],
  ['camera', 'Action Cameras', 'action camera'],
  ['charger', 'Desktop Chargers', 'desktop charger'],
  ['digitalCamera', 'Digital Cameras', 'digital camera'],
  ['cable', 'Cables & Adapters', 'cable adapter'],
  ['carplay', 'Auto CarPlay Adapter', 'CarPlay adapter'],
  ['controller', 'Game Controllers', 'game controller'],
];
export const HOME_SLIDES = [
  {key: 'iphone', eyebrow: 'Seine Shop', title: 'Mobile accessories for your business.', description: 'Phone cases, screen protectors and everyday accessories. Find your next product selection.', action: 'Explore Now', href: '/collections/iphone-18-pro-max', tone: 'sage'},
  {key: 'charger', eyebrow: 'Charging essentials', title: 'A place for every device.', description: 'Explore charging accessories and check the compatibility that matters.', action: 'Shop charging accessories', href: '/discover/b20a', image: '/images/b20a-black.webp', tone: 'blue'},
  {key: 'watch', eyebrow: 'Everyday accessories', title: 'Find your next everyday essential.', description: 'Discover useful products and compare their details before you choose.', action: 'Browse products', href: '/collections/all', tone: 'sand'},
  {key: 'stylus', eyebrow: 'Work, create and connect', title: 'Small details. More possibilities.', description: 'Find accessories for your devices, desk and everyday routine.', action: 'Explore Now', href: '/search?q=stylus', tone: 'lilac'},
  {key: 'best', eyebrow: 'Wholesale with Seine Shop', title: 'Build your next product selection.', description: 'Browse our best-seller collection and ask about your order requirements.', action: 'Shop Best Sellers', href: '/collections/best-sellers', tone: 'mint'},
  {key: 'packaging', eyebrow: 'Packaging & Labelling', title: 'Make your packaging your own.', description: 'Discuss branded packaging samples, production and customer-specified labels.', action: 'Explore the service', href: '/labeling-and-packaging-service', tone: 'sage'},
];

// Approved channel clips in playback order; additions are maintained here, not auto-synced.
// Optional product: {handle, title, image?} must identify a verified store product.
export const HOME_VIDEO_CHANNEL_URL = 'https://www.youtube.com/@SeineShop/shorts';
export const HOME_VIDEOS = [
  {url: 'https://www.youtube.com/shorts/gRttqXTVlhE', title: 'iPhone 18 Pro Max / 17 Pro Max Case | Magnetic Kickstand + Sliding Camera Cover', poster: 'https://i.ytimg.com/vi/gRttqXTVlhE/frame0.jpg'},
  {url: 'https://www.youtube.com/shorts/vmogFvW0pBE', title: '3-in-1 Foldable Magnetic Wireless Charger for iPhone, AirPods & Watch | Wholesale', poster: 'https://i.ytimg.com/vi/vmogFvW0pBE/frame0.jpg'},
];

// Selected from the public Certificate attribute, checked 2026-12-15.
// The loader rechecks current fields and publication on every Storefront read.
export const HOME_CERTIFIED_PRODUCT_IDS = [
  "gid://shopify/Product/9764421861635",
  "gid://shopify/Product/9770793206019",
  "gid://shopify/Product/9770793533699",
  "gid://shopify/Product/9770794811651",
  "gid://shopify/Product/9770795532547",
  "gid://shopify/Product/9770795958531",
  "gid://shopify/Product/9770796155139",
  "gid://shopify/Product/9770796712195",
  "gid://shopify/Product/9770796810499",
  "gid://shopify/Product/9770797695235",
  "gid://shopify/Product/9770798547203",
  "gid://shopify/Product/9770798645507"
];
