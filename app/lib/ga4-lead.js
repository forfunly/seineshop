import {wholesaleInquiryTopic} from './contact.js';

/** Finite GA4 `form_type` vocabulary. Free text never becomes an event value. */
export const LEAD_FORM_TYPES = ['wholesale', 'dropshipping', 'customization', 'oem', 'odm', 'packaging', 'contact'];
export const LEAD_FORM_IDS = ['pdp_quote', 'contact_form', 'packaging_inline_form', 'packaging_modal_form', 'feedback_form'];
export const PRODUCTION_HOSTS = ['www.seineshop.com', 'seineshop.com'];

// Feedback and existing-order support are service requests, not sales inquiries.
const CONTACT_LEAD_TOPICS = new Map([
  ['General Inquiry', 'contact'],
  ['Product Inquiry', 'contact'],
  [wholesaleInquiryTopic, 'wholesale'],
]);

/** Contact component: packaging page forms keep their own type whatever topic is selected. */
export function contactLeadType(formId, topic) {
  if (typeof formId === 'string' && formId.startsWith('packaging-')) return 'packaging';
  return CONTACT_LEAD_TOPICS.get(topic) ?? null;
}

/** Product page quote dialog: service type labels come from INQUIRY_TYPES. */
export function productLeadType(serviceType) {
  const value = typeof serviceType === 'string' ? serviceType.toLowerCase() : '';
  return LEAD_FORM_TYPES.includes(value) && value !== 'packaging' && value !== 'contact' ? value : null;
}

export function leadFormId(formId) {
  const value = typeof formId === 'string' ? formId.replaceAll('-', '_') : '';
  return LEAD_FORM_IDS.includes(value) ? value : null;
}

/** Anything other than the production domain is internal: localhost, 127.0.0.1, Oxygen preview, tunnels. */
export function internalHost(hostname) {
  return !PRODUCTION_HOSTS.includes(String(hostname || '').toLowerCase());
}

/**
 * The only parameters a lead event may carry. Path only: no query string or hash,
 * and no name, email, phone, company, message, product line or inquiry ID.
 */
export function leadEventParams({formType, formId}, location) {
  const id = leadFormId(formId);
  const pathname = typeof location?.pathname === 'string' && location.pathname.startsWith('/') ? location.pathname.slice(0, 300) : null;
  if (!LEAD_FORM_TYPES.includes(formType) || !id || !pathname) return null;
  return {
    form_type: formType,
    form_id: id,
    page_path: pathname,
    ...(internalHost(location.hostname) ? {traffic_type: 'internal', debug_mode: true} : {}),
  };
}
