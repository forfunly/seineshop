// FAQ summaries of published store policies; the linked policy remains authoritative.
export const faqTopicDefinitions = [
  ['account', 'Account & Registration'],
  ['products', 'Products & Service'],
  ['orders', 'Your Orders'],
  ['shipping', 'Shipping & Delivery'],
  ['returns', 'Returns & Refunds'],
  ['payment', 'Payment, Pricing & Promotions'],
  ['taxes', 'Taxes & Customs'],
  ['privacy', 'Security & Privacy'],
];

export const faqQuestions = [
  ['create-account', 'account', 'How do I create an account?', 'Open Sign in and follow the email verification steps. Shopify creates your customer account when you first sign in successfully.', '/account/login', 'Sign in'],
  ['product-compatibility', 'products', 'How do I check product compatibility?', 'Compare the exact device model, connector and charging standard with the information on the product page.', '/collections', 'Browse collections'],
  ['find-orders', 'orders', 'Where can I find my orders?', 'Sign in with the email used at checkout and open My Orders.', '/account/orders', 'My Orders'],
  ['track-order', 'shipping', 'How do I track my order?', 'Enter the tracking number provided for your shipment on the tracking page.', '/page/order-tracking', 'Track package'],
  ['shipping-options', 'shipping', 'Where can I see shipping options?', 'Available delivery methods and charges are shown in checkout for your shipping address.', '/policies/shipping-policy', 'Shipping Policy'],
  ['returns-policy', 'returns', 'What is the returns policy?', 'Read the published refund policy and contact us before sending anything back. Returns without a prior request are not accepted.', '/policies/refund-policy', 'Refund Policy'],
  ['request-return', 'returns', 'How do I request a return?', 'Contact support first with your order reference and the issue. After your return is approved, we provide return instructions. Do not send the item back before receiving approval.', '/help/contact', 'Contact Us'],
  ['return-shipping', 'returns', 'Who pays for return shipping?', 'The refund policy states that return shipping is free and a return label is provided. Contact us first for approval and instructions.', '/policies/refund-policy', 'Refund Policy'],
  ['refund-timing', 'returns', 'When will I receive my refund?', 'After we receive and inspect the return, we notify you whether the refund is approved. Approved refunds go to the original payment method. Your bank may need additional processing time.', '/policies/refund-policy', 'Refund Policy'],
  ['damaged-order', 'returns', 'What if my item is damaged or incorrect?', 'Contact us immediately if an item arrives damaged or you receive the wrong item, so we can review the issue.', '/help/contact', 'Contact Us'],
  ['exchange-item', 'returns', 'How do I exchange an item?', 'Contact us before arranging an exchange. Support will explain the next steps for your order under the published refund policy.', '/policies/refund-policy', 'Refund Policy'],
  ['apply-coupon', 'payment', 'How do I apply a coupon?', 'Enter a valid discount code in Shopify checkout. The checkout shows whether the code applies before you pay.', '/help/coupons', 'Get Coupons'],
  ['import-taxes', 'taxes', 'Do I have to pay taxes?', 'Deliveries to Canada, the UK or the EU may involve taxes, import duties or carrier fees. Amounts collected at checkout should not be paid again. Charges not collected may be payable before or at delivery. Customs processing may affect delivery times. Read the shipping policy for details.', '/policies/shipping-policy', 'Shipping Policy'],
  ['personal-information', 'privacy', 'How is my personal information handled?', 'The privacy policy explains how personal information is collected, used and disclosed, including the role of Shopify in hosting the store. Your rights depend on where you live. Read the policy and contact support with privacy questions.', '/policies/privacy-policy', 'Privacy Policy'],
].map(([id, topic, question, answer, path, label]) => ({id, topic, question, answer, path, label}));
