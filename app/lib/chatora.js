export const CHATORA_ORIGIN = 'https://livechat.customerssay.ai';
export const CHATORA_SITE_ID = 'ce132f41-56aa-4da3-9d16-9cfb4cddcbe3';

// Do not send preview or local traffic to the production support workspace.
export function shouldLoadChatora(requestUrl) {
  const {hostname, protocol} = new URL(requestUrl);
  return protocol === 'https:' &&
    (hostname === 'www.seineshop.com' || hostname === 'seineshop.com');
}

export function loadChatoraWidget(doc, nonce) {
  const id = 'seineshop-chatora-loader';
  if (doc.getElementById(id)) return;
  const script = doc.createElement('script');
  script.id = id;
  script.async = true;
  if (nonce) script.nonce = nonce;
  script.dataset.websiteId = CHATORA_SITE_ID;
  script.src = `${CHATORA_ORIGIN}/widget/l.js`;
  doc.head.appendChild(script);
}
