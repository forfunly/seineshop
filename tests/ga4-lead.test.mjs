import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {contactLeadType, internalHost, leadEventParams, productLeadType} from '../app/lib/ga4-lead.js';
import {sendLeadEvent} from '../app/lib/ga4-client.js';
import {contactTopics, wholesaleInquiryTopic} from '../app/lib/contact.js';
import {INQUIRY_TYPES} from '../app/lib/wholesale.js';

const PII = ['Internal QA', 'qa@example.com', '+81 90', 'Example Corp', 'private message', 'inq_123', 'email=', '?', '#'];

function browserMock({hostname = 'www.seineshop.com', allowed = true, pathname = '/jp/help/contact'} = {}) {
  const calls = [];
  const browser = {
    location: {origin: `https://${hostname}`, hostname, pathname, search: '?topic=wholesale&email=qa@example.com', hash: '#contact-form'},
    Shopify: {customerPrivacy: {analyticsProcessingAllowed: () => allowed, currentVisitorConsent: () => ({analytics: allowed ? 'yes' : 'no'})}},
    gtag: (...args) => calls.push(args),
  };
  return {browser, calls};
}

test('contact topics map to a finite form_type; feedback and order support are not leads', () => {
  assert.equal(contactLeadType('contact-form', 'General Inquiry'), 'contact');
  assert.equal(contactLeadType('contact-form', 'Product Inquiry'), 'contact');
  assert.equal(contactLeadType('contact-form', wholesaleInquiryTopic), 'wholesale');
  assert.equal(contactLeadType('contact-form', 'Feedback'), null);
  assert.equal(contactLeadType('feedback-form', 'Feedback'), null);
  assert.equal(contactLeadType('contact-form', 'Existing Order Issues'), null);
  assert.equal(contactLeadType('contact-form', 'free text <script>'), null);
  for (const formId of ['packaging-inline-form', 'packaging-modal-form']) {
    for (const topic of contactTopics) assert.equal(contactLeadType(formId, topic), 'packaging');
  }
});

test('product quote service types map to lowercase form_type values only', () => {
  assert.deepEqual(INQUIRY_TYPES.map(productLeadType), ['wholesale', 'dropshipping', 'customization', 'oem', 'odm']);
  for (const value of ['Packaging', 'contact', '', undefined, 'Wholesale; drop table']) assert.equal(productLeadType(value), null);
});

test('only the production domain counts as external traffic', () => {
  assert.equal(internalHost('www.seineshop.com'), false);
  assert.equal(internalHost('seineshop.com'), false);
  for (const host of ['localhost', '127.0.0.1', '[::1]', '01abc-1000183956.o2.myshopify.dev', 'x.tryhydrogen.dev', 'ps83if-c4.myshopify.com', '']) {
    assert.equal(internalHost(host), true, host);
  }
});

test('lead parameters contain only form_type, form_id and path, never query, hash or form contents', () => {
  const {browser, calls} = browserMock();
  assert.equal(sendLeadEvent('wholesale', 'contact-form', 'submission-1', browser), true);
  assert.equal(calls.length, 1);
  const [command, name, params] = calls[0];
  assert.equal(command, 'event');
  assert.equal(name, 'generate_lead');
  assert.deepEqual(params, {
    form_type: 'wholesale', form_id: 'contact_form', page_path: '/jp/help/contact',
    send_to: 'G-BKLZMJ9EP7', page_location: 'https://www.seineshop.com/jp/help/contact', transport_type: 'beacon',
  });
  const serialized = JSON.stringify(params);
  for (const value of PII) assert.ok(!serialized.includes(value), value);
});

test('the same confirmed submission is counted once, including an uncertain retry with the same reference', () => {
  const {browser, calls} = browserMock();
  assert.equal(sendLeadEvent('contact', 'contact-form', 'same-id', browser), true);
  assert.equal(sendLeadEvent('contact', 'contact-form', 'same-id', browser), false);
  assert.equal(sendLeadEvent('contact', 'contact-form', 'other-id', browser), true);
  assert.equal(calls.length, 2);
});

test('declined analytics, missing gtag, unknown types or missing references send nothing', () => {
  const declined = browserMock({allowed: false});
  assert.equal(sendLeadEvent('contact', 'contact-form', 'a', declined.browser), false);
  assert.equal(declined.calls.length, 0);
  const noTag = browserMock();
  delete noTag.browser.gtag;
  assert.equal(sendLeadEvent('contact', 'contact-form', 'b', noTag.browser), false);
  const {browser, calls} = browserMock();
  assert.equal(sendLeadEvent('feedback', 'contact-form', 'c', browser), false);
  assert.equal(sendLeadEvent('contact', 'unknown-form', 'd', browser), false);
  assert.equal(sendLeadEvent('contact', 'contact-form', '', browser), false);
  assert.equal(calls.length, 0);
});

test('local and preview hosts tag the event as internal debug traffic', () => {
  for (const hostname of ['localhost', '127.0.0.1', 'abc-1000183956.o2.myshopify.dev']) {
    const {browser, calls} = browserMock({hostname, pathname: '/products/test'});
    sendLeadEvent('oem', 'pdp-quote', `id-${hostname}`, browser);
    assert.equal(calls[0][2].traffic_type, 'internal');
    assert.equal(calls[0][2].debug_mode, true);
    assert.equal(calls[0][2].form_id, 'pdp_quote');
  }
  assert.equal(leadEventParams({formType: 'contact', formId: 'contact-form'}, {hostname: 'www.seineshop.com', pathname: '/help/contact'}).traffic_type, undefined);
});

test('forms report a lead only after the server-confirmed success branch', async () => {
  const contact = await readFile(new URL('../app/routes/help.$handle.jsx', import.meta.url), 'utf8');
  assert.match(contact, /if \(code === 'accepted'\) \{\s*const formType = contactLeadType\(formId, values\.topic\);\s*if \(formType\) sendLeadEvent\(formType, formId, submissionId\);/);
  assert.equal(contact.match(/sendLeadEvent\(/g).length, 1);
  const quote = await readFile(new URL('../app/components/ProductInquiryForm.jsx', import.meta.url), 'utf8');
  assert.match(quote, /if \(response\.ok\) \{[^}]*sendLeadEvent\(formType, 'pdp-quote', response\.data\.inquiryId\);[^}]*setReceived\(response\.data\.inquiryId\);/);
  assert.equal(quote.match(/sendLeadEvent\(/g).length, 1);
  const packaging = await readFile(new URL('../app/routes/labeling-and-packaging-service.jsx', import.meta.url), 'utf8');
  for (const formId of ['packaging-inline-form', 'packaging-modal-form']) assert.ok(packaging.includes(`formId="${formId}"`), formId);
});
