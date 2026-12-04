export const supportLinks = [
  ['Contact Us', '/help/contact'],
  ['FAQs', '/help/faq'],
  ['Payment Methods', '/help/payment-methods'],
  ['Seine Shop API', '/help/api'],
  ['Blog & News', '/blogs/journal'],
  ['Get Coupons', '/help/coupons'],
  ['Why Choose Us', '/help/why-choose-us'],
  ['AI Assistant Setup Guide', '/help/ai-assistant-setup-guide'],
  ['About Us', '/help/about-us'],
  ['Intellectual Property', '/help/intellectual-property'],
  ['Sourcing', '/help/sourcing'],
  ['Give Feedback', '/help/feedback'],
];

export const helpPages = {
  'about-us': {title: 'About Us', description: 'Discover Seine Shop and find the right place to shop, request a wholesale quote or discuss packaging and labelling.'},
  'intellectual-property': {title: 'Intellectual Property', description: 'Contact Seine Shop about a product listing or intellectual property concern with the information needed to review your inquiry.'},
  sourcing: {title: 'Sourcing', description: 'Share your product requirements with Seine Shop. Product availability and the feasibility of a request need individual confirmation.'},
  feedback: {title: 'Give Feedback', description: 'Tell Seine Shop about your shopping experience, a website issue or a suggestion.'},
  contact: {title: 'Contact Us', description: 'Get help with a Seine Shop order, product or wholesale inquiry.'},
  faq: {title: 'FAQs', description: 'Find Seine Shop answers about orders, shipping, returns and product compatibility.'},
  'payment-methods': {title: 'Payment Methods', description: 'Learn how payment works in Seine Shop checkout and where to get help with payment or refunds.'},
  api: {title: 'Seine Shop API', description: 'Developer information for accessing published Seine Shop catalog information.'},
  coupons: {title: 'Get Coupons', description: 'Check current Seine Shop offers and how to apply a discount at checkout.'},
  'why-choose-us': {title: 'Why Choose Us', description: 'Explore how Seine Shop helps shoppers and wholesale buyers choose mobile accessories.'},
  'ai-assistant-setup-guide': {title: 'AI Assistant Setup Guide', description: 'Use public Seine Shop catalog information with your AI assistant.'},
};

export function helpPage(handle) {
  return Object.hasOwn(helpPages, handle) ? helpPages[handle] : undefined;
}

// An empty offer page is intentionally excluded until public offers exist.
export const indexableHelpPaths = ['/help/contact', '/help/faq', '/help/payment-methods', '/help/api', '/help/why-choose-us', '/help/ai-assistant-setup-guide', '/help/about-us', '/help/intellectual-property'];
